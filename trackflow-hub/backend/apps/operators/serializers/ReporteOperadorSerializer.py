from rest_framework import serializers

from apps.operators.models import ReporteOperador, ServicioEnvio
from apps.users.models import CustomUser


class ReporteOperadorSerializer(serializers.ModelSerializer):
    operador_email = serializers.EmailField(source="operador.usuario.email", read_only=True)
    cliente_email = serializers.EmailField(source="cliente.email", read_only=True)
    servicio_nombre = serializers.SerializerMethodField()
    evidencia = serializers.SerializerMethodField()

    class Meta:
        model = ReporteOperador
        fields = [
            "id",
            "operador",
            "operador_email",
            "cliente",
            "cliente_email",
            "servicio",
            "servicio_nombre",
            "origen",
            "motivo",
            "descripcion",
            "evidencia",
            "estado",
            "fecha_creacion",
            "fecha_actualizacion",
        ]
        read_only_fields = [
            "id",
            "operador",
            "origen",
            "estado",
            "fecha_creacion",
            "fecha_actualizacion",
        ]

    def get_servicio_nombre(self, obj):
        if not obj.servicio:
            return None
        return obj.servicio.nombre

    def get_evidencia(self, obj):
        if not obj.evidencia:
            return None
        return obj.evidencia.url


class CrearReporteOperadorSerializer(serializers.ModelSerializer):
    cliente = serializers.PrimaryKeyRelatedField(
        queryset=CustomUser.objects.filter(rol="CLIENTE")
    )
    servicio = serializers.PrimaryKeyRelatedField(
        queryset=ServicioEnvio.objects.all(),
        required=False,
        allow_null=True,
    )

    class Meta:
        model = ReporteOperador
        fields = [
            "id",
            "cliente",
            "servicio",
            "motivo",
            "descripcion",
            "evidencia",
            "fecha_creacion",
        ]
        read_only_fields = ["id", "fecha_creacion"]

    def validate_servicio(self, value):
        request = self.context["request"]
        perfil = request.user.perfil_operador
        if value and value.operador_id != perfil.id:
            raise serializers.ValidationError("El servicio no pertenece al operador autenticado.")
        return value

    def create(self, validated_data):
        perfil = self.context["request"].user.perfil_operador
        return ReporteOperador.objects.create(
            operador=perfil,
            origen=ReporteOperador.ORIGEN_OPERADOR,
            **validated_data,
        )
