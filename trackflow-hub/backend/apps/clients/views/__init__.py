from .views import (
    ClienteRegistro,
    PerfilClienteLista,
    PerfilClienteDetalle,
    CatalogoServiciosEnvioClienteView,
    DetalleServicioEnvioClienteView,
    ProgramarEnvioClienteView,
    MisEnviosClienteView,
    MiPerfilClienteView,
    CrearCalificacionClienteView,
    CrearReporteClienteView,
    ListarReportesClienteView,
)

from .transporte_views import (
    RutaListView,
    RutaDetailView,
    OperadoresSugeridosPorZonaView,
    TransportesSugeridosPorEnvioView,
    CarritoView,
    CarritoItemDeleteView,
    CarritoLimpiarView,
    ServiciosContratadosView,
    CancelarReservacionTransporteView,
    CalificacionRutaView,
    AdminTransporteView,
)