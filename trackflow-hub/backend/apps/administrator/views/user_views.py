from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from apps.users.models import CustomUser
from apps.users.services import enviar_correo_veto
from apps.notifications.services import crear_notificacion


def es_administrador(user):
    return user.is_authenticated and (user.is_staff or getattr(user, "rol", None) == "ADMIN")


class UserListView(APIView):

    def get(self, request):
        if not es_administrador(request.user):
            return Response({"error": "No autorizado."}, status=status.HTTP_403_FORBIDDEN)
        
        usuarios = CustomUser.objects.all()
        data = [
            {
                "id": u.id,
                "email": u.email,
                "nombre": u.nombre,
                "apellido": u.apellido,
                "telefono": u.telefono,
                "rol": u.rol,
                "is_active": u.is_active,
                "vetado": u.vetado,
                "motivo_veto": u.motivo_veto,
            }
            for u in usuarios
        ]
        return Response(data, status=status.HTTP_200_OK)

class VetoUserView(APIView):

    def post(self, request, user_id):
        if not es_administrador(request.user):
            return Response({"error": "No autorizado."}, status=status.HTTP_403_FORBIDDEN)
            
        motivo = request.data.get('motivo')
        if not motivo:
            return Response({"error": "Debe proporcionar un motivo de veto."}, status=status.HTTP_400_BAD_REQUEST)
            
        usuario = get_object_or_404(CustomUser, id=user_id)
        usuario.is_active = False
        usuario.esta_activo = False
        usuario.vetado = True
        usuario.motivo_veto = motivo
        usuario.save(update_fields=["is_active", "esta_activo", "vetado", "motivo_veto"])

        try:
            enviar_correo_veto(usuario, motivo)
            crear_notificacion(
                usuario,
                "Cuenta vetada",
                f"Tu cuenta fue vetada. Motivo: {motivo}",
                tipo="VETO",
            )
        except Exception:
            pass

        return Response({"message": f"Usuario con ID {usuario.id} vetado exitosamente."}, status=status.HTTP_200_OK)
    
class EditUserView(APIView):

    def put(self, request, user_id):
        if not es_administrador(request.user):
            return Response({"error": "No autorizado."}, status=status.HTTP_403_FORBIDDEN)
            
        usuario = get_object_or_404(CustomUser, id=user_id)
        
        usuario.nombre = request.data.get('nombre', usuario.nombre)
        usuario.apellido = request.data.get('apellido', usuario.apellido)
        usuario.telefono = request.data.get('telefono', usuario.telefono)
        

        if 'email' in request.data:
            usuario.email = request.data.get('email')
        if 'rol' in request.data:
            usuario.rol = request.data.get('rol')
            
        usuario.save()
        
        return Response({
            "message": "Usuario actualizado correctamente.",
            "usuario": {
                "id": usuario.id,
                "email": usuario.email,
                "nombre": usuario.nombre,
                "apellido": usuario.apellido,
                "telefono": usuario.telefono,
                "rol": usuario.rol
            }
        }, status=status.HTTP_200_OK)
