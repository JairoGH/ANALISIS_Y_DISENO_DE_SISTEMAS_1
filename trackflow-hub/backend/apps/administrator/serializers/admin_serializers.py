from rest_framework import serializers
from apps.users.models import CustomUser
from apps.operators.models import Reservacion


class AdminCreationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)

    class Meta:
        model = CustomUser
        # Actualizamos a los campos exactos que tus compañeros crearon en el modelo
        fields = [
            "email",
            "nombre",
            "apellido",
            "telefono",
            "password",
            "confirm_password",
        ]

    def validate(self, data):
        if data["password"] != data["confirm_password"]:
            raise serializers.ValidationError(
                {"password": "Las contraseñas no coinciden."}
            )
        return data

    def create(self, validated_data):
        validated_data.pop("confirm_password")

        # Creamos la instancia del usuario mapeando los datos correctos
        user = CustomUser(
            email=validated_data["email"],
            nombre=validated_data.get("nombre", ""),
            apellido=validated_data.get("apellido", ""),
            telefono=validated_data.get("telefono", ""),
            rol="ADMIN",
            correo_verificado=True,
            is_staff=True,
            is_superuser=True,
        )
        # set_password encripta la contraseña antes de guardarla en la base de datos
        user.set_password(validated_data["password"])
        user.save()
        return user


class AdminReservacionEnvioSerializer(serializers.ModelSerializer):
    servicio_nombre = serializers.CharField(source="servicio.nombre", read_only=True)
    operador_id = serializers.IntegerField(
        source="servicio.operador.id", read_only=True
    )
    operador_nombre = serializers.SerializerMethodField()
    operador_email = serializers.EmailField(
        source="servicio.operador.usuario.email", read_only=True
    )
    cliente_nombre = serializers.SerializerMethodField()
    cliente_email = serializers.EmailField(source="cliente.email", read_only=True)

    class Meta:
        model = Reservacion
        fields = [
            "id",
            "servicio",
            "servicio_nombre",
            "operador_id",
            "operador_nombre",
            "operador_email",
            "cliente",
            "cliente_nombre",
            "cliente_email",
            "fecha_inicio",
            "fecha_fin",
            "direccion_origen",
            "direccion_destino",
            "estado",
            "fecha_creacion",
        ]

    def get_operador_nombre(self, obj):
        usuario = obj.servicio.operador.usuario
        return f"{usuario.nombre} {usuario.apellido}".strip()

    def get_cliente_nombre(self, obj):
        return f"{obj.cliente.nombre} {obj.cliente.apellido}".strip()
