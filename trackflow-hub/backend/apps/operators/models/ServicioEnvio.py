from django.db import models
from apps.operators.models import PerfilOperador
from decimal import Decimal


class ServicioEnvio(models.Model):

    ESTADO_CHOICES = [
        ("ACTIVO", "Activo"),
        ("SUSPENDIDO", "Suspendido"),
    ]

    operador = models.ForeignKey(
        PerfilOperador, on_delete=models.CASCADE, related_name="servicios"
    )
    nombre = models.CharField(max_length=150)
    descripcion = models.TextField()
    zona_cobertura = models.CharField(max_length=100)
    capacidad_carga_kg = models.DecimalField(max_digits=8, decimal_places=2)
    precio = models.DecimalField(max_digits=10, decimal_places=2)
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES, default="ACTIVO")
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "servicios_envio"

    def __str__(self):
        return f"{self.nombre} - {self.operador.usuario.email}"

    @property
    def ganancia_operador(self):
        return (self.precio * Decimal("0.80")).quantize(Decimal("0.01"))

    @property
    def ganancia_plataforma(self):
        return (self.precio * Decimal("0.20")).quantize(Decimal("0.01"))
