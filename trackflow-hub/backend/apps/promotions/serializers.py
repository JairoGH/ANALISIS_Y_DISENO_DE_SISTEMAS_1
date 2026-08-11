from rest_framework import serializers

from apps.promotions.models import Cupon, HistorialCupon


class CuponSerializer(serializers.ModelSerializer):
    vigente = serializers.BooleanField(read_only=True)

    class Meta:
        model = Cupon
        fields = [
            "id",
            "codigo",
            "descuento",
            "fecha_inicio",
            "fecha_fin",
            "tipo_emisor",
            "emisor_id",
            "descripcion",
            "activo",
            "vigente",
            "fecha_creacion",
        ]
        read_only_fields = ["id", "tipo_emisor", "emisor_id", "fecha_creacion"]

    def validate_descuento(self, value):
        if value < 1 or value > 100:
            raise serializers.ValidationError("El descuento debe estar entre 1 y 100.")
        return value

    def validate(self, attrs):
        inicio = attrs.get("fecha_inicio", getattr(self.instance, "fecha_inicio", None))
        fin = attrs.get("fecha_fin", getattr(self.instance, "fecha_fin", None))
        if inicio and fin and fin < inicio:
            raise serializers.ValidationError({"fecha_fin": "La fecha final no puede ser menor que la inicial."})
        return attrs


class EnviarCuponSerializer(serializers.Serializer):
    correos = serializers.ListField(
        child=serializers.EmailField(),
        allow_empty=False,
        required=False,
    )
    mensaje = serializers.CharField(required=False, allow_blank=True, max_length=500)

    def validate(self, attrs):
        if not attrs.get("correos"):
            raise serializers.ValidationError({"correos": "Debe indicar al menos un correo destinatario."})
        return attrs
    
class HistorialCuponSerializer(serializers.ModelSerializer):
    # Extraemos datos específicos del cupón asociado para que el frontend los pueda dibujar fácilmente
    codigo = serializers.CharField(source='cupon.codigo', read_only=True)
    descuento = serializers.IntegerField(source='cupon.descuento', read_only=True)
    descripcion = serializers.CharField(source='cupon.descripcion', read_only=True)

    class Meta:
        model = HistorialCupon
        fields = ["id", "codigo", "descuento", "descripcion", "fecha_canje"]
