from rest_framework import serializers

from apps.operators.models import Reservacion, Calificacion



class ReservacionSerializer(serializers.ModelSerializer):
    cliente_email = serializers.EmailField(source="cliente.email", read_only=True)
    cliente_nombre = serializers.SerializerMethodField()
    servicio_nombre = serializers.CharField(source="servicio.nombre", read_only=True)
    zona_cobertura = serializers.CharField(source="servicio.zona_cobertura", read_only=True)
    ya_calificado = serializers.SerializerMethodField()
    precio = serializers.DecimalField(source="servicio.precio", max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = Reservacion
        fields = [
            "id",
            "servicio",
            "servicio_nombre",
            "zona_cobertura",
            "precio",
            "cliente",
            "cliente_email",
            "cliente_nombre",
            "fecha_inicio",
            "fecha_fin",
            "direccion_origen",
            "direccion_destino",
            "estado",
            "notas",
            "fecha_creacion",
            "fecha_actualizacion",
            "ya_calificado"
        ]
        read_only_fields = [
            "id",
            "servicio",
            "cliente",
            "fecha_creacion",
            "fecha_actualizacion",
        ]

    def get_ya_calificado(self, obj):
        # Verifica si el cliente de esta reservación ya calificó este servicio
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return Calificacion.objects.filter(
                servicio=obj.servicio, 
                cliente=request.user
            ).exists()
        return False

    def get_cliente_nombre(self, obj):
        return f"{obj.cliente.nombre} {obj.cliente.apellido}".strip()


class ReservacionCalendarioSerializer(serializers.ModelSerializer):
    title = serializers.SerializerMethodField()
    start = serializers.DateTimeField(source="fecha_inicio")
    end = serializers.DateTimeField(source="fecha_fin")
    servicio_id = serializers.IntegerField(source="servicio.id", read_only=True)
    servicio_nombre = serializers.CharField(source="servicio.nombre", read_only=True)
    cliente_nombre = serializers.SerializerMethodField()

    class Meta:
        model = Reservacion
        fields = [
            "id",
            "title",
            "start",
            "end",
            "estado",
            "servicio_id",
            "servicio_nombre",
            "cliente_nombre",
            "direccion_origen",
            "direccion_destino",
        ]

    def get_title(self, obj):
        return f"{obj.servicio.nombre} - {obj.cliente.nombre}"

    def get_cliente_nombre(self, obj):
        return f"{obj.cliente.nombre} {obj.cliente.apellido}".strip()
    