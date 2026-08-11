from django.db import models
from apps.users.models import CustomUser


class CalificacionRuta(models.Model):
    """
    Calificación de una ruta de transporte por un cliente.
    Solo se puede calificar una vez finalizado el trayecto (estado ENTREGADO).
    """
    ruta = models.ForeignKey(
        'transport.Ruta',
        on_delete=models.CASCADE,
        related_name='calificaciones',
    )
    cliente = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='calificaciones_rutas',
    )
    reservacion = models.OneToOneField(
        'clients.ReservacionTransporte',
        on_delete=models.CASCADE,
        related_name='calificacion',
    )
    puntuacion = models.IntegerField()  # 1 a 5
    comentario = models.TextField(blank=True, null=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'calificaciones_rutas'
        unique_together = ['ruta', 'cliente']

    def __str__(self):
        return f'Calificación {self.puntuacion}★ — {self.ruta} — {self.cliente.email}'
