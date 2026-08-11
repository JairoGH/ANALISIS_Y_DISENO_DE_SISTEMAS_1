from django.urls import path

from apps.payments.views import (
    AdminIngresosPorTipoServicioView,
    CancelarReservacionView,
    CheckoutView,
    HistorialPagosView,
    MetodosPagoView,
    RegistrarMetodoAlternativoView,
    RegistrarTarjetaView,
)

urlpatterns = [
    path("metodos/", MetodosPagoView.as_view(), name="pagos-metodos"),
    path("metodos/tarjeta/", RegistrarTarjetaView.as_view(), name="pagos-registrar-tarjeta"),
    path("metodos/alternativo/", RegistrarMetodoAlternativoView.as_view(), name="pagos-registrar-alternativo"),
    path("checkout/", CheckoutView.as_view(), name="pagos-checkout"),
    path("reservaciones/<int:reservacion_id>/cancelar/", CancelarReservacionView.as_view(), name="pagos-cancelar-reservacion"),
    path("historial/", HistorialPagosView.as_view(), name="pagos-historial"),
    path("admin/ingresos-tipo-servicio/", AdminIngresosPorTipoServicioView.as_view(), name="pagos-admin-ingresos"),
]
