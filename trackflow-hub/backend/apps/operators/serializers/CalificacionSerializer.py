from rest_framework import serializers
from apps.operators.models import Calificacion


class CalificacionSerializer(serializers.ModelSerializer):
    cliente_nombre = serializers.CharField(source="cliente.email", read_only=True)

    class Meta:
        model = Calificacion
        fields = [
            "id",
            "cliente",
            "cliente_nombre",
            "puntuacion",
            "comentario",
            "respuesta_operador",
            "fecha_creacion",
        ]
        read_only_fields = ["id", "cliente", "cliente_nombre", "fecha_creacion"]


class ResponderCalificacionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Calificacion
        fields = ["respuesta_operador"]

    def validate_respuesta_operador(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError("La respuesta no puede estar vacía.")
        return value