import {
  API_BASE_URL,
  authHeaders,
  getApiError,
  parseApiResponse,
} from "../lib/api";

const CLIENTE_BASE = `${API_BASE_URL}/usuarios/registro/cliente`;
const CLIENTES_API = `${API_BASE_URL}/clientes`;
const PROMOTIONS_API = `${API_BASE_URL}/promotions/cupones`;

export async function listarServiciosEnvio(filtros = {}) {
  const params = new URLSearchParams();
  Object.entries(filtros).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, value);
    }
  });
  const response = await fetch(
    `${CLIENTE_BASE}/servicios-envio/${params.toString() ? `?${params}` : ""}`,
    { headers: authHeaders() }
  );
  const data = await parseApiResponse(response);
  if (!response.ok) throw new Error(getApiError(data, "No se pudieron cargar los servicios de envio."));
  return data;
}

export async function obtenerServicioEnvio(id) {
  const response = await fetch(`${CLIENTE_BASE}/servicios-envio/${id}/`, { headers: authHeaders() });
  const data = await parseApiResponse(response);
  if (!response.ok) throw new Error(getApiError(data, "No se pudo cargar el detalle del servicio."));
  return data;
}

export async function programarEnvio(form) {
  const response = await fetch(`${CLIENTE_BASE}/reservaciones-envio/`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(form),
  });
  const data = await parseApiResponse(response);
  if (!response.ok) throw new Error(getApiError(data, "No se pudo programar el envio."));
  return data;
}

export async function listarMisEnvios() {
  const response = await fetch(`${CLIENTE_BASE}/mis-envios/`, { headers: authHeaders() });
  const data = await parseApiResponse(response);
  if (!response.ok) throw new Error(getApiError(data, "No se pudieron cargar tus envios."));
  return data;
}

export async function listarTransporte(filtros = {}) {
  const params = new URLSearchParams();
  Object.entries(filtros).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") params.set(key, value);
  });
  const response = await fetch(
    `${CLIENTES_API}/transporte/${params.toString() ? `?${params}` : ""}`,
    { headers: authHeaders() }
  );
  const data = await parseApiResponse(response);
  if (!response.ok) throw new Error(getApiError(data, "No se pudieron cargar las rutas."));
  return data;
}

export async function obtenerTransporte(id) {
  const response = await fetch(`${CLIENTES_API}/transporte/${id}/`, { headers: authHeaders() });
  const data = await parseApiResponse(response);
  if (!response.ok) throw new Error(getApiError(data, "No se pudo cargar el detalle de la ruta."));
  return data;
}

export async function obtenerOperadoresSugeridos(rutaId) {
  const response = await fetch(`${CLIENTES_API}/transporte/${rutaId}/operadores-sugeridos/`, { headers: authHeaders() });
  const data = await parseApiResponse(response);
  if (!response.ok) throw new Error(getApiError(data, "No se pudieron cargar los operadores sugeridos."));
  return data;
}

export async function obtenerTransportesSugeridos(servicioId) {
  const response = await fetch(`${CLIENTES_API}/envios/${servicioId}/transportes-sugeridos/`, { headers: authHeaders() });
  const data = await parseApiResponse(response);
  if (!response.ok) throw new Error(getApiError(data, "No se pudieron cargar los transportes sugeridos."));
  return data;
}

export async function listarCarrito() {
  const response = await fetch(`${CLIENTES_API}/carrito/`, { headers: authHeaders() });
  const data = await parseApiResponse(response);
  if (!response.ok) throw new Error(getApiError(data, "No se pudo cargar el carrito."));
  return data;
}

export async function agregarAlCarrito(item) {
  const response = await fetch(`${CLIENTES_API}/carrito/`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(item),
  });
  const data = await parseApiResponse(response);
  if (!response.ok) throw new Error(getApiError(data, "No se pudo agregar al carrito."));
  return data;
}

export async function eliminarDelCarrito(id) {
  const response = await fetch(`${CLIENTES_API}/carrito/${id}/`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  if (!response.ok) {
    const data = await parseApiResponse(response);
    throw new Error(getApiError(data, "No se pudo eliminar el item."));
  }
}

export async function limpiarCarrito() {
  const response = await fetch(`${CLIENTES_API}/carrito/limpiar/`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  if (!response.ok) {
    const data = await parseApiResponse(response);
    throw new Error(getApiError(data, "No se pudo limpiar el carrito."));
  }
}

export async function listarMisServicios() {
  const response = await fetch(`${CLIENTES_API}/mis-servicios/`, { headers: authHeaders() });
  const data = await parseApiResponse(response);
  if (!response.ok) throw new Error(getApiError(data, "No se pudieron cargar tus servicios."));
  return data;
}

export async function cancelarReservacionTransporte(id, motivo = "") {
  const response = await fetch(`${CLIENTES_API}/transporte/reservaciones/${id}/cancelar/`, {
    method: "PATCH",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ motivo }),
  });
  const data = await parseApiResponse(response);
  if (!response.ok) throw new Error(getApiError(data, "No se pudo cancelar la reservacion."));
  return data;
}

export async function calificarRuta(form) {
  const response = await fetch(`${CLIENTES_API}/transporte/calificaciones/`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(form),
  });
  const data = await parseApiResponse(response);
  if (!response.ok) throw new Error(getApiError(data, "No se pudo enviar la calificacion."));
  return data;
}

export async function listarAdminTransporte(filtros = {}) {
  const params = new URLSearchParams();
  Object.entries(filtros).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") params.set(key, value);
  });
  const response = await fetch(
    `${CLIENTES_API}/admin/transporte/${params.toString() ? `?${params}` : ""}`,
    { headers: authHeaders() }
  );
  const data = await parseApiResponse(response);
  if (!response.ok) throw new Error(getApiError(data, "No se pudo cargar la vista administrativa."));
  return data;
}

export async function obtenerMiPerfil() {
  const response = await fetch(`${CLIENTE_BASE}/mi-perfil/`, {
    headers: authHeaders(),
  });

  const data = await parseApiResponse(response);
  if (!response.ok) {
    throw new Error(getApiError(data, "No se pudo cargar la información de tu perfil."));
  }

  return data;
}

export async function actualizarMiPerfil(formulario) {
  const response = await fetch(`${CLIENTE_BASE}/mi-perfil/`, {
    method: "PATCH", // Usamos PATCH para actualizar parcialmente
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(formulario),
  });

  const data = await parseApiResponse(response);
  if (!response.ok) {
    throw new Error(getApiError(data, "No se pudo actualizar tu perfil."));
  }

  return data;
}

export async function calificarServicio(formulario) {
  const response = await fetch(`${CLIENTE_BASE}/calificar-servicio/`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(formulario),
  });

  const data = await parseApiResponse(response);
  if (!response.ok) {
    throw new Error(getApiError(data, "No se pudo enviar tu calificación."));
  }

  return data;
}

export async function crearReporte(formData) {
  const token = localStorage.getItem("access") || localStorage.getItem("token"); 
  
  const response = await fetch(`${CLIENTE_BASE}/reportar-problema/`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  const data = await parseApiResponse(response);
  if (!response.ok) {
    throw new Error(getApiError(data, "No se pudo enviar el reporte."));
  }

  return data;
}

export async function obtenerReservacionCliente(id) {
  const envios = await listarMisEnvios();
  const reservacion = envios.find((envio) => Number(envio.id) === Number(id));
  if (!reservacion) {
    throw new Error("No se encontro la reservacion.");
  }
  return reservacion;
}

export async function listarMisReportes() {
  const token = localStorage.getItem("access") || localStorage.getItem("token");
  const response = await fetch(`${CLIENTE_BASE}/mis-reportes/`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await parseApiResponse(response);
  if (!response.ok) {
    throw new Error(getApiError(data, "No se pudieron cargar tus reportes."));
  }

  return data;
}

export async function canjearCupon(codigo) {
  const response = await fetch(`${PROMOTIONS_API}/canjear/`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ codigo }),
  });

  const data = await parseApiResponse(response);
  if (!response.ok) {
    throw new Error(getApiError(data, "No se pudo canjear el cupón."));
  }

  return data;
}

export async function listarMisCupones() {
  const response = await fetch(`${PROMOTIONS_API}/mis-cupones/`, { 
    headers: authHeaders() 
  });
  
  const data = await parseApiResponse(response);
  if (!response.ok) {
    throw new Error(getApiError(data, "No se pudo cargar el historial de cupones."));
  }

  return data;
}