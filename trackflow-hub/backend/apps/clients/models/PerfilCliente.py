from django.db import models

from apps.users.models import CustomUser


class PerfilCliente(models.Model):
    usuario = models.OneToOneField(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='perfil_cliente'
    )
    direccion_origen_predeterminada = models.TextField(blank=True, null=True)

    def __str__(self):
        return f'Perfil Cliente: {self.usuario.email}'