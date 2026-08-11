from rest_framework.generics import ListCreateAPIView, ListAPIView
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.operators.models import ReporteOperador
from apps.operators.serializers import (
    CrearReporteOperadorSerializer,
    ReporteOperadorSerializer,
)
from apps.operators.views.reservacionView import obtener_perfil_operador
from apps.notifications.services import notificar_reporte_operador


class CrearReporteOperadorView(ListCreateAPIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_serializer_class(self):
        if self.request.method == "POST":
            return CrearReporteOperadorSerializer
        return ReporteOperadorSerializer

    def get_queryset(self):
        perfil = obtener_perfil_operador(self.request.user)
        if not perfil:
            return ReporteOperador.objects.none()

        return ReporteOperador.objects.select_related(
            "operador",
            "operador__usuario",
            "cliente",
            "servicio",
        ).filter(
            operador=perfil,
            origen=ReporteOperador.ORIGEN_OPERADOR,
        ).order_by("-fecha_creacion")

    def create(self, request, *args, **kwargs):
        if not obtener_perfil_operador(request.user):
            return Response({"error": "Solo operadores pueden crear reportes."}, status=403)

        response = super().create(request, *args, **kwargs)
        try:
            perfil = obtener_perfil_operador(request.user)
            detalle = request.data.get('descripcion') or request.data.get('motivo') or 'Sin detalle'
            notificar_reporte_operador(request.user, detalle)
        except Exception:
            pass  # No bloquear la respuesta si la notificación falla

        return response

    def list(self, request, *args, **kwargs):
        if not obtener_perfil_operador(request.user):
            return Response({"error": "Solo operadores pueden consultar reportes realizados."}, status=403)
        return super().list(request, *args, **kwargs)


class ReportesRecibidosOperadorView(ListAPIView):
    serializer_class = ReporteOperadorSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        perfil = obtener_perfil_operador(self.request.user)
        if not perfil:
            return ReporteOperador.objects.none()

        return ReporteOperador.objects.select_related(
            "operador",
            "operador__usuario",
            "cliente",
            "servicio",
        ).filter(
            operador=perfil,
            origen=ReporteOperador.ORIGEN_CLIENTE,
        ).order_by("-fecha_creacion")

    def list(self, request, *args, **kwargs):
        if not obtener_perfil_operador(request.user):
            return Response({"error": "Solo operadores pueden consultar reportes recibidos."}, status=403)
        return super().list(request, *args, **kwargs)
