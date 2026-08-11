from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from ..models import CustomUser
from apps.users.services.tokenService import verificar_token

class VerificarCorreoView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email')
        token = request.data.get('token')

        if not email or not token:
            return Response({'error': 'Correo y token son requeridos.'}, status=400)

        try:
            usuario = CustomUser.objects.get(email=email)
        except CustomUser.DoesNotExist:
            return Response({'error': 'Usuario no encontrado.'}, status=404)

        valido, error = verificar_token(usuario, token, 'EMAIL')
        if not valido:
            return Response({'error': error}, status=400)

        usuario.correo_verificado = True
        usuario.save()
        return Response({'mensaje': 'Correo verificado exitosamente.'}, status=200)
