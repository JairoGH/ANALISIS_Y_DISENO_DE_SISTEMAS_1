from django.db import models
from apps.users.models import CustomUser


class Notification(models.Model):
    TIPO_CHOICES = [
        ('REGISTRO',        'Registro'),
        ('APROBACION',      'Aprobación'),
        ('RECHAZO',         'Rechazo'),
        ('VETO',            'Veto'),
        ('REPORTE',         'Reporte'),
        ('PERFIL',          'Cambio de perfil'),
        ('RUTA',            'Estado de ruta'),
        ('CUPON',           'Cupón'),
        ('GENERAL',         'General'),
    ]

    usuario      = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='notificaciones')
    tipo         = models.CharField(max_length=20, choices=TIPO_CHOICES, default='GENERAL')
    titulo       = models.CharField(max_length=200)
    mensaje      = models.TextField()
    leida        = models.BooleanField(default=False)
    fecha_creacion = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-fecha_creacion']

    def __str__(self):
        return f'[{self.tipo}] {self.titulo} → {self.usuario.email}'


class Attachment(models.Model):
    TIPO_CHOICES = [
        ('IMAGEN', 'Imagen'),
        ('VIDEO',  'Video'),
    ]

    MIME_PERMITIDOS = {
        'IMAGEN': ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
        'VIDEO':  ['video/mp4', 'video/webm', 'video/quicktime'],
    }

    # Relación genérica: el adjunto puede pertenecer a un reporte, un servicio, etc.
    # Se usa un campo libre para el id del objeto dueño y un label para saber a qué app pertenece.
    referencia_tipo = models.CharField(max_length=50, help_text="Ej: reporte, servicio")
    referencia_id   = models.PositiveIntegerField()

    tipo      = models.CharField(max_length=10, choices=TIPO_CHOICES)
    archivo   = models.FileField(upload_to='adjuntos/%Y/%m/')
    mime_type = models.CharField(max_length=50, blank=True)
    nombre_original = models.CharField(max_length=255, blank=True)
    subido_por = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, related_name='adjuntos')
    fecha_subida = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-fecha_subida']

    def __str__(self):
        return f'{self.tipo} — {self.nombre_original} ({self.referencia_tipo}:{self.referencia_id})'