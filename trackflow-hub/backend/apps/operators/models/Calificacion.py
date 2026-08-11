from django.db import models
from apps.operators.models import ServicioEnvio
from apps.users.models import CustomUser


class Calificacion(models.Model):
    servicio = models.ForeignKey(
        ServicioEnvio, on_delete=models.CASCADE, related_name="calificaciones"
    )
    cliente = models.ForeignKey(
        CustomUser, on_delete=models.CASCADE, related_name="calificaciones_dadas"
    )
    puntuacion = models.IntegerField()  # 1 a 5
    comentario = models.TextField(blank=True, null=True)
    respuesta_operador = models.TextField(blank=True, null=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)

    class Meta:

        db_table = "calificaciones"
        unique_together = [
            "servicio",
            "cliente",
        ]  # un cliente califica una vez por servicio

    def __str__(self):
        return f"Calificacion {self.puntuacion} - {self.servicio.nombre}"
