from django.db import models

from apps.transport.models.PerfilEmpresaTransporte import PerfilEmpresaTransporte


class SolicitudCambioPerfilEmpresa(models.Model):
    ESTADO_CHOICES = [
        ("PENDIENTE", "Pendiente"),
        ("ACEPTADO", "Aceptado"),
        ("RECHAZADO", "Rechazado"),
    ]

    empresa = models.ForeignKey(
        PerfilEmpresaTransporte,
        on_delete=models.CASCADE,
        related_name="solicitudes_cambio",
    )
    datos_solicitados = models.JSONField()
    motivo = models.TextField(blank=True, null=True)
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES, default="PENDIENTE")
    comentario_admin = models.TextField(blank=True, null=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "solicitudes_cambio_perfil_empresa"
        ordering = ["-fecha_creacion"]

    def __str__(self):
        return f"Cambio perfil {self.empresa.usuario.email} - {self.estado}"