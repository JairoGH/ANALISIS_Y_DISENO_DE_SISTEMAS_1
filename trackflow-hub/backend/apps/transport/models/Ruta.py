from django.db import models
from .PerfilEmpresaTransporte import PerfilEmpresaTransporte
from .Flota import Flota

class Ruta(models.Model):
    ESTADOS_RUTA = [
        ('ACTIVA', 'Activa'),
        ('SUSPENDIDA', 'Suspendida'),
        ('CANCELADA', 'Cancelada'),
    ]

    empresa = models.ForeignKey(PerfilEmpresaTransporte, on_delete=models.CASCADE, related_name='rutas')
    flota = models.ForeignKey(Flota, on_delete=models.SET_NULL, null=True, blank=True, related_name='rutas')
    
    origen = models.CharField(max_length=150)
    destino = models.CharField(max_length=150)
    fecha_hora_salida = models.DateTimeField()
    tiempo_estimado_horas = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    
    precio = models.DecimalField(max_digits=10, decimal_places=2, help_text="Precio total de la ruta")
    estado = models.CharField(max_length=15, choices=ESTADOS_RUTA, default='ACTIVA')
    
    def __str__(self):
        return f"{self.origen} a {self.destino} - {self.get_estado_display()}"