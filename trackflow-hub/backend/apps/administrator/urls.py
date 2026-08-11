from django.urls import path
from .views.login_views import AdminLoginStepOneView, AdminLoginStepTwoView
from .views.profile_change_views import CambiosPerfilListView, ResolverCambioPerfilView
from .views import (
    AdminInformacionView,
    CreateAdminView,
    UserListView,
    VetoUserView,
    EditUserView,
    AdminEnviosOperadorDestinoView,
    AdminReporteEstadoView,
    AdminReportePDFView,
    AdminReportesListView,
    AdminReportesResumenView,
    AdminSancionarUsuarioView,
)

urlpatterns = [
    path('crear-admin/', CreateAdminView.as_view(), name='crear_admin'),
    path('usuarios/', UserListView.as_view(), name='listar_usuarios'),
    path('usuarios/<int:user_id>/vetar/', VetoUserView.as_view(), name='vetar_usuario'),
    path('usuarios/<int:user_id>/editar/', EditUserView.as_view(), name='editar_usuario'),
    path('usuarios/<int:user_id>/sancionar/', AdminSancionarUsuarioView.as_view(), name='sancionar_usuario'),
    path('login/paso-1/', AdminLoginStepOneView.as_view(), name='admin_login_paso1'),
    path('login/paso-2/', AdminLoginStepTwoView.as_view(), name='admin_login_paso2'),
    path('cambios-perfil/', CambiosPerfilListView.as_view(), name='cambios_perfil'),
    path('cambios-perfil/<int:pk>/<str:accion>/', ResolverCambioPerfilView.as_view(), name='resolver_cambio_perfil'),
    path('reportes/', AdminReportesListView.as_view(), name='admin_reportes'),
    path('reportes/resumen/', AdminReportesResumenView.as_view(), name='admin_reportes_resumen'),
    path('reportes/<int:pk>/estado/', AdminReporteEstadoView.as_view(), name='admin_reporte_estado'),
    path('reportes/pdf/<str:tipo>/', AdminReportePDFView.as_view(), name='admin_reporte_pdf'),
    path('informacion/', AdminInformacionView.as_view(), name='admin_informacion'),
    path('envios-operador-destino/', AdminEnviosOperadorDestinoView.as_view(), name='admin_envios_operador_destino'),
]
