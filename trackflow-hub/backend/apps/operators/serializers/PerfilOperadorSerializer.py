from rest_framework import serializers
from apps.operators.models import PerfilOperador
from apps.users.models import CustomUser


class PerfilOperadorSerializer(serializers.ModelSerializer):
    usuario_id = serializers.IntegerField(source="usuario.id", read_only=True)
    nombre = serializers.CharField(source="usuario.nombre")
    apellido = serializers.CharField(source="usuario.apellido")
    telefono = serializers.CharField(source="usuario.telefono")
    email = serializers.EmailField(source="usuario.email")
    rol = serializers.CharField(source="usuario.rol", read_only=True)
    correo_verificado = serializers.BooleanField(
        source="usuario.correo_verificado", read_only=True
    )
    dpi = serializers.CharField(source="dpi_cui", read_only=True)
    fotografia_url = serializers.SerializerMethodField()

    class Meta:
        model = PerfilOperador
        fields = [
            "id",
            "usuario_id",
            "nombre",
            "apellido",
            "telefono",
            "email",
            "rol",
            "correo_verificado",
            "dpi",
            "dpi_cui",
            "telefono_respaldo",
            "fotografia",
            "fotografia_url",
            "zona_operacion",
            "genero",
            "estado_revision",
        ]
        read_only_fields = ["estado_revision"]

    def get_fotografia_url(self, obj):
        if not obj.fotografia:
            return None
        return obj.fotografia.url

    def validate_email(self, value):
        usuario_id = self.instance.usuario_id if self.instance else None
        if CustomUser.objects.exclude(id=usuario_id).filter(email=value).exists():
            raise serializers.ValidationError("Ya existe un usuario con este correo.")
        return value

    def validate_dpi_cui(self, value):
        perfil_id = self.instance.id if self.instance else None
        if PerfilOperador.objects.exclude(id=perfil_id).filter(dpi_cui=value).exists():
            raise serializers.ValidationError("Ya existe un operador con este DPI/CUI.")
        return value

    def update(self, instance, validated_data):
        usuario_data = validated_data.pop("usuario", {})
        usuario = instance.usuario

        for campo, valor in usuario_data.items():
            setattr(usuario, campo, valor)
        usuario.save()

        for campo, valor in validated_data.items():
            setattr(instance, campo, valor)
        instance.save()
        return instance
