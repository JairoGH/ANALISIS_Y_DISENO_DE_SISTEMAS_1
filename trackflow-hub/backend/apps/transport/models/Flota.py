from django.db import models
from .PerfilEmpresaTransporte import PerfilEmpresaTransporte

class Flota(models.Model):
    empresa = models.ForeignKey(PerfilEmpresaTransporte, on_delete=models.CASCADE, related_name='flotas')
    placa = models.CharField(max_length=20, unique=True)
    tipo_vehiculo = models.CharField(max_length=50) 
    capacidad_carga_kg = models.DecimalField(max_digits=8, decimal_places=2, help_text="Capacidad en kilogramos")
    activa = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.tipo_vehiculo} - {self.placa} ({self.empresa.nombre_empresa})"