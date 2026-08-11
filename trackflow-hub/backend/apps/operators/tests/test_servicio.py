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


class OperadorUnitTests(TestCase):
    def setUp(self):
        self.operador = CustomUser.objects.create_user(
            email="operador.unit@test.com",
            password="Test12345!",
            nombre="Operador",
            apellido="Unitario",
            telefono="12345678",
            rol="OPERADOR",
            correo_verificado=True,
        )

        self.perfil = PerfilOperador.objects.create(
            usuario=self.operador,
            dpi_cui="1234567890123",
            telefono_respaldo="87654321",
            fotografia=SimpleUploadedFile(
                "perfil.jpg",
                b"fake-image",
                content_type="image/jpeg",
            ),
            zona_operacion="Guatemala",
            genero="MASCULINO",
            estado_revision="ACEPTADO",
        )

        self.cliente = CustomUser.objects.create_user(
            email="cliente.unit@test.com",
            password="Test12345!",
            nombre="Cliente",
            apellido="Unitario",
            telefono="22334455",
            rol="CLIENTE",
            correo_verificado=True,
        )

        self.servicio = ServicioEnvio.objects.create(
            operador=self.perfil,
            nombre="Servicio Express",
            descripcion="Entrega rapida",
            zona_cobertura="Guatemala",
            capacidad_carga_kg=Decimal("50.00"),
            precio=Decimal("100.00"),
        )

    def test_calculo_ganancia_operador_80_por_ciento(self):
        self.assertEqual(self.servicio.ganancia_operador, Decimal("80.00"))

    def test_calculo_ganancia_plataforma_20_por_ciento(self):
        self.assertEqual(self.servicio.ganancia_plataforma, Decimal("20.00"))

    def test_reservacion_rechaza_fecha_fin_menor_a_fecha_inicio(self):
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

    def test_reservacion_acepta_rango_de_fechas_valido(self):
        inicio = timezone.now() + timedelta(days=1)

        reservacion = Reservacion(
            servicio=self.servicio,
            cliente=self.cliente,
            fecha_inicio=inicio,
            fecha_fin=inicio + timedelta(hours=2),
            direccion_origen="Zona 1",
            direccion_destino="Zona 10",
        )

        try:
            reservacion.clean()
        except ValidationError:
            self.fail("La reservacion no deberia lanzar ValidationError con fechas validas.")

    def test_reporte_operador_estado_inicial_enviado(self):
        reporte = ReporteOperador.objects.create(
            operador=self.perfil,
            cliente=self.cliente,
            servicio=self.servicio,
            origen=ReporteOperador.ORIGEN_OPERADOR,
            motivo="Informacion falsa",
            descripcion="El cliente proporciono datos incorrectos.",
        )

        self.assertEqual(reporte.estado, "ENVIADO")

    def test_solicitud_cambio_perfil_estado_inicial_pendiente(self):
        solicitud = SolicitudCambioPerfilOperador.objects.create(
            operador=self.perfil,
            datos_solicitados={"zona_operacion": "Mixco"},
            motivo="Ampliacion de cobertura",
        )

        self.assertEqual(solicitud.estado, "PENDIENTE")