"""
Pruebas unitarias para apps/notifications.
Cubre modelos, servicios y endpoints.
"""
import io
from unittest.mock import patch, MagicMock

from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

from apps.notifications.models import Notification, Attachment
from apps.notifications.services import (
    crear_notificacion,
    notificar_reporte_operador,
    notificar_suspension_ruta,
    notificar_cancelacion_ruta,
    notificar_cupon,
    guardar_adjunto,
)

User = get_user_model()


def make_user(email, rol='CLIENTE', **kwargs):
    return User.objects.create_user(
        email=email,
        password='Test1234!',
        nombre='Test',
        apellido='User',
        telefono='12345678',
        rol=rol,
        correo_verificado=True,
        **kwargs,
    )


# ─────────────────────────────────────────────
#  Modelo Notification
# ─────────────────────────────────────────────

class NotificationModelTest(TestCase):

    def setUp(self):
        self.user = make_user('cliente@test.com', rol='CLIENTE')

    def test_crear_notificacion_basica(self):
        notif = Notification.objects.create(
            usuario=self.user,
            tipo='GENERAL',
            titulo='Prueba',
            mensaje='Mensaje de prueba',
        )
        self.assertEqual(notif.titulo, 'Prueba')
        self.assertFalse(notif.leida)

    def test_notificacion_str(self):
        notif = Notification.objects.create(
            usuario=self.user,
            tipo='REPORTE',
            titulo='Reporte recibido',
            mensaje='...',
        )
        self.assertIn('REPORTE', str(notif))
        self.assertIn(self.user.email, str(notif))

    def test_crear_notificacion_service(self):
        notif = crear_notificacion(self.user, 'Titulo', 'Mensaje', tipo='CUPON')
        self.assertEqual(notif.tipo, 'CUPON')
        self.assertEqual(notif.usuario, self.user)


# ─────────────────────────────────────────────
#  Servicios de correo (mock send_mail)
# ─────────────────────────────────────────────

class NotificationServicesTest(TestCase):

    def setUp(self):
        self.operador = make_user('op@test.com', rol='OPERADOR')
        self.empresa  = make_user('emp@test.com', rol='EMPRESA')
        self.cliente  = make_user('cli@test.com', rol='CLIENTE')

    @patch('apps.notifications.services.send_mail')
    def test_notificar_reporte_operador_envia_correo(self, mock_mail):
        notificar_reporte_operador(self.operador, 'Paquete dañado')
        mock_mail.assert_called_once()
        args = mock_mail.call_args
        self.assertIn(self.operador.email, args[1]['recipient_list'])

    @patch('apps.notifications.services.send_mail')
    def test_notificar_reporte_operador_crea_notificacion(self, mock_mail):
        notificar_reporte_operador(self.operador, 'Paquete dañado')
        self.assertEqual(
            Notification.objects.filter(usuario=self.operador, tipo='REPORTE').count(), 1
        )

    @patch('apps.notifications.services.send_mail')
    def test_notificar_suspension_ruta(self, mock_mail):
        notificar_suspension_ruta(self.empresa, 'Ruta GT-01', 'Condiciones climáticas')
        mock_mail.assert_called_once()
        notif = Notification.objects.get(usuario=self.empresa, tipo='RUTA')
        self.assertIn('GT-01', notif.titulo)

    @patch('apps.notifications.services.send_mail')
    def test_notificar_cancelacion_ruta_notifica_clientes(self, mock_mail):
        notificar_cancelacion_ruta(
            self.empresa, 'Ruta GT-02',
            clientes_afectados=[self.cliente],
            motivo='Emergencia'
        )
        # 1 empresa + 1 cliente = 2 correos
        self.assertEqual(mock_mail.call_count, 2)
        notifs_cliente = Notification.objects.filter(usuario=self.cliente, tipo='RUTA')
        self.assertEqual(notifs_cliente.count(), 1)

    @patch('apps.notifications.services.send_mail')
    def test_notificar_cupon(self, mock_mail):
        notificar_cupon(self.cliente, 'PROMO25', 25, '2026-12-31', 'Operador XYZ')
        mock_mail.assert_called_once()
        notif = Notification.objects.get(usuario=self.cliente, tipo='CUPON')
        self.assertIn('PROMO25', notif.mensaje)


# ─────────────────────────────────────────────
#  Adjuntos
# ─────────────────────────────────────────────

class AttachmentServiceTest(TestCase):

    def setUp(self):
        self.user = make_user('up@test.com', rol='OPERADOR')

    def test_guardar_adjunto_mime_invalido_lanza_error(self):
        archivo = MagicMock()
        archivo.name = 'doc.pdf'
        archivo.content_type = 'application/pdf'

        with self.assertRaises(ValueError):
            guardar_adjunto(archivo, 'reporte', 1, 'IMAGEN', self.user)

    def test_guardar_adjunto_imagen_valida(self):
        contenido = io.BytesIO(b'\xff\xd8\xff' + b'\x00' * 100)
        from django.core.files.uploadedfile import InMemoryUploadedFile
        archivo = InMemoryUploadedFile(
            contenido, 'archivo', 'foto.jpg', 'image/jpeg', 103, None
        )
        adjunto = guardar_adjunto(archivo, 'servicio', 5, 'IMAGEN', self.user)
        self.assertEqual(adjunto.tipo, 'IMAGEN')
        self.assertEqual(adjunto.mime_type, 'image/jpeg')
        self.assertEqual(adjunto.referencia_tipo, 'servicio')


# ─────────────────────────────────────────────
#  Endpoints REST
# ─────────────────────────────────────────────

class NotificationAPITest(TestCase):

    def setUp(self):
        self.client  = APIClient()
        self.user    = make_user('api@test.com', rol='CLIENTE')
        self.client.force_authenticate(user=self.user)

    def test_listar_notificaciones_vacio(self):
        res = self.client.get('/api/notificaciones/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data, [])

    def test_crear_notificacion_propia(self):
        payload = {'titulo': 'Hola', 'mensaje': 'Mundo', 'tipo': 'GENERAL'}
        res = self.client.post('/api/notificaciones/', payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Notification.objects.filter(usuario=self.user).count(), 1)

    def test_listar_solo_propias(self):
        otro = make_user('otro@test.com', rol='CLIENTE')
        Notification.objects.create(usuario=self.user, tipo='GENERAL', titulo='Mía', mensaje='.')
        Notification.objects.create(usuario=otro,      tipo='GENERAL', titulo='Ajena', mensaje='.')
        res = self.client.get('/api/notificaciones/')
        self.assertEqual(len(res.data), 1)
        self.assertEqual(res.data[0]['titulo'], 'Mía')

    def test_marcar_leida(self):
        notif = Notification.objects.create(
            usuario=self.user, tipo='GENERAL', titulo='Test', mensaje='.'
        )
        res = self.client.patch(f'/api/notificaciones/{notif.id}/leida/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        notif.refresh_from_db()
        self.assertTrue(notif.leida)

    def test_marcar_leida_ajena_devuelve_404(self):
        otro  = make_user('otro2@test.com', rol='CLIENTE')
        notif = Notification.objects.create(
            usuario=otro, tipo='GENERAL', titulo='Ajena', mensaje='.'
        )
        res = self.client.patch(f'/api/notificaciones/{notif.id}/leida/')
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)

    def test_sin_autenticacion_devuelve_401(self):
        cliente_anon = APIClient()
        res = cliente_anon.get('/api/notificaciones/')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)