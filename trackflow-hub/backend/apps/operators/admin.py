from django.contrib import admin

from apps.operators.models import (
    Calificacion,
    FotoServicio,
    PerfilOperador,
    ReporteOperador,
    Reservacion,
    ServicioEnvio,
    SolicitudCambioPerfilOperador,
)


admin.site.register(PerfilOperador)
admin.site.register(ServicioEnvio)
admin.site.register(FotoServicio)
admin.site.register(Calificacion)
admin.site.register(Reservacion)
admin.site.register(ReporteOperador)
admin.site.register(SolicitudCambioPerfilOperador)
