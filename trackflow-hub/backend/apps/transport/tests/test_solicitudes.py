from rest_framework.test import APITestCase
from rest_framework import status
from django.urls import reverse
from apps.users.models import CustomUser
from apps.transport.models import PerfilEmpresaTransporte, SolicitudCambioPerfilEmpresa

class SolicitudCambioPerfilEmpresaTests(APITestCase):
    def setUp(self):

        self.user = CustomUser.objects.create_user(
            email="empresa_test@trackflow.com",
            password="password123",
            nombre="Juan",
            apellido="Pérez",
            telefono="12345678",
            rol="EMPRESA"
        )

        self.perfil = PerfilEmpresaTransporte.objects.create(
            usuario=self.user,
            nombre_empresa="Transportes Pruebas S.A.",
            nit="123456-7",
            numero_licencia_operativa="LIC-001"
        )
        

        self.client.force_authenticate(user=self.user)

        self.url_solicitar = reverse("solicitar-cambio-perfil-empresa")
        self.url_listar = reverse("mis-solicitudes-cambio-perfil-empresa")

    def test_crear_solicitud_exitosa(self):
        payload = {
            "datos_solicitados": {
                "nombre_empresa": "Transportes Actualizados S.A.",
                "telefono": "87654321"
            },
            "motivo": "Actualización de razón social y teléfono"
        }
        
        response = self.client.post(self.url_solicitar, payload, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(SolicitudCambioPerfilEmpresa.objects.count(), 1)
        
        solicitud = SolicitudCambioPerfilEmpresa.objects.first()
        self.assertEqual(solicitud.estado, "PENDIENTE")
        self.assertEqual(solicitud.empresa, self.perfil)

    def test_rechazar_solicitud_con_campos_no_permitidos(self):
        payload = {
            "datos_solicitados": {
                "email": "hacker@dominio.com",
                "nit": "999999-9"
            },
            "motivo": "Intento de vulneración"
        }
        
        response = self.client.post(self.url_solicitar, payload, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(SolicitudCambioPerfilEmpresa.objects.count(), 0)
        self.assertIn("datos_solicitados", response.data)

    def test_listar_mis_solicitudes(self):

        SolicitudCambioPerfilEmpresa.objects.create(
            empresa=self.perfil,
            datos_solicitados={"numero_licencia_operativa": "LIC-999"},
            motivo="Renovación de licencia"
        )
        
        response = self.client.get(self.url_listar)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        datos = response.data.get('results', response.data) if isinstance(response.data, dict) else response.data
        self.assertEqual(len(datos), 1)
        self.assertEqual(datos[0]['motivo'], "Renovación de licencia")

    def test_solicitud_vacia_rechazada(self):
        payload = {
            "datos_solicitados": {},
            "motivo": "Quiero cambiar nada"
        }
        
        response = self.client.post(self.url_solicitar, payload, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(SolicitudCambioPerfilEmpresa.objects.count(), 0)