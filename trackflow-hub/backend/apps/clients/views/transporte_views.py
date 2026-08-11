from django.db.models import Avg, Q
from django.utils import timezone

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.clients.models import CarritoItem, CalificacionRuta, ReservacionTransporte
from apps.clients.serializers import (
    CalificacionRutaSerializer,
    CarritoItemSerializer,
    CancelarReservacionSerializer,
    OperadorSugeridoSerializer,
    ReservacionTransporteSerializer,
    RutaDetailSerializer,
    RutaListSerializer,
    ServicioContratadoSerializer,
)
from apps.operators.models import Calificacion, ServicioEnvio
from apps.transport.models import Ruta


def es_administrador(user):
    return user.is_authenticated and (
        user.is_staff or getattr(user, 'rol', None) == 'ADMIN'
    )


def es_cliente(user):
    return user.is_authenticated and getattr(user, 'rol', None) == 'CLIENTE'


# ── Catalogo de transporte ─────────────────────────────────────────────────

class RutaListView(APIView):
    """
    GET /api/clientes/transporte/
    Lista rutas activas con filtros opcionales.
    Query params: destino, fecha, empresa, tipo, precio_min, precio_max, orden
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = Ruta.objects.filter(estado='ACTIVA').select_related(
            'empresa', 'flota'
        ).prefetch_related('calificaciones')

        destino    = request.query_params.get('destino')
        fecha      = request.query_params.get('fecha')
        empresa    = request.query_params.get('empresa')
        tipo       = request.query_params.get('tipo')
        precio_min = request.query_params.get('precio_min')
        precio_max = request.query_params.get('precio_max')
        orden      = request.query_params.get('orden', 'hora')

        if destino:    qs = qs.filter(destino__icontains=destino)
        if fecha:      qs = qs.filter(fecha_hora_salida__date=fecha)
        if empresa:    qs = qs.filter(empresa__nombre_empresa__icontains=empresa)
        if tipo:       qs = qs.filter(flota__tipo_vehiculo__icontains=tipo)
        if precio_min: qs = qs.filter(precio__gte=precio_min)
        if precio_max: qs = qs.filter(precio__lte=precio_max)

        if orden == 'precio_asc':
            qs = qs.order_by('precio')
        elif orden == 'precio_desc':
            qs = qs.order_by('-precio')
        elif orden == 'calificacion':
            qs = qs.annotate(avg_cal=Avg('calificaciones__puntuacion')).order_by('-avg_cal')
        else:
            qs = qs.order_by('fecha_hora_salida')

        return Response(RutaListSerializer(qs, many=True).data)


class RutaDetailView(APIView):
    """
    GET /api/clientes/transporte/<pk>/
    Detalle completo de una ruta activa.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            ruta = Ruta.objects.select_related('empresa', 'flota').prefetch_related(
                'calificaciones'
            ).get(pk=pk, estado='ACTIVA')
        except Ruta.DoesNotExist:
            return Response({'error': 'Ruta no encontrada.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(RutaDetailSerializer(ruta).data)


# ── Sugerencias de operadores ──────────────────────────────────────────────

class OperadoresSugeridosPorZonaView(APIView):
    """
    GET /api/clientes/transporte/<pk>/operadores-sugeridos/
    Top 3 operadores mejor calificados para la zona destino de la ruta.
    Caso de uso: cliente elige transporte primero.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            ruta = Ruta.objects.get(pk=pk)
        except Ruta.DoesNotExist:
            return Response({'error': 'Ruta no encontrada.'}, status=status.HTTP_404_NOT_FOUND)

        zona_destino = ruta.destino.split(',')[0]
        servicios = ServicioEnvio.objects.filter(
            estado='ACTIVO',
            zona_cobertura__icontains=zona_destino,
        ).select_related('operador__usuario').prefetch_related('calificaciones')

        resultado = []
        operadores_vistos = set()

        for servicio in servicios:
            op_id = servicio.operador.id
            if op_id in operadores_vistos:
                continue
            operadores_vistos.add(op_id)

            cals = Calificacion.objects.filter(servicio__operador=servicio.operador)
            promedio = (
                round(sum(c.puntuacion for c in cals) / cals.count(), 1)
                if cals.exists() else 0.0
            )

            resultado.append({
                'id': op_id,
                'nombre': f'{servicio.operador.usuario.nombre} {servicio.operador.usuario.apellido}',
                'email': servicio.operador.usuario.email,
                'zona_operacion': servicio.operador.zona_operacion,
                'calificacion_promedio': promedio,
                'total_calificaciones': cals.count(),
                'servicio_id': servicio.id,
                'servicio_nombre': servicio.nombre,
                'precio': servicio.precio,
            })

        resultado.sort(key=lambda x: x['calificacion_promedio'], reverse=True)
        top3 = resultado[:3]

        return Response({
            'zona_destino': ruta.destino,
            'sugeridos': OperadorSugeridoSerializer(top3, many=True).data,
            'total_disponibles': len(resultado),
        })


class TransportesSugeridosPorEnvioView(APIView):
    """
    GET /api/clientes/envios/<pk>/transportes-sugeridos/
    Top 3 rutas mejor calificadas hacia la zona del servicio de envio.
    Caso de uso: cliente elige envio primero.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            servicio = ServicioEnvio.objects.get(pk=pk, estado='ACTIVO')
        except ServicioEnvio.DoesNotExist:
            return Response({'error': 'Servicio no encontrado.'}, status=status.HTTP_404_NOT_FOUND)

        zona = servicio.zona_cobertura.split(',')[0]
        rutas = (
            Ruta.objects.filter(estado='ACTIVA', destino__icontains=zona)
            .select_related('empresa')
            .prefetch_related('calificaciones')
            .annotate(avg_cal=Avg('calificaciones__puntuacion'))
            .order_by('-avg_cal')[:3]
        )

        return Response({
            'zona_envio': servicio.zona_cobertura,
            'rutas_sugeridas': RutaListSerializer(rutas, many=True).data,
        })


# ── Carrito persistente ────────────────────────────────────────────────────

class CarritoView(APIView):
    """
    GET  /api/clientes/carrito/  — listar items
    POST /api/clientes/carrito/  — agregar item
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not es_cliente(request.user):
            return Response({'error': 'Solo clientes pueden usar el carrito.'}, status=403)

        items = CarritoItem.objects.filter(cliente=request.user).select_related(
            'servicio_envio', 'ruta'
        )
        total = sum(item.precio for item in items)
        return Response({
            'items': CarritoItemSerializer(items, many=True).data,
            'total': total,
            'cantidad': items.count(),
        })

    def post(self, request):
        if not es_cliente(request.user):
            return Response({'error': 'Solo clientes pueden usar el carrito.'}, status=403)

        serializer = CarritoItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        item = serializer.save(cliente=request.user)
        return Response(CarritoItemSerializer(item).data, status=status.HTTP_201_CREATED)


class CarritoItemDeleteView(APIView):
    """
    DELETE /api/clientes/carrito/<pk>/  — eliminar un item
    """
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        if not es_cliente(request.user):
            return Response({'error': 'Solo clientes pueden usar el carrito.'}, status=403)

        try:
            item = CarritoItem.objects.get(pk=pk, cliente=request.user)
        except CarritoItem.DoesNotExist:
            return Response({'error': 'Item no encontrado.'}, status=status.HTTP_404_NOT_FOUND)

        item.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class CarritoLimpiarView(APIView):
    """
    DELETE /api/clientes/carrito/limpiar/  — vaciar carrito completo
    """
    permission_classes = [IsAuthenticated]

    def delete(self, request):
        if not es_cliente(request.user):
            return Response({'error': 'Solo clientes pueden usar el carrito.'}, status=403)

        CarritoItem.objects.filter(cliente=request.user).delete()
        return Response({'message': 'Carrito vaciado correctamente.'})


# ── Servicios contratados / completados ───────────────────────────────────

class ServiciosContratadosView(APIView):
    """
    GET /api/clientes/mis-servicios/
    Vista unificada: envios (integrante 1) + transportes (integrante 2).
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not es_cliente(request.user):
            return Response({'error': 'Solo clientes pueden ver sus servicios.'}, status=403)

        resultado = []

        # Reservaciones de transporte (propias)
        for r in ReservacionTransporte.objects.filter(
            cliente=request.user
        ).select_related('ruta', 'ruta__empresa'):
            calificado = CalificacionRuta.objects.filter(reservacion=r).exists()
            resultado.append({
                'id': r.id,
                'tipo': 'TRANSPORTE',
                'descripcion': f'{r.ruta.origen} → {r.ruta.destino}',
                'estado': r.estado,
                'precio_pagado': r.precio_pagado,
                'fecha': r.fecha_reservacion,
                'puede_cancelar': r.puede_cancelar,
                'calificado': calificado,
            })

        # Reservaciones de envio (integrante 1) — importacion segura
        try:
            from apps.operators.models import Reservacion as ReservacionEnvio
            for r in ReservacionEnvio.objects.filter(
                cliente=request.user
            ).select_related('servicio', 'servicio__operador'):
                calificado = Calificacion.objects.filter(
                    servicio=r.servicio, cliente=request.user
                ).exists()
                resultado.append({
                    'id': r.id,
                    'tipo': 'ENVIO',
                    'descripcion': f'{r.servicio.nombre} — {r.servicio.zona_cobertura}',
                    'estado': r.estado,
                    'precio_pagado': r.servicio.precio,
                    'fecha': r.fecha_inicio,
                    'puede_cancelar': False,
                    'calificado': calificado,
                })
        except Exception:
            pass

        resultado.sort(key=lambda x: x['fecha'], reverse=True)
        return Response(ServicioContratadoSerializer(resultado, many=True).data)


# ── Cancelacion de reservaciones de transporte ────────────────────────────

class CancelarReservacionTransporteView(APIView):
    """
    PATCH /api/clientes/transporte/reservaciones/<pk>/cancelar/
    Cancela una reservacion hasta 24 horas antes de la salida.
    """
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if not es_cliente(request.user):
            return Response({'error': 'Solo clientes pueden cancelar reservaciones.'}, status=403)

        try:
            reservacion = ReservacionTransporte.objects.select_related('ruta').get(
                pk=pk, cliente=request.user
            )
        except ReservacionTransporte.DoesNotExist:
            return Response({'error': 'Reservacion no encontrada.'}, status=status.HTTP_404_NOT_FOUND)

        if not reservacion.puede_cancelar:
            return Response(
                {'error': 'No se puede cancelar con menos de 24 horas de anticipacion o ya fue cancelada.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = CancelarReservacionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        reservacion.estado = 'CANCELADO'
        reservacion.fecha_cancelacion = timezone.now()
        reservacion.motivo_cancelacion = serializer.validated_data.get('motivo', '')
        reservacion.save(update_fields=['estado', 'fecha_cancelacion', 'motivo_cancelacion'])

        return Response({
            'message': 'Reservacion cancelada correctamente.',
            'reservacion': ReservacionTransporteSerializer(reservacion).data,
        })


# ── Calificaciones de rutas ────────────────────────────────────────────────

class CalificacionRutaView(APIView):
    """
    POST /api/clientes/transporte/calificaciones/  — calificar ruta finalizada
    GET  /api/clientes/transporte/calificaciones/  — listar calificaciones del cliente
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not es_cliente(request.user):
            return Response({'error': 'Solo clientes pueden calificar.'}, status=403)

        serializer = CalificacionRutaSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        calificacion = serializer.save(cliente=request.user)
        return Response(CalificacionRutaSerializer(calificacion).data, status=status.HTTP_201_CREATED)

    def get(self, request):
        cals = CalificacionRuta.objects.filter(
            cliente=request.user
        ).select_related('ruta', 'ruta__empresa')
        return Response(CalificacionRutaSerializer(cals, many=True).data)


# ── Vista administrativa ───────────────────────────────────────────────────

class AdminTransporteView(APIView):
    """
    GET /api/clientes/admin/transporte/
    Transporte por zona y empresa para el administrador.
    Query params: zona, empresa
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not es_administrador(request.user):
            return Response({'error': 'No autorizado.'}, status=403)

        zona    = request.query_params.get('zona')
        empresa = request.query_params.get('empresa')

        qs = Ruta.objects.select_related('empresa', 'flota').prefetch_related(
            'calificaciones', 'reservaciones'
        )

        if zona:
            qs = qs.filter(Q(origen__icontains=zona) | Q(destino__icontains=zona))
        if empresa:
            qs = qs.filter(empresa__nombre_empresa__icontains=empresa)

        qs = qs.order_by('empresa__nombre_empresa', 'destino')

        data = []
        for ruta in qs:
            cals = ruta.calificaciones.all()
            data.append({
                'id': ruta.id,
                'origen': ruta.origen,
                'destino': ruta.destino,
                'empresa': ruta.empresa.nombre_empresa,
                'estado': ruta.estado,
                'precio': str(ruta.precio),
                'fecha_salida': ruta.fecha_hora_salida,
                'total_reservaciones': ruta.reservaciones.count(),
                'calificacion_promedio': (
                    round(sum(c.puntuacion for c in cals) / cals.count(), 1)
                    if cals.exists() else None
                ),
            })

        return Response(data)