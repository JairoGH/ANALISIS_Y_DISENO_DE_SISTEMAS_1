from django.db import transaction
from rest_framework import serializers

from apps.operators.models import PerfilOperador
from apps.users.models import CustomUser


class OperadorRegistroSerializer(serializers.Serializer):
    nombre = serializers.CharField(max_length=100)
    apellido = serializers.CharField(max_length=100)
    dpi_cui = serializers.CharField(max_length=20)
    telefono = serializers.CharField(max_length=20)
    telefono_respaldo = serializers.CharField(
        max_length=20, required=False, allow_blank=True, allow_null=True
    )
    email = serializers.EmailField()
    fotografia = serializers.ImageField()
    zona_operacion = serializers.CharField(max_length=100)
    genero = serializers.ChoiceField(choices=PerfilOperador.GENERO_CHOICES)

    def validate_email(self, value):
        if CustomUser.objects.filter(email=value).exists():
            raise serializers.ValidationError("Ya existe un usuario con este correo.")
        return value

    def validate_dpi_cui(self, value):
        if PerfilOperador.objects.filter(dpi_cui=value).exists():
            raise serializers.ValidationError("Ya existe un operador con este DPI/CUI.")
        return value

    def create(self, validated_data):
        profile_data = {
            "dpi_cui": validated_data.pop("dpi_cui"),
            "telefono_respaldo": validated_data.pop("telefono_respaldo", None),
            "fotografia": validated_data.pop("fotografia"),
            "zona_operacion": validated_data.pop("zona_operacion"),
            "genero": validated_data.pop("genero"),
        }

        with transaction.atomic():
            usuario = CustomUser.objects.create_user(
                password=None, rol="OPERADOR", **validated_data
            )
            usuario.set_unusable_password()
            usuario.save(update_fields=["password"])
            PerfilOperador.objects.create(usuario=usuario, **profile_data)

        return usuario
