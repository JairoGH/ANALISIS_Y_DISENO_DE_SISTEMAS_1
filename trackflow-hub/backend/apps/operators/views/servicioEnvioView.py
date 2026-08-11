from rest_framework import status
from rest_framework.generics import (
    CreateAPIView,
    ListAPIView,
    RetrieveUpdateDestroyAPIView,
)
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from django.shortcuts import get_object_or_404

from apps.operators.models import ServicioEnvio, FotoServicio, Calificacion
from apps.operators.serializers import (
    ServicioEnvioSerializer,
    FotoServicioSerializer,
    CalificacionSerializer,
    ResponderCalificacionSerializer,
)


class ServicioEnvioListaCrearView(CreateAPIView, ListAPIView):
    serializer_class = ServicioEnvioSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        return ServicioEnvio.objects.filter(
            operador__usuario=self.request.user
        ).order_by("-fecha_creacion")

    def perform_create(self, serializer):
        perfil_operador = self.request.user.perfil_operador
        serializer.save(operador=perfil_operador)

    def create(self, request, *args, **kwargs):
        fotos = request.FILES.getlist("fotos")

        if len(fotos) < 3:
            return Response(
                {"error": "Debe subir mínimo 3 fotografías del servicio."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        servicio = serializer.save(operador=request.user.perfil_operador)

        for foto in fotos:
            FotoServicio.objects.create(servicio=servicio, foto=foto)

        return Response(
            ServicioEnvioSerializer(servicio, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class ServicioEnvioDetalleView(RetrieveUpdateDestroyAPIView):
    serializer_class = ServicioEnvioSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        return ServicioEnvio.objects.filter(
            operador__usuario=self.request.user
        )


class ServicioEnvioSuspenderView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        servicio = get_object_or_404(
            ServicioEnvio,
            pk=pk,
            operador__usuario=request.user,
        )

        if servicio.estado == "ACTIVO":
            servicio.estado = "SUSPENDIDO"
            mensaje = "Servicio suspendido correctamente."
        else:
            servicio.estado = "ACTIVO"
            mensaje = "Servicio reactivado correctamente."

        servicio.save(update_fields=["estado"])

        return Response(
            {
                "message": mensaje,
                "estado": servicio.estado,
            },
            status=status.HTTP_200_OK,
        )


class ServicioEnvioFotosView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request, pk):
        servicio = get_object_or_404(
            ServicioEnvio,
            pk=pk,
            operador__usuario=request.user,
        )

        fotos = request.FILES.getlist("fotos")

        if not fotos:
            return Response(
                {"error": "Debe enviar al menos una fotografía."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        total_fotos = servicio.fotos.count() + len(fotos)

        if total_fotos < 3:
            return Response(
                {"error": "El servicio debe tener mínimo 3 fotografías."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        fotos_creadas = []

        for foto in fotos:
            foto_servicio = FotoServicio.objects.create(servicio=servicio, foto=foto)
            fotos_creadas.append(foto_servicio)

        serializer = FotoServicioSerializer(
            fotos_creadas,
            many=True,
            context={"request": request},
        )

        return Response(serializer.data, status=status.HTTP_201_CREATED)


class ServicioCalificacionesView(ListAPIView):
    serializer_class = CalificacionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        servicio = get_object_or_404(
            ServicioEnvio,
            pk=self.kwargs["pk"],
            operador__usuario=self.request.user,
        )

        return servicio.calificaciones.all().order_by("-fecha_creacion")


class ResponderCalificacionView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request, pk):
        calificacion = get_object_or_404(
            Calificacion,
            pk=pk,
            servicio__operador__usuario=request.user,
        )

        serializer = ResponderCalificacionSerializer(
            calificacion,
            data=request.data,
            partial=True,
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {
                "message": "Respuesta registrada correctamente.",
                "calificacion": CalificacionSerializer(calificacion).data,
            },
            status=status.HTTP_200_OK,
        )
    

class ServicioEnvioFotoEliminarView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, servicio_id, foto_id):
        servicio = get_object_or_404(
            ServicioEnvio,
            pk=servicio_id,
            operador__usuario=request.user,
        )

        foto = get_object_or_404(
            FotoServicio,
            pk=foto_id,
            servicio=servicio,
        )

        if servicio.fotos.count() <= 3:
            return Response(
                {"error": "El servicio debe conservar mínimo 3 fotografías."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        foto.delete()

        return Response(
            {"message": "Fotografía eliminada correctamente."},
            status=status.HTTP_200_OK,
        )