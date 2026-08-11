
import json
from django.db import transaction
from rest_framework import serializers

from apps.transport.models import PerfilEmpresaTransporte, Flota, Ruta, SolicitudCambioPerfilEmpresa
from apps.users.models import CustomUser

class EmpresaTransporteRegistroSerializer(serializers.Serializer):
    nombre = serializers.CharField(max_length=100)
    apellido = serializers.CharField(max_length=100)
    telefono = serializers.CharField(max_length=20)
    telefono_respaldo = serializers.CharField(
        max_length=20,
        required=False,
        allow_blank=True,
        allow_null=True
    )
    email = serializers.EmailField()
    nombre_empresa = serializers.CharField(max_length=150)
    nit = serializers.CharField(max_length=20)
    numero_licencia_operativa = serializers.CharField(max_length=50)

    def validate_email(self, value):
        if CustomUser.objects.filter(email=value).exists():
            raise serializers.ValidationError('Ya existe un usuario con este correo.')
        return value

    def validate_nit(self, value):
        if PerfilEmpresaTransporte.objects.filter(nit=value).exists():
            raise serializers.ValidationError('Ya existe una empresa con este NIT.')
        return value

    def validate_numero_licencia_operativa(self, value):
        if PerfilEmpresaTransporte.objects.filter(numero_licencia_operativa=value).exists():
            raise serializers.ValidationError(
                'Ya existe una empresa con esta licencia operativa.'
            )
        return value

    def create(self, validated_data):
        profile_data = {
            'telefono_respaldo': validated_data.pop('telefono_respaldo', None),
            'nombre_empresa': validated_data.pop('nombre_empresa'),
            'nit': validated_data.pop('nit'),
            'numero_licencia_operativa': validated_data.pop('numero_licencia_operativa'),
        }

        with transaction.atomic():
            usuario = CustomUser.objects.create_user(
                password=None,
                rol='EMPRESA',
                **validated_data
            )
            usuario.set_unusable_password()
            usuario.save(update_fields=['password'])
            PerfilEmpresaTransporte.objects.create(usuario=usuario, **profile_data)

        return usuario


class PerfilEmpresaTransporteSerializer(serializers.ModelSerializer):
    usuario_id = serializers.IntegerField(source='usuario.id', read_only=True)
    nombre = serializers.CharField(source='usuario.nombre')
    apellido = serializers.CharField(source='usuario.apellido')
    telefono = serializers.CharField(source='usuario.telefono')
    email = serializers.EmailField(source='usuario.email')
    rol = serializers.CharField(source='usuario.rol', read_only=True)
    correo_verificado = serializers.BooleanField(source='usuario.correo_verificado', read_only=True)

    class Meta:
        model = PerfilEmpresaTransporte
        fields = [
            'id',
            'usuario_id',
            'nombre',
            'apellido',
            'telefono',
            'email',
            'rol',
            'correo_verificado',
            'nombre_empresa',
            'telefono_respaldo',
            'nit',
            'numero_licencia_operativa',
            'reunion_agendada',
            'reunion_fecha',
            'reunion_hora',
            'reunion_enlace',
            'estado_revision',
        ]
        read_only_fields = ['estado_revision']

    def validate_email(self, value):
        usuario_id = self.instance.usuario_id if self.instance else None
        if CustomUser.objects.exclude(id=usuario_id).filter(email=value).exists():
            raise serializers.ValidationError('Ya existe un usuario con este correo.')
        return value

    def validate_nit(self, value):
        perfil_id = self.instance.id if self.instance else None
        if PerfilEmpresaTransporte.objects.exclude(id=perfil_id).filter(nit=value).exists():
            raise serializers.ValidationError('Ya existe una empresa con este NIT.')
        return value

    def validate_numero_licencia_operativa(self, value):
        perfil_id = self.instance.id if self.instance else None
        existe = PerfilEmpresaTransporte.objects.exclude(id=perfil_id).filter(
            numero_licencia_operativa=value
        ).exists()
        if existe:
            raise serializers.ValidationError(
                'Ya existe una empresa con esta licencia operativa.'
            )
        return value

    def update(self, instance, validated_data):
        usuario_data = validated_data.pop('usuario', {})
        usuario = instance.usuario

        for campo, valor in usuario_data.items():
            setattr(usuario, campo, valor)
        usuario.save()

        for campo, valor in validated_data.items():
            setattr(instance, campo, valor)
        instance.save()
        return instance


class FlotaSerializer(serializers.ModelSerializer):
    class Meta:
            model = Flota
            fields = '__all__'
            read_only_fields = ['empresa']

class RutaSerializer(serializers.ModelSerializer):
    ganancia_empresa = serializers.SerializerMethodField()
    comision_plataforma = serializers.SerializerMethodField()

    class Meta:
        model = Ruta
        fields = '__all__'
        read_only_fields = ['empresa']

    def get_ganancia_empresa(self, obj):
        return float(obj.precio) * 0.90 if obj.precio else 0.0

    def get_comision_plataforma(self, obj):
        return float(obj.precio) * 0.10 if obj.precio else 0.0
    
class SolicitudCambioPerfilEmpresaSerializer(serializers.ModelSerializer):
    empresa_email = serializers.EmailField(source="empresa.usuario.email", read_only=True)

    class Meta:
        model = SolicitudCambioPerfilEmpresa
        fields = [
            "id",
            "empresa",
            "empresa_email",
            "datos_solicitados",
            "motivo",
            "estado",
            "comentario_admin",
            "fecha_creacion",
            "fecha_actualizacion",
        ]
        read_only_fields = [
            "id",
            "empresa",
            "estado",
            "comentario_admin",
            "fecha_creacion",
            "fecha_actualizacion",
        ]


class CrearSolicitudCambioPerfilEmpresaSerializer(serializers.ModelSerializer):

    CAMPOS_PERMITIDOS = {
        "nombre", 
        "apellido", 
        "telefono", 
        "telefono_respaldo",
        "nombre_empresa",
        "nit",
        "numero_licencia_operativa",
    }

    class Meta:
        model = SolicitudCambioPerfilEmpresa
        fields = ["id", "datos_solicitados", "motivo", "fecha_creacion"]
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

    def create(self, validated_data):

        perfil = self.context["request"].user.perfil_empresa_transporte
        return SolicitudCambioPerfilEmpresa.objects.create(
            empresa=perfil,
            **validated_data,
        )