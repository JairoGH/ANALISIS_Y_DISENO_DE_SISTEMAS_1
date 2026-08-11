from django.db import models

from apps.users.models import CustomUser


class PerfilOperador(models.Model):
    ESTADO_REVISION_CHOICES = [
        ('PENDIENTE', 'Pendiente'),
        ('ACEPTADO', 'Aceptado'),
        ('RECHAZADO', 'Rechazado'),
    ]

    GENERO_CHOICES = [
        ('MASCULINO', 'Masculino'),
        ('FEMENINO', 'Femenino'),
        ('OTRO', 'Otro'),
    ]

    usuario = models.OneToOneField(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='perfil_operador'
    )
    dpi_cui = models.CharField(max_length=20, unique=True)
    telefono_respaldo = models.CharField(max_length=20, blank=True, null=True)
    fotografia = models.ImageField(upload_to='operadores/fotografias/')
    zona_operacion = models.CharField(max_length=100)
    genero = models.CharField(max_length=20, choices=GENERO_CHOICES)
    estado_revision = models.CharField(
        max_length=20,
        choices=ESTADO_REVISION_CHOICES,
        default='PENDIENTE'
    )

    def __str__(self):
        return f'Perfil Operador: {self.usuario.email}'
