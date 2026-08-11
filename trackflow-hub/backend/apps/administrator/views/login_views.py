from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth import authenticate
from django.shortcuts import get_object_or_404
from rest_framework_simplejwt.tokens import RefreshToken
from apps.users.models import CustomUser

from apps.users.services.correoService import enviar_correo_2fa
from apps.users.services.tokenService import verificar_token


def get_tokens(usuario):
    refresh = RefreshToken.for_user(usuario)
    return {
        "refresh": str(refresh),
        "access": str(refresh.access_token),
    }

class AdminLoginStepOneView(APIView):
    
    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')

        user = authenticate(request, email=email, password=password)

        if user is not None and user.rol == 'ADMIN':
            enviar_correo_2fa(user)
            
            return Response({
                "message": "Primer factor correcto. Se ha enviado un código 2FA a su correo con vigencia de 2 minutos.",
                "email": user.email
            }, status=status.HTTP_200_OK)
            
        return Response({"error": "Credenciales inválidas o no tiene privilegios de administrador."}, status=status.HTTP_401_UNAUTHORIZED)


class AdminLoginStepTwoView(APIView):
    
    def post(self, request):
        email = request.data.get('email')
        token_ingresado = request.data.get('token')
        
        if not email or not token_ingresado:
             return Response({"error": "Faltan datos (email o token)."}, status=status.HTTP_400_BAD_REQUEST)

        usuario = get_object_or_404(CustomUser, email=email)
        
        es_valido, mensaje_error = verificar_token(usuario, token_ingresado, '2FA')
        
        if es_valido:

            return Response({
                "message": "Autenticación de doble factor completada. ¡Bienvenido!",
                "rol": usuario.rol,
                "tokens": get_tokens(usuario),
            }, status=status.HTTP_200_OK)
        else:
            return Response({"error": mensaje_error}, status=status.HTTP_400_BAD_REQUEST)
