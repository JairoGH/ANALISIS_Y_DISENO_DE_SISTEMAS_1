from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.operators.serializers import ReservacionSerializer
from apps.payments.models import MetodoPago, Pago
from apps.payments.serializers import (
    CheckoutSerializer,
    MetodoAlternativoSerializer,
    MetodoPagoSerializer,
    PagoSerializer,
    RegistrarTarjetaSerializer,
)
from apps.payments.services import cancelar_reservacion, es_admin, es_cliente, ingresos_por_tipo_servicio, procesar_checkout


class MetodosPagoView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not es_cliente(request.user):
            return Response({"error": "Solo clientes pueden consultar metodos de pago."}, status=403)
        metodos = MetodoPago.objects.filter(cliente=request.user, activo=True)
        return Response(MetodoPagoSerializer(metodos, many=True).data)


class RegistrarTarjetaView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not es_cliente(request.user):
            return Response({"error": "Solo clientes pueden registrar tarjetas."}, status=403)
        serializer = RegistrarTarjetaSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        metodo = serializer.save()
        return Response(MetodoPagoSerializer(metodo).data, status=status.HTTP_201_CREATED)


class RegistrarMetodoAlternativoView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not es_cliente(request.user):
            return Response({"error": "Solo clientes pueden registrar metodos de pago."}, status=403)
        serializer = MetodoAlternativoSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        metodo = serializer.save()
        return Response(MetodoPagoSerializer(metodo).data, status=status.HTTP_201_CREATED)


class CheckoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not es_cliente(request.user):
            return Response({"error": "Solo clientes pueden pagar reservaciones."}, status=403)

        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        metodo_pago_id = serializer.validated_data["metodo_pago"]

        # Pago de transporte (ruta)
        if serializer.validated_data.get("ruta"):
            from apps.payments.services import procesar_checkout_transporte
            reservacion_t, metodo = procesar_checkout_transporte(
                request.user,
                serializer.validated_data["ruta"],
                metodo_pago_id,
            )
            return Response({
                "message": "Pago exitoso. Reservacion de transporte confirmada.",
                "tipo": "TRANSPORTE",
                "reservacion_id": reservacion_t.id,
                "monto": str(reservacion_t.precio_pagado),
            })

        # Pago de envío (reservacion)
        reservacion, pago, metodo = procesar_checkout(
            request.user,
            serializer.validated_data["reservacion"],
            metodo_pago_id,
        )
        return Response({
            "message": "Pago exitoso. Reservacion confirmada.",
            "reservacion": ReservacionSerializer(reservacion).data,
            "pago": PagoSerializer(pago).data,
            "metodo_pago": MetodoPagoSerializer(metodo).data,
        })


class CancelarReservacionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, reservacion_id):
        if not es_cliente(request.user):
            return Response({"error": "Solo clientes pueden cancelar reservaciones."}, status=403)
        reservacion, reembolso = cancelar_reservacion(request.user, reservacion_id)
        return Response(
            {
                "message": "Reservacion cancelada correctamente.",
                "reservacion": ReservacionSerializer(reservacion).data,
                "reembolso": PagoSerializer(reembolso).data if reembolso else None,
            }
        )


class HistorialPagosView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not es_cliente(request.user):
            return Response({"error": "Solo clientes pueden consultar pagos."}, status=403)
        pagos = Pago.objects.select_related("reservacion", "reservacion__servicio", "metodo_pago").filter(cliente=request.user)
        return Response(PagoSerializer(pagos, many=True).data)


class AdminIngresosPorTipoServicioView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not es_admin(request.user):
            return Response({"error": "No autorizado."}, status=403)
        return Response(ingresos_por_tipo_servicio())
