from rest_framework import serializers
from .models import Notification, Attachment


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Notification
        fields = ['id', 'tipo', 'titulo', 'mensaje', 'leida', 'fecha_creacion']
        read_only_fields = ['id', 'leida', 'fecha_creacion']


class NotificationCreateSerializer(serializers.ModelSerializer):
    """Usado internamente por otros servicios para crear notificaciones."""
    class Meta:
        model  = Notification
        fields = ['usuario', 'tipo', 'titulo', 'mensaje']


class AttachmentSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Attachment
        fields = [
            'id', 'referencia_tipo', 'referencia_id',
            'tipo', 'archivo', 'mime_type', 'nombre_original',
            'subido_por', 'fecha_subida',
        ]
        read_only_fields = ['id', 'mime_type', 'nombre_original', 'subido_por', 'fecha_subida']

    def validate(self, attrs):
        archivo = attrs.get('archivo')
        tipo    = attrs.get('tipo')
        if archivo and tipo:
            mime = getattr(archivo, 'content_type', '')
            permitidos = Attachment.MIME_PERMITIDOS.get(tipo, [])
            if mime and mime not in permitidos:
                raise serializers.ValidationError(
                    f'Tipo de archivo no permitido para {tipo}. '
                    f'Permitidos: {", ".join(permitidos)}'
                )
            attrs['mime_type']       = mime
            attrs['nombre_original'] = archivo.name
        return attrs