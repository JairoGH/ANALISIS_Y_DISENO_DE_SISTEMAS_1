from decimal import Decimal

from rest_framework import serializers

from apps.operators.serializers import ReservacionSerializer
from apps.payments.models import MetodoPago, Pago
from apps.payments.services import SALDO_INICIAL, enmascarar_tarjeta, normalizar_numero_tarjeta, validar_luhn


class MetodoPagoSerializer(serializers.ModelSerializer):
    class Meta:
        model = MetodoPago
        fields = [
            "id",
            "tipo",
            "nombre",
            "titular",
            "numero_enmascarado",
            "ultimos_cuatro",
            "vencimiento",
            "saldo",
            "activo",
            "fecha_creacion",
        ]
        read_only_fields = fields


class RegistrarTarjetaSerializer(serializers.Serializer):
    numero = serializers.CharField(max_length=24)
    titular = serializers.CharField(max_length=120)
    vencimiento = serializers.CharField(max_length=7)
    cvv = serializers.CharField(max_length=4, min_length=3, write_only=True)

    def validate_numero(self, value):
        limpio = normalizar_numero_tarjeta(value)
        if not validar_luhn(limpio):
            raise serializers.ValidationError("Numero de tarjeta invalido segun algoritmo de Luhn.")
        return limpio

    def validate_cvv(self, value):
        if not value.isdigit():
            raise serializers.ValidationError("El CVV debe contener solo numeros.")
        return value

    def create(self, validated_data):
        request = self.context["request"]
        numero = validated_data["numero"]
        return MetodoPago.objects.create(
            cliente=request.user,
            tipo=MetodoPago.TIPO_TARJETA,
            nombre=f"Tarjeta terminada en {numero[-4:]}",
            titular=validated_data["titular"],
            vencimiento=validated_data["vencimiento"],
            numero_enmascarado=enmascarar_tarjeta(numero),
            ultimos_cuatro=numero[-4:],
            saldo=SALDO_INICIAL,
        )


class MetodoAlternativoSerializer(serializers.Serializer):
    tipo = serializers.ChoiceField(choices=[MetodoPago.TIPO_WALLET, MetodoPago.TIPO_TRANSFERENCIA])
    nombre = serializers.CharField(max_length=120, required=False, allow_blank=True)

    def create(self, validated_data):
        request = self.context["request"]
        tipo = validated_data["tipo"]
        nombre = validated_data.get("nombre") or ("Wallet simulado" if tipo == MetodoPago.TIPO_WALLET else "Transferencia simulada")
        return MetodoPago.objects.create(
            cliente=request.user,
            tipo=tipo,
            nombre=nombre,
            saldo=Decimal("1000.00"),
        )


class CheckoutSerializer(serializers.Serializer):
    reservacion = serializers.IntegerField(required=False, allow_null=True)
    ruta = serializers.IntegerField(required=False, allow_null=True)
    metodo_pago = serializers.IntegerField()

    def validate(self, attrs):
        if not attrs.get('reservacion') and not attrs.get('ruta'):
            raise serializers.ValidationError(
                "Debes proporcionar reservacion (envío) o ruta (transporte)."
            )
        return attrs


class PagoSerializer(serializers.ModelSerializer):
    metodo_nombre = serializers.CharField(source="metodo_pago.nombre", read_only=True)
    metodo_tipo = serializers.CharField(source="metodo_pago.tipo", read_only=True)
    reservacion_detalle = ReservacionSerializer(source="reservacion", read_only=True)

    class Meta:
        model = Pago
        fields = [
            "id",
            "reservacion",
            "reservacion_detalle",
            "metodo_pago",
            "metodo_nombre",
            "metodo_tipo",
            "tipo",
            "estado",
            "monto",
            "descripcion",
            "fecha_creacion",
        ]
        read_only_fields = fields
