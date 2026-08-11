from django.urls import path

from apps.clients.views import ClienteRegistro, PerfilClienteDetalle, PerfilClienteLista
from apps.clients.views import (
    CatalogoServiciosEnvioClienteView,
    DetalleServicioEnvioClienteView,
    ProgramarEnvioClienteView,
    MisEnviosClienteView,
    MiPerfilClienteView,
    CrearCalificacionClienteView,
    CrearReporteClienteView,
    ListarReportesClienteView,
)

urlpatterns = [
    path("", ClienteRegistro.as_view(), name="registro-cliente"),
    path("listar/", PerfilClienteLista.as_view(), name="listar-clientes"),
    path("<int:pk>/", PerfilClienteDetalle.as_view(), name="detalle-cliente"),
    path(
        "servicios-envio/",
        CatalogoServiciosEnvioClienteView.as_view(),
        name="cliente-catalogo-servicios-envio",
    ),
    path(
        "servicios-envio/<int:pk>/",
        DetalleServicioEnvioClienteView.as_view(),
        name="cliente-detalle-servicio-envio",
    ),
    path(
        "reservaciones-envio/",
        ProgramarEnvioClienteView.as_view(),
        name="cliente-programar-envio",
    ),
    path(
        "mis-envios/",
        MisEnviosClienteView.as_view(),
        name="cliente-mis-envios",
    ),
    path(
        "mi-perfil/", 
        MiPerfilClienteView.as_view(), 
        name="cliente-mi-perfil"
    ),
    path(
        "calificar-servicio/",
        CrearCalificacionClienteView.as_view(),
        name="cliente-crear-calificacion",
    ),
    path(
        "reportar-problema/",
        CrearReporteClienteView.as_view(),
        name="cliente-reportar-problema",
    ),
    path(
        "mis-reportes/",
        ListarReportesClienteView.as_view(),
        name="cliente-mis-reportes",
    ),
]
