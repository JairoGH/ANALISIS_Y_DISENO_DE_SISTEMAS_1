import csv
import io
from rest_framework import status, viewsets
from rest_framework.generics import CreateAPIView, ListAPIView, RetrieveUpdateDestroyAPIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.decorators import action
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils.crypto import get_random_string
from django.utils.dateparse import parse_date, parse_time
from apps.notifications.services import notificar_suspension_ruta, notificar_cancelacion_ruta, crear_notificacion
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.generics import RetrieveAPIView
from django.db import IntegrityError

from .models.Flota import Flota
from .models.Ruta import Ruta
from .serializers import FlotaSerializer, RutaSerializer
from .models import SolicitudCambioPerfilEmpresa

from apps.transport.models import PerfilEmpresaTransporte
from apps.transport.serializers import (
    EmpresaTransporteRegistroSerializer,
    PerfilEmpresaTransporteSerializer,
    CrearSolicitudCambioPerfilEmpresaSerializer,
    SolicitudCambioPerfilEmpresaSerializer,

)
from apps.users.services import (
    enviar_correo_credenciales_empresa,
    enviar_correo_empresa_rechazada,
    enviar_correo_reunion_empresa,
)

def es_administrador(user):
    return user.is_authenticated and (user.is_staff or getattr(user, "rol", None) == "ADMIN")


class EmpresaTransporteRegistro(CreateAPIView):
    serializer_class = EmpresaTransporteRegistroSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        usuario = serializer.save()
        return Response({
            'mensaje': 'Solicitud registrada exitosamente. El administrador revisara la informacion.',
            'usuario': {
                'id': usuario.id,
                'email': usuario.email,
                'rol': usuario.rol,
            },
            'perfil_id': usuario.perfil_empresa_transporte.id,
        }, status=status.HTTP_201_CREATED)


class PerfilEmpresaTransporteLista(ListAPIView):
    serializer_class = PerfilEmpresaTransporteSerializer

    def get_queryset(self):
        return PerfilEmpresaTransporte.objects.select_related('usuario').filter(estado_revision='PENDIENTE')

    def list(self, request, *args, **kwargs):
        if not es_administrador(request.user):
            return Response({"error": "No autorizado."}, status=status.HTTP_403_FORBIDDEN)
        return super().list(request, *args, **kwargs)


class AceptarEmpresaTransporteView(APIView):
    def post(self, request, pk):
        if not es_administrador(request.user):
            return Response({"error": "No autorizado."}, status=status.HTTP_403_FORBIDDEN)

        try:
            with transaction.atomic():
                perfil = get_object_or_404(
                    PerfilEmpresaTransporte.objects.select_for_update().select_related('usuario'),
                    pk=pk,
                )
                if perfil.estado_revision != 'PENDIENTE':
                    return Response({
                        "message": "La solicitud ya fue procesada.",
                        "empresa": PerfilEmpresaTransporteSerializer(perfil, context={"request": request}).data,
                    }, status=status.HTTP_200_OK)

                password_temporal = get_random_string(
                    10,
                    allowed_chars='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789',
                )

                perfil.estado_revision = 'ACEPTADO'
                perfil.save(update_fields=['estado_revision'])

                usuario = perfil.usuario
                usuario.set_password(password_temporal)
                usuario.correo_verificado = True
                usuario.debe_cambiar_password = True
                usuario.save(update_fields=['password', 'correo_verificado', 'debe_cambiar_password'])

                enviar_correo_credenciales_empresa(usuario, password_temporal)
        except Exception as exc:
            return Response({
                "error": "No se pudo enviar las credenciales a la empresa.",
                "detail": str(exc),
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        return Response({
            "message": "Empresa de transporte aceptada correctamente.",
            "empresa": PerfilEmpresaTransporteSerializer(perfil, context={"request": request}).data,
        }, status=status.HTTP_200_OK)


class RechazarEmpresaTransporteView(APIView):
    def post(self, request, pk):
        if not es_administrador(request.user):
            return Response({"error": "No autorizado."}, status=status.HTTP_403_FORBIDDEN)

        try:
            with transaction.atomic():
                perfil = get_object_or_404(
                    PerfilEmpresaTransporte.objects.select_for_update().select_related('usuario'),
                    pk=pk,
                )
                if perfil.estado_revision != 'PENDIENTE':
                    return Response({
                        "message": "La solicitud ya fue procesada.",
                        "empresa": PerfilEmpresaTransporteSerializer(perfil, context={"request": request}).data,
                    }, status=status.HTTP_200_OK)

                perfil.estado_revision = 'RECHAZADO'
                perfil.save(update_fields=['estado_revision'])
                enviar_correo_empresa_rechazada(perfil.usuario)
        except Exception as exc:
            return Response({
                "error": "No se pudo enviar la notificacion de rechazo a la empresa.",
                "detail": str(exc),
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        return Response({
            "message": "Empresa de transporte rechazada correctamente.",
            "empresa": PerfilEmpresaTransporteSerializer(perfil, context={"request": request}).data,
        }, status=status.HTTP_200_OK)


class AgendarReunionEmpresaTransporteView(APIView):
    def post(self, request, pk):
        if not es_administrador(request.user):
            return Response({"error": "No autorizado."}, status=status.HTTP_403_FORBIDDEN)

        fecha = parse_date(request.data.get('fecha', ''))
        hora = parse_time(request.data.get('hora', ''))
        enlace = request.data.get('enlace') or f"https://meet.google.com/{get_random_string(3).lower()}-{get_random_string(4).lower()}-{get_random_string(3).lower()}"

        if not fecha or not hora:
            return Response({"error": "Fecha y hora son requeridas."}, status=status.HTTP_400_BAD_REQUEST)

        perfil = get_object_or_404(PerfilEmpresaTransporte.objects.select_related('usuario'), pk=pk)
        perfil.reunion_agendada = True
        perfil.reunion_fecha = fecha
        perfil.reunion_hora = hora
        perfil.reunion_enlace = enlace
        perfil.save(update_fields=['reunion_agendada', 'reunion_fecha', 'reunion_hora', 'reunion_enlace'])

        try:
            enviar_correo_reunion_empresa(perfil.usuario, fecha, hora, enlace)
        except Exception as exc:
            return Response({
                "error": "La reunion fue guardada, pero no se pudo enviar el correo.",
                "detail": str(exc),
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        return Response({
            "message": "Reunion agendada correctamente.",
            "empresa": PerfilEmpresaTransporteSerializer(perfil, context={"request": request}).data,
        }, status=status.HTTP_200_OK)


class PerfilEmpresaTransporteDetalle(RetrieveUpdateDestroyAPIView):
    queryset = PerfilEmpresaTransporte.objects.select_related('usuario').all()
    serializer_class = PerfilEmpresaTransporteSerializer
    permission_classes = [AllowAny]

    def perform_destroy(self, instance):
        instance.usuario.delete()


class FlotaViewSet(viewsets.ModelViewSet):
    serializer_class = FlotaSerializer

    def get_queryset(self):
        return Flota.objects.filter(empresa__usuario=self.request.user)

    def perform_create(self, serializer):
        serializer.save(empresa=self.request.user.perfil_empresa_transporte)

    @action(detail=False, methods=['post'], url_path='importar-csv')
    def importar_csv(self, request):
        archivo = request.FILES.get('file')
        if not archivo or not archivo.name.endswith('.csv'):
            return Response(
                {'error': 'Debe proporcionar un archivo en formato CSV válido.'}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            decoded_file = archivo.read().decode('utf-8')
            io_string = io.StringIO(decoded_file)
            reader = csv.DictReader(io_string)
            
            empresa = request.user.perfil_empresa_transporte
            vehiculos_a_crear = []

            for row in reader:
                if not all(k in row for k in ('placa', 'tipo_vehiculo', 'capacidad_carga_kg')):
                    return Response(
                        {'error': 'El CSV no tiene las columnas requeridas: placa, tipo_vehiculo, capacidad_carga_kg.'}, 
                        status=status.HTTP_400_BAD_REQUEST
                    )
                
                vehiculos_a_crear.append(Flota(
                    empresa=empresa,
                    placa=row['placa'],
                    tipo_vehiculo=row['tipo_vehiculo'],
                    capacidad_carga_kg=float(row['capacidad_carga_kg']),
                    activa=True
                ))

            try:
                Flota.objects.bulk_create(vehiculos_a_crear)
                return Response(
                    {'status': f'{len(vehiculos_a_crear)} vehículos importados exitosamente.'}, 
                    status=status.HTTP_201_CREATED
                )
            except IntegrityError:
                return Response(
                    {'error': 'Una o más placas en el archivo ya se encuentran registradas en el sistema. Verifica que las placas sean únicas.'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
            
        except Exception as e:
            return Response(
                {'error': f'Ocurrió un error procesando el CSV: {str(e)}'}, 
                status=status.HTTP_400_BAD_REQUEST
            )


class RutaViewSet(viewsets.ModelViewSet):
    serializer_class = RutaSerializer

    def get_queryset(self):
        return Ruta.objects.filter(empresa__usuario=self.request.user)

    def perform_create(self, serializer):
        serializer.save(empresa=self.request.user.perfil_empresa_transporte)

    def update(self, request, *args, **kwargs):
        ruta = self.get_object()
        if ruta.estado == 'CANCELADA':
            return Response(
                {'error': 'No se puede editar una ruta que ya ha sido cancelada.'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        return super().update(request, *args, **kwargs)

    @action(detail=True, methods=['patch'])
    def suspender(self, request, pk=None):
        ruta = self.get_object()
        if ruta.estado == 'CANCELADA':
            return Response({'error': 'No se puede suspender una ruta cancelada.'}, status=status.HTTP_400_BAD_REQUEST)
        ruta.estado = 'SUSPENDIDA'
        ruta.save()

        try:
            motivo = request.data.get('motivo', '')
            notificar_suspension_ruta(request.user, ruta.origen + ' → ' + ruta.destino, motivo)
        except Exception:
            pass

        return Response({'status': 'Ruta suspendida correctamente'}, status=status.HTTP_200_OK)
    @action(detail=True, methods=['patch'])
    def activar(self, request, pk=None):
        ruta = self.get_object()
        if ruta.estado == 'CANCELADA':
            return Response({'error': 'Una ruta cancelada no se puede reactivar.'}, status=status.HTTP_400_BAD_REQUEST)
        ruta.estado = 'ACTIVA'
        ruta.save()
        return Response({'status': 'Ruta reactivada correctamente'}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['patch'])
    def cancelar(self, request, pk=None):
        ruta = self.get_object()
        ruta.estado = 'CANCELADA'
        ruta.save()

        try:
            motivo = request.data.get('motivo', '')

            clientes_afectados = []
            if hasattr(ruta, 'reservaciones'):
                clientes_afectados = list(
                    ruta.reservaciones
                        .filter(estado='ACTIVA')
                        .select_related('cliente')
                        .values_list('cliente', flat=False)
                )

                clientes_afectados = [
                    r.cliente for r in ruta.reservaciones.filter(estado='ACTIVA').select_related('cliente')
                ]
            notificar_cancelacion_ruta(
                request.user,
                ruta.origen + ' → ' + ruta.destino,
                clientes_afectados=clientes_afectados,
                motivo=motivo,
            )
        except Exception:
            pass

        return Response({'status': 'Ruta cancelada correctamente'}, status=status.HTTP_200_OK)
    
    @action(detail=False, methods=['post'], url_path='importar-csv')
    def importar_csv(self, request):
        archivo = request.FILES.get('file')
        if not archivo or not archivo.name.endswith('.csv'):
            return Response({'error': 'Debe proporcionar un archivo en formato CSV válido.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            decoded_file = archivo.read().decode('utf-8')
            io_string = io.StringIO(decoded_file)
            reader = csv.DictReader(io_string)
            
            empresa = request.user.perfil_empresa_transporte
            rutas_a_crear = []

            for row in reader:
                if not all(k in row for k in ('origen', 'destino', 'fecha_hora_salida', 'precio')):
                    return Response({'error': 'El CSV no tiene las columnas requeridas.'}, status=status.HTTP_400_BAD_REQUEST)
                
                rutas_a_crear.append(Ruta(
                    empresa=empresa,
                    origen=row['origen'],
                    destino=row['destino'],
                    fecha_hora_salida=row['fecha_hora_salida'],
                    precio=float(row['precio'])
                ))
            
            Ruta.objects.bulk_create(rutas_a_crear)
            return Response({'status': f'{len(rutas_a_crear)} rutas importadas exitosamente.'}, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            return Response({'error': f'Ocurrió un error procesando el CSV: {str(e)}'}, status=status.HTTP_400_BAD_REQUEST)
        
class SolicitarCambioPerfilEmpresaView(CreateAPIView):
    serializer_class = CrearSolicitudCambioPerfilEmpresaSerializer
    permission_classes = [IsAuthenticated]

    def create(self, request, *args, **kwargs):
        if not hasattr(request.user, 'perfil_empresa_transporte'):
            return Response({"error": "Solo empresas pueden solicitar cambios de perfil."}, status=status.HTTP_403_FORBIDDEN)
        
        response = super().create(request, *args, **kwargs)

        try:
            crear_notificacion(
                request.user,
                'Solicitud de cambio de perfil enviada',
                'Tu solicitud fue recibida y está pendiente de revisión por el administrador.',
                tipo='PERFIL',
            )
        except Exception:
            pass

        return response

class MisSolicitudesCambioPerfilEmpresaView(ListAPIView):
    serializer_class = SolicitudCambioPerfilEmpresaSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if not hasattr(self.request.user, 'perfil_empresa_transporte'):
            return SolicitudCambioPerfilEmpresa.objects.none()
        return SolicitudCambioPerfilEmpresa.objects.filter(
            empresa=self.request.user.perfil_empresa_transporte
        ).order_by("-fecha_creacion")

    def list(self, request, *args, **kwargs):
        if not hasattr(request.user, 'perfil_empresa_transporte'):
            return Response({"error": "Solo empresas pueden consultar sus solicitudes."}, status=status.HTTP_403_FORBIDDEN)
        return super().list(request, *args, **kwargs)


class SolicitudCambioEmpresaViewSet(viewsets.ModelViewSet):
    serializer_class = SolicitudCambioPerfilEmpresaSerializer
    queryset = SolicitudCambioPerfilEmpresa.objects.all().order_by('-fecha_creacion')
    permission_classes = [IsAuthenticated]

    def list(self, request, *args, **kwargs):
        if not es_administrador(request.user):
            return Response({"error": "No autorizado"}, status=status.HTTP_403_FORBIDDEN)
        return super().list(request, *args, **kwargs)

    @action(detail=True, methods=['patch'])
    def aprobar(self, request, pk=None):
        if not es_administrador(request.user):
            return Response({"error": "No autorizado"}, status=status.HTTP_403_FORBIDDEN)
            
        solicitud = self.get_object()
        if solicitud.estado != 'PENDIENTE':
            return Response({"error": "La solicitud ya fue procesada."}, status=status.HTTP_400_BAD_REQUEST)

        empresa = solicitud.empresa
        datos = solicitud.datos_solicitados

        with transaction.atomic():
            usuario = empresa.usuario
            if 'nombre' in datos: usuario.nombre = datos['nombre']
            if 'apellido' in datos: usuario.apellido = datos['apellido']
            if 'telefono' in datos: usuario.telefono = datos['telefono']
            usuario.save(update_fields=['nombre', 'apellido', 'telefono'])

            if 'telefono_respaldo' in datos: empresa.telefono_respaldo = datos['telefono_respaldo']
            if 'nombre_empresa' in datos: empresa.nombre_empresa = datos['nombre_empresa']
            if 'nit' in datos: empresa.nit = datos['nit']
            if 'numero_licencia_operativa' in datos: empresa.numero_licencia_operativa = datos['numero_licencia_operativa']
            empresa.save()

            solicitud.estado = 'ACEPTADO'
            solicitud.comentario_admin = request.data.get('comentario_admin', '')
            solicitud.save()

        try:
            crear_notificacion(
                usuario,
                'Solicitud de cambio de perfil APROBADA',
                f'Tus cambios han sido aplicados exitosamente. {solicitud.comentario_admin}'.strip(),
                tipo='PERFIL',
            )
        except Exception:
            pass

        return Response({'status': 'Cambios aplicados correctamente'})
    
    @action(detail=True, methods=['patch'])
    def rechazar(self, request, pk=None):
        if not es_administrador(request.user):
            return Response({"error": "No autorizado"}, status=status.HTTP_403_FORBIDDEN)
            
        solicitud = self.get_object()
        if solicitud.estado != 'PENDIENTE':
            return Response({"error": "La solicitud ya fue procesada."}, status=status.HTTP_400_BAD_REQUEST)

        solicitud.estado = 'RECHAZADO'
        solicitud.comentario_admin = request.data.get('comentario_admin', '')
        solicitud.save()

        # Notificar a la empresa del rechazo
        try:
            crear_notificacion(
                solicitud.empresa.usuario,
                'Solicitud de cambio de perfil RECHAZADA',
                f'Tu solicitud no pudo ser procesada. {solicitud.comentario_admin}'.strip(),
                tipo='PERFIL',
            )
        except Exception:
            pass

        return Response({'status': 'Solicitud rechazada'})

class MiPerfilEmpresaView(RetrieveAPIView):
    serializer_class = PerfilEmpresaTransporteSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user.perfil_empresa_transporte

    def retrieve(self, request, *args, **kwargs):
        if not hasattr(request.user, 'perfil_empresa_transporte'):
            return Response({"error": "Solo empresas pueden consultar su perfil."}, status=status.HTTP_403_FORBIDDEN)
        return super().retrieve(request, *args, **kwargs)