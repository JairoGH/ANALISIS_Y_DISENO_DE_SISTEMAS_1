from django.db import models
from apps.operators.models import ServicioEnvio


class FotoServicio(models.Model):
    servicio = models.ForeignKey(
        ServicioEnvio, on_delete=models.CASCADE, related_name="fotos"
    )
    foto = models.ImageField(upload_to="servicios/fotos/")
    fecha_subida = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "fotos_servicio"

    def __str__(self):
        return f"Foto de {self.servicio.nombre}"
