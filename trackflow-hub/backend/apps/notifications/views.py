from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from .models import Notification, Attachment
from .serializers import (
    NotificationSerializer,
    NotificationCreateSerializer,
    AttachmentSerializer,
)
from .services import guardar_adjunto


class NotificationListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """GET /api/notificaciones/ — Lista notificaciones del usuario autenticado."""
        notificaciones = Notification.objects.filter(usuario=request.user)
        serializer = NotificationSerializer(notificaciones, many=True)
        return Response(serializer.data)

    def post(self, request):
        """
        POST /api/notificaciones/ — Crea una notificación.
        Solo administradores pueden crear notificaciones para otros usuarios.
        Los demás roles solo pueden crear notificaciones para sí mismos.
        """
        data = request.data.copy()

        # Si no es admin, forzar que sea para el usuario autenticado
        if getattr(request.user, 'rol', None) != 'ADMIN':
            data['usuario'] = request.user.id

        serializer = NotificationCreateSerializer(data=data)
        if serializer.is_valid():
            notif = serializer.save()
            return Response(
                NotificationSerializer(notif).data,
                status=status.HTTP_201_CREATED,
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class NotificationMarkReadView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        """PATCH /api/notificaciones/{id}/leida/ — Marca una notificación como leída."""
        try:
            notif = Notification.objects.get(pk=pk, usuario=request.user)
        except Notification.DoesNotExist:
            return Response({'error': 'Notificación no encontrada.'}, status=status.HTTP_404_NOT_FOUND)

        notif.leida = True
        notif.save(update_fields=['leida'])
        return Response(NotificationSerializer(notif).data)


class AttachmentUploadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        """
        POST /api/adjuntos/ — Sube un adjunto (imagen o video).
        Body (multipart/form-data):
            archivo         — file
            tipo            — 'IMAGEN' | 'VIDEO'
            referencia_tipo — str  (ej: 'reporte')
            referencia_id   — int
        """
        archivo = request.FILES.get('archivo')
        if not archivo:
            return Response({'error': 'No se recibió ningún archivo.'}, status=status.HTTP_400_BAD_REQUEST)

        tipo            = request.data.get('tipo', 'IMAGEN').upper()
        referencia_tipo = request.data.get('referencia_tipo', '')
        referencia_id   = request.data.get('referencia_id')

        if not referencia_tipo or not referencia_id:
            return Response(
                {'error': 'referencia_tipo y referencia_id son obligatorios.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            adjunto = guardar_adjunto(
                archivo=archivo,
                referencia_tipo=referencia_tipo,
                referencia_id=int(referencia_id),
                tipo=tipo,
                usuario=request.user,
            )
        except ValueError as exc:
            return Response({'error': str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        return Response(AttachmentSerializer(adjunto).data, status=status.HTTP_201_CREATED)