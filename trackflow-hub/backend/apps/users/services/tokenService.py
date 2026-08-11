import random
import string
from datetime import timedelta
from ..models import TokenVerificacion


def generar_token_6():
    """Genera un token alfanumérico de 6 caracteres en mayúsculas."""
    caracteres = string.ascii_uppercase + string.digits
    return ''.join(random.choices(caracteres, k=6))


def crear_token(usuario, tipo):
    """
    Invalida tokens anteriores del mismo tipo y crea uno nuevo.
    Retorna el objeto TokenVerificacion creado.
    """
    # Invalidar tokens anteriores del mismo tipo
    TokenVerificacion.objects.filter(
        usuario=usuario,
        tipo=tipo,
        usado=False
    ).update(usado=True)

    token = generar_token_6()

    token_obj = TokenVerificacion.objects.create(
        usuario=usuario,
        token=token,
        tipo=tipo,
    )
    return token_obj


def verificar_token(usuario, token_ingresado, tipo):
    """
    Verifica si el token ingresado es válido.
    Retorna (True, None) si es válido o (False, mensaje_error) si no.
    """
    try:
        token_obj = TokenVerificacion.objects.get(
            usuario=usuario,
            token=token_ingresado.upper(),
            tipo=tipo,
            usado=False
        )
    except TokenVerificacion.DoesNotExist:
        return False, 'Token inválido.'

    if not token_obj.esta_vigente():
        return False, 'El token ha expirado.'

    # Marcar como usado
    token_obj.usado = True
    token_obj.save()

    return True, None


