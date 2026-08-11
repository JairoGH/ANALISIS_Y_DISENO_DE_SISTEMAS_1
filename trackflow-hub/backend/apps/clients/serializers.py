from django.db import transaction
from rest_framework import serializers
from django.utils import timezone

from apps.clients.models import PerfilCliente, CarritoItem, ReservacionTransporte, CalificacionRuta
from apps.users.models import CustomUser
from apps.users.services import enviar_correo_verificacion
from apps.clients.services import validar_programacion_envio
from apps.operators.models import Reservacion, ServicioEnvio
from apps.operators.serializers import FotoServicioSerializer
from apps.operators.models import Calificacion, Reservacion
from apps.transport.models import Ruta
from apps.operators.models import ReporteOperador


# ── Registro y perfil de cliente ───────────────────────────────────────────

class ClienteRegistroSerializer(serializers.Serializer):
    nombre = serializers.CharField(max_length=100)
    apellido = serializers.CharField(max_length=100)
    telefono = serializers.CharField(max_length=20)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    password_confirmacion = serializers.CharField(write_only=True)
    direccion_origen_predeterminada = serializers.CharField(
        required=False, allow_blank=True, allow_null=True
    )

    def validate_email(self, value):
        if CustomUser.objects.filter(email=value).exists():
            raise serializers.ValidationError("Ya existe un usuario con este correo.")
        return value

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirmacion"]:
            raise serializers.ValidationError(
                {"password_confirmacion": ["Las contraseñas no coinciden."]}
            )
        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password")
        validated_data.pop("password_confirmacion")
        direccion = validated_data.pop("direccion_origen_predeterminada", None)

        with transaction.atomic():
            usuario = CustomUser.objects.create_user(
                password=password, rol="CLIENTE", **validated_data
            )
            PerfilCliente.objects.create(
                usuario=usuario, direccion_origen_predeterminada=direccion
            )
            enviar_correo_verificacion(usuario)

        return usuario


class PerfilClienteSerializer(serializers.ModelSerializer):
    usuario_id = serializers.IntegerField(source="usuario.id", read_only=True)
    nombre = serializers.CharField(source="usuario.nombre")
    apellido = serializers.CharField(source="usuario.apellido")
    telefono = serializers.CharField(source="usuario.telefono")
    email = serializers.EmailField(source="usuario.email")
    rol = serializers.CharField(source="usuario.rol", read_only=True)
    correo_verificado = serializers.BooleanField(
        source="usuario.correo_verificado", read_only=True
    )

    class Meta:
        model = PerfilCliente
        fields = [
            "id", "usuario_id", "nombre", "apellido", "telefono",
            "email", "rol", "correo_verificado", "direccion_origen_predeterminada",
        ]

    def validate_email(self, value):
        usuario_id = self.instance.usuario_id if self.instance else None
        if CustomUser.objects.exclude(id=usuario_id).filter(email=value).exists():
            raise serializers.ValidationError("Ya existe un usuario con este correo.")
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


# ── Envios (integrante 1) ──────────────────────────────────────────────────

class ClienteServicioEnvioSerializer(serializers.ModelSerializer):
    fotos = FotoServicioSerializer(many=True, read_only=True)
    operador_nombre = serializers.SerializerMethodField()
    operador_email = serializers.EmailField(source="operador.usuario.email", read_only=True)
    calificacion_promedio = serializers.SerializerMethodField()
    total_calificaciones = serializers.SerializerMethodField()

    class Meta:
        model = ServicioEnvio
        fields = [
            "id", "nombre", "descripcion", "zona_cobertura",
            "capacidad_carga_kg", "precio", "estado", "fotos",
            "operador_nombre", "operador_email",
            "calificacion_promedio", "total_calificaciones",
        ]

    def get_operador_nombre(self, obj):
        usuario = obj.operador.usuario
        return f"{usuario.nombre} {usuario.apellido}".strip()

    def get_calificacion_promedio(self, obj):
        promedio = getattr(obj, "calificacion_promedio", None)
        return round(promedio or 0, 2)

    def get_total_calificaciones(self, obj):
        return obj.calificaciones.count()


class ProgramarEnvioClienteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reservacion
        fields = [
            "id", "servicio", "fecha_inicio", "fecha_fin",
            "direccion_origen", "direccion_destino", "notas",
            "estado", "fecha_creacion",
        ]
        read_only_fields = ["id", "estado", "fecha_creacion"]

    def validate(self, attrs):
        validar_programacion_envio(
            servicio=attrs["servicio"],
            fecha_inicio=attrs["fecha_inicio"],
            fecha_fin=attrs["fecha_fin"],
        )
        return attrs

    def create(self, validated_data):
        request = self.context["request"]
        return Reservacion.objects.create(
            cliente=request.user,
            estado="PENDIENTE",
            **validated_data,
        )

class CalificacionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Calificacion
        fields = ['id', 'servicio', 'puntuacion', 'comentario', 'fecha_creacion']
        read_only_fields = ['id', 'fecha_creacion']

    def validate(self, attrs):
        cliente = self.context['request'].user
        servicio = attrs['servicio']

        reservacion_entregada = Reservacion.objects.filter(
            cliente=cliente,
            servicio=servicio,
            estado='ENTREGADO'
        ).exists()

        if not reservacion_entregada:
            raise serializers.ValidationError(
                "Solo puedes calificar servicios que ya han sido entregados."
            )


        if Calificacion.objects.filter(cliente=cliente, servicio=servicio).exists():
            raise serializers.ValidationError(
                "Ya has calificado este servicio anteriormente."
            )

        return attrs

    def create(self, validated_data):
        cliente = self.context['request'].user
        return Calificacion.objects.create(cliente=cliente, **validated_data)

# ── Transporte — Catalogo y detalle (integrante 2) ─────────────────────────

class RutaListSerializer(serializers.ModelSerializer):
    empresa_nombre = serializers.CharField(source='empresa.nombre_empresa', read_only=True)
    calificacion_promedio = serializers.SerializerMethodField()
    total_calificaciones = serializers.SerializerMethodField()

    class Meta:
        model = Ruta
        fields = [
            'id', 'origen', 'destino', 'fecha_hora_salida',
            'tiempo_estimado_horas', 'precio', 'estado',
            'empresa_nombre', 'calificacion_promedio', 'total_calificaciones',
        ]

    def get_calificacion_promedio(self, obj):
        cals = obj.calificaciones.all()
        if not cals.exists():
            return None
        return round(sum(c.puntuacion for c in cals) / cals.count(), 1)

    def get_total_calificaciones(self, obj):
        return obj.calificaciones.count()


class RutaDetailSerializer(RutaListSerializer):
    tipo_vehiculo = serializers.CharField(
        source='flota.tipo_vehiculo', read_only=True, default=None
    )
    capacidad_kg = serializers.DecimalField(
        source='flota.capacidad_carga_kg',
        max_digits=8, decimal_places=2, read_only=True, default=None
    )

    class Meta(RutaListSerializer.Meta):
        fields = RutaListSerializer.Meta.fields + ['tipo_vehiculo', 'capacidad_kg']


# ── Sugerencias de operadores ──────────────────────────────────────────────

class OperadorSugeridoSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    nombre = serializers.CharField()
    email = serializers.EmailField()
    zona_operacion = serializers.CharField()
    calificacion_promedio = serializers.FloatField()
    total_calificaciones = serializers.IntegerField()
    servicio_id = serializers.IntegerField()
    servicio_nombre = serializers.CharField()
    precio = serializers.DecimalField(max_digits=10, decimal_places=2)


# ── Carrito ────────────────────────────────────────────────────────────────

class CarritoItemSerializer(serializers.ModelSerializer):
    precio = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    descripcion = serializers.SerializerMethodField()

    class Meta:
        model = CarritoItem
        fields = [
            'id', 'tipo', 'servicio_envio', 'ruta',
            'fecha_inicio', 'fecha_fin', 'precio',
            'descripcion', 'fecha_agregado',
        ]
        read_only_fields = ['id', 'fecha_agregado', 'precio', 'descripcion']

    def get_descripcion(self, obj):
        if obj.tipo == 'ENVIO' and obj.servicio_envio:
            return f'{obj.servicio_envio.nombre} — {obj.servicio_envio.zona_cobertura}'
        if obj.tipo == 'TRANSPORTE' and obj.ruta:
            return f'{obj.ruta.origen} → {obj.ruta.destino}'
        return ''

    def validate(self, attrs):
        tipo = attrs.get('tipo')
        if tipo == 'ENVIO' and not attrs.get('servicio_envio'):
            raise serializers.ValidationError({'servicio_envio': 'Requerido para tipo ENVIO.'})
        if tipo == 'TRANSPORTE' and not attrs.get('ruta'):
            raise serializers.ValidationError({'ruta': 'Requerido para tipo TRANSPORTE.'})
        if tipo == 'TRANSPORTE' and attrs.get('ruta'):
            if attrs['ruta'].estado != 'ACTIVA':
                raise serializers.ValidationError({'ruta': 'La ruta no esta disponible.'})
        if tipo == 'ENVIO' and attrs.get('servicio_envio'):
            if attrs['servicio_envio'].estado != 'ACTIVO':
                raise serializers.ValidationError({'servicio_envio': 'El servicio no esta disponible.'})
        return attrs


# ── Reservaciones de transporte ────────────────────────────────────────────

class ReservacionTransporteSerializer(serializers.ModelSerializer):
    ruta_detalle = RutaListSerializer(source='ruta', read_only=True)
    puede_cancelar = serializers.BooleanField(read_only=True)
    empresa_nombre = serializers.CharField(source='ruta.empresa.nombre_empresa', read_only=True)

    class Meta:
        model = ReservacionTransporte
        fields = [
            'id', 'ruta', 'ruta_detalle', 'empresa_nombre',
            'estado', 'precio_pagado', 'puede_cancelar',
            'fecha_reservacion', 'fecha_cancelacion', 'motivo_cancelacion',
        ]
        read_only_fields = [
            'id', 'estado', 'precio_pagado', 'puede_cancelar',
            'fecha_reservacion', 'fecha_cancelacion', 'motivo_cancelacion',
            'ruta_detalle', 'empresa_nombre',
        ]


class CancelarReservacionSerializer(serializers.Serializer):
    motivo = serializers.CharField(required=False, allow_blank=True)


# ── Calificaciones de rutas ────────────────────────────────────────────────

class CalificacionRutaSerializer(serializers.ModelSerializer):
    cliente_email = serializers.EmailField(source='cliente.email', read_only=True)

    class Meta:
        model = CalificacionRuta
        fields = [
            'id', 'ruta', 'reservacion', 'puntuacion',
            'comentario', 'cliente_email', 'fecha_creacion',
        ]
        read_only_fields = ['id', 'cliente_email', 'fecha_creacion']

    def validate_puntuacion(self, value):
        if not (1 <= value <= 5):
            raise serializers.ValidationError('La puntuacion debe ser entre 1 y 5.')
        return value

    def validate(self, attrs):
        reservacion = attrs.get('reservacion')
        if reservacion:
            if reservacion.estado != 'ENTREGADO':
                raise serializers.ValidationError(
                    'Solo puedes calificar una ruta con estado ENTREGADO.'
                )
            if reservacion.cliente != self.context['request'].user:
                raise serializers.ValidationError('Esta reservacion no te pertenece.')
        return attrs


# ── Vista unificada de servicios contratados ───────────────────────────────

class ServicioContratadoSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    tipo = serializers.CharField()
    descripcion = serializers.CharField()
    estado = serializers.CharField()
    precio_pagado = serializers.DecimalField(max_digits=10, decimal_places=2)
    fecha = serializers.DateTimeField()
    puede_cancelar = serializers.BooleanField()
    calificado = serializers.BooleanField()


class ClienteReporteSerializer(serializers.ModelSerializer):
    class Meta:
        model = ReporteOperador
        fields = ["id", "servicio", "motivo", "descripcion", "evidencia", "estado", "fecha_creacion"]
        read_only_fields = ["id", "estado", "fecha_creacion"]

    def create(self, validated_data):

        servicio = validated_data.get("servicio")
        
        operador = servicio.operador if servicio else None

        return ReporteOperador.objects.create(
            cliente=self.context['request'].user,
            operador=operador,
            origen=ReporteOperador.ORIGEN_CLIENTE,
            **validated_data
        )
