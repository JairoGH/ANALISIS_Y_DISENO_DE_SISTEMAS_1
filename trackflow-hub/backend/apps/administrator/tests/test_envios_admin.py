from datetime import timedelta
from decimal import Decimal

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from apps.operators.models import PerfilOperador, Reservacion, ServicioEnvio
from apps.users.models import CustomUser


class AdminEnviosTests(TestCase):
    def setUp(self):
        self.client = APIClient()

        self.admin = CustomUser.objects.create_user(
            email="admin@test.com",
            password="Admin123!",
            nombre="Admin",
            apellido="Sistema",
            telefono="11111111",
            rol="ADMIN",
            correo_verificado=True,
            is_staff=True,
        )

        self.operador_user = CustomUser.objects.create_user(
            email="operador@test.com",
            password="Test123!",
            nombre="Juan",
            apellido="Perez",
            telefono="22222222",
            rol="OPERADOR",
            correo_verificado=True,
        )

        self.perfil_operador = PerfilOperador.objects.create(
            usuario=self.operador_user,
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
            email="cliente@test.com",
            password="Test123!",
            nombre="Cliente",
            apellido="Prueba",
            telefono="33333333",
            rol="CLIENTE",
            correo_verificado=True,
        )

        self.servicio = ServicioEnvio.objects.create(
            operador=self.perfil_operador,
            nombre="Servicio Admin Test",
            descripcion="Servicio para pruebas",
            zona_cobertura="Guatemala",
            capacidad_carga_kg=Decimal("50.00"),
            precio=Decimal("100.00"),
        )

        inicio = timezone.now() + timedelta(days=2)

        self.reservacion = Reservacion.objects.create(
            servicio=self.servicio,
            cliente=self.cliente,
            fecha_inicio=inicio,
            fecha_fin=inicio + timedelta(hours=2),
            direccion_origen="Zona 1",
            direccion_destino="Antigua Guatemala",
        )

    def test_admin_puede_listar_envios(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.get("/api/administrator/envios-operador-destino/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

    def test_admin_filtra_por_operador(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.get(
            "/api/administrator/envios-operador-destino/",
            {"operador": "Juan"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

    def test_admin_filtra_por_destino(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.get(
            "/api/administrator/envios-operador-destino/",
            {"destino": "Antigua"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

    def test_usuario_no_admin_no_puede_consultar_envios(self):
        self.client.force_authenticate(user=self.cliente)

        response = self.client.get("/api/administrator/envios-operador-destino/")

        self.assertEqual(response.status_code, 403)