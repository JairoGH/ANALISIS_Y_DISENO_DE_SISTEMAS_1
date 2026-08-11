from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient
from rest_framework import status

from apps.users.models import CustomUser
from apps.clients.models import CarritoItem, ReservacionTransporte, CalificacionRuta
from apps.transport.models import Ruta
from apps.transport.models.PerfilEmpresaTransporte import PerfilEmpresaTransporte

import datetime


def make_user(email, rol='CLIENTE', **kwargs):
    return CustomUser.objects.create_user(
        email=email,
        password='Test1234!',
        nombre='Test',
        apellido='User',
        telefono='12345678',
        rol=rol,
        correo_verificado=True,
        **kwargs,
    )


def make_empresa():
    u = make_user('empresa@test.com', rol='EMPRESA')
    return PerfilEmpresaTransporte.objects.create(
        usuario=u,
        nombre_empresa='Empresa Test',
        nit='12345678',
        numero_licencia_operativa='LIC-001',
        estado_revision='ACEPTADO',
    )


def make_ruta(empresa, estado='ACTIVA', horas_desde_ahora=48):
    return Ruta.objects.create(
        empresa=empresa,
        origen='Guatemala',
        destino='Quetzaltenango',
        fecha_hora_salida=timezone.now() + datetime.timedelta(hours=horas_desde_ahora),
        precio=250,
        estado=estado,
    )


# ─────────────────────────────────────────────
#  Modelos
# ─────────────────────────────────────────────

class CarritoItemModelTest(TestCase):
    def setUp(self):
        self.cliente = make_user('cliente@test.com')
        self.empresa = make_empresa()
        self.ruta = make_ruta(self.empresa)

    def test_carrito_item_precio_transporte(self):
        item = CarritoItem.objects.create(
            cliente=self.cliente,
            tipo='TRANSPORTE',
            ruta=self.ruta,
        )
        self.assertEqual(item.precio, self.ruta.precio)

    def test_carrito_item_str(self):
        item = CarritoItem.objects.create(
            cliente=self.cliente,
            tipo='TRANSPORTE',
            ruta=self.ruta,
        )
        self.assertIn('Transporte', str(item))


class ReservacionTransporteModelTest(TestCase):
    def setUp(self):
        self.cliente = make_user('cli2@test.com')
        self.empresa = make_empresa()

    def test_puede_cancelar_con_tiempo_suficiente(self):
        ruta = make_ruta(self.empresa, horas_desde_ahora=48)
        reservacion = ReservacionTransporte.objects.create(
            cliente=self.cliente,
            ruta=ruta,
            precio_pagado=250,
        )
        self.assertTrue(reservacion.puede_cancelar)

    def test_no_puede_cancelar_con_menos_de_24_horas(self):
        ruta = make_ruta(self.empresa, horas_desde_ahora=12)
        reservacion = ReservacionTransporte.objects.create(
            cliente=self.cliente,
            ruta=ruta,
            precio_pagado=250,
        )
        self.assertFalse(reservacion.puede_cancelar)

    def test_no_puede_cancelar_si_ya_cancelada(self):
        ruta = make_ruta(self.empresa, horas_desde_ahora=48)
        reservacion = ReservacionTransporte.objects.create(
            cliente=self.cliente,
            ruta=ruta,
            precio_pagado=250,
            estado='CANCELADO',
        )
        self.assertFalse(reservacion.puede_cancelar)


# ─────────────────────────────────────────────
#  Endpoints — Carrito
# ─────────────────────────────────────────────

class CarritoAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.cliente = make_user('carrito@test.com')
        self.client.force_authenticate(user=self.cliente)
        self.empresa = make_empresa()
        self.ruta = make_ruta(self.empresa)

    def test_carrito_vacio(self):
        res = self.client.get('/api/clientes/carrito/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['cantidad'], 0)

    def test_agregar_item_transporte(self):
        res = self.client.post('/api/clientes/carrito/', {
            'tipo': 'TRANSPORTE',
            'ruta': self.ruta.id,
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(CarritoItem.objects.filter(cliente=self.cliente).count(), 1)

    def test_eliminar_item_carrito(self):
        item = CarritoItem.objects.create(
            cliente=self.cliente,
            tipo='TRANSPORTE',
            ruta=self.ruta,
        )
        res = self.client.delete(f'/api/clientes/carrito/{item.id}/')
        self.assertEqual(res.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(CarritoItem.objects.filter(cliente=self.cliente).count(), 0)

    def test_limpiar_carrito(self):
        CarritoItem.objects.create(cliente=self.cliente, tipo='TRANSPORTE', ruta=self.ruta)
        res = self.client.delete('/api/clientes/carrito/limpiar/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(CarritoItem.objects.filter(cliente=self.cliente).count(), 0)

    def test_agregar_ruta_suspendida_falla(self):
        ruta_suspendida = make_ruta(self.empresa, estado='SUSPENDIDA')
        res = self.client.post('/api/clientes/carrito/', {
            'tipo': 'TRANSPORTE',
            'ruta': ruta_suspendida.id,
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)


# ─────────────────────────────────────────────
#  Endpoints — Transporte
# ─────────────────────────────────────────────

class TransporteAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.cliente = make_user('trans@test.com')
        self.client.force_authenticate(user=self.cliente)
        self.empresa = make_empresa()
        self.ruta = make_ruta(self.empresa)

    def test_listar_rutas_activas(self):
        res = self.client.get('/api/clientes/transporte/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data), 1)

    def test_filtrar_por_destino(self):
        res = self.client.get('/api/clientes/transporte/?destino=Quetzaltenango')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data), 1)

    def test_filtrar_destino_inexistente(self):
        res = self.client.get('/api/clientes/transporte/?destino=Timbuktu')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data), 0)

    def test_detalle_ruta(self):
        res = self.client.get(f'/api/clientes/transporte/{self.ruta.id}/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['origen'], 'Guatemala')

    def test_detalle_ruta_inexistente(self):
        res = self.client.get('/api/clientes/transporte/9999/')
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)


# ─────────────────────────────────────────────
#  Endpoints — Cancelación
# ─────────────────────────────────────────────

class CancelacionReservacionTest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.cliente = make_user('cancel@test.com')
        self.client.force_authenticate(user=self.cliente)
        self.empresa = make_empresa()

    def test_cancelar_con_tiempo_suficiente(self):
        ruta = make_ruta(self.empresa, horas_desde_ahora=48)
        reservacion = ReservacionTransporte.objects.create(
            cliente=self.cliente, ruta=ruta, precio_pagado=250
        )
        res = self.client.patch(
            f'/api/clientes/transporte/reservaciones/{reservacion.id}/cancelar/',
            {'motivo': 'Ya no puedo viajar'},
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        reservacion.refresh_from_db()
        self.assertEqual(reservacion.estado, 'CANCELADO')

    def test_cancelar_con_menos_24h_falla(self):
        ruta = make_ruta(self.empresa, horas_desde_ahora=12)
        reservacion = ReservacionTransporte.objects.create(
            cliente=self.cliente, ruta=ruta, precio_pagado=250
        )
        res = self.client.patch(
            f'/api/clientes/transporte/reservaciones/{reservacion.id}/cancelar/',
            {},
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
