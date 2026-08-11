from decimal import Decimal

from django.core.mail import send_mail
from django.conf import settings
from django.db.models import Count, Max
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.operators.models import Calificacion, Reservacion, ServicioEnvio
from apps.promotions.models import Cupon, HistorialCupon
from apps.promotions.pdf import build_report_pdf, format_money, pdf_response
from apps.promotions.serializers import CuponSerializer, EnviarCuponSerializer, HistorialCuponSerializer
from apps.transport.models import Flota, Ruta
from apps.notifications.services import notificar_cupon
from apps.users.models import CustomUser

def _emisor_from_user(user):
    if getattr(user, "rol", None) == "OPERADOR" and hasattr(user, "perfil_operador"):
        return Cupon.TIPO_EMISOR_OPERADOR, user.perfil_operador.id
    if getattr(user, "rol", None) == "EMPRESA" and hasattr(user, "perfil_empresa_transporte"):
        return Cupon.TIPO_EMISOR_EMPRESA, user.perfil_empresa_transporte.id
    return None, None


class CuponListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        tipo_emisor, emisor_id = _emisor_from_user(request.user)
        if not tipo_emisor:
            return Response({"error": "Solo operadores y empresas pueden gestionar cupones."}, status=403)

        cupones = Cupon.objects.filter(tipo_emisor=tipo_emisor, emisor_id=emisor_id)
        return Response(CuponSerializer(cupones, many=True).data)

    def post(self, request):
        tipo_emisor, emisor_id = _emisor_from_user(request.user)
        if not tipo_emisor:
            return Response({"error": "Solo operadores y empresas pueden crear cupones."}, status=403)

        serializer = CuponSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        cupon = serializer.save(tipo_emisor=tipo_emisor, emisor_id=emisor_id)
        return Response(CuponSerializer(cupon).data, status=status.HTTP_201_CREATED)


class CuponDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, request, pk):
        tipo_emisor, emisor_id = _emisor_from_user(request.user)
        return get_object_or_404(Cupon, pk=pk, tipo_emisor=tipo_emisor, emisor_id=emisor_id)

    def patch(self, request, pk):
        cupon = self.get_object(request, pk)
        serializer = CuponSerializer(cupon, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        cupon = self.get_object(request, pk)
        cupon.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class EnviarCuponView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        tipo_emisor, emisor_id = _emisor_from_user(request.user)
        cupon = get_object_or_404(Cupon, pk=pk, tipo_emisor=tipo_emisor, emisor_id=emisor_id)
        serializer = EnviarCuponSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        correos = serializer.validated_data["correos"]
        mensaje = serializer.validated_data.get("mensaje") or "Puedes usar este cupon en TrackFlow-HUB."
        asunto = f"Cupon TrackFlow-HUB: {cupon.codigo}"
        cuerpo = (
            f"{mensaje}\n\n"
            f"Codigo: {cupon.codigo}\n"
            f"Descuento: {cupon.descuento}%\n"
            f"Vigencia: {cupon.fecha_inicio} al {cupon.fecha_fin}\n"
        )

        # Enviar por correo + crear notificación en BD para cada destinatario
        enviados = 0
        for correo in correos:
            try:
                # Buscar el usuario por correo para crear la notificación en BD
                usuario_destino = CustomUser.objects.filter(email=correo).first()
                emisor_nombre = (
                    request.user.perfil_operador.zona_operacion
                    if getattr(request.user, 'rol', None) == 'OPERADOR'
                    else getattr(getattr(request.user, 'perfil_empresa_transporte', None), 'nombre_empresa', request.user.email)
                )
                if usuario_destino:
                    # notificar_cupon envía el correo Y crea la notificación en BD
                    notificar_cupon(
                        usuario_destino,
                        cupon.codigo,
                        cupon.descuento,
                        cupon.fecha_fin,
                        emisor_nombre,
                    )
                else:
                    # Usuario no registrado: solo enviar correo directo
                    send_mail(asunto, cuerpo, settings.DEFAULT_FROM_EMAIL, [correo], fail_silently=False)
                enviados += 1
            except Exception:
                pass

        return Response({"message": "Cupon enviado correctamente.", "destinatarios": enviados})

class ReporteOperadorPDFView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, tipo):
        perfil = getattr(request.user, "perfil_operador", None)
        if not perfil:
            return Response({"error": "Solo operadores pueden descargar este reporte."}, status=403)

        servicios = ServicioEnvio.objects.filter(operador=perfil).order_by("nombre")
        reservaciones = Reservacion.objects.select_related("servicio", "cliente").filter(
            servicio__operador=perfil
        )
        reservaciones_cobradas = reservaciones.exclude(estado="CANCELADO")
        total_bruto = sum((reserva.servicio.precio for reserva in reservaciones_cobradas), Decimal("0"))
        total_operador = (total_bruto * Decimal("0.80")).quantize(Decimal("0.01"))
        total_plataforma = (total_bruto * Decimal("0.20")).quantize(Decimal("0.01"))

        sections = []
        if tipo in ("ganancias", "general"):
            sections.append(
                {
                    "title": "Ganancias generales",
                    "headers": ["Indicador", "Valor"],
                    "rows": [
                        ["Servicios publicados", servicios.count()],
                        ["Reservaciones cobradas", reservaciones_cobradas.count()],
                        ["Total bruto", format_money(total_bruto)],
                        ["Operador 80%", format_money(total_operador)],
                        ["Plataforma 20%", format_money(total_plataforma)],
                    ],
                }
            )
        if tipo in ("servicios", "general"):
            reservas_por_servicio = {}
            for reserva in reservaciones_cobradas:
                data = reservas_por_servicio.setdefault(
                    reserva.servicio_id,
                    {"cantidad": 0, "bruto": Decimal("0")},
                )
                data["cantidad"] += 1
                data["bruto"] += reserva.servicio.precio

            sections.append(
                {
                    "title": "Ganancias por servicio",
                    "headers": ["Servicio", "Zona", "Reservas", "Bruto", "Operador", "Plataforma", "Estado"],
                    "rows": [
                        [
                            servicio.nombre,
                            servicio.zona_cobertura,
                            reservas_por_servicio.get(servicio.id, {}).get("cantidad", 0),
                            format_money(reservas_por_servicio.get(servicio.id, {}).get("bruto", Decimal("0"))),
                            format_money(reservas_por_servicio.get(servicio.id, {}).get("bruto", Decimal("0")) * Decimal("0.80")),
                            format_money(reservas_por_servicio.get(servicio.id, {}).get("bruto", Decimal("0")) * Decimal("0.20")),
                            servicio.estado,
                        ]
                        for servicio in servicios
                    ],
                }
            )
        if tipo in ("clientes", "general"):
            sections.append(
                {
                    "title": "Historial de clientes",
                    "headers": ["Cliente", "Reservaciones", "Ultima actividad", "Total pagado"],
                    "rows": [
                        [
                            row["cliente__email"],
                            row["total"],
                            row["ultima"].date() if row["ultima"] else "-",
                            format_money(
                                sum(
                                    reserva.servicio.precio
                                    for reserva in reservaciones_cobradas
                                    if reserva.cliente_id == row["cliente"]
                                )
                            ),
                        ]
                        for row in reservaciones_cobradas
                        .values("cliente", "cliente__email")
                        .annotate(total=Count("id"), ultima=Max("fecha_inicio"))
                        .order_by("cliente__email")
                    ],
                }
            )
        if tipo in ("calificaciones", "general"):
            sections.append(
                {
                    "title": "Calificaciones y comentarios",
                    "headers": ["Servicio", "Cliente", "Puntuacion", "Comentario"],
                    "rows": [
                        [cal.servicio.nombre, cal.cliente.email, str(cal.puntuacion), cal.comentario or "Sin comentario"]
                        for cal in Calificacion.objects.filter(servicio__operador=perfil).select_related("servicio", "cliente")
                    ],
                }
            )

        if not sections:
            return Response({"error": "Tipo de reporte no valido."}, status=400)

        content = build_report_pdf(
            "Reporte de operador",
            f"Generado el {timezone.localdate()} para {request.user.email}",
            sections,
        )
        return pdf_response(content, f"reporte-operador-{tipo}.pdf")


class ReporteEmpresaPDFView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, tipo):
        perfil = getattr(request.user, "perfil_empresa_transporte", None)
        if not perfil:
            return Response({"error": "Solo empresas pueden descargar este reporte."}, status=403)

        rutas = Ruta.objects.select_related("flota").filter(empresa=perfil).order_by("-fecha_hora_salida")
        flotas = Flota.objects.filter(empresa=perfil).order_by("placa")
        total_rutas = sum((ruta.precio for ruta in rutas), Decimal("0"))
        ganancia_empresa = (total_rutas * Decimal("0.90")).quantize(Decimal("0.01"))
        comision_plataforma = (total_rutas * Decimal("0.10")).quantize(Decimal("0.01"))

        sections = []
        if tipo in ("ganancias", "general"):
            sections.append(
                {
                    "title": "Ganancias",
                    "headers": ["Indicador", "Valor"],
                    "rows": [
                        ["Empresa", perfil.nombre_empresa],
                        ["Rutas registradas", rutas.count()],
                        ["Total por rutas", format_money(total_rutas)],
                        ["Empresa 90%", format_money(ganancia_empresa)],
                        ["Plataforma 10%", format_money(comision_plataforma)],
                    ],
                }
            )
        if tipo in ("servicios", "general"):
            sections.append(
                {
                    "title": "Historial de servicios registrados",
                    "headers": ["Origen", "Destino", "Salida", "Precio", "Unidad", "Estado"],
                    "rows": [
                        [
                            ruta.origen,
                            ruta.destino,
                            ruta.fecha_hora_salida,
                            format_money(ruta.precio),
                            ruta.flota.placa if ruta.flota else "Sin unidad",
                            ruta.estado,
                        ]
                        for ruta in rutas
                    ],
                }
            )
        if tipo in ("calificaciones", "general"):
            sections.append(
                {
                    "title": "Calificaciones y resenas",
                    "headers": ["Resumen", "Valor"],
                    "rows": [
                        ["Modulo de calificaciones de transporte", "Pendiente de integracion"],
                        ["Rutas disponibles para calificar", rutas.count()],
                    ],
                    "note": "Aun no existe un modelo de calificaciones para rutas de transporte; se muestra el contexto disponible.",
                }
            )
        if tipo in ("rutas", "general"):
            estado_counts = {}
            for ruta in rutas:
                estado_counts[ruta.estado] = estado_counts.get(ruta.estado, 0) + 1

            sections.append(
                {
                    "title": "Estado de rutas",
                    "headers": ["Ruta", "Flota", "Estado", "Salida", "Precio"],
                    "rows": [
                        [
                            f"{ruta.origen} - {ruta.destino}",
                            ruta.flota.placa if ruta.flota else "Sin unidad",
                            ruta.estado,
                            ruta.fecha_hora_salida,
                            format_money(ruta.precio),
                        ]
                        for ruta in rutas
                    ],
                    "chart": {
                        "data": [
                            {"label": estado, "value": cantidad}
                            for estado, cantidad in estado_counts.items()
                        ]
                    },
                }
            )
        if tipo in ("flota", "general"):
            sections.append(
                {
                    "title": "Flota registrada",
                    "headers": ["Placa", "Tipo", "Capacidad kg", "Activa"],
                    "rows": [
                        [
                            flota.placa,
                            flota.tipo_vehiculo,
                            flota.capacidad_carga_kg,
                            "Si" if flota.activa else "No",
                        ]
                        for flota in flotas
                    ],
                }
            )

        if not sections:
            return Response({"error": "Tipo de reporte no valido."}, status=400)

        content = build_report_pdf(
            "Reporte de empresa de transporte",
            f"Generado el {timezone.localdate()} para {perfil.nombre_empresa}",
            sections,
        )
        return pdf_response(content, f"reporte-empresa-{tipo}.pdf")

class CanjearCuponView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if getattr(request.user, "rol", None) != "CLIENTE":
            return Response({"error": "Solo los clientes pueden canjear cupones."}, status=status.HTTP_403_FORBIDDEN)

        codigo = request.data.get("codigo")
        if not codigo:
            return Response({"error": "Debe proporcionar un código de cupón."}, status=status.HTTP_400_BAD_REQUEST)

        cupon = Cupon.objects.filter(codigo=codigo).first()
        if not cupon:
            return Response({"error": "El cupón ingresado no existe."}, status=status.HTTP_404_NOT_FOUND)
    
        if not cupon.vigente:
            return Response({"error": "El cupón ha expirado o se encuentra inactivo."}, status=status.HTTP_400_BAD_REQUEST)

        if HistorialCupon.objects.filter(cupon=cupon, cliente=request.user).exists():
            return Response({"error": "Ya has canjeado este cupón anteriormente."}, status=status.HTTP_400_BAD_REQUEST)

        HistorialCupon.objects.create(cupon=cupon, cliente=request.user)

        return Response({
            "message": "¡Cupón canjeado exitosamente!",
            "descuento": cupon.descuento
        }, status=status.HTTP_200_OK)


class HistorialCuponesClienteView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if getattr(request.user, "rol", None) != "CLIENTE":
            return Response({"error": "Solo los clientes pueden consultar su historial de cupones."}, status=status.HTTP_403_FORBIDDEN)

        # Traemos el historial del cliente optimizando la consulta con select_related
        historial = HistorialCupon.objects.filter(cliente=request.user).select_related('cupon')
        serializer = HistorialCuponSerializer(historial, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)