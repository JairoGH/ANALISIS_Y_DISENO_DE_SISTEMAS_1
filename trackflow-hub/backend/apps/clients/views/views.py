from rest_framework import status
from rest_framework.generics import (
    CreateAPIView,
    ListAPIView,
    RetrieveUpdateDestroyAPIView,
)
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.clients.models import PerfilCliente
from apps.clients.serializers import ClienteRegistroSerializer, PerfilClienteSerializer
from rest_framework.generics import RetrieveUpdateAPIView

from rest_framework.generics import RetrieveAPIView
from rest_framework.permissions import IsAuthenticated

from rest_framework.generics import ListAPIView
from apps.operators.models import Reservacion
from apps.operators.serializers import ReservacionSerializer

from apps.clients.services import obtener_servicios_envio_activos
from apps.clients.serializers import (
    ClienteServicioEnvioSerializer,
    ProgramarEnvioClienteSerializer,
)
from apps.operators.models import ServicioEnvio
from apps.operators.serializers import ReservacionSerializer
from apps.clients.serializers import CalificacionSerializer
from apps.clients.serializers import ClienteReporteSerializer
from apps.operators.models import ReporteOperador

class ClienteRegistro(CreateAPIView):
    serializer_class = ClienteRegistroSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        usuario = serializer.save()
        return Response(
            {
                "mensaje": "Registro creado exitosamente. Se envio un token de verificacion al correo.",
                "usuario": {
                    "id": usuario.id,
                    "email": usuario.email,
                    "rol": usuario.rol,
                },
                "perfil_id": usuario.perfil_cliente.id,
            },
            status=status.HTTP_201_CREATED,
        )


class PerfilClienteLista(ListAPIView):
    queryset = PerfilCliente.objects.select_related("usuario").all()
    serializer_class = PerfilClienteSerializer
    permission_classes = [AllowAny]


class PerfilClienteDetalle(RetrieveUpdateDestroyAPIView):
    queryset = PerfilCliente.objects.select_related("usuario").all()
    serializer_class = PerfilClienteSerializer
    permission_classes = [AllowAny]

    def perform_destroy(self, instance):
        instance.usuario.delete()


def es_cliente(user):
    return user.is_authenticated and getattr(user, "rol", None) == "CLIENTE"


class CatalogoServiciosEnvioClienteView(ListAPIView):
    serializer_class = ClienteServicioEnvioSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return obtener_servicios_envio_activos(self.request.query_params)

    def list(self, request, *args, **kwargs):
        if not es_cliente(request.user):
            return Response(
                {"error": "Solo clientes pueden consultar el catálogo de envíos."},
                status=status.HTTP_403_FORBIDDEN,
            )
        return super().list(request, *args, **kwargs)


class DetalleServicioEnvioClienteView(RetrieveAPIView):
    serializer_class = ClienteServicioEnvioSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return obtener_servicios_envio_activos(self.request.query_params)

    def retrieve(self, request, *args, **kwargs):
        if not es_cliente(request.user):
            return Response(
                {"error": "Solo clientes pueden ver el detalle de servicios."},
                status=status.HTTP_403_FORBIDDEN,
            )
        return super().retrieve(request, *args, **kwargs)


class ProgramarEnvioClienteView(CreateAPIView):
    serializer_class = ProgramarEnvioClienteSerializer
    permission_classes = [IsAuthenticated]

    def create(self, request, *args, **kwargs):
        if not es_cliente(request.user):
            return Response(
                {"error": "Solo clientes pueden programar envíos."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        reservacion = serializer.save()

        return Response(
            {
                "message": "Envío programado correctamente.",
                "reservacion": ReservacionSerializer(reservacion).data,
            },
            status=status.HTTP_201_CREATED,
        )


class MisEnviosClienteView(ListAPIView):
    serializer_class = ReservacionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Reservacion.objects.select_related(
            "servicio",
            "servicio__operador",
            "cliente",
        ).filter(
            cliente=self.request.user
        ).order_by("-fecha_creacion")

    def list(self, request, *args, **kwargs):
        if not es_cliente(request.user):
            return Response(
                {"error": "Solo clientes pueden consultar sus envíos."},
                status=status.HTTP_403_FORBIDDEN,
            )

        return super().list(request, *args, **kwargs)

class MiPerfilClienteView(RetrieveUpdateAPIView):
    serializer_class = PerfilClienteSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        # Obtenemos automáticamente el perfil del usuario logueado
        # garantizando que nadie acceda a datos de otros clientes.
        return self.request.user.perfil_cliente

    def perform_update(self, serializer):
        
        usuario_data = serializer.validated_data.get('usuario', {})
        if 'email' in usuario_data:
            usuario_data.pop('email')
        
        serializer.save()

class CrearCalificacionClienteView(CreateAPIView):
    serializer_class = CalificacionSerializer
    permission_classes = [IsAuthenticated]

    def create(self, request, *args, **kwargs):
        if not es_cliente(request.user):
            return Response(
                {"error": "Solo clientes pueden calificar servicios."},
                status=status.HTTP_403_FORBIDDEN,
            )
        
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        calificacion = serializer.save()
        
        return Response(
            {
                "mensaje": "¡Gracias por tu calificación!",
                "calificacion_id": calificacion.id
            },
            status=status.HTTP_201_CREATED,
        )
    
class CrearReporteClienteView(CreateAPIView):
    serializer_class = ClienteReporteSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):

        serializer.save()

class ListarReportesClienteView(ListAPIView):
    serializer_class = ClienteReporteSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ReporteOperador.objects.filter(
            cliente=self.request.user,
            origen=ReporteOperador.ORIGEN_CLIENTE
        ).order_by('-fecha_creacion')

    def list(self, request, *args, **kwargs):
        if getattr(request.user, "rol", None) != "CLIENTE":
            return Response(
                {"error": "Solo clientes pueden consultar sus reportes."},
                status=status.HTTP_403_FORBIDDEN,
            )
        return super().list(request, *args, **kwargs)