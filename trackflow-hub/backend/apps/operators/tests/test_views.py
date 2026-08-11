from datetime import timedelta
from decimal import Decimal

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from apps.operators.models import (
    PerfilOperador,
    ReporteOperador,
    Reservacion,
    ServicioEnvio,
    SolicitudCambioPerfilOperador,
)
from apps.users.models import CustomUser


class OperadorNuevosEndpointsTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.operador = CustomUser.objects.create_user(
            email="operador.view@test.com",
            password="Test12345!",
            nombre="Operador",
            apellido="Vista",
            telefono="12345678",
            rol="OPERADOR",
            correo_verificado=True,
        )
        self.perfil = PerfilOperador.objects.create(
            usuario=self.operador,
            dpi_cui="2234567890123",
            telefono_respaldo="87654321",
            fotografia=SimpleUploadedFile("perfil.jpg", b"foto", content_type="image/jpeg"),
            zona_operacion="Guatemala",
            genero="MASCULINO",
            estado_revision="ACEPTADO",
        )
        self.cliente_usuario = CustomUser.objects.create_user(
            email="cliente.view@test.com",
            password="Test12345!",
            nombre="Cliente",
            apellido="Vista",
            telefono="22334455",
            rol="CLIENTE",
            correo_verificado=True,
        )
        self.servicio = ServicioEnvio.objects.create(
            operador=self.perfil,
            nombre="Servicio API",
            descripcion="Entrega programada",
            zona_cobertura="Guatemala",
            capacidad_carga_kg=Decimal("25.00"),
            precio=Decimal("75.00"),
        )
        self.client.force_authenticate(user=self.operador)

    def test_listar_reservaciones_operador(self):
        inicio = timezone.now() + timedelta(days=2)
        Reservacion.objects.create(
            servicio=self.servicio,
            cliente=self.cliente_usuario,
            fecha_inicio=inicio,
            fecha_fin=inicio + timedelta(hours=2),
            direccion_origen="Zona 1",
            direccion_destino="Zona 10",
        )

        response = self.client.get("/api/operadores/reservaciones/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["servicio"], self.servicio.id)

    def test_calendario_filtra_por_servicio(self):
        inicio = timezone.now() + timedelta(days=2)
        Reservacion.objects.create(
            servicio=self.servicio,
            cliente=self.cliente_usuario,
            fecha_inicio=inicio,
            fecha_fin=inicio + timedelta(hours=2),
            direccion_origen="Zona 1",
            direccion_destino="Zona 10",
        )

        response = self.client.get(
            "/api/operadores/reservaciones/calendario/",
            {"servicio_id": self.servicio.id},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data[0]["servicio_id"], self.servicio.id)
        self.assertIn("start", response.data[0])
        self.assertIn("end", response.data[0])

    def test_crear_reporte_sin_adjunto_exitoso(self):
        response = self.client.post(
            "/api/operadores/reportes/",
            {
                "cliente": self.cliente_usuario.id,
                "servicio": self.servicio.id,
                "motivo": "Informacion falsa",
                "descripcion": "El cliente proporciono datos incorrectos.",
            },
            format="multipart",
        )

        reporte = ReporteOperador.objects.first()

        self.assertEqual(response.status_code, 201)
        self.assertEqual(ReporteOperador.objects.count(), 1)
        self.assertEqual(reporte.origen, ReporteOperador.ORIGEN_OPERADOR)
        self.assertFalse(reporte.evidencia)

    def test_crear_reporte_con_adjunto_exitoso(self):
        evidencia = SimpleUploadedFile(
            "evidencia.jpg",
            b"contenido",
            content_type="image/jpeg",
        )

        response = self.client.post(
            "/api/operadores/reportes/",
            {
                "cliente": self.cliente_usuario.id,
                "servicio": self.servicio.id,
                "motivo": "Informacion falsa",
                "descripcion": "El cliente proporciono datos incorrectos.",
                "evidencia": evidencia,
            },
            format="multipart",
        )

        reporte = ReporteOperador.objects.first()

        self.assertEqual(response.status_code, 201)
        self.assertEqual(ReporteOperador.objects.count(), 1)
        self.assertEqual(reporte.origen, ReporteOperador.ORIGEN_OPERADOR)
        self.assertTrue(reporte.evidencia)

    def test_listar_reportes_recibidos(self):
        ReporteOperador.objects.create(
            operador=self.perfil,
            cliente=self.cliente_usuario,
            servicio=self.servicio,
            origen=ReporteOperador.ORIGEN_CLIENTE,
            motivo="Retraso",
            descripcion="El operador llego tarde.",
        )

        response = self.client.get("/api/operadores/reportes/recibidos/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["origen"], ReporteOperador.ORIGEN_CLIENTE)

    def test_listar_reportes_realizados(self):
        ReporteOperador.objects.create(
            operador=self.perfil,
            cliente=self.cliente_usuario,
            servicio=self.servicio,
            origen=ReporteOperador.ORIGEN_OPERADOR,
            motivo="Informacion falsa",
            descripcion="El cliente proporciono datos incorrectos.",
        )

        response = self.client.get("/api/operadores/reportes/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["origen"], ReporteOperador.ORIGEN_OPERADOR)

    def test_solicitar_cambio_perfil(self):
        response = self.client.post(
            "/api/operadores/perfil/solicitar-cambio/",
            {
                "datos_solicitados": {"zona_operacion": "Mixco"},
                "motivo": "Ampliacion de cobertura",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(SolicitudCambioPerfilOperador.objects.count(), 1)

    def test_ver_mis_solicitudes_cambio_perfil(self):
        SolicitudCambioPerfilOperador.objects.create(
            operador=self.perfil,
            datos_solicitados={"telefono_respaldo": "55555555"},
            motivo="Cambio de numero",
        )

        response = self.client.get("/api/operadores/perfil/mis-solicitudes/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["estado"], "PENDIENTE")
