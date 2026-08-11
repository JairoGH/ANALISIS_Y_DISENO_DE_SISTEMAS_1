from datetime import timedelta
from decimal import Decimal

from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from django.utils import timezone

from apps.operators.models import (
    PerfilOperador,
    ReporteOperador,
    Reservacion,
    ServicioEnvio,
    SolicitudCambioPerfilOperador,
)
from apps.users.models import CustomUser


class OperadorNuevosModelosTests(TestCase):
    def setUp(self):
        self.operador = CustomUser.objects.create_user(
            email="operador.model@test.com",
            password="Test12345!",
            nombre="Operador",
            apellido="Modelo",
            telefono="12345678",
            rol="OPERADOR",
            correo_verificado=True,
        )
        self.perfil = PerfilOperador.objects.create(
            usuario=self.operador,
            dpi_cui="1234567890123",
            telefono_respaldo="87654321",
            fotografia=SimpleUploadedFile("perfil.jpg", b"foto", content_type="image/jpeg"),
            zona_operacion="Guatemala",
            genero="MASCULINO",
            estado_revision="ACEPTADO",
        )
        self.cliente = CustomUser.objects.create_user(
            email="cliente.model@test.com",
            password="Test12345!",
            nombre="Cliente",
            apellido="Modelo",
            telefono="22334455",
            rol="CLIENTE",
            correo_verificado=True,
        )
        self.servicio = ServicioEnvio.objects.create(
            operador=self.perfil,
            nombre="Servicio calendario",
            descripcion="Entrega programada",
            zona_cobertura="Guatemala",
            capacidad_carga_kg=Decimal("25.00"),
            precio=Decimal("75.00"),
        )

    def test_reservacion_rechaza_rango_fecha_invalido(self):
        inicio = timezone.now() + timedelta(days=1)
        reservacion = Reservacion(
            servicio=self.servicio,
            cliente=self.cliente,
            fecha_inicio=inicio,
            fecha_fin=inicio - timedelta(hours=1),
            direccion_origen="Zona 1",
            direccion_destino="Zona 10",
        )

        with self.assertRaises(ValidationError):
            reservacion.clean()

    def test_reporte_operador_inicia_en_estado_enviado(self):
        reporte = ReporteOperador.objects.create(
            operador=self.perfil,
            cliente=self.cliente,
            servicio=self.servicio,
            origen=ReporteOperador.ORIGEN_OPERADOR,
            motivo="Informacion falsa",
            descripcion="El cliente proporciono un destino incorrecto.",
        )

        self.assertEqual(reporte.estado, "ENVIADO")

    def test_solicitud_cambio_perfil_inicia_pendiente(self):
        solicitud = SolicitudCambioPerfilOperador.objects.create(
            operador=self.perfil,
            datos_solicitados={"zona_operacion": "Mixco"},
            motivo="Actualizacion de cobertura",
        )

        self.assertEqual(solicitud.estado, "PENDIENTE")
