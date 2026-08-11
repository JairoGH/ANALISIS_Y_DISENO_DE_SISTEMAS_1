from django.urls import path

from apps.clients.views.transporte_views import (
    AdminTransporteView,
    CalificacionRutaView,
    CarritoItemDeleteView,
    CarritoLimpiarView,
    CarritoView,
    CancelarReservacionTransporteView,
    OperadoresSugeridosPorZonaView,
    RutaDetailView,
    RutaListView,
    ServiciosContratadosView,
    TransportesSugeridosPorEnvioView,
)

urlpatterns = [
    # Catalogo de transporte
    path('transporte/', RutaListView.as_view(), name='cliente-transporte-lista'),
    path('transporte/<int:pk>/', RutaDetailView.as_view(), name='cliente-transporte-detalle'),

    # Sugerencias cruzadas
    path(
        'transporte/<int:pk>/operadores-sugeridos/',
        OperadoresSugeridosPorZonaView.as_view(),
        name='cliente-operadores-sugeridos',
    ),
    path(
        'envios/<int:pk>/transportes-sugeridos/',
        TransportesSugeridosPorEnvioView.as_view(),
        name='cliente-transportes-sugeridos',
    ),

    # Carrito persistente
    path('carrito/', CarritoView.as_view(), name='cliente-carrito'),
    path('carrito/limpiar/', CarritoLimpiarView.as_view(), name='cliente-carrito-limpiar'),
    path('carrito/<int:pk>/', CarritoItemDeleteView.as_view(), name='cliente-carrito-item'),

    # Servicios contratados (envios + transporte unificados)
    path('mis-servicios/', ServiciosContratadosView.as_view(), name='cliente-mis-servicios'),

    # Cancelacion de reservacion de transporte
    path(
        'transporte/reservaciones/<int:pk>/cancelar/',
        CancelarReservacionTransporteView.as_view(),
        name='cliente-cancelar-reservacion-transporte',
    ),

    # Calificaciones de rutas
    path(
        'transporte/calificaciones/',
        CalificacionRutaView.as_view(),
        name='cliente-calificacion-ruta',
    ),

    # Vista administrativa
    path('admin/transporte/', AdminTransporteView.as_view(), name='admin-transporte-vista'),
]