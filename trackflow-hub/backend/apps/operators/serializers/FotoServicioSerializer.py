from apps.operators.models import FotoServicio
from rest_framework import serializers


class FotoServicioSerializer(serializers.ModelSerializer):
    class Meta:
        model = FotoServicio
        fields = ["id", "foto", "fecha_subida"]
        read_only_fields = ["id", "fecha_subida"]
