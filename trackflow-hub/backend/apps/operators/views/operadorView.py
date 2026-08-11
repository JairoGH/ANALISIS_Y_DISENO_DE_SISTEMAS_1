from rest_framework import status
from rest_framework.generics import CreateAPIView, ListAPIView, RetrieveUpdateDestroyAPIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils.crypto import get_random_string

from apps.operators.models import PerfilOperador
from apps.operators.serializers import OperadorRegistroSerializer, PerfilOperadorSerializer
from apps.users.services import enviar_correo_operador_rechazado, enviar_correo_password_temporal
from apps.notifications.services import crear_notificacion

def es_administrador(user):
    return user.is_authenticated and (user.is_staff or getattr(user, "rol", None) == "ADMIN")


class OperadorRegistro(CreateAPIView):
    serializer_class = OperadorRegistroSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        usuario = serializer.save()
        return Response({
            'mensaje': 'Solicitud registrada exitosamente. El administrador revisara la informacion.',
            'usuario': {
                'id': usuario.id,
                'email': usuario.email,
                'rol': usuario.rol,
            },
            'perfil_id': usuario.perfil_operador.id,
        }, status=status.HTTP_201_CREATED)


class PerfilOperadorLista(ListAPIView):
    serializer_class = PerfilOperadorSerializer

    def get_queryset(self):
        return PerfilOperador.objects.select_related('usuario').filter(estado_revision='PENDIENTE')

    def list(self, request, *args, **kwargs):
        if not es_administrador(request.user):
            return Response({"error": "No autorizado."}, status=status.HTTP_403_FORBIDDEN)
        return super().list(request, *args, **kwargs)


class AceptarOperadorView(APIView):
    def post(self, request, pk):
        if not es_administrador(request.user):
            return Response({"error": "No autorizado."}, status=status.HTTP_403_FORBIDDEN)

        try:
            with transaction.atomic():
                perfil = get_object_or_404(
                    PerfilOperador.objects.select_for_update().select_related('usuario'),
                    pk=pk,
                )
                if perfil.estado_revision != 'PENDIENTE':
                    return Response({
                        "message": "La solicitud ya fue procesada.",
                        "operador": PerfilOperadorSerializer(perfil, context={"request": request}).data,
                    }, status=status.HTTP_200_OK)

                password_temporal = get_random_string(
                    10,
                    allowed_chars='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789',
                )

                perfil.estado_revision = 'ACEPTADO'
                perfil.save(update_fields=['estado_revision'])

                usuario = perfil.usuario
                usuario.set_password(password_temporal)
                usuario.correo_verificado = True
                usuario.debe_cambiar_password = True
                usuario.save(update_fields=['password', 'correo_verificado', 'debe_cambiar_password'])

                enviar_correo_password_temporal(usuario, password_temporal)
                crear_notificacion(
                    usuario,
                    'Tu cuenta de operador fue aprobada',
                    'Tu solicitud fue aprobada. Revisa tu correo para obtener tu contraseña temporal.',
                    tipo='APROBACION',
                )
        except Exception as exc:
            return Response({
                "error": "No se pudo enviar la contrasena temporal al operador.",
                "detail": str(exc),
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        return Response({
            "message": "Operador aceptado correctamente.",
            "operador": PerfilOperadorSerializer(perfil, context={"request": request}).data,
        }, status=status.HTTP_200_OK)


class RechazarOperadorView(APIView):
    def post(self, request, pk):
        if not es_administrador(request.user):
            return Response({"error": "No autorizado."}, status=status.HTTP_403_FORBIDDEN)

        try:
            with transaction.atomic():
                perfil = get_object_or_404(
                    PerfilOperador.objects.select_for_update().select_related('usuario'),
                    pk=pk,
                )
                if perfil.estado_revision != 'PENDIENTE':
                    return Response({
                        "message": "La solicitud ya fue procesada.",
                        "operador": PerfilOperadorSerializer(perfil, context={"request": request}).data,
                    }, status=status.HTTP_200_OK)

                perfil.estado_revision = 'RECHAZADO'
                perfil.save(update_fields=['estado_revision'])
                enviar_correo_operador_rechazado(perfil.usuario)
                crear_notificacion(
                    perfil.usuario,
                    'Tu solicitud de registro fue rechazada',
                    'Tu solicitud de operador logístico no fue aprobada. Contacta al administrador.',
                    tipo='RECHAZO',
                )
        except Exception as exc:
            return Response({
                "error": "No se pudo enviar la notificacion de rechazo al operador.",
                "detail": str(exc),
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        return Response({
            "message": "Operador rechazado correctamente.",
            "operador": PerfilOperadorSerializer(perfil, context={"request": request}).data,
        }, status=status.HTTP_200_OK)


class PerfilOperadorDetalle(RetrieveUpdateDestroyAPIView):
    queryset = PerfilOperador.objects.select_related('usuario').all()
    serializer_class = PerfilOperadorSerializer
    permission_classes = [AllowAny]

    def perform_destroy(self, instance):
        instance.usuario.delete()
