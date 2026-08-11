from rest_framework import serializers
from apps.operators.serializers.FotoServicioSerializer import FotoServicioSerializer
from apps.operators.serializers.CalificacionSerializer import CalificacionSerializer
from apps.operators.models import ServicioEnvio


class ServicioEnvioSerializer(serializers.ModelSerializer):
    fotos = FotoServicioSerializer(many=True, read_only=True)
    calificaciones = CalificacionSerializer(many=True, read_only=True)
    ganancia_operador = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )
    ganancia_plataforma = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )

    class Meta:
        model = ServicioEnvio
        fields = [
            "id",
            "operador",
            "nombre",
            "descripcion",
            "zona_cobertura",
            "capacidad_carga_kg",
            "precio",
            "estado",
            "fotos",
            "calificaciones",
            "ganancia_operador",
            "ganancia_plataforma",
            "fecha_creacion",
            "fecha_actualizacion",
        ]
        read_only_fields = [
            "id",
            "operador",
            "estado",
            "fecha_creacion",
            "fecha_actualizacion",
        ]
