from decimal import Decimal

from django.db.models import Count, Sum
from django.http import HttpResponse
from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.clients.models import PerfilCliente
from apps.operators.models import PerfilOperador, ReporteOperador, Reservacion, ServicioEnvio
from apps.transport.models import PerfilEmpresaTransporte, Ruta
from apps.users.models import CustomUser
from apps.notifications.services import crear_notificacion
from apps.users.services import enviar_correo_suspension, enviar_correo_veto
from apps.promotions.pdf import build_fallback_pdf, build_report_pdf


def es_administrador(user):
    return user.is_authenticated and (user.is_staff or getattr(user, "rol", None) == "ADMIN")


def require_admin(user):
    return es_administrador(user)


def money(value):
    return float(value or Decimal("0.00"))


def reporte_to_admin_dict(reporte):
    if reporte.origen == ReporteOperador.ORIGEN_OPERADOR:
        reportante = reporte.operador.usuario
        reportado = reporte.cliente
        tipo = "Operador a cliente"
    else:
        reportante = reporte.cliente
        reportado = reporte.operador.usuario
        tipo = "Cliente a operador"

    evidencia = reporte.evidencia.url if reporte.evidencia else None
    return {
        "id": reporte.id,
        "tipo": tipo,
        "origen": reporte.origen,
        "motivo": reporte.motivo,
        "descripcion": reporte.descripcion,
        "estado": reporte.estado,
        "fecha": reporte.fecha_creacion,
        "fecha_actualizacion": reporte.fecha_actualizacion,
        "evidencia": evidencia,
        "servicio": reporte.servicio.nombre if reporte.servicio else None,
        "reportante": reportante.email,
        "reportante_id": reportante.id,
        "reportado": reportado.email,
        "reportado_id": reportado.id,
    }


class AdminReportesListView(APIView):
    def get(self, request):
        if not require_admin(request.user):
            return Response({"error": "No autorizado."}, status=status.HTTP_403_FORBIDDEN)

        reportes = ReporteOperador.objects.select_related(
            "operador",
            "operador__usuario",
            "cliente",
            "servicio",
        ).all()
        return Response([reporte_to_admin_dict(reporte) for reporte in reportes])


class AdminReporteEstadoView(APIView):
    ESTADOS = {"ENVIADO", "EN_REVISION", "ACEPTADO", "RECHAZADO"}

    def post(self, request, pk):
        if not require_admin(request.user):
            return Response({"error": "No autorizado."}, status=status.HTTP_403_FORBIDDEN)

        estado = request.data.get("estado")
        if estado not in self.ESTADOS:
            return Response({"error": "Estado de reporte invalido."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            reporte = ReporteOperador.objects.select_related(
                "operador",
                "operador__usuario",
                "cliente",
                "servicio",
            ).get(pk=pk)
        except ReporteOperador.DoesNotExist:
            return Response({"error": "Reporte no encontrado."}, status=status.HTTP_404_NOT_FOUND)

        reporte.estado = estado
        reporte.save(update_fields=["estado", "fecha_actualizacion"])
        return Response({"message": "Estado actualizado.", "reporte": reporte_to_admin_dict(reporte)})


class AdminSancionarUsuarioView(APIView):
    def post(self, request, user_id):
        if not require_admin(request.user):
            return Response({"error": "No autorizado."}, status=status.HTTP_403_FORBIDDEN)

        tipo = request.data.get("tipo")
        motivo = request.data.get("motivo") or "Sancion aplicada desde gestion de reportes."
        try:
            usuario = CustomUser.objects.get(pk=user_id)
        except CustomUser.DoesNotExist:
            return Response({"error": "Usuario no encontrado."}, status=status.HTTP_404_NOT_FOUND)

        if tipo == "SUSPENSION_TEMPORAL":
            usuario.is_active = False
            usuario.esta_activo = False
            usuario.save(update_fields=["is_active", "esta_activo"])
            try:
                enviar_correo_suspension(usuario, motivo)
            except Exception:
                pass
            crear_notificacion(usuario, "Suspension temporal", motivo, tipo="REPORTE")
            return Response({"message": "Suspension temporal aplicada."})

        if tipo == "VETO_PERMANENTE":
            usuario.is_active = False
            usuario.esta_activo = False
            usuario.vetado = True
            usuario.motivo_veto = motivo
            usuario.save(update_fields=["is_active", "esta_activo", "vetado", "motivo_veto"])
            try:
                enviar_correo_veto(usuario, motivo)
            except Exception:
                pass
            crear_notificacion(usuario, "Veto permanente", motivo, tipo="VETO")
            return Response({"message": "Veto permanente aplicado."})

        return Response({"error": "Tipo de sancion invalido."}, status=status.HTTP_400_BAD_REQUEST)


def resumen_admin_data():
    usuarios_por_rol = {
        item["rol"]: item["total"]
        for item in CustomUser.objects.order_by().values("rol").annotate(total=Count("id"))
    }
    reportes_por_estado = {
        item["estado"]: item["total"]
        for item in ReporteOperador.objects.order_by().values("estado").annotate(total=Count("id"))
    }
    servicios_transporte_registrados = Ruta.objects.order_by().values(
        "origen",
        "destino",
        "empresa__nombre_empresa",
    ).annotate(
        total=Count("id")
    ).order_by("-total")
    zonas = Reservacion.objects.order_by().values("servicio__zona_cobertura").annotate(total=Count("id")).order_by("-total")
    destinos = Reservacion.objects.order_by().values("direccion_destino").annotate(total=Count("id")).order_by("-total")
    gasto_clientes = Reservacion.objects.order_by().values(
        "cliente__id",
        "cliente__email",
    ).annotate(
        total=Sum("servicio__precio"),
        envios=Count("id"),
    ).order_by("-total")

    clientes_con_envios = set(Reservacion.objects.values_list("cliente_id", flat=True).distinct())
    # El modulo de transporte todavia no tiene reservaciones de rutas; se deja listo para extender.
    clientes_con_transporte = set()
    vetados = CustomUser.objects.filter(vetado=True).order_by("-fecha_creacion")

    return {
        "logs_registros_vetos": {
            "clientes_completados": CustomUser.objects.filter(rol="CLIENTE", correo_verificado=True).count(),
            "clientes_no_completados": CustomUser.objects.filter(rol="CLIENTE", correo_verificado=False).count(),
            "operadores_solicitados": PerfilOperador.objects.count(),
            "operadores_aceptados": PerfilOperador.objects.filter(estado_revision="ACEPTADO").count(),
            "operadores_rechazados": PerfilOperador.objects.filter(estado_revision="RECHAZADO").count(),
            "empresas_solicitadas": PerfilEmpresaTransporte.objects.count(),
            "empresas_aceptadas": PerfilEmpresaTransporte.objects.filter(estado_revision="ACEPTADO").count(),
            "empresas_rechazadas": PerfilEmpresaTransporte.objects.filter(estado_revision="RECHAZADO").count(),
            "usuarios_vetados": CustomUser.objects.filter(vetado=True).count(),
        },
        "logs_vetos_detalle": [
            {
                "usuario": usuario.email,
                "rol": usuario.rol,
                "motivo": usuario.motivo_veto or "Sin motivo registrado",
                "fecha_registro": usuario.fecha_creacion,
            }
            for usuario in vetados
        ],
        "usuarios_por_tipo": usuarios_por_rol,
        "usuarios_aceptados_rechazados_por_tipo": {
            "clientes_completados": CustomUser.objects.filter(rol="CLIENTE", correo_verificado=True).count(),
            "clientes_no_completados": CustomUser.objects.filter(rol="CLIENTE", correo_verificado=False).count(),
            "operadores_pendientes": PerfilOperador.objects.filter(estado_revision="PENDIENTE").count(),
            "operadores_aceptados": PerfilOperador.objects.filter(estado_revision="ACEPTADO").count(),
            "operadores_rechazados": PerfilOperador.objects.filter(estado_revision="RECHAZADO").count(),
            "empresas_pendientes": PerfilEmpresaTransporte.objects.filter(estado_revision="PENDIENTE").count(),
            "empresas_aceptadas": PerfilEmpresaTransporte.objects.filter(estado_revision="ACEPTADO").count(),
            "empresas_rechazadas": PerfilEmpresaTransporte.objects.filter(estado_revision="RECHAZADO").count(),
        },
        "reportes_por_estado": reportes_por_estado,
        "zonas_mayor_volumen_envios": [
            {"zona": item["servicio__zona_cobertura"] or "Sin zona", "total": item["total"]}
            for item in zonas[:10]
        ],
        "servicios_transporte_mas_utilizados": [
            {
                "servicio": f"{item['origen']} -> {item['destino']}",
                "empresa": item["empresa__nombre_empresa"],
                "reservaciones": item["total"],
            }
            for item in servicios_transporte_registrados[:10]
        ],
        "ingresos_plataforma": {
            "envios": money(sum((r.servicio.precio * Decimal("0.20") for r in Reservacion.objects.select_related("servicio")), Decimal("0.00"))),
            "transporte": money(sum((ruta.precio * Decimal("0.10") for ruta in Ruta.objects.all()), Decimal("0.00"))),
        },
        "usuarios_mayor_gasto": [
            {
                "cliente_id": item["cliente__id"],
                "cliente": item["cliente__email"],
                "total": money(item["total"]),
                "envios": item["envios"],
            }
            for item in gasto_clientes[:20]
        ],
        "destinos_frecuentes": [
            {"destino": item["direccion_destino"], "total": item["total"]}
            for item in destinos[:10]
        ],
        "uso_clientes": {
            "solo_envios": len(clientes_con_envios - clientes_con_transporte),
            "solo_transporte": len(clientes_con_transporte - clientes_con_envios),
            "ambos_servicios": len(clientes_con_envios & clientes_con_transporte),
            "sin_uso": max(PerfilCliente.objects.count() - len(clientes_con_envios | clientes_con_transporte), 0),
        },
    }


class AdminReportesResumenView(APIView):
    def get(self, request):
        if not require_admin(request.user):
            return Response({"error": "No autorizado."}, status=status.HTTP_403_FORBIDDEN)
        return Response(resumen_admin_data())


class AdminInformacionView(APIView):
    def get(self, request):
        if not require_admin(request.user):
            return Response({"error": "No autorizado."}, status=status.HTTP_403_FORBIDDEN)

        servicios = ServicioEnvio.objects.select_related("operador", "operador__usuario").order_by(
            "zona_cobertura",
            "operador__usuario__email",
        )
        envios = Reservacion.objects.select_related(
            "servicio",
            "servicio__operador",
            "servicio__operador__usuario",
            "cliente",
        ).order_by("direccion_destino", "servicio__operador__usuario__email")
        rutas = Ruta.objects.select_related("empresa", "empresa__usuario").order_by(
            "destino",
            "empresa__nombre_empresa",
        )

        return Response({
            "servicios_envio": [
                {
                    "id": servicio.id,
                    "nombre": servicio.nombre,
                    "zona": servicio.zona_cobertura,
                    "operador": servicio.operador.usuario.email,
                    "precio": money(servicio.precio),
                    "estado": servicio.estado,
                    "capacidad_carga_kg": money(servicio.capacidad_carga_kg),
                }
                for servicio in servicios
            ],
            "envios": [
                {
                    "id": envio.id,
                    "servicio": envio.servicio.nombre,
                    "operador": envio.servicio.operador.usuario.email,
                    "cliente": envio.cliente.email,
                    "destino": envio.direccion_destino,
                    "estado": envio.estado,
                    "fecha_inicio": envio.fecha_inicio,
                    "precio": money(envio.servicio.precio),
                }
                for envio in envios
            ],
            "servicios_transporte": [
                {
                    "id": ruta.id,
                    "empresa": ruta.empresa.nombre_empresa,
                    "origen": ruta.origen,
                    "destino": ruta.destino,
                    "estado": ruta.estado,
                    "fecha_hora_salida": ruta.fecha_hora_salida,
                    "precio": money(ruta.precio),
                }
                for ruta in rutas
            ],
        })


class AdminReportePDFView(APIView):
    TIPOS = {
        "completo": "Reporte administrativo completo",
        "logs": "Logs de registros y vetos",
        "usuarios": "Usuarios aceptados y rechazados por tipo",
        "zonas": "Zonas con mayor volumen de envios",
        "servicios": "Servicios de transporte mas utilizados",
        "ingresos": "Ingresos generados por la plataforma",
        "reportes": "Resumen de reportes emitidos",
        "gastos": "Usuarios con mayor gasto",
        "envios": "Historial de envios realizados",
        "transporte": "Historial de servicios de transporte",
        "destinos": "Destinos mas frecuentes",
        "uso-clientes": "Uso de clientes por servicio",
    }

    def get(self, request, tipo):
        if not require_admin(request.user):
            return Response({"error": "No autorizado."}, status=status.HTTP_403_FORBIDDEN)
        if tipo not in self.TIPOS:
            return Response({"error": "Tipo de reporte no valido."}, status=status.HTTP_400_BAD_REQUEST)

        resumen = resumen_admin_data()
        info = AdminInformacionView().get(request).data
        sections = self.sections_for(tipo, resumen, info)
        title = "Reporte administrativo"
        subtitle = f"{self.TIPOS[tipo]} - {timezone.localtime().strftime('%d/%m/%Y %H:%M')}"
        try:
            pdf = build_report_pdf(title, subtitle, sections)
        except Exception as exc:
            pdf = build_fallback_pdf(title, f"Detalle tecnico: {exc}")
        response = HttpResponse(pdf, content_type="application/pdf")
        response["Content-Disposition"] = f'attachment; filename="admin-{tipo}.pdf"'
        return response

    def sections_for(self, tipo, resumen, info):
        if tipo == "completo":
            sections = []
            for item in [
                "logs",
                "usuarios",
                "zonas",
                "servicios",
                "ingresos",
                "reportes",
                "gastos",
                "envios",
                "transporte",
                "destinos",
                "uso-clientes",
            ]:
                sections.extend(self.sections_for(item, resumen, info))
            return sections
        if tipo == "logs":
            return [
                {
                    "title": "Resumen de registros y vetos",
                    "headers": ["Metrica", "Total"],
                    "rows": resumen["logs_registros_vetos"].items(),
                },
                {
                    "title": "Detalle de usuarios vetados",
                    "headers": ["Usuario", "Rol", "Motivo", "Fecha registro"],
                    "rows": [
                        (x["usuario"], x["rol"], x["motivo"], x["fecha_registro"].strftime("%d/%m/%Y"))
                        for x in resumen["logs_vetos_detalle"]
                    ],
                },
            ]
        if tipo == "usuarios":
            rows = list(resumen["usuarios_aceptados_rechazados_por_tipo"].items())
            return [{
                "title": "Usuarios por estado de aprobacion",
                "headers": ["Categoria", "Total"],
                "rows": rows,
                "chart": {"type": "bar", "title": "Aceptados/rechazados por tipo", "data": [{"label": k, "value": v} for k, v in rows]},
            }]
        if tipo == "zonas":
            rows = [(x["zona"], x["total"]) for x in resumen["zonas_mayor_volumen_envios"]]
            return [{
                "title": "Zonas con mayor volumen de envios",
                "headers": ["Zona", "Envios"],
                "rows": rows,
                "chart": {"type": "bar", "title": "Envios por zona", "data": [{"label": x[0], "value": x[1]} for x in rows]},
            }]
        if tipo == "servicios":
            rows = [(x["servicio"], x["empresa"], x["reservaciones"]) for x in resumen["servicios_transporte_mas_utilizados"]]
            return [{
                "title": "Servicios de transporte mas utilizados",
                "headers": ["Servicio", "Empresa", "Registros"],
                "rows": rows,
                "chart": {"type": "bar", "title": "Servicios de transporte registrados", "data": [{"label": x[0], "value": x[2]} for x in rows]},
            }]
        if tipo == "ingresos":
            rows = list(resumen["ingresos_plataforma"].items())
            return [{
                "title": "Ingresos generados por la plataforma",
                "headers": ["Tipo", "Total"],
                "rows": rows,
                "chart": {"type": "pie", "data": [{"label": k, "value": v} for k, v in rows]},
            }]
        if tipo == "reportes":
            return [{"title": "Estados", "headers": ["Estado", "Total"], "rows": resumen["reportes_por_estado"].items()}]
        if tipo == "gastos":
            return [{"title": "Clientes", "headers": ["Cliente", "Total", "Envios"], "rows": [(x["cliente"], x["total"], x["envios"]) for x in resumen["usuarios_mayor_gasto"]]}]
        if tipo == "envios":
            return [{"title": "Envios", "headers": ["Servicio", "Cliente", "Destino", "Estado"], "rows": [(x["servicio"], x["cliente"], x["destino"], x["estado"]) for x in info["envios"]]}]
        if tipo == "transporte":
            return [{"title": "Transporte", "headers": ["Empresa", "Origen", "Destino", "Estado"], "rows": [(x["empresa"], x["origen"], x["destino"], x["estado"]) for x in info["servicios_transporte"]]}]
        if tipo == "destinos":
            rows = [(x["destino"], x["total"]) for x in resumen["destinos_frecuentes"]]
            return [{
                "title": "Destinos mas frecuentes",
                "headers": ["Destino", "Total"],
                "rows": rows,
                "chart": {"type": "bar", "title": "Frecuencia por destino", "data": [{"label": x[0], "value": x[1]} for x in rows]},
            }]
        rows = list(resumen["uso_clientes"].items())
        return [{
            "title": "Uso de clientes por tipo de servicio",
            "headers": ["Categoria", "Total"],
            "rows": rows,
            "chart": {"type": "pie", "data": [{"label": k, "value": v} for k, v in rows]},
        }]
