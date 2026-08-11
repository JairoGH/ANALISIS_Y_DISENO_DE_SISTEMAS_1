from django.db import models

from apps.users.models import CustomUser


class PerfilEmpresaTransporte(models.Model):
    ESTADO_REVISION_CHOICES = [
        ('PENDIENTE', 'Pendiente'),
        ('ACEPTADO', 'Aceptado'),
        ('RECHAZADO', 'Rechazado'),
    ]

    usuario = models.OneToOneField(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='perfil_empresa_transporte'
    )
    nombre_empresa = models.CharField(max_length=150)
    telefono_respaldo = models.CharField(max_length=20, blank=True, null=True)
    nit = models.CharField(max_length=20, unique=True)
    numero_licencia_operativa = models.CharField(max_length=50, unique=True)
    reunion_agendada = models.BooleanField(default=False)
    reunion_fecha = models.DateField(blank=True, null=True)
    reunion_hora = models.TimeField(blank=True, null=True)
    reunion_enlace = models.URLField(blank=True, null=True)
    estado_revision = models.CharField(
        max_length=20,
        choices=ESTADO_REVISION_CHOICES,
        default='PENDIENTE'
    )

    def __str__(self):
        return f'Empresa: {self.nombre_empresa}'
