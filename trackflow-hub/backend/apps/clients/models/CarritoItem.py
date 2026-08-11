from django.db import models
from apps.users.models import CustomUser


class CarritoItem(models.Model):
    """
    Carrito persistente por cliente.
    Puede contener un servicio de envío O una ruta de transporte.
    Se mantiene aunque el cliente cierre sesión.
    """
    TIPO_CHOICES = [
        ('ENVIO', 'Servicio de Envío'),
        ('TRANSPORTE', 'Ruta de Transporte'),
    ]

    cliente = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='carrito_items',
    )
    tipo = models.CharField(max_length=15, choices=TIPO_CHOICES)

    # Referencia al servicio de envío (IntegrAnte 1 — ServicioEnvio)
    servicio_envio = models.ForeignKey(
        'operators.ServicioEnvio',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='en_carritos',
    )

    # Referencia a la ruta de transporte (Integrante 3 — Ruta)
    ruta = models.ForeignKey(
        'transport.Ruta',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='en_carritos',
    )

    # Fechas deseadas para el servicio
    fecha_inicio = models.DateField(null=True, blank=True)
    fecha_fin = models.DateField(null=True, blank=True)

    fecha_agregado = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'carrito_items'
        ordering = ['-fecha_agregado']

    def __str__(self):
        if self.tipo == 'ENVIO':
            return f'Carrito [{self.cliente.email}] — Envío: {self.servicio_envio}'
        return f'Carrito [{self.cliente.email}] — Transporte: {self.ruta}'

    @property
    def precio(self):
        if self.tipo == 'ENVIO' and self.servicio_envio:
            return self.servicio_envio.precio
        if self.tipo == 'TRANSPORTE' and self.ruta:
            return self.ruta.precio
        return 0
