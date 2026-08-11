from django.urls import path
from .views.tokenView import SolicitarTokenVerificacionView
from .views.correoView import VerificarCorreoView
from .views.loginView import CambiarPasswordTemporalView, LoginView, Verificar2FAView

urlpatterns = [
    path('verificar/solicitar/', SolicitarTokenVerificacionView.as_view(), name='solicitar-token'),
    path('verificar/confirmar/', VerificarCorreoView.as_view(), name='verificar-correo'),
    path('login/', LoginView.as_view(), name='login'),
    path('login/2fa/', Verificar2FAView.as_view(), name='login-2fa'),
    path('cambiar-password-temporal/', CambiarPasswordTemporalView.as_view(), name='cambiar-password-temporal'),
]
