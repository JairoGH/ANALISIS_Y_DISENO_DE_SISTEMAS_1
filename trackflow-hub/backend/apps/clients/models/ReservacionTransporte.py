from django.db import models
from apps.users.models import CustomUser


class ReservacionTransporte(models.Model):
    """
    Reservación confirmada de una ruta de transporte por un cliente.
    Solo se crea cuando el pago fue procesado exitosamente.
    """
    ESTADO_CHOICES = [
        ('ACTIVO', 'Activo'),
        ('EN_TRANSITO', 'En tránsito'),
        ('ENTREGADO', 'Entregado'),
        ('CANCELADO', 'Cancelado'),
    ]

    cliente = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='reservaciones_transporte',
    )
    ruta = models.ForeignKey(
        'transport.Ruta',
        on_delete=models.CASCADE,
        related_name='reservaciones',
    )
    estado = models.CharField(
        max_length=15,
        choices=ESTADO_CHOICES,
        default='ACTIVO',
    )
    precio_pagado = models.DecimalField(max_digits=10, decimal_places=2)
    fecha_reservacion = models.DateTimeField(auto_now_add=True)
    fecha_cancelacion = models.DateTimeField(null=True, blank=True)
    motivo_cancelacion = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'reservaciones_transporte'
        ordering = ['-fecha_reservacion']

    def __str__(self):
        return f'Reservación [{self.cliente.email}] — {self.ruta} — {self.estado}'

    @property
    def puede_cancelar(self):
        """El cliente puede cancelar hasta 24 horas antes de la salida."""
        from django.utils import timezone
        import datetime
        if self.estado != 'ACTIVO':
            return False
        ahora = timezone.now()
        limite = self.ruta.fecha_hora_salida - datetime.timedelta(hours=24)
        return ahora < limite
