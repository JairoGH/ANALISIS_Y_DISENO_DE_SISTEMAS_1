from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.transport.views import (
    AceptarEmpresaTransporteView,
    AgendarReunionEmpresaTransporteView,
    EmpresaTransporteRegistro,
    PerfilEmpresaTransporteDetalle,
    PerfilEmpresaTransporteLista,
    RechazarEmpresaTransporteView,
    FlotaViewSet,
    RutaViewSet,
    SolicitarCambioPerfilEmpresaView,
    MisSolicitudesCambioPerfilEmpresaView,
    SolicitudCambioEmpresaViewSet,
    MiPerfilEmpresaView,
)

router = DefaultRouter()
router.register(r'flota', FlotaViewSet, basename='flota')
router.register(r'rutas', RutaViewSet, basename='rutas')

router.register(r'solicitudes', SolicitudCambioEmpresaViewSet, basename='solicitudes-empresa')

urlpatterns = [
    path('', EmpresaTransporteRegistro.as_view(), name='registro-empresa'),
    path('listar/', PerfilEmpresaTransporteLista.as_view(), name='listar-empresas'),
    path('<int:pk>/aceptar/', AceptarEmpresaTransporteView.as_view(), name='aceptar-empresa'),
    path('<int:pk>/rechazar/', RechazarEmpresaTransporteView.as_view(), name='rechazar-empresa'),
    path('<int:pk>/reunion/', AgendarReunionEmpresaTransporteView.as_view(), name='agendar-reunion-empresa'),
    path('<int:pk>/', PerfilEmpresaTransporteDetalle.as_view(), name='detalle-empresa'),
    path('perfil/', MiPerfilEmpresaView.as_view(), name='mi-perfil-empresa'),
    path('perfil/solicitar-cambio/', SolicitarCambioPerfilEmpresaView.as_view(), name='solicitar-cambio-perfil-empresa'),
    path('perfil/mis-solicitudes/', MisSolicitudesCambioPerfilEmpresaView.as_view(), name='mis-solicitudes-cambio-perfil-empresa'),

    path('', include(router.urls)),
]