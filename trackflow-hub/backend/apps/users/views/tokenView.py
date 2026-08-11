from django.shortcuts import render

# Create your views here.
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from ..models import CustomUser
from apps.users.services import enviar_correo_verificacion


class SolicitarTokenVerificacionView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email')
        if not email:
            return Response({'error': 'El correo es requerido.'}, status=400)

        try:
            usuario = CustomUser.objects.get(email=email)
        except CustomUser.DoesNotExist:
            return Response({'error': 'Usuario no encontrado.'}, status=404)

        if usuario.correo_verificado:
            return Response({'mensaje': 'El correo ya está verificado.'}, status=200)

        enviar_correo_verificacion(usuario)
        return Response({'mensaje': 'Token enviado al correo.'}, status=200)


