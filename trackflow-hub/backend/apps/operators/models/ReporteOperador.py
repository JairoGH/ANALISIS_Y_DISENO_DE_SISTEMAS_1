from django.db import models

from apps.operators.models import PerfilOperador, ServicioEnvio
from apps.users.models import CustomUser


class ReporteOperador(models.Model):
    ORIGEN_OPERADOR = "OPERADOR"
    ORIGEN_CLIENTE = "CLIENTE"
    ORIGEN_CHOICES = [
        (ORIGEN_OPERADOR, "Operador"),
        (ORIGEN_CLIENTE, "Cliente"),
    ]

    ESTADO_CHOICES = [
        ("ENVIADO", "Enviado"),
        ("EN_REVISION", "En revision"),
        ("ACEPTADO", "Aceptado"),
        ("RECHAZADO", "Rechazado"),
    ]

    operador = models.ForeignKey(
        PerfilOperador,
        on_delete=models.CASCADE,
        related_name="reportes",
    )
    cliente = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name="reportes_operador",
    )
    servicio = models.ForeignKey(
        ServicioEnvio,
        on_delete=models.SET_NULL,
        related_name="reportes",
        blank=True,
        null=True,
    )
    origen = models.CharField(max_length=20, choices=ORIGEN_CHOICES)
    motivo = models.CharField(max_length=160)
    descripcion = models.TextField()
    evidencia = models.FileField(
        upload_to="reportes/operadores/evidencias/",
        blank=True,
        null=True,
    )
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES, default="ENVIADO")
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "reportes_operador"
        ordering = ["-fecha_creacion"]

    def __str__(self):
        return f"{self.operador.usuario.email} -> {self.cliente.email} ({self.estado})"
