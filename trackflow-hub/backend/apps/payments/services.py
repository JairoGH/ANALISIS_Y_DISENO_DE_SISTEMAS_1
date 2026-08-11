from decimal import Decimal

from django.db import transaction
from django.db.models import Sum
from django.utils import timezone
from rest_framework import serializers

from apps.operators.models import Reservacion
from apps.payments.models import MetodoPago, Pago


SALDO_INICIAL = Decimal("1000.00")


def validar_luhn(numero):
    digitos = [int(char) for char in str(numero).replace(" ", "") if char.isdigit()]
    if len(digitos) < 12:
        return False

    checksum = 0
    parity = len(digitos) % 2
    for index, digit in enumerate(digitos):
        if index % 2 == parity:
            digit *= 2
            if digit > 9:
                digit -= 9
        checksum += digit
    return checksum % 10 == 0


def normalizar_numero_tarjeta(numero):
    return "".join(char for char in str(numero) if char.isdigit())


def enmascarar_tarjeta(numero):
    limpio = normalizar_numero_tarjeta(numero)
    return f"**** **** **** {limpio[-4:]}"


def es_cliente(user):
    return user.is_authenticated and getattr(user, "rol", None) == "CLIENTE"


def es_admin(user):
    return user.is_authenticated and (user.is_staff or getattr(user, "rol", None) == "ADMIN")


@transaction.atomic
def procesar_checkout(cliente, reservacion_id, metodo_pago_id):
    try:
        reservacion = Reservacion.objects.select_for_update().select_related("servicio").get(
            pk=reservacion_id,
            cliente=cliente,
        )
    except Reservacion.DoesNotExist as exc:
        raise serializers.ValidationError({"reservacion": "Reservacion no encontrada."}) from exc

    if reservacion.estado == "CANCELADO":
        raise serializers.ValidationError({"reservacion": "No se puede pagar una reservacion cancelada."})
    if reservacion.estado == "CONFIRMADO":
        raise serializers.ValidationError({"reservacion": "La reservacion ya esta confirmada."})

    try:
        metodo = MetodoPago.objects.select_for_update().get(
            pk=metodo_pago_id,
            cliente=cliente,
            activo=True,
        )
    except MetodoPago.DoesNotExist as exc:
        raise serializers.ValidationError({"metodo_pago": "Metodo de pago no encontrado."}) from exc

    monto = reservacion.servicio.precio
    if metodo.saldo < monto:
        Pago.objects.create(
            cliente=cliente,
            reservacion=reservacion,
            metodo_pago=metodo,
            tipo=Pago.TIPO_CHECKOUT,
            estado=Pago.ESTADO_RECHAZADO,
            monto=monto,
            descripcion="Saldo insuficiente.",
        )
        raise serializers.ValidationError({"saldo": "Saldo insuficiente para confirmar la reservacion."})

    metodo.saldo -= monto
    metodo.save(update_fields=["saldo", "fecha_actualizacion"])

    reservacion.estado = "CONFIRMADO"
    reservacion.save(update_fields=["estado", "fecha_actualizacion"])

    pago = Pago.objects.create(
        cliente=cliente,
        reservacion=reservacion,
        metodo_pago=metodo,
        tipo=Pago.TIPO_CHECKOUT,
        estado=Pago.ESTADO_APROBADO,
        monto=monto,
        descripcion="Pago de reservacion confirmado.",
    )
    return reservacion, pago, metodo


@transaction.atomic
def cancelar_reservacion(cliente, reservacion_id):
    try:
        reservacion = Reservacion.objects.select_for_update().select_related("servicio").get(
            pk=reservacion_id,
            cliente=cliente,
        )
    except Reservacion.DoesNotExist as exc:
        raise serializers.ValidationError({"reservacion": "Reservacion no encontrada."}) from exc

    if reservacion.estado == "CANCELADO":
        raise serializers.ValidationError({"reservacion": "La reservacion ya esta cancelada."})

    limite = timezone.now() + timezone.timedelta(hours=24)
    if reservacion.fecha_inicio <= limite:
        raise serializers.ValidationError({"fecha_inicio": "Solo puedes cancelar hasta 24 horas antes del envio."})

    pago = (
        Pago.objects.select_for_update()
        .filter(
            reservacion=reservacion,
            cliente=cliente,
            tipo=Pago.TIPO_CHECKOUT,
            estado=Pago.ESTADO_APROBADO,
        )
        .order_by("-fecha_creacion")
        .first()
    )

    reembolso = None
    if pago and pago.metodo_pago:
        metodo = MetodoPago.objects.select_for_update().get(pk=pago.metodo_pago_id)
        metodo.saldo += pago.monto
        metodo.save(update_fields=["saldo", "fecha_actualizacion"])
        pago.estado = Pago.ESTADO_REEMBOLSADO
        pago.save(update_fields=["estado"])
        reembolso = Pago.objects.create(
            cliente=cliente,
            reservacion=reservacion,
            metodo_pago=metodo,
            tipo=Pago.TIPO_REEMBOLSO,
            estado=Pago.ESTADO_APROBADO,
            monto=pago.monto,
            descripcion="Reembolso completo por cancelacion con mas de 24 horas.",
        )

    reservacion.estado = "CANCELADO"
    reservacion.save(update_fields=["estado", "fecha_actualizacion"])
    return reservacion, reembolso


def ingresos_por_tipo_servicio():
    total = (
        Pago.objects.filter(tipo=Pago.TIPO_CHECKOUT, estado__in=[Pago.ESTADO_APROBADO, Pago.ESTADO_REEMBOLSADO])
        .aggregate(total=Sum("monto"))
        .get("total")
        or Decimal("0.00")
    )
    reembolsos = (
        Pago.objects.filter(tipo=Pago.TIPO_REEMBOLSO, estado=Pago.ESTADO_APROBADO)
        .aggregate(total=Sum("monto"))
        .get("total")
        or Decimal("0.00")
    )
    neto = total - reembolsos

    detalle = (
        Pago.objects.filter(tipo=Pago.TIPO_CHECKOUT, estado__in=[Pago.ESTADO_APROBADO, Pago.ESTADO_REEMBOLSADO])
        .values("reservacion__servicio__nombre", "reservacion__servicio__zona_cobertura")
        .annotate(total=Sum("monto"))
        .order_by("-total")
    )

    return {
        "resumen": [
            {
                "tipo_servicio": "Envios",
                "ingresos_brutos": float(total),
                "reembolsos": float(reembolsos),
                "ingresos_netos": float(neto),
            }
        ],
        "detalle_servicios": [
            {
                "servicio": item["reservacion__servicio__nombre"] or "Servicio sin nombre",
                "zona": item["reservacion__servicio__zona_cobertura"] or "Sin zona",
                "total": float(item["total"] or Decimal("0.00")),
            }
            for item in detalle
        ],
    }

@transaction.atomic
def procesar_checkout_transporte(cliente, ruta_id, metodo_pago_id):
    from apps.transport.models import Ruta
    from apps.clients.models import ReservacionTransporte

    try:
        ruta = Ruta.objects.select_for_update().get(pk=ruta_id, estado='ACTIVA')
    except Ruta.DoesNotExist as exc:
        raise serializers.ValidationError({'ruta': 'Ruta no encontrada o no disponible.'}) from exc

    try:
        metodo = MetodoPago.objects.select_for_update().get(
            pk=metodo_pago_id, cliente=cliente, activo=True
        )
    except MetodoPago.DoesNotExist as exc:
        raise serializers.ValidationError({'metodo_pago': 'Metodo de pago no encontrado.'}) from exc

    monto = ruta.precio
    if metodo.saldo < monto:
        raise serializers.ValidationError({'saldo': 'Saldo insuficiente para confirmar la reservacion.'})

    metodo.saldo -= monto
    metodo.save(update_fields=['saldo', 'fecha_actualizacion'])

    reservacion_transporte = ReservacionTransporte.objects.create(
        cliente=cliente,
        ruta=ruta,
        precio_pagado=monto,
        estado='ACTIVO',
    )

    return reservacion_transporte, metodo