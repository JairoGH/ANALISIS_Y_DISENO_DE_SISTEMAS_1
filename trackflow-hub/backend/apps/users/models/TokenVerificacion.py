from django.utils import timezone
from datetime import timedelta
from django.db import models
from .CustomUser import CustomUser


class TokenVerificacion(models.Model):

    TIPO_CHOICES = [
        ('EMAIL', 'Verificación de correo'),
        ('2FA', 'Doble factor de autenticación'),
        ('TEMP_PASS', 'Contraseña temporal'),
    ]

    usuario = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='tokens')
    token = models.CharField(max_length=6)
    tipo = models.CharField(max_length=20, choices=TIPO_CHOICES)
    usado = models.BooleanField(default=False)
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_expiracion = models.DateTimeField()

    def save(self, *args, **kwargs):
        if not self.fecha_expiracion:
            # 2FA vence en 2 minutos, los demás en 24 horas
            if self.tipo == '2FA':
                self.fecha_expiracion = timezone.now() + timedelta(minutes=2)
            else:
                self.fecha_expiracion = timezone.now() + timedelta(hours=24)
        super().save(*args, **kwargs)

    def esta_vigente(self):
        return not self.usado and timezone.now() < self.fecha_expiracion

    def __str__(self):
        return f'{self.usuario.email} - {self.tipo} - {self.token}'