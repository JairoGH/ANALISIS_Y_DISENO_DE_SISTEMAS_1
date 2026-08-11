from django.db import models
from django.utils import timezone
from apps.users.models import CustomUser


class Cupon(models.Model):
    TIPO_EMISOR_OPERADOR = "OPERADOR"
    TIPO_EMISOR_EMPRESA = "EMPRESA"
    TIPO_EMISOR_CHOICES = [
        (TIPO_EMISOR_OPERADOR, "Operador logistico"),
        (TIPO_EMISOR_EMPRESA, "Empresa de transporte"),
    ]

    codigo = models.CharField(max_length=30, unique=True)
    descuento = models.PositiveIntegerField()
    fecha_inicio = models.DateField()
    fecha_fin = models.DateField()
    tipo_emisor = models.CharField(max_length=20, choices=TIPO_EMISOR_CHOICES)
    emisor_id = models.PositiveIntegerField()
    descripcion = models.TextField(blank=True)
    activo = models.BooleanField(default=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "cupones"
        ordering = ["-fecha_creacion"]

    def __str__(self):
        return f"{self.codigo} - {self.descuento}%"

    @property
    def vigente(self):
        hoy = timezone.localdate()
        return self.activo and self.fecha_inicio <= hoy <= self.fecha_fin


class HistorialCupon(models.Model):
    cupon = models.ForeignKey(Cupon, on_delete=models.CASCADE, related_name="historial_canjes")
    cliente = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name="cupones_canjeados")
    fecha_canje = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "historial_cupones"
        
        unique_together = ("cupon", "cliente")
        ordering = ["-fecha_canje"]

    def __str__(self):
        return f"{self.cliente.email} canjeó {self.cupon.codigo}"