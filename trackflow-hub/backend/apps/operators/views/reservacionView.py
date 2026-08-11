from rest_framework.generics import ListAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.operators.models import Reservacion
from apps.operators.serializers import (
    ReservacionCalendarioSerializer,
    ReservacionSerializer,
)


def obtener_perfil_operador(user):
    if not user.is_authenticated or getattr(user, "rol", None) != "OPERADOR":
        return None
    return getattr(user, "perfil_operador", None)


class ReservacionesOperadorView(ListAPIView):
    serializer_class = ReservacionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        perfil = obtener_perfil_operador(self.request.user)
        if not perfil:
            return Reservacion.objects.none()

        queryset = Reservacion.objects.select_related(
            "servicio",
            "cliente",
        ).filter(servicio__operador=perfil)

        servicio_id = self.request.query_params.get("servicio_id")
        if servicio_id:
            queryset = queryset.filter(servicio_id=servicio_id)

        estado = self.request.query_params.get("estado")
        if estado:
            queryset = queryset.filter(estado=estado)

        return queryset.order_by("fecha_inicio")

    def list(self, request, *args, **kwargs):
        if not obtener_perfil_operador(request.user):
            return Response({"error": "Solo operadores pueden consultar reservaciones."}, status=403)
        return super().list(request, *args, **kwargs)


class ReservacionesCalendarioOperadorView(ListAPIView):
    serializer_class = ReservacionCalendarioSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        perfil = obtener_perfil_operador(self.request.user)
        if not perfil:
            return Reservacion.objects.none()

        queryset = Reservacion.objects.select_related(
            "servicio",
            "cliente",
        ).filter(servicio__operador=perfil)

        servicio_id = self.request.query_params.get("servicio_id")
        if servicio_id:
            queryset = queryset.filter(servicio_id=servicio_id)

        fecha_inicio = self.request.query_params.get("fecha_inicio")
        fecha_fin = self.request.query_params.get("fecha_fin")
        if fecha_inicio:
            queryset = queryset.filter(fecha_fin__date__gte=fecha_inicio)
        if fecha_fin:
            queryset = queryset.filter(fecha_inicio__date__lte=fecha_fin)

        return queryset.order_by("fecha_inicio")

    def list(self, request, *args, **kwargs):
        if not obtener_perfil_operador(request.user):
            return Response({"error": "Solo operadores pueden consultar el calendario."}, status=403)
        return super().list(request, *args, **kwargs)

class MarcarEnvioEntregadoView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        perfil = obtener_perfil_operador(request.user)
        if not perfil:
            return Response(
                {"error": "Solo los operadores pueden actualizar el estado."}, 
                status=403
            )
        
        try:
            reservacion = Reservacion.objects.get(id=pk, servicio__operador=perfil)
            reservacion.estado = 'ENTREGADO'
            reservacion.save()
            return Response({"mensaje": "El servicio ha sido marcado como entregado exitosamente."})
        except Reservacion.DoesNotExist:
            return Response(
                {"error": "Reservación no encontrada o no te pertenece."}, 
                status=404
            )