"""
Servicio centralizado de notificaciones y correos para TrackFlow-HUB.
Reutilizable desde cualquier app: operators, transport, promotions, etc.
"""
from django.core.mail import send_mail
from django.conf import settings
from .models import Notification, Attachment


# ─────────────────────────────────────────────
#  NOTIFICACIONES EN BASE DE DATOS
# ─────────────────────────────────────────────

def crear_notificacion(usuario, titulo, mensaje, tipo='GENERAL'):
    """Crea una notificación interna para el usuario."""
    return Notification.objects.create(
        usuario=usuario,
        tipo=tipo,
        titulo=titulo,
        mensaje=mensaje,
    )


# ─────────────────────────────────────────────
#  CORREOS — helper base
# ─────────────────────────────────────────────

def _enviar_correo(destinatario, asunto, cuerpo):
    """Envía un correo simple. No lanza excepción si falla; registra en consola."""
    try:
        send_mail(
            subject=asunto,
            message=cuerpo,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[destinatario],
            fail_silently=False,
        )
    except Exception as exc:
        print(f'[CORREO ERROR] No se pudo enviar a {destinatario}: {exc}')


# ─────────────────────────────────────────────
#  CORREOS — OPERADORES
# ─────────────────────────────────────────────

def notificar_reporte_operador(operador, detalle_reporte):
    """
    Notifica al operador que recibió un reporte de un cliente.
    Llámalo desde: apps/operators/views.py al crear un ReporteOperador.
    """
    asunto = 'TrackFlow-HUB: Has recibido un reporte'
    cuerpo = (
        f'Hola {operador.nombre},\n\n'
        f'Un cliente ha generado un reporte sobre uno de tus servicios.\n\n'
        f'Detalle:\n{detalle_reporte}\n\n'
        f'Ingresa a la plataforma para revisarlo.\n\n'
        f'— TrackFlow-HUB'
    )
    _enviar_correo(operador.email, asunto, cuerpo)
    crear_notificacion(operador, 'Reporte recibido', detalle_reporte, tipo='REPORTE')


def notificar_solicitud_perfil_operador(operador, estado, motivo=''):
    """
    Notifica al operador sobre la resolución de su solicitud de cambio de perfil.
    estado: 'APROBADO' | 'RECHAZADO'
    Llámalo desde: apps/administrator/views cuando el admin resuelve la solicitud.
    """
    if estado == 'APROBADO':
        asunto  = 'TrackFlow-HUB: Cambio de perfil aprobado'
        mensaje = 'Tu solicitud de cambio de perfil fue aprobada. Los cambios ya están activos.'
        tipo    = 'APROBACION'
    else:
        asunto  = 'TrackFlow-HUB: Cambio de perfil rechazado'
        mensaje = f'Tu solicitud de cambio de perfil fue rechazada.\nMotivo: {motivo}'
        tipo    = 'RECHAZO'

    _enviar_correo(operador.email, asunto, mensaje)
    crear_notificacion(operador, asunto, mensaje, tipo=tipo)


# ─────────────────────────────────────────────
#  CORREOS — EMPRESAS DE TRANSPORTE
# ─────────────────────────────────────────────

def notificar_suspension_ruta(empresa_usuario, nombre_ruta, motivo=''):
    """
    Notifica a los usuarios afectados cuando se suspende una ruta.
    Llámalo desde: apps/transport/views al ejecutar PATCH /rutas/{id}/suspender/.
    """
    asunto = f'TrackFlow-HUB: Ruta "{nombre_ruta}" suspendida'
    cuerpo = (
        f'Hola,\n\n'
        f'La ruta "{nombre_ruta}" ha sido suspendida temporalmente.\n'
        f'Motivo: {motivo or "Condiciones operativas."}\n\n'
        f'Nos disculpamos por los inconvenientes.\n\n'
        f'— TrackFlow-HUB'
    )
    _enviar_correo(empresa_usuario.email, asunto, cuerpo)
    crear_notificacion(empresa_usuario, asunto, cuerpo, tipo='RUTA')


def notificar_cancelacion_ruta(empresa_usuario, nombre_ruta, clientes_afectados=None, motivo=''):
    """
    Notifica a la empresa y a cada cliente afectado cuando se cancela una ruta.
    clientes_afectados: lista de objetos CustomUser.
    Llámalo desde: apps/transport/views al ejecutar PATCH /rutas/{id}/cancelar/.
    """
    asunto = f'TrackFlow-HUB: Ruta "{nombre_ruta}" cancelada'
    cuerpo = (
        f'La ruta "{nombre_ruta}" ha sido cancelada.\n'
        f'Motivo: {motivo or "Emergencia operativa."}\n\n'
        f'Si tienes una reservación activa en esta ruta, será reembolsada.\n\n'
        f'— TrackFlow-HUB'
    )
    # Notificar empresa
    _enviar_correo(empresa_usuario.email, asunto, cuerpo)
    crear_notificacion(empresa_usuario, asunto, cuerpo, tipo='RUTA')

    # Notificar clientes afectados
    if clientes_afectados:
        for cliente in clientes_afectados:
            _enviar_correo(cliente.email, asunto, f'Hola {cliente.nombre},\n\n' + cuerpo)
            crear_notificacion(cliente, asunto, cuerpo, tipo='RUTA')


def notificar_solicitud_perfil_empresa(empresa_usuario, estado, motivo=''):
    """
    Notifica a la empresa sobre la resolución de su solicitud de cambio de perfil.
    Llámalo desde: apps/administrator/views cuando el admin resuelve la solicitud.
    """
    if estado == 'APROBADO':
        asunto  = 'TrackFlow-HUB: Cambio de perfil aprobado'
        mensaje = 'Tu solicitud de cambio de perfil fue aprobada. Los cambios ya están activos.'
        tipo    = 'APROBACION'
    else:
        asunto  = 'TrackFlow-HUB: Cambio de perfil rechazado'
        mensaje = f'Tu solicitud de cambio de perfil fue rechazada.\nMotivo: {motivo}'
        tipo    = 'RECHAZO'

    _enviar_correo(empresa_usuario.email, asunto, mensaje)
    crear_notificacion(empresa_usuario, asunto, mensaje, tipo=tipo)


# ─────────────────────────────────────────────
#  CORREOS — CUPONES
# ─────────────────────────────────────────────

def notificar_cupon(usuario, codigo, descuento, fecha_fin, emisor_nombre):
    """
    Envía un cupón de descuento al usuario por correo y crea notificación interna.
    Llámalo desde: apps/promotions/views al crear y distribuir un cupón.
    """
    asunto = f'TrackFlow-HUB: Tienes un cupón de {descuento}% de descuento'
    cuerpo = (
        f'Hola {usuario.nombre},\n\n'
        f'{emisor_nombre} te ha enviado un cupón de descuento.\n\n'
        f'Código:      {codigo}\n'
        f'Descuento:   {descuento}%\n'
        f'Válido hasta: {fecha_fin}\n\n'
        f'Canjéalo en tu próxima reservación en TrackFlow-HUB.\n\n'
        f'— TrackFlow-HUB'
    )
    _enviar_correo(usuario.email, asunto, cuerpo)
    crear_notificacion(
        usuario,
        f'Cupón de {descuento}% de {emisor_nombre}',
        f'Código: {codigo} — Válido hasta {fecha_fin}',
        tipo='CUPON',
    )


# ─────────────────────────────────────────────
#  ADJUNTOS — helper reutilizable
# ─────────────────────────────────────────────

def guardar_adjunto(archivo, referencia_tipo, referencia_id, tipo, usuario):
    """
    Guarda un archivo (imagen o video) como Attachment.
    Reutilizable desde reportes, servicios o cualquier otra app.

    Parámetros:
        archivo         — InMemoryUploadedFile del request
        referencia_tipo — str: 'reporte', 'servicio', etc.
        referencia_id   — int: id del objeto dueño
        tipo            — 'IMAGEN' | 'VIDEO'
        usuario         — CustomUser que sube el archivo

    Retorna el objeto Attachment creado.
    """
    mime = getattr(archivo, 'content_type', '')
    permitidos = Attachment.MIME_PERMITIDOS.get(tipo, [])
    if mime and mime not in permitidos:
        raise ValueError(
            f'Tipo MIME "{mime}" no permitido para {tipo}. '
            f'Permitidos: {", ".join(permitidos)}'
        )

    return Attachment.objects.create(
        referencia_tipo=referencia_tipo,
        referencia_id=referencia_id,
        tipo=tipo,
        archivo=archivo,
        mime_type=mime,
        nombre_original=archivo.name,
        subido_por=usuario,
    )