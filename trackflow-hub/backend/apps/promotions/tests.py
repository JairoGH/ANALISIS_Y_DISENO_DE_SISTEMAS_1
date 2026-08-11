from datetime import timedelta
from decimal import Decimal

from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from rest_framework.test import APITestCase
from rest_framework import status
from django.urls import reverse

from apps.operators.models import PerfilOperador, Reservacion, ServicioEnvio
from apps.promotions.models import Cupon
from apps.transport.models import Flota, PerfilEmpresaTransporte, Ruta
from apps.users.models import CustomUser
from apps.promotions.models import Cupon, HistorialCupon

class CuponesReportesTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.usuario = CustomUser.objects.create_user(
            email="operador.cupon@test.com",
            password="Test12345!",
            nombre="Operador",
            apellido="Cupon",
            telefono="12345678",
            rol="OPERADOR",
            correo_verificado=True,
        )
        self.perfil = PerfilOperador.objects.create(
            usuario=self.usuario,
            dpi_cui="1234567890123",
            fotografia="operadores/fotografias/test.jpg",
            zona_operacion="Guatemala",
            genero="MASCULINO",
            estado_revision="ACEPTADO",
        )
        self.cliente = CustomUser.objects.create_user(
            email="cliente.reporte@test.com",
            password="Test12345!",
            nombre="Cliente",
            apellido="Reporte",
            telefono="87654321",
            rol="CLIENTE",
            correo_verificado=True,
        )
        self.servicio = ServicioEnvio.objects.create(
            operador=self.perfil,
            nombre="Entrega Zona 10",
            descripcion="Servicio de prueba para reportes",
            zona_cobertura="Guatemala",
            capacidad_carga_kg=Decimal("40.00"),
            precio=Decimal("125.50"),
        )
        self.client.force_authenticate(self.usuario)

    def test_crear_cupon_descuento_invalido(self):
        hoy = timezone.localdate()
        response = self.client.post(
            "/api/promotions/cupones/",
            {
                "codigo": "MALO150",
                "descuento": 150,
                "fecha_inicio": hoy,
                "fecha_fin": hoy + timedelta(days=10),
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(Cupon.objects.count(), 0)

    def test_generar_pdf_ganancias(self):
        inicio = timezone.now() + timedelta(days=1)
        Reservacion.objects.create(
            servicio=self.servicio,
            cliente=self.cliente,
            fecha_inicio=inicio,
            fecha_fin=inicio + timedelta(hours=2),
            direccion_origen="Zona 1",
            direccion_destino="Zona 10",
            estado="ENTREGADO",
        )

        response = self.client.get("/api/promotions/reportes/operador/ganancias/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "application/pdf")
        self.assertTrue(response.content.startswith(b"%PDF"))
        self.assertGreater(len(response.content), 1800)

    def test_generar_pdf_empresa_rutas_con_datos(self):
        empresa_user = CustomUser.objects.create_user(
            email="empresa.reporte@test.com",
            password="Test12345!",
            nombre="Empresa",
            apellido="Reporte",
            telefono="55555555",
            rol="EMPRESA",
            correo_verificado=True,
        )
        empresa = PerfilEmpresaTransporte.objects.create(
            usuario=empresa_user,
            nombre_empresa="Transportes Reporte",
            nit="987654-3",
            numero_licencia_operativa="LIC-REP-001",
            estado_revision="ACEPTADO",
        )
        flota = Flota.objects.create(
            empresa=empresa,
            placa="P999REP",
            tipo_vehiculo="Camion",
            capacidad_carga_kg=Decimal("2500.00"),
        )
        Ruta.objects.create(
            empresa=empresa,
            flota=flota,
            origen="Guatemala",
            destino="Quetzaltenango",
            fecha_hora_salida=timezone.now() + timedelta(days=2),
            tiempo_estimado_horas=Decimal("4.50"),
            precio=Decimal("350.00"),
            estado="ACTIVA",
        )

        self.client.force_authenticate(empresa_user)
        response = self.client.get("/api/promotions/reportes/empresa/rutas/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "application/pdf")
        self.assertTrue(response.content.startswith(b"%PDF"))
        self.assertGreater(len(response.content), 1800)

class CanjearCuponTests(APITestCase):
    
    def setUp(self):
        # 1. Creamos un usuario de prueba con el rol de CLIENTE
        self.cliente = CustomUser.objects.create_user(
            email="mariana@test.com",
            password="password123",
            nombre="Mariana",
            apellido="Prueba",
            telefono="12345678",
            rol="CLIENTE"
        )
        
        # 2. Forzamos la autenticación para simular que el cliente inició sesión
        self.client.force_authenticate(user=self.cliente)

        # 3. Creamos un cupón válido y activo en la base de datos
        self.cupon = Cupon.objects.create(
            codigo="FINAL2026",
            descuento=15,
            fecha_inicio=timezone.localdate() - timedelta(days=1), # Válido desde ayer
            fecha_fin=timezone.localdate() + timedelta(days=5),    # Válido por 5 días más
            tipo_emisor=Cupon.TIPO_EMISOR_OPERADOR,
            emisor_id=1,
            activo=True
        )

        self.url = reverse('cupon-canjear')

    def test_canjear_cupon_exitoso(self):

        data = {"codigo": "FINAL2026"}
        response = self.client.post(self.url, data, format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.assertIn("descuento", response.data)

        self.assertEqual(HistorialCupon.objects.count(), 1)

    def test_canjear_cupon_duplicado_falla(self):

        HistorialCupon.objects.create(cupon=self.cupon, cliente=self.cliente)

        data = {"codigo": "FINAL2026"}
        response = self.client.post(self.url, data, format='json')

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data["error"], "Ya has canjeado este cupón anteriormente.")

        self.assertEqual(HistorialCupon.objects.count(), 1)