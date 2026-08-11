from django.urls import path

from apps.promotions.views import (
    CuponDetailView,
    CuponListCreateView,
    EnviarCuponView,
    ReporteEmpresaPDFView,
    ReporteOperadorPDFView,
    CanjearCuponView,           
    HistorialCuponesClienteView,
)

urlpatterns = [
    path("cupones/", CuponListCreateView.as_view(), name="cupones"),
    path("cupones/<int:pk>/", CuponDetailView.as_view(), name="cupon-detalle"),
    path("cupones/<int:pk>/enviar/", EnviarCuponView.as_view(), name="cupon-enviar"),
    path("reportes/operador/<str:tipo>/", ReporteOperadorPDFView.as_view(), name="reporte-operador-pdf"),
    path("reportes/empresa/<str:tipo>/", ReporteEmpresaPDFView.as_view(), name="reporte-empresa-pdf"),
    path("cupones/canjear/", CanjearCuponView.as_view(), name="cupon-canjear"),
    path("cupones/mis-cupones/", HistorialCuponesClienteView.as_view(), name="cupones-historial"),
]
