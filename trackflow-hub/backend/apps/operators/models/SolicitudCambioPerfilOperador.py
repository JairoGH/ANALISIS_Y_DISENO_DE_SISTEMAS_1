from django.db import models

from apps.operators.models import PerfilOperador


class SolicitudCambioPerfilOperador(models.Model):
    ESTADO_CHOICES = [
        ("PENDIENTE", "Pendiente"),
        ("ACEPTADO", "Aceptado"),
        ("RECHAZADO", "Rechazado"),
    ]

    operador = models.ForeignKey(
        PerfilOperador,
        on_delete=models.CASCADE,
        related_name="solicitudes_cambio",
    )
    datos_solicitados = models.JSONField()
    fotografia_solicitada = models.ImageField(
        upload_to="operadores/solicitudes/fotografias/",
        blank=True,
        null=True,
    )
    motivo = models.TextField(blank=True, null=True)
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES, default="PENDIENTE")
    comentario_admin = models.TextField(blank=True, null=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "solicitudes_cambio_perfil_operador"
        ordering = ["-fecha_creacion"]

    def __str__(self):
        return f"Cambio perfil {self.operador.usuario.email} - {self.estado}"
