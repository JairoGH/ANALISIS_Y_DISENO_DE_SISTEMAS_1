from django.urls import path

from apps.operators.views.operadorView import (
    AceptarOperadorView,
    OperadorRegistro,
    PerfilOperadorDetalle,
    PerfilOperadorLista,
    RechazarOperadorView,
)

from apps.operators.views.servicioEnvioView import (
    ServicioEnvioListaCrearView,
    ServicioEnvioDetalleView,
    ServicioEnvioSuspenderView,
    ServicioEnvioFotosView,
    ServicioCalificacionesView,
    ResponderCalificacionView,
    ServicioEnvioFotoEliminarView,
)
from apps.operators.views.perfilOperadorView import (
    MiPerfilOperadorView,
    MisSolicitudesCambioPerfilOperadorView,
    SolicitarCambioPerfilOperadorView,
)
from apps.operators.views.reporteOperadorView import (
    CrearReporteOperadorView,
    ReportesRecibidosOperadorView,
)
from apps.operators.views.reservacionView import (
    ReservacionesCalendarioOperadorView,
    ReservacionesOperadorView,
    MarcarEnvioEntregadoView,
)

urlpatterns = [
    path('', OperadorRegistro.as_view(), name='registro-operador'),
    path('listar/', PerfilOperadorLista.as_view(), name='listar-operadores'),

    path('reservaciones/', ReservacionesOperadorView.as_view(), name='reservaciones-operador'),
    path('reservaciones/calendario/', ReservacionesCalendarioOperadorView.as_view(), name='reservaciones-calendario-operador'),

    path('reportes/', CrearReporteOperadorView.as_view(), name='crear-reporte-operador'),
    path('reportes/recibidos/', ReportesRecibidosOperadorView.as_view(), name='reportes-recibidos-operador'),

    path('perfil/', MiPerfilOperadorView.as_view(), name='mi-perfil-operador'),
    path('perfil/solicitar-cambio/', SolicitarCambioPerfilOperadorView.as_view(), name='solicitar-cambio-perfil-operador'),
    path('perfil/mis-solicitudes/', MisSolicitudesCambioPerfilOperadorView.as_view(), name='mis-solicitudes-cambio-perfil-operador'),

    path('servicios/', ServicioEnvioListaCrearView.as_view(), name='servicios-operador'),
    path('servicios/<int:pk>/', ServicioEnvioDetalleView.as_view(), name='detalle-servicio-operador'),
    path('servicios/<int:pk>/suspender/', ServicioEnvioSuspenderView.as_view(), name='suspender-servicio-operador'),
    path('servicios/<int:pk>/fotos/', ServicioEnvioFotosView.as_view(), name='fotos-servicio-operador'),
    path('servicios/<int:pk>/calificaciones/', ServicioCalificacionesView.as_view(), name='calificaciones-servicio-operador'),
    path('calificaciones/<int:pk>/responder/', ResponderCalificacionView.as_view(), name='responder-calificacion-operador'),

    path('<int:pk>/aceptar/', AceptarOperadorView.as_view(), name='aceptar-operador'),
    path('<int:pk>/rechazar/', RechazarOperadorView.as_view(), name='rechazar-operador'),
    path('<int:pk>/', PerfilOperadorDetalle.as_view(), name='detalle-operador'),
    path('servicios/<int:servicio_id>/fotos/<int:foto_id>/', ServicioEnvioFotoEliminarView.as_view(), name='eliminar-foto-servicio-operador'),
    path('reservaciones/<int:pk>/entregar/', MarcarEnvioEntregadoView.as_view(), name='marcar-entregado-operador'),
]
