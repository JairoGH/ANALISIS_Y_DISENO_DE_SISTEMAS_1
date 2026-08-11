from django.urls import path
from .views import (
    NotificationListCreateView,
    NotificationMarkReadView,
    AttachmentUploadView,
)

urlpatterns = [
    path('',            NotificationListCreateView.as_view(), name='notificaciones'),
    path('<int:pk>/leida/', NotificationMarkReadView.as_view(),  name='notificacion-leida'),
    path('adjuntos/',   AttachmentUploadView.as_view(),          name='adjuntos-upload'),
]