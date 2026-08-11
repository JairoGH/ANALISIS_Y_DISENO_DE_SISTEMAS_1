import json

from rest_framework import serializers

from apps.operators.models import SolicitudCambioPerfilOperador


class SolicitudCambioPerfilOperadorSerializer(serializers.ModelSerializer):
    operador_email = serializers.EmailField(source="operador.usuario.email", read_only=True)

    class Meta:
        model = SolicitudCambioPerfilOperador
        fields = [
            "id",
            "operador",
            "operador_email",
            "datos_solicitados",
            "fotografia_solicitada",
            "motivo",
            "estado",
            "comentario_admin",
            "fecha_creacion",
            "fecha_actualizacion",
        ]
        read_only_fields = [
            "id",
            "operador",
            "estado",
            "comentario_admin",
            "fecha_creacion",
            "fecha_actualizacion",
        ]


class CrearSolicitudCambioPerfilOperadorSerializer(serializers.ModelSerializer):
    CAMPOS_PERMITIDOS = {
        "nombre",
        "apellido",
        "telefono",
        "telefono_respaldo",
        "fotografia",
        "zona_operacion",
        "genero",
    }

    class Meta:
        model = SolicitudCambioPerfilOperador
        fields = ["id", "datos_solicitados", "fotografia_solicitada", "motivo", "fecha_creacion"]
        read_only_fields = ["id", "fecha_creacion"]

    def validate_datos_solicitados(self, value):
        if isinstance(value, str):
            try:
                value = json.loads(value)
            except json.JSONDecodeError as exc:
                raise serializers.ValidationError("Los datos solicitados no tienen formato JSON valido.") from exc

        if not isinstance(value, dict) or not value:
            raise serializers.ValidationError("Debe enviar al menos un dato para actualizar.")

        campos_invalidos = set(value.keys()) - self.CAMPOS_PERMITIDOS
        if campos_invalidos:
            campos = ", ".join(sorted(campos_invalidos))
            raise serializers.ValidationError(f"Campos no permitidos: {campos}.")

        return value

    def validate(self, attrs):
        datos = attrs.get("datos_solicitados") or {}
        fotografia = attrs.get("fotografia_solicitada")

        if "fotografia" in datos and not fotografia:
            raise serializers.ValidationError({
                "fotografia_solicitada": "Debe adjuntar la nueva fotografia solicitada."
            })

        return attrs

    def create(self, validated_data):
        perfil = self.context["request"].user.perfil_operador
        return SolicitudCambioPerfilOperador.objects.create(
            operador=perfil,
            **validated_data,
        )
