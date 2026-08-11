from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from ..models import CustomUser
from apps.users.services import enviar_correo_verificacion, enviar_correo_2fa
from django.utils import timezone
from datetime import timedelta
from apps.users.models import TokenVerificacion


def get_tokens(usuario):
    refresh = RefreshToken.for_user(usuario)
    return {
        "refresh": str(refresh),
        "access": str(refresh.access_token),
    }


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email")
        password = request.data.get("password")

        if not email or not password:
            return Response(
                {"error": "Correo y contraseña son requeridos."}, status=400
            )

        # Verificar que el usuario existe
        try:
            usuario = CustomUser.objects.get(email=email)
        except CustomUser.DoesNotExist:
            return Response({"error": "Credenciales inválidas."}, status=401)

        # Verificar contraseña
        if not usuario.check_password(password):
            return Response({"error": "Credenciales inválidas."}, status=401)

        # Verificar si está vetado
        if usuario.vetado:
            return Response(
                {
                    "error": "Tu cuenta ha sido vetada. Contacta al administrador.",
                    "motivo": usuario.motivo_veto,
                },
                status=403,
            )

        if not usuario.is_active or not usuario.esta_activo:
            return Response(
                {
                    "error": "Tu cuenta se encuentra suspendida temporalmente. Contacta al administrador."
                },
                status=403,
            )

        # Verificar correo
        if not usuario.correo_verificado:
            # Solo reenviar si el último token tiene más de 2 minutos
            ultimo_token = (
                TokenVerificacion.objects.filter(
                    usuario=usuario, tipo="EMAIL", usado=False
                )
                .order_by("-fecha_creacion")
                .first()
            )

            if (
                ultimo_token
                and ultimo_token.fecha_creacion > timezone.now() - timedelta(minutes=2)
            ):
                return Response(
                    {
                        "error": "Correo no verificado. Ya se envió un token recientemente, revisa tu correo."
                    },
                    status=403,
                )

            enviar_correo_verificacion(usuario)

            return Response(
                {"error": "Correo no verificado. Se envió un nuevo token a tu correo."},
                status=403,
            )

        # Bloqueo según rol y estado de aprobación
        if usuario.rol == "OPERADOR":
            if not hasattr(usuario, "perfil_operador"):
                return Response(
                    {"error": "Perfil de operador no encontrado."}, status=403
                )
            if usuario.perfil_operador.estado_revision == "PENDIENTE":
                return Response(
                    {"error": "Tu cuenta está en revisión por el administrador."},
                    status=403,
                )
            if usuario.perfil_operador.estado_revision == "RECHAZADO":
                return Response(
                    {"error": "Tu solicitud fue rechazada. Contacta al administrador."},
                    status=403,
                )

        if usuario.rol == "EMPRESA":
            if not hasattr(usuario, "perfil_empresa_transporte"):
                return Response(
                    {"error": "Perfil de empresa no encontrado."}, status=403
                )
            if usuario.perfil_empresa_transporte.estado_revision == "PENDIENTE":
                return Response(
                    {"error": "Tu cuenta está en revisión por el administrador."},
                    status=403,
                )
            if usuario.perfil_empresa_transporte.estado_revision == "RECHAZADO":
                return Response(
                    {"error": "Tu solicitud fue rechazada. Contacta al administrador."},
                    status=403,
                )

        # 2FA solo para administradores
        if usuario.rol == 'ADMIN':
            # Solo reenviar si el último token 2FA tiene más de 2 minutos
            ultimo_token_2fa = TokenVerificacion.objects.filter(
                usuario=usuario,
                tipo='2FA',
                usado=False
            ).order_by('-fecha_creacion').first()

            if ultimo_token_2fa and ultimo_token_2fa.fecha_creacion > timezone.now() - timedelta(minutes=2):
                return Response({
                    'mensaje': 'Código 2FA enviado a tu correo. Tienes 2 minutos para ingresarlo.',
                    'requiere_2fa': True,
                    'email': usuario.email
                }, status=200)

            enviar_correo_2fa(usuario)
            return Response({
                'mensaje': 'Código 2FA enviado a tu correo. Tienes 2 minutos para ingresarlo.',
                'requiere_2fa': True,
                'email': usuario.email
            }, status=200)

        # Login exitoso para cliente, operador aceptado y empresa aceptada
        tokens = get_tokens(usuario)
        return Response(
            {
                "mensaje": "Login exitoso.",
                "rol": usuario.rol,
                "tokens": tokens,
                "requiere_cambio_password": usuario.debe_cambiar_password,
            },
            status=200,
        )


class Verificar2FAView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        from apps.users.services import verificar_token

        email = request.data.get("email")
        token = request.data.get("token")

        if not email or not token:
            return Response({"error": "Correo y token son requeridos."}, status=400)

        try:
            usuario = CustomUser.objects.get(email=email, rol="ADMIN")
        except CustomUser.DoesNotExist:
            return Response({"error": "Usuario no encontrado."}, status=404)

        valido, error = verificar_token(usuario, token, "2FA")
        if not valido:
            return Response({"error": error}, status=400)

        tokens = get_tokens(usuario)
        return Response(
            {"mensaje": "Login exitoso.", "rol": usuario.rol, "tokens": tokens},
            status=200,
        )


class CambiarPasswordTemporalView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        usuario = request.user
        nueva_password = request.data.get("password")
        confirmar_password = request.data.get("confirm_password")

        if not nueva_password or not confirmar_password:
            return Response({"error": "La nueva contrasena y su confirmacion son requeridas."}, status=400)

        if nueva_password != confirmar_password:
            return Response({"error": "Las contrasenas no coinciden."}, status=400)

        if len(nueva_password) < 8:
            return Response({"error": "La contrasena debe tener al menos 8 caracteres."}, status=400)

        usuario.set_password(nueva_password)
        usuario.debe_cambiar_password = False
        usuario.save(update_fields=["password", "debe_cambiar_password"])

        return Response({
            "mensaje": "Contrasena actualizada correctamente.",
            "rol": usuario.rol,
        }, status=200)
