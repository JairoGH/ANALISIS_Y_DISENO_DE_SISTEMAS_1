from decimal import Decimal

from django.conf import settings
from django.db import models

from apps.operators.models import Reservacion


class MetodoPago(models.Model):
    TIPO_TARJETA = "TARJETA"
    TIPO_WALLET = "WALLET"
    TIPO_TRANSFERENCIA = "TRANSFERENCIA"

    TIPO_CHOICES = [
        (TIPO_TARJETA, "Tarjeta"),
        (TIPO_WALLET, "Wallet"),
        (TIPO_TRANSFERENCIA, "Transferencia"),
    ]

    cliente = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="metodos_pago",
    )
    tipo = models.CharField(max_length=20, choices=TIPO_CHOICES)
    nombre = models.CharField(max_length=120)
    titular = models.CharField(max_length=120, blank=True, null=True)
    numero_enmascarado = models.CharField(max_length=24, blank=True, null=True)
    ultimos_cuatro = models.CharField(max_length=4, blank=True, null=True)
    vencimiento = models.CharField(max_length=7, blank=True, null=True)
    saldo = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("1000.00"))
    activo = models.BooleanField(default=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "metodos_pago"
        ordering = ["-fecha_creacion"]

    def __str__(self):
        return f"{self.nombre} - {self.cliente.email}"


class Pago(models.Model):
    ESTADO_APROBADO = "APROBADO"
    ESTADO_RECHAZADO = "RECHAZADO"
    ESTADO_REEMBOLSADO = "REEMBOLSADO"

    ESTADO_CHOICES = [
        (ESTADO_APROBADO, "Aprobado"),
        (ESTADO_RECHAZADO, "Rechazado"),
        (ESTADO_REEMBOLSADO, "Reembolsado"),
    ]

    TIPO_CHECKOUT = "CHECKOUT"
    TIPO_REEMBOLSO = "REEMBOLSO"

    TIPO_CHOICES = [
        (TIPO_CHECKOUT, "Checkout"),
        (TIPO_REEMBOLSO, "Reembolso"),
    ]

    cliente = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="pagos",
    )
    reservacion = models.ForeignKey(
        Reservacion,
        on_delete=models.CASCADE,
        related_name="pagos",
    )
    metodo_pago = models.ForeignKey(
        MetodoPago,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="pagos",
    )
    tipo = models.CharField(max_length=20, choices=TIPO_CHOICES, default=TIPO_CHECKOUT)
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES)
    monto = models.DecimalField(max_digits=10, decimal_places=2)
    descripcion = models.CharField(max_length=255, blank=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "pagos"
        ordering = ["-fecha_creacion"]

    def __str__(self):
        return f"{self.tipo} {self.estado} Q{self.monto}"
