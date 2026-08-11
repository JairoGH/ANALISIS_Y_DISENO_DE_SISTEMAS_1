from datetime import timedelta
from decimal import Decimal

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from apps.operators.models import PerfilOperador, Reservacion, ServicioEnvio
from apps.users.models import CustomUser


class ClienteEnviosTests(TestCase):
    def setUp(self):
        self.client = APIClient()

        self.operador_user = CustomUser.objects.create_user(
            email="operador.s3@test.com",
            password="Test12345!",
            nombre="Operador",
            apellido="Sprint3",
            telefono="12345678",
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

        self.cliente_user = CustomUser.objects.create_user(
            email="cliente.s3@test.com",
            password="Test12345!",
            nombre="Cliente",
            apellido="Sprint3",
            telefono="22334455",
            rol="CLIENTE",
            correo_verificado=True,
        )

        self.servicio_activo = ServicioEnvio.objects.create(
            operador=self.perfil_operador,
            nombre="Servicio Express Cliente",
            descripcion="Servicio disponible para clientes",
            zona_cobertura="Guatemala",
            capacidad_carga_kg=Decimal("50.00"),
            precio=Decimal("100.00"),
            estado="ACTIVO",
        )

        self.servicio_suspendido = ServicioEnvio.objects.create(
            operador=self.perfil_operador,
            nombre="Servicio Suspendido",
            descripcion="No debe aparecer al cliente",
            zona_cobertura="Mixco",
            capacidad_carga_kg=Decimal("30.00"),
            precio=Decimal("80.00"),
            estado="SUSPENDIDO",
        )

        self.client.force_authenticate(user=self.cliente_user)

    def test_cliente_lista_solo_servicios_activos(self):
        response = self.client.get("/api/usuarios/registro/cliente/servicios-envio/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["nombre"], "Servicio Express Cliente")

    def test_cliente_filtra_servicios_por_zona(self):
        response = self.client.get(
            "/api/usuarios/registro/cliente/servicios-envio/",
            {"zona": "Guatemala"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["zona_cobertura"], "Guatemala")

    def test_cliente_consulta_detalle_servicio(self):
        response = self.client.get(
            f"/api/usuarios/registro/cliente/servicios-envio/{self.servicio_activo.id}/"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["id"], self.servicio_activo.id)
        self.assertEqual(response.data["nombre"], "Servicio Express Cliente")

    def test_cliente_programa_envio_con_24_horas_anticipacion(self):
        inicio = timezone.now() + timedelta(days=2)

        response = self.client.post(
            "/api/usuarios/registro/cliente/reservaciones-envio/",
            {
                "servicio": self.servicio_activo.id,
                "fecha_inicio": inicio.isoformat(),
                "fecha_fin": (inicio + timedelta(hours=2)).isoformat(),
                "direccion_origen": "Zona 1",
                "direccion_destino": "Zona 10",
                "notas": "Entregar con cuidado",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(Reservacion.objects.count(), 1)
        self.assertEqual(Reservacion.objects.first().cliente, self.cliente_user)

    def test_cliente_no_puede_programar_envio_menor_a_24_horas(self):
        inicio = timezone.now() + timedelta(hours=2)

        response = self.client.post(
            "/api/usuarios/registro/cliente/reservaciones-envio/",
            {
                "servicio": self.servicio_activo.id,
                "fecha_inicio": inicio.isoformat(),
                "fecha_fin": (inicio + timedelta(hours=2)).isoformat(),
                "direccion_origen": "Zona 1",
                "direccion_destino": "Zona 10",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(Reservacion.objects.count(), 0)

    def test_cliente_no_puede_programar_envio_con_traslape(self):
        inicio = timezone.now() + timedelta(days=2)

        Reservacion.objects.create(
            servicio=self.servicio_activo,
            cliente=self.cliente_user,
            fecha_inicio=inicio,
            fecha_fin=inicio + timedelta(hours=2),
            direccion_origen="Zona 1",
            direccion_destino="Zona 10",
        )

        response = self.client.post(
            "/api/usuarios/registro/cliente/reservaciones-envio/",
            {
                "servicio": self.servicio_activo.id,
                "fecha_inicio": (inicio + timedelta(minutes=30)).isoformat(),
                "fecha_fin": (inicio + timedelta(hours=3)).isoformat(),
                "direccion_origen": "Zona 5",
                "direccion_destino": "Zona 15",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(Reservacion.objects.count(), 1)


    def test_cliente_puede_listar_sus_envios(self):
        inicio = timezone.now() + timedelta(days=2)

        Reservacion.objects.create(
            servicio=self.servicio_activo,
            cliente=self.cliente_user,
            fecha_inicio=inicio,
            fecha_fin=inicio + timedelta(hours=2),
            direccion_origen="Zona 1",
            direccion_destino="Zona 10",
        )

        response = self.client.get(
            "/api/usuarios/registro/cliente/mis-envios/"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["direccion_destino"], "Zona 10")

    def test_cliente_no_ve_envios_de_otros_clientes(self):
        otro_cliente = CustomUser.objects.create_user(
            email="otro.cliente@test.com",
            password="Test12345!",
            nombre="Otro",
            apellido="Cliente",
            telefono="99887766",
            rol="CLIENTE",
            correo_verificado=True,
        )

        inicio = timezone.now() + timedelta(days=2)

        Reservacion.objects.create(
            servicio=self.servicio_activo,
            cliente=otro_cliente,
            fecha_inicio=inicio,
            fecha_fin=inicio + timedelta(hours=2),
            direccion_origen="Zona 2",
            direccion_destino="Zona 15",
        )

        response = self.client.get(
            "/api/usuarios/registro/cliente/mis-envios/"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 0)