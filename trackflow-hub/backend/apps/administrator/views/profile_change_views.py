from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.operators.models import SolicitudCambioPerfilOperador
from apps.transport.models import SolicitudCambioPerfilEmpresa  # <-- IMPORTAMOS EL MODELO DE EMPRESA
from apps.notifications.services import (
    notificar_solicitud_perfil_empresa,
    notificar_solicitud_perfil_operador,
)

def es_administrador(user):
    return user.is_authenticated and (user.is_staff or getattr(user, "rol", None) == "ADMIN")

# ==========================================
# LÓGICA DE SERIALIZACIÓN PARA EL OPERADOR
# ==========================================
def valor_actual_operador(solicitud, campo):
    perfil = solicitud.operador
    usuario = perfil.usuario
    if campo in {"nombre", "apellido", "telefono"}:
        return getattr(usuario, campo, None)
    if campo == "fotografia":
        return perfil.fotografia.url if perfil.fotografia else None
    return getattr(perfil, campo, None)

def serialize_solicitud_operador(solicitud):
    datos = solicitud.datos_solicitados or {}
    cambios = {}
    for campo, nuevo in datos.items():
        cambios[campo] = {
            "anterior": valor_actual_operador(solicitud, campo),
            "nuevo": nuevo,
        }
    if solicitud.fotografia_solicitada:
        cambios["fotografia"] = {
            "anterior": valor_actual_operador(solicitud, "fotografia"),
            "nuevo": solicitud.fotografia_solicitada.url,
        }
    return {
        "id": solicitud.id,
        "usuario_id": solicitud.operador.usuario_id,
        "nombre_usuario": f"{solicitud.operador.usuario.nombre} {solicitud.operador.usuario.apellido}".strip(),
        "email": solicitud.operador.usuario.email,
        "tipo_usuario": "OPERADOR",
        "estado": solicitud.estado,
        "fecha": solicitud.fecha_creacion,
        "motivo": solicitud.motivo,
        "comentario_admin": solicitud.comentario_admin,
        "campos_modificados": list(cambios.keys()),
        "cambios": cambios,
    }

# ==========================================
# LÓGICA DE SERIALIZACIÓN PARA LA EMPRESA
# ==========================================
def valor_actual_empresa(solicitud, campo):
    perfil = solicitud.empresa
    usuario = perfil.usuario
    if campo in {"nombre", "apellido", "telefono"}:
        return getattr(usuario, campo, None)
    return getattr(perfil, campo, None)

def serialize_solicitud_empresa(solicitud):
    datos = solicitud.datos_solicitados or {}
    cambios = {}
    for campo, nuevo in datos.items():
        cambios[campo] = {
            "anterior": valor_actual_empresa(solicitud, campo),
            "nuevo": nuevo,
        }
    return {
        "id": solicitud.id,
        "usuario_id": solicitud.empresa.usuario_id,
        "nombre_usuario": f"{solicitud.empresa.usuario.nombre} {solicitud.empresa.usuario.apellido}".strip(),
        "email": solicitud.empresa.usuario.email,
        "tipo_usuario": "EMPRESA",
        "estado": solicitud.estado,
        "fecha": solicitud.fecha_creacion,
        "motivo": solicitud.motivo,
        "comentario_admin": solicitud.comentario_admin,
        "campos_modificados": list(cambios.keys()),
        "cambios": cambios,
    }

# ==========================================
# VISTAS PRINCIPALES DEL ADMINISTRADOR
# ==========================================
class CambiosPerfilListView(APIView):
    def get(self, request):
        if not es_administrador(request.user):
            return Response({"error": "No autorizado."}, status=status.HTTP_403_FORBIDDEN)

        s_operadores = SolicitudCambioPerfilOperador.objects.select_related("operador", "operador__usuario").all()

        s_empresas = SolicitudCambioPerfilEmpresa.objects.select_related("empresa", "empresa__usuario").all()

        lista_operadores = [serialize_solicitud_operador(s) for s in s_operadores]
        lista_empresas = [serialize_solicitud_empresa(s) for s in s_empresas]

        todas_las_solicitudes = lista_operadores + lista_empresas
        todas_las_solicitudes.sort(key=lambda x: x["fecha"], reverse=True)

        return Response(todas_las_solicitudes)


class ResolverCambioPerfilView(APIView):
    def post(self, request, pk, accion):
        if not es_administrador(request.user):
            return Response({"error": "No autorizado."}, status=status.HTTP_403_FORBIDDEN)

        accion = accion.lower()
        if accion not in {"aceptar", "rechazar"}:
            return Response({"error": "Accion invalida."}, status=status.HTTP_400_BAD_REQUEST)

        tipo_usuario = request.data.get("tipo_usuario")
        if not tipo_usuario:
            return Response({"error": "Falta indicar si es OPERADOR o EMPRESA."}, status=status.HTTP_400_BAD_REQUEST)

        # Buscar la solicitud en el modelo correcto
        if tipo_usuario == "OPERADOR":
            try:
                solicitud = SolicitudCambioPerfilOperador.objects.select_related("operador", "operador__usuario").get(pk=pk)
            except SolicitudCambioPerfilOperador.DoesNotExist:
                return Response({"error": "Solicitud no encontrada."}, status=status.HTTP_404_NOT_FOUND)
        elif tipo_usuario == "EMPRESA":
            try:
                solicitud = SolicitudCambioPerfilEmpresa.objects.select_related("empresa", "empresa__usuario").get(pk=pk)
            except SolicitudCambioPerfilEmpresa.DoesNotExist:
                return Response({"error": "Solicitud no encontrada."}, status=status.HTTP_404_NOT_FOUND)
        else:
            return Response({"error": "Tipo de usuario invalido."}, status=status.HTTP_400_BAD_REQUEST)

        if solicitud.estado != "PENDIENTE":
            data_solicitud = serialize_solicitud_operador(solicitud) if tipo_usuario == "OPERADOR" else serialize_solicitud_empresa(solicitud)
            return Response({"message": "La solicitud ya fue resuelta.", "solicitud": data_solicitud})

        solicitud.comentario_admin = request.data.get("comentario_admin") or ""

        # Rechazar
        if accion == "rechazar":
            if not solicitud.comentario_admin.strip():
                return Response(
                    {"error": "Debe indicar el motivo por el cual rechaza el cambio de perfil."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            solicitud.estado = "RECHAZADO"
            solicitud.save(update_fields=["estado", "comentario_admin", "fecha_actualizacion"])
            self.notificar_resolucion(solicitud, tipo_usuario, "RECHAZADO")
            data_solicitud = serialize_solicitud_operador(solicitud) if tipo_usuario == "OPERADOR" else serialize_solicitud_empresa(solicitud)
            return Response({"message": "Solicitud rechazada.", "solicitud": data_solicitud})

        # Aceptar
        if tipo_usuario == "OPERADOR":
            self.aplicar_cambios_operador(solicitud)
        else:
            self.aplicar_cambios_empresa(solicitud)

        solicitud.estado = "ACEPTADO"
        solicitud.save(update_fields=["estado", "comentario_admin", "fecha_actualizacion"])
        self.notificar_resolucion(solicitud, tipo_usuario, "APROBADO")

        data_solicitud = serialize_solicitud_operador(solicitud) if tipo_usuario == "OPERADOR" else serialize_solicitud_empresa(solicitud)
        return Response({"message": "Solicitud aceptada.", "solicitud": data_solicitud})

    def notificar_resolucion(self, solicitud, tipo_usuario, estado):
        motivo = solicitud.comentario_admin or "Resolucion emitida por el administrador."
        try:
            if tipo_usuario == "OPERADOR":
                notificar_solicitud_perfil_operador(solicitud.operador.usuario, estado, motivo)
            else:
                notificar_solicitud_perfil_empresa(solicitud.empresa.usuario, estado, motivo)
        except Exception:
            pass

    def aplicar_cambios_operador(self, solicitud):
        perfil = solicitud.operador
        usuario = perfil.usuario
        usuario_fields = []
        perfil_fields = []

        for campo, valor in (solicitud.datos_solicitados or {}).items():
            if campo in {"nombre", "apellido", "telefono"}:
                setattr(usuario, campo, valor)
                usuario_fields.append(campo)
            elif campo == "fotografia":
                if solicitud.fotografia_solicitada:
                    perfil.fotografia = solicitud.fotografia_solicitada
                    perfil_fields.append("fotografia")
            elif hasattr(perfil, campo):
                setattr(perfil, campo, valor)
                perfil_fields.append(campo)

        if usuario_fields:
            usuario.save(update_fields=usuario_fields)
        if perfil_fields:
            perfil.save(update_fields=perfil_fields)

    def aplicar_cambios_empresa(self, solicitud):
        perfil = solicitud.empresa
        usuario = perfil.usuario
        usuario_fields = []
        perfil_fields = []

        for campo, valor in (solicitud.datos_solicitados or {}).items():
            if campo in {"nombre", "apellido", "telefono"}:
                setattr(usuario, campo, valor)
                usuario_fields.append(campo)
            elif hasattr(perfil, campo):
                setattr(perfil, campo, valor)
                perfil_fields.append(campo)

        if usuario_fields:
            usuario.save(update_fields=usuario_fields)
        if perfil_fields:
            perfil.save(update_fields=perfil_fields)
