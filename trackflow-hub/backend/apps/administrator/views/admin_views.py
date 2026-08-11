from rest_framework import status
from rest_framework.authentication import BasicAuthentication
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.authentication import JWTAuthentication

from apps.administrator.serializers import AdminCreationSerializer
from rest_framework.generics import ListAPIView

from apps.administrator.serializers import AdminReservacionEnvioSerializer
from apps.operators.models import Reservacion


class CreateAdminView(APIView):
    authentication_classes = [BasicAuthentication, JWTAuthentication]

    def post(self, request):
        es_admin = (
            request.user.is_staff or getattr(request.user, "rol", None) == "ADMIN"
        )

        if not request.user.is_authenticated or not es_admin:
            return Response(
                {"error": "No autorizado."}, status=status.HTTP_403_FORBIDDEN
            )

        serializer = AdminCreationSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "Administrador creado exitosamente."},
                status=status.HTTP_201_CREATED,
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AdminEnviosOperadorDestinoView(ListAPIView):
    serializer_class = AdminReservacionEnvioSerializer
    authentication_classes = [BasicAuthentication, JWTAuthentication]

    def get_queryset(self):
        queryset = (
            Reservacion.objects.select_related(
                "servicio",
                "servicio__operador",
                "servicio__operador__usuario",
                "cliente",
            )
            .all()
            .order_by("-fecha_creacion")
        )

        operador = self.request.query_params.get("operador")
        destino = self.request.query_params.get("destino")

        if operador:
            queryset = (
                queryset.filter(servicio__operador__usuario__nombre__icontains=operador)
                | queryset.filter(
                    servicio__operador__usuario__apellido__icontains=operador
                )
                | queryset.filter(
                    servicio__operador__usuario__email__icontains=operador
                )
            )

        if destino:
            queryset = queryset.filter(direccion_destino__icontains=destino)

        return queryset

    def list(self, request, *args, **kwargs):
        es_admin = request.user.is_authenticated and (
            request.user.is_staff or getattr(request.user, "rol", None) == "ADMIN"
        )

        if not es_admin:
            return Response(
                {"error": "No autorizado."}, status=status.HTTP_403_FORBIDDEN
            )

        return super().list(request, *args, **kwargs)
