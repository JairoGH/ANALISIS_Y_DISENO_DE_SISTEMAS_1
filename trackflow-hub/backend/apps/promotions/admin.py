from django.contrib import admin

from apps.promotions.models import Cupon


@admin.register(Cupon)
class CuponAdmin(admin.ModelAdmin):
    list_display = ("codigo", "descuento", "tipo_emisor", "emisor_id", "fecha_inicio", "fecha_fin", "activo")
    list_filter = ("tipo_emisor", "activo")
    search_fields = ("codigo",)
