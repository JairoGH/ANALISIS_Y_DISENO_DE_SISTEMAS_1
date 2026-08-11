from datetime import timedelta

from django.db.models import Avg, Q
from django.utils import timezone
from rest_framework import serializers

from apps.operators.models import Reservacion, ServicioEnvio


def obtener_servicios_envio_activos(params):
    queryset = ServicioEnvio.objects.select_related(
        "operador",
        "operador__usuario",
    ).prefetch_related(
        "fotos",
        "calificaciones",
    ).filter(
        estado="ACTIVO",
    ).annotate(
        calificacion_promedio=Avg("calificaciones__puntuacion"),
    )

    zona = params.get("zona")
    operador = params.get("operador")
    nombre = params.get("nombre")
    precio_min = params.get("precio_min")
    precio_max = params.get("precio_max")
    capacidad_min = params.get("capacidad_min")
    capacidad_max = params.get("capacidad_max")
    calificacion_min = params.get("calificacion_min")
    orden = params.get("orden")

    if zona:
        queryset = queryset.filter(zona_cobertura__icontains=zona)

    if operador:
        queryset = queryset.filter(
            Q(operador__usuario__nombre__icontains=operador)
            | Q(operador__usuario__apellido__icontains=operador)
            | Q(operador__usuario__email__icontains=operador)
        )

    if nombre:
        queryset = queryset.filter(nombre__icontains=nombre)

    if precio_min:
        queryset = queryset.filter(precio__gte=precio_min)

    if precio_max:
        queryset = queryset.filter(precio__lte=precio_max)

    if capacidad_min:
        queryset = queryset.filter(capacidad_carga_kg__gte=capacidad_min)

    if capacidad_max:
        queryset = queryset.filter(capacidad_carga_kg__lte=capacidad_max)

    if calificacion_min:
        queryset = queryset.filter(calificacion_promedio__gte=calificacion_min)

    if orden == "nombre":
        queryset = queryset.order_by("nombre")
    elif orden == "precio_asc":
        queryset = queryset.order_by("precio")
    elif orden == "precio_desc":
        queryset = queryset.order_by("-precio")
    elif orden == "capacidad_desc":
        queryset = queryset.order_by("-capacidad_carga_kg")
    elif orden == "calificacion_desc":
        queryset = queryset.order_by("-calificacion_promedio")
    else:
        queryset = queryset.order_by("-fecha_creacion")

    return queryset


def validar_programacion_envio(servicio, fecha_inicio, fecha_fin):
    if servicio.estado != "ACTIVO":
        raise serializers.ValidationError(
            {"servicio": ["El servicio seleccionado no está disponible."]}
        )

    if fecha_inicio < timezone.now() + timedelta(hours=24):
        raise serializers.ValidationError(
            {"fecha_inicio": ["El envío debe programarse con al menos 24 horas de anticipación."]}
        )

    if fecha_fin <= fecha_inicio:
        raise serializers.ValidationError(
            {"fecha_fin": ["La fecha final debe ser mayor que la fecha inicial."]}
        )

    existe_traslape = Reservacion.objects.filter(
        servicio=servicio,
        fecha_inicio__lt=fecha_fin,
        fecha_fin__gt=fecha_inicio,
    ).exclude(
        estado="CANCELADO",
    ).exists()

    if existe_traslape:
        raise serializers.ValidationError(
            {"fecha_inicio": ["El servicio ya tiene una reservación en ese horario."]}
        )
    
