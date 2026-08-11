from django.contrib import admin
from .models import Notification, Attachment


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display  = ['usuario', 'tipo', 'titulo', 'leida', 'fecha_creacion']
    list_filter   = ['tipo', 'leida']
    search_fields = ['usuario__email', 'titulo']


@admin.register(Attachment)
class AttachmentAdmin(admin.ModelAdmin):
    list_display  = ['nombre_original', 'tipo', 'referencia_tipo', 'referencia_id', 'subido_por', 'fecha_subida']
    list_filter   = ['tipo', 'referencia_tipo']
    search_fields = ['nombre_original', 'subido_por__email']