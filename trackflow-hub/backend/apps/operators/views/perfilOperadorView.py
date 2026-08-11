from rest_framework.generics import CreateAPIView, ListAPIView, RetrieveAPIView
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.operators.models import SolicitudCambioPerfilOperador
from apps.operators.serializers import (
    CrearSolicitudCambioPerfilOperadorSerializer,
    PerfilOperadorSerializer,
    SolicitudCambioPerfilOperadorSerializer,
)
from apps.operators.views.reservacionView import obtener_perfil_operador
from apps.notifications.services import crear_notificacion


class SolicitarCambioPerfilOperadorView(CreateAPIView):
    serializer_class = CrearSolicitudCambioPerfilOperadorSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def create(self, request, *args, **kwargs):
        if not obtener_perfil_operador(request.user):
            return Response({"error": "Solo operadores pueden solicitar cambios de perfil."}, status=403)

        response = super().create(request, *args, **kwargs)

        # notificar al operador que su solicitud está en revisión
        try:
            crear_notificacion(
                request.user,
                'Solicitud de cambio de perfil enviada',
                'Tu solicitud fue recibida y está pendiente de revisión por el administrador.',
                tipo='PERFIL',
            )
        except Exception:
            pass

        return response


class MiPerfilOperadorView(RetrieveAPIView):
    serializer_class = PerfilOperadorSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user.perfil_operador

    def retrieve(self, request, *args, **kwargs):
        if not obtener_perfil_operador(request.user):
            return Response({"error": "Solo operadores pueden consultar su perfil."}, status=403)
        return super().retrieve(request, *args, **kwargs)


class MisSolicitudesCambioPerfilOperadorView(ListAPIView):
    serializer_class = SolicitudCambioPerfilOperadorSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        perfil = obtener_perfil_operador(self.request.user)
        if not perfil:
            return SolicitudCambioPerfilOperador.objects.none()

        return SolicitudCambioPerfilOperador.objects.filter(operador=perfil).order_by(
            "-fecha_creacion"
        )

    def list(self, request, *args, **kwargs):
        if not obtener_perfil_operador(request.user):
            return Response({"error": "Solo operadores pueden consultar sus solicitudes."}, status=403)
        return super().list(request, *args, **kwargs)
