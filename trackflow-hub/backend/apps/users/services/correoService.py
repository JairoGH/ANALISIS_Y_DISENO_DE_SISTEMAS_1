from django.core.mail import send_mail
from django.conf import settings
from .tokenService import crear_token

def enviar_correo_verificacion(usuario):
    """Crea token EMAIL y lo envía al correo del usuario con formato HTML."""
    token_obj = crear_token(usuario, 'EMAIL')

    # 1. Versión en texto plano (Respaldo)
    mensaje_texto = (
        f'Hola {usuario.nombre},\n\n'
        f'Tu código de verificación es: {token_obj.token}\n\n'
        f'Este código vence en 24 horas.\n\n'
        f'— TrackFlow-HUB'
    )

    # 2. Versión HTML estilizada
    mensaje_html = f"""
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; color: #333333;">
        <h2 style="color: #1e3a8a; text-align: center; margin-bottom: 20px;">TrackFlow<span style="color: #3b82f6;">-HUB</span></h2>
        <p style="font-size: 16px; line-height: 1.5;">Hola <strong>{usuario.nombre}</strong>,</p>
        <p style="font-size: 15px; line-height: 1.5; color: #555555;">Gracias por registrarte. Para completar tu verificación, utiliza el siguiente código:</p>
        
        <div style="background-color: #f3f4f6; border-radius: 6px; padding: 15px; text-align: center; margin: 25px 0;">
            <span style="font-size: 28px; font-weight: bold; letter-spacing: 4px; color: #1e3a8a;">{token_obj.token}</span>
        </div>
        
        <p style="font-size: 13px; color: #ef4444; text-align: center; margin-bottom: 25px;">
            <strong>Nota:</strong> Este código vence en 24 horas.
        </p>
        <hr style="border: 0; border-top: 1px solid #eeeeee; margin-bottom: 20px;">
        <p style="font-size: 12px; color: #9ca3af; text-align: center; line-height: 1.4;">
            Si no creaste esta cuenta, puedes ignorar este mensaje con seguridad.<br>
            © TrackFlow-HUB
        </p>
    </div>
    """

    send_mail(
        subject='TrackFlow-HUB — Verifica tu correo',
        message=mensaje_texto,                     # Texto plano obligatorio
        html_message=mensaje_html,                 # ¡Aquí ocurre la magia!
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[usuario.email],
        fail_silently=False,
    )
    return token_obj


def enviar_correo_2fa(usuario):
    """Crea token 2FA y lo envía al correo del administrador con formato HTML."""
    token_obj = crear_token(usuario, '2FA')

    mensaje_texto = (
        f'Hola {usuario.nombre},\n\n'
        f'Tu código de autenticación es: {token_obj.token}\n\n'
        f'Este código vence en 2 minutos.\n\n'
        f'— TrackFlow-HUB'
    )

    mensaje_html = f"""
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; color: #333333;">
        <h2 style="color: #1e3a8a; text-align: center; margin-bottom: 20px;">TrackFlow<span style="color: #3b82f6;">-HUB</span></h2>
        <p style="font-size: 16px; line-height: 1.5;">Hola <strong>{usuario.nombre}</strong>,</p>
        <p style="font-size: 15px; line-height: 1.5; color: #555555;">Se ha solicitado un código de acceso para tu cuenta (2FA):</p>
        
        <div style="background-color: #eff6ff; border: 1px dashed #3b82f6; border-radius: 6px; padding: 15px; text-align: center; margin: 25px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #3b82f6;">{token_obj.token}</span>
        </div>
        
        <p style="font-size: 13px; color: #6b7280; text-align: center; margin-bottom: 25px;">
            Este código es confidencial y vence en <span style="color: #ef4444; font-weight: bold;">2 minutos</span>.
        </p>
        <hr style="border: 0; border-top: 1px solid #eeeeee; margin-bottom: 20px;">
        <p style="font-size: 12px; color: #9ca3af; text-align: center;">
            © TrackFlow-HUB
        </p>
    </div>
    """

    send_mail(
        subject='TrackFlow-HUB — Código de acceso 2FA',
        message=mensaje_texto,
        html_message=mensaje_html,                 # Activamos el HTML
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[usuario.email],
        fail_silently=False,
    )
    return token_obj


def enviar_correo_password_temporal(usuario, password_temporal):
    """Envía la contraseña temporal asignada tras aprobar un registro."""
    mensaje_texto = (
        f'Hola {usuario.nombre},\n\n'
        f'Tu solicitud como operador logistico fue aprobada.\n\n'
        f'Contrasena temporal: {password_temporal}\n\n'
        f'Por seguridad, cambia esta contrasena despues de iniciar sesion.\n\n'
        f'— TrackFlow-HUB'
    )

    mensaje_html = f"""
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; color: #333333;">
        <h2 style="color: #14532d; text-align: center; margin-bottom: 20px;">TrackFlow<span style="color: #22c55e;">-HUB</span></h2>
        <p style="font-size: 16px; line-height: 1.5;">Hola <strong>{usuario.nombre}</strong>,</p>
        <p style="font-size: 15px; line-height: 1.5; color: #555555;">Tu solicitud como operador logistico fue aprobada. Usa la siguiente contrasena temporal para ingresar:</p>

        <div style="background-color: #f0fdf4; border: 1px dashed #22c55e; border-radius: 6px; padding: 15px; text-align: center; margin: 25px 0;">
            <span style="font-size: 28px; font-weight: bold; letter-spacing: 3px; color: #15803d;">{password_temporal}</span>
        </div>

        <p style="font-size: 13px; color: #6b7280; text-align: center; margin-bottom: 25px;">
            Por seguridad, cambia esta contrasena despues de iniciar sesion.
        </p>
        <hr style="border: 0; border-top: 1px solid #eeeeee; margin-bottom: 20px;">
        <p style="font-size: 12px; color: #9ca3af; text-align: center;">
            © TrackFlow-HUB
        </p>
    </div>
    """

    send_mail(
        subject='TrackFlow-HUB — Solicitud aprobada',
        message=mensaje_texto,
        html_message=mensaje_html,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[usuario.email],
        fail_silently=False,
    )


def enviar_correo_operador_rechazado(usuario):
    """Notifica al operador logistico que su solicitud fue rechazada."""
    mensaje_texto = (
        f'Hola {usuario.nombre},\n\n'
        f'Tu solicitud como operador logistico fue rechazada.\n\n'
        f'Si consideras que esto fue un error, contacta al equipo de TrackFlow-HUB.\n\n'
        f'— TrackFlow-HUB'
    )

    mensaje_html = f"""
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; color: #333333;">
        <h2 style="color: #7f1d1d; text-align: center; margin-bottom: 20px;">TrackFlow<span style="color: #ef4444;">-HUB</span></h2>
        <p style="font-size: 16px; line-height: 1.5;">Hola <strong>{usuario.nombre}</strong>,</p>
        <p style="font-size: 15px; line-height: 1.5; color: #555555;">Gracias por tu interes en formar parte de TrackFlow-HUB como operador logistico.</p>
        <div style="background-color: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; padding: 15px; margin: 25px 0;">
            <p style="font-size: 15px; color: #991b1b; margin: 0; text-align: center;">
                Tu solicitud fue rechazada.
            </p>
        </div>
        <p style="font-size: 13px; color: #6b7280; text-align: center; margin-bottom: 25px;">
            Si consideras que esto fue un error, contacta al equipo de TrackFlow-HUB.
        </p>
        <hr style="border: 0; border-top: 1px solid #eeeeee; margin-bottom: 20px;">
        <p style="font-size: 12px; color: #9ca3af; text-align: center;">
            © TrackFlow-HUB
        </p>
    </div>
    """

    send_mail(
        subject='TrackFlow-HUB — Solicitud rechazada',
        message=mensaje_texto,
        html_message=mensaje_html,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[usuario.email],
        fail_silently=False,
    )


def enviar_correo_credenciales_empresa(usuario, password_temporal):
    """Envía credenciales temporales a una empresa de transporte aprobada."""
    mensaje_texto = (
        f'Hola {usuario.nombre},\n\n'
        f'Tu empresa de transporte fue aprobada.\n\n'
        f'Correo: {usuario.email}\n'
        f'Contrasena temporal: {password_temporal}\n\n'
        f'Por seguridad, cambia esta contrasena despues de iniciar sesion.\n\n'
        f'— TrackFlow-HUB'
    )

    mensaje_html = f"""
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; color: #333333;">
        <h2 style="color: #14532d; text-align: center; margin-bottom: 20px;">TrackFlow<span style="color: #22c55e;">-HUB</span></h2>
        <p style="font-size: 16px; line-height: 1.5;">Hola <strong>{usuario.nombre}</strong>,</p>
        <p style="font-size: 15px; line-height: 1.5; color: #555555;">Tu empresa de transporte fue aprobada. Estas son tus credenciales temporales:</p>
        <div style="background-color: #f0fdf4; border: 1px dashed #22c55e; border-radius: 6px; padding: 15px; margin: 25px 0;">
            <p style="font-size: 14px; margin: 0 0 8px 0;"><strong>Correo:</strong> {usuario.email}</p>
            <p style="font-size: 14px; margin: 0;"><strong>Contrasena temporal:</strong> <span style="letter-spacing: 2px; color: #15803d; font-weight: bold;">{password_temporal}</span></p>
        </div>
        <p style="font-size: 13px; color: #6b7280; text-align: center;">Por seguridad, cambia esta contrasena despues de iniciar sesion.</p>
        <hr style="border: 0; border-top: 1px solid #eeeeee; margin-bottom: 20px;">
        <p style="font-size: 12px; color: #9ca3af; text-align: center;">© TrackFlow-HUB</p>
    </div>
    """

    send_mail(
        subject='TrackFlow-HUB — Empresa aprobada',
        message=mensaje_texto,
        html_message=mensaje_html,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[usuario.email],
        fail_silently=False,
    )


def enviar_correo_empresa_rechazada(usuario):
    """Notifica a una empresa de transporte que su solicitud fue rechazada."""
    mensaje_texto = (
        f'Hola {usuario.nombre},\n\n'
        f'Tu solicitud de empresa de transporte fue rechazada.\n\n'
        f'Si consideras que esto fue un error, contacta al equipo de TrackFlow-HUB.\n\n'
        f'— TrackFlow-HUB'
    )

    mensaje_html = f"""
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; color: #333333;">
        <h2 style="color: #7f1d1d; text-align: center; margin-bottom: 20px;">TrackFlow<span style="color: #ef4444;">-HUB</span></h2>
        <p style="font-size: 16px; line-height: 1.5;">Hola <strong>{usuario.nombre}</strong>,</p>
        <div style="background-color: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; padding: 15px; margin: 25px 0;">
            <p style="font-size: 15px; color: #991b1b; margin: 0; text-align: center;">Tu solicitud de empresa de transporte fue rechazada.</p>
        </div>
        <p style="font-size: 13px; color: #6b7280; text-align: center;">Si consideras que esto fue un error, contacta al equipo de TrackFlow-HUB.</p>
        <hr style="border: 0; border-top: 1px solid #eeeeee; margin-bottom: 20px;">
        <p style="font-size: 12px; color: #9ca3af; text-align: center;">© TrackFlow-HUB</p>
    </div>
    """

    send_mail(
        subject='TrackFlow-HUB — Solicitud de empresa rechazada',
        message=mensaje_texto,
        html_message=mensaje_html,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[usuario.email],
        fail_silently=False,
    )


def enviar_correo_reunion_empresa(usuario, fecha, hora, enlace):
    """Envía una cita simulada de Meet para revisar una empresa de transporte."""
    mensaje_texto = (
        f'Hola {usuario.nombre},\n\n'
        f'Se agendo una cita virtual para revisar tu solicitud.\n\n'
        f'Fecha: {fecha}\n'
        f'Hora: {hora}\n'
        f'Enlace de Meet: {enlace}\n\n'
        f'— TrackFlow-HUB'
    )

    mensaje_html = f"""
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; color: #333333;">
        <h2 style="color: #164e63; text-align: center; margin-bottom: 20px;">TrackFlow<span style="color: #0891b2;">-HUB</span></h2>
        <p style="font-size: 16px; line-height: 1.5;">Hola <strong>{usuario.nombre}</strong>,</p>
        <p style="font-size: 15px; line-height: 1.5; color: #555555;">Se agendo una cita virtual para revisar tu solicitud como empresa de transporte.</p>
        <div style="background-color: #ecfeff; border: 1px dashed #06b6d4; border-radius: 6px; padding: 15px; margin: 25px 0;">
            <p style="font-size: 14px; margin: 0 0 8px 0;"><strong>Fecha:</strong> {fecha}</p>
            <p style="font-size: 14px; margin: 0 0 8px 0;"><strong>Hora:</strong> {hora}</p>
            <p style="font-size: 14px; margin: 0;"><strong>Meet:</strong> <a href="{enlace}" style="color: #0891b2;">{enlace}</a></p>
        </div>
        <p style="font-size: 12px; color: #9ca3af; text-align: center;">Este enlace es simulado para el flujo del proyecto.</p>
    </div>
    """

    send_mail(
        subject='TrackFlow-HUB — Cita virtual de revisión',
        message=mensaje_texto,
        html_message=mensaje_html,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[usuario.email],
        fail_silently=False,
    )


def enviar_correo_veto(usuario, motivo):
    """Notifica a un usuario que fue vetado de la plataforma."""
    mensaje_texto = (
        f'Hola {usuario.nombre},\n\n'
        f'Tu cuenta fue vetada de TrackFlow-HUB.\n\n'
        f'Motivo: {motivo}\n\n'
        f'Al intentar iniciar sesion se mostrara esta restriccion. '
        f'Contacta al administrador para mas informacion.\n\n'
        f'— TrackFlow-HUB'
    )

    send_mail(
        subject='TrackFlow-HUB — Cuenta vetada',
        message=mensaje_texto,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[usuario.email],
        fail_silently=False,
    )


def enviar_correo_suspension(usuario, motivo):
    """Notifica a un usuario que fue suspendido temporalmente."""
    mensaje_texto = (
        f'Hola {usuario.nombre},\n\n'
        f'Tu cuenta fue suspendida temporalmente en TrackFlow-HUB.\n\n'
        f'Motivo: {motivo}\n\n'
        f'Mientras la suspension este activa no podras iniciar sesion. '
        f'Contacta al administrador para mas informacion.\n\n'
        f'— TrackFlow-HUB'
    )

    send_mail(
        subject='TrackFlow-HUB — Cuenta suspendida temporalmente',
        message=mensaje_texto,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[usuario.email],
        fail_silently=False,
    )
