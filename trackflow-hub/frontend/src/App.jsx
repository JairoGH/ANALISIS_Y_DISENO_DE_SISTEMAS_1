import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminUsuarios from './pages/admin/AdminUsuarios'
import AdminRegistros from './pages/admin/AdminRegistros'
import LoginPage from './pages/LoginPage'
import AdminReportes from './pages/admin/AdminReportes'
import AdminPerfiles from './pages/admin/AdminPerfiles'
import AdminInformacion from './pages/admin/AdminInformacion'
import RegistroPage from './pages/RegistroPage'
import ClientDashboard from './pages/client/ClientDashboard'
import TransportDashboard from './pages/TransportDashboard'
import ServiciosPage from './pages/operator/ServiciosPage'
import CrearServicioPage from './pages/operator/CrearServicioPage'
import EditarServicioPage from './pages/operator/EditarServicioPage'
import DetalleServicioPage from './pages/operator/DetalleServicioPage'
import OperatorDashboard from './pages/operator/OperatorDashboard'
import CalendarioPage from './pages/operator/CalendarioPage'
import OperatorReportesPage from './pages/operator/ReportesPage'
import PerfilOperadorPage from './pages/operator/PerfilOperadorPage'
import CuponesOperadorPage from './pages/CuponesOperadorPage'
import CuponesEmpresaPage from './pages/CuponesEmpresaPage'
import ReportesPage from './pages/ReportesPage'
import RutasPage from './pages/RutasPage'
import FlotaPage from './pages/FlotaPage'
import CatalogoEnviosPage from './pages/client/CatalogoEnviosPage'
import SolicitudCambioPerfilEmpresaPage from './pages/SolicitudCambioPerfilEmpresaPage';
import DetalleEnvioPage from './pages/client/DetalleEnvioPage'
import ProgramarEnvioPage from './pages/client/ProgramarEnvioPage'
import MisEnviosPage from './pages/client/MisEnviosPage'
import AdminEnvios from './pages/admin/AdminEnvios'
import PerfilClientePage from './pages/client/PerfilClientePage'
import CatalogoTransportePage from './pages/client/CatalogoTransportePage'
import DetalleTransportePage from './pages/client/DetalleTransportePage'
import MisServiciosPage from './pages/client/MisServiciosPage'
import AdminTransportePage from './pages/admin/AdminTransportePage'
import MetodosPagoPage from './pages/payments/MetodosPagoPage'
import CheckoutPage from './pages/payments/CheckoutPage'
import ConfirmacionCompraPage from './pages/payments/ConfirmacionCompraPage'
import HistorialPagosPage from './pages/payments/HistorialPagosPage'
import AdminIngresos from './pages/admin/AdminIngresos'
import ReportarProblemaPage from './pages/client/ReportarProblemaPage'
import HistorialReportesPage from './pages/client/HistorialReportesPage'
import CuponesClientePage from './pages/client/CuponesClientePage'
import CheckoutCarritoPage from './pages/client/CheckoutCarritoPage'
import ConfirmacionCarritoPage from './pages/client/ConfirmacionCarritoPage'

import { getAccessToken } from './lib/api'

function AdminRoute({ children }) {
  const token = getAccessToken()
  const rol = localStorage.getItem('rol')

  if (!token) return <Navigate to="/login" replace />
  if (rol !== 'ADMIN') return <Navigate to="/" replace />
  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing page publica */}
        <Route path="/" element={<LandingPage />} />

        {/* MÃ³dulo administrador */}
        <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/usuarios"  element={<AdminRoute><AdminUsuarios /></AdminRoute>} />
        <Route path="/admin/registros" element={<AdminRoute><AdminRegistros /></AdminRoute>} />
        <Route path="/admin/reportes" element={<AdminRoute><AdminReportes /></AdminRoute>} />
        <Route path="/admin/perfiles" element={<AdminRoute><AdminPerfiles /></AdminRoute>} />
        <Route path="/admin/envios" element={<AdminRoute><AdminEnvios /></AdminRoute>} />
        <Route path="/admin/ingresos" element={<AdminRoute><AdminIngresos /></AdminRoute>} />
        <Route path="/admin/informacion" element={<AdminRoute><AdminInformacion /></AdminRoute>} />
        <Route path="/admin/transporte" element={<AdminRoute><AdminTransportePage /></AdminRoute>} />
        
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegistroPage />} />
        <Route path="/empresa/dashboard" element={<TransportDashboard />} />
        <Route path="/empresa/cupones" element={<CuponesEmpresaPage />} />
        <Route path="/empresa/reportes" element={<ReportesPage rol="empresa" />} />

        {/* MÃ³dulo operador */}
        <Route path="/operador/dashboard" element={<OperatorDashboard />} />
        <Route path="/operador/servicios" element={<ServiciosPage />} />
        <Route path="/operador/servicios/nuevo" element={<CrearServicioPage />} />
        <Route path="/operador/servicios/:id/editar" element={<EditarServicioPage />} />
        <Route path="/operador/servicios/:id" element={<DetalleServicioPage />} />
        <Route path="/operador/calendario" element={<CalendarioPage />} />
        <Route path="/operador/cupones" element={<CuponesOperadorPage />} />
        <Route path="/operador/reportes" element={<ReportesPage rol="operador" />} />
        <Route path="/operador/reportar-cliente" element={<OperatorReportesPage />} />
        <Route path="/operador/perfil" element={<PerfilOperadorPage />} />

        <Route path="/empresa/rutas" element={<RutasPage />} />  
        <Route path="/empresa/flota" element={<FlotaPage />} /> 
        <Route path="/empresa/solicitud-cambio-perfil" element={<SolicitudCambioPerfilEmpresaPage />} />



        {/* MÃ³dulo cliente */}
        <Route path="/cliente/envios" element={<CatalogoEnviosPage />} />
        <Route path="/cliente/dashboard" element={<ClientDashboard />} />
        <Route path="/cliente/envios/:id" element={<DetalleEnvioPage />} />
        <Route path="/cliente/envios/:id/programar" element={<ProgramarEnvioPage />} />
        <Route path="/cliente/mis-envios" element={<MisEnviosPage />} />
        <Route path="/cliente/perfil" element={<PerfilClientePage />} />
        <Route path="/cliente/transporte" element={<CatalogoTransportePage />} />
        <Route path="/cliente/transporte/:id" element={<DetalleTransportePage />} />
        <Route path="/cliente/mis-servicios" element={<MisServiciosPage />} />
        <Route path="/cliente/metodos-pago" element={<MetodosPagoPage />} />
        <Route path="/cliente/checkout/:reservacionId" element={<CheckoutPage />} />
        <Route path="/cliente/checkout/:reservacionId/confirmacion" element={<ConfirmacionCompraPage />} />
        <Route path="/cliente/pagos" element={<HistorialPagosPage />} />
        <Route path="/cliente/reportes" element={<HistorialReportesPage />} />
        <Route path="/cliente/reportar-problema" element={<ReportarProblemaPage />} />
        <Route path="/cliente/cupones" element={<CuponesClientePage />} />
        <Route path="/cliente/checkout-carrito" element={<CheckoutCarritoPage />} />
        <Route path="/cliente/checkout-carrito/confirmacion" element={<ConfirmacionCarritoPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

