from django.core.exceptions import ValidationError
from django.db import models

from apps.operators.models import ServicioEnvio
from apps.users.models import CustomUser


class Reservacion(models.Model):
    ESTADO_CHOICES = [
        ("PENDIENTE", "Pendiente"),
        ("CONFIRMADO", "Confirmado"),
        ("ACTIVO", "Activo"),
        ("EN_TRANSITO", "En transito"),
        ("ENTREGADO", "Entregado"),
        ("CANCELADO", "Cancelado"),
    ]

    servicio = models.ForeignKey(
        ServicioEnvio,
        on_delete=models.CASCADE,
        related_name="reservaciones",
    )
    cliente = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name="reservaciones_envio",
    )
    fecha_inicio = models.DateTimeField()
    fecha_fin = models.DateTimeField()
    direccion_origen = models.TextField()
    direccion_destino = models.TextField()
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES, default="PENDIENTE")
    notas = models.TextField(blank=True, null=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "reservaciones_envio"
        ordering = ["fecha_inicio"]

    def __str__(self):
        return f"{self.servicio.nombre} - {self.cliente.email} ({self.estado})"

    def clean(self):
        if self.fecha_fin <= self.fecha_inicio:
            raise ValidationError("La fecha final debe ser mayor que la fecha inicial.")
