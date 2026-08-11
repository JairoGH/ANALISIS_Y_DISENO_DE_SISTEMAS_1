// Capa de acceso a la API del modulo administrador
// Todos los endpoints estan centralizados aqui para facilitar cambios futuros

const BASE = '/api'

function authHeaders() {
  const token = localStorage.getItem('access')
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

async function request(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: authHeaders(),
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || data.detail || `Error ${res.status}`)
  return data
}

// Usuarios
export const getUsuarios  = ()              => request('GET',  '/administrator/usuarios/')
export const vetoUsuario  = (id, motivo)    => request('POST', `/administrator/usuarios/${id}/vetar/`, { motivo })
export const editUsuario  = (id, payload)   => request('PUT',  `/administrator/usuarios/${id}/editar/`, payload)

// Registros pendientes (operadores y empresas)
// TODO: confirmar endpoints con el equipo cuando esten listos
export const getOperadoresPendientes  = () => request('GET', '/usuarios/registro/operador/listar/')
export const getEmpresasPendientes    = () => request('GET', '/usuarios/registro/empresa/listar/')
export const aceptarOperador          = (id) => request('POST', `/usuarios/registro/operador/${id}/aceptar/`)
export const rechazarOperador         = (id) => request('POST', `/usuarios/registro/operador/${id}/rechazar/`)
export const aceptarEmpresa           = (id) => request('POST', `/usuarios/registro/empresa/${id}/aceptar/`)
export const rechazarEmpresa          = (id) => request('POST', `/usuarios/registro/empresa/${id}/rechazar/`)
export const agendarReunionEmpresa    = (id, payload) => request('POST', `/usuarios/registro/empresa/${id}/reunion/`, payload)

// Crear administrador (usa Basic Auth — se maneja aparte)
export async function crearAdmin(payload, basicToken) {
  const res = await fetch(`${BASE}/administrator/crear-admin/`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Basic ${basicToken}` },
    body:    JSON.stringify(payload),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`)
  return data
}

// Reportes (endpoints pendientes de implementacion en el backend)
export const getReportes       = () => request('GET', '/administrator/reportes/')
export const getResumenAdminReportes = () => request('GET', '/administrator/reportes/resumen/')
export const getInformacionAdmin = () => request('GET', '/administrator/informacion/')
export const cambiarEstadoReporte = (id, estado) => request('POST', `/administrator/reportes/${id}/estado/`, { estado })
export const sancionarUsuario  = (id, tipo, motivo) => request('POST', `/administrator/usuarios/${id}/sancionar/`, { tipo, motivo })
export const adminPdfUrl = tipo => `${BASE}/administrator/reportes/pdf/${tipo}/`

// Cambios de perfil pendientes
export const getCambiosPerfil  = () => request('GET', '/administrator/cambios-perfil/')
export const resolverCambio    = (id, accion, payload = {}) => request('POST', `/administrator/cambios-perfil/${id}/${accion}/`, payload)


export const obtenerPerfilEmpresa = () => request('GET', '/usuarios/registro/empresa/perfil/');
export const solicitarCambioPerfilEmpresa = (payload) => request('POST', '/usuarios/registro/empresa/perfil/solicitar-cambio/', payload);
export const listarSolicitudesCambioPerfilEmpresa = () => request('GET', '/usuarios/registro/empresa/perfil/mis-solicitudes/');

export const getFlotaEmpresa = () => request('GET', '/usuarios/registro/empresa/flota/');
export const getRutasEmpresa = () => request('GET', '/usuarios/registro/empresa/rutas/');
