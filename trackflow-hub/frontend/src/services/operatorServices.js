import {
  API_BASE_URL,
  authHeaders,
  getApiError,
  parseApiResponse,
} from "../lib/api";

const BASE = `${API_BASE_URL}/usuarios/registro/operador/servicios`;

export async function listarServicios() {
  const response = await fetch(`${BASE}/`, {
    headers: authHeaders(),
  });

  const data = await parseApiResponse(response);
  if (!response.ok)
    throw new Error(getApiError(data, "No se pudieron cargar los servicios."));
  return data;
}

export async function crearServicio(form) {
  const data = new FormData();
  data.append("nombre", form.nombre);
  data.append("descripcion", form.descripcion);
  data.append("zona_cobertura", form.zona_cobertura);
  data.append("capacidad_carga_kg", form.capacidad_carga_kg);
  data.append("precio", form.precio);

  form.fotos.forEach((foto) => data.append("fotos", foto));

  const response = await fetch(`${BASE}/`, {
    method: "POST",
    headers: authHeaders(),
    body: data,
  });

  const result = await parseApiResponse(response);
  if (!response.ok)
    throw new Error(getApiError(result, "No se pudo crear el servicio."));
  return result;
}

export async function editarServicio(id, form) {
  const response = await fetch(`${BASE}/${id}/`, {
    method: "PATCH",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      nombre: form.nombre,
      descripcion: form.descripcion,
      zona_cobertura: form.zona_cobertura,
      capacidad_carga_kg: form.capacidad_carga_kg,
      precio: form.precio,
    }),
  });

  const data = await parseApiResponse(response);
  if (!response.ok)
    throw new Error(getApiError(data, "No se pudo editar el servicio."));
  return data;
}

export async function eliminarServicio(id) {
  const response = await fetch(`${BASE}/${id}/`, {
    method: "DELETE",
    headers: authHeaders(),
  });

  if (!response.ok && response.status !== 204) {
    const data = await parseApiResponse(response);
    throw new Error(getApiError(data, "No se pudo eliminar el servicio."));
  }
}

export async function suspenderServicio(id) {
  const response = await fetch(`${BASE}/${id}/suspender/`, {
    method: "PATCH",
    headers: authHeaders(),
  });

  const data = await parseApiResponse(response);
  if (!response.ok)
    throw new Error(getApiError(data, "No se pudo actualizar el estado."));
  return data;
}

export async function obtenerServicio(id) {
  const response = await fetch(`${BASE}/${id}/`, {
    headers: authHeaders(),
  });

  const data = await parseApiResponse(response);
  if (!response.ok)
    throw new Error(getApiError(data, "No se pudo cargar el servicio."));
  return data;
}

export async function obtenerCalificaciones(id) {
  const response = await fetch(`${BASE}/${id}/calificaciones/`, {
    headers: authHeaders(),
  });

  const data = await parseApiResponse(response);
  if (!response.ok)
    throw new Error(
      getApiError(data, "No se pudieron cargar las calificaciones."),
    );
  return data;
}

export async function responderCalificacion(id, respuesta_operador) {
  const response = await fetch(
    `${API_BASE_URL}/usuarios/registro/operador/calificaciones/${id}/responder/`,
    {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ respuesta_operador }),
    },
  );

  const data = await parseApiResponse(response);
  if (!response.ok)
    throw new Error(getApiError(data, "No se pudo responder la calificación."));
  return data;
}

export async function agregarFotosServicio(id, fotos) {
  const data = new FormData();
  fotos.forEach((foto) => data.append("fotos", foto));

  const response = await fetch(`${BASE}/${id}/fotos/`, {
    method: "POST",
    headers: authHeaders(),
    body: data,
  });

  const result = await parseApiResponse(response);
  if (!response.ok)
    throw new Error(
      getApiError(result, "No se pudieron agregar las fotografías."),
    );
  return result;
}

export async function eliminarFotoServicio(servicioId, fotoId) {
  const response = await fetch(`${BASE}/${servicioId}/fotos/${fotoId}/`, {
    method: "DELETE",
    headers: authHeaders(),
  });

  const data = await parseApiResponse(response);
  if (!response.ok)
    throw new Error(getApiError(data, "No se pudo eliminar la fotografía."));
  return data;
}

const OPERADORES_BASE = `${API_BASE_URL}/operadores`;

export async function listarReservaciones({ servicioId, estado } = {}) {
  const params = new URLSearchParams();
  if (servicioId) params.set("servicio_id", servicioId);
  if (estado) params.set("estado", estado);

  const response = await fetch(
    `${OPERADORES_BASE}/reservaciones/${params.toString() ? `?${params}` : ""}`,
    { headers: authHeaders() },
  );

  const data = await parseApiResponse(response);
  if (!response.ok)
    throw new Error(getApiError(data, "No se pudieron cargar las reservaciones."));
  return data;
}

export async function listarCalendarioReservaciones({ servicioId, fechaInicio, fechaFin } = {}) {
  const params = new URLSearchParams();
  if (servicioId) params.set("servicio_id", servicioId);
  if (fechaInicio) params.set("fecha_inicio", fechaInicio);
  if (fechaFin) params.set("fecha_fin", fechaFin);

  const response = await fetch(
    `${OPERADORES_BASE}/reservaciones/calendario/${params.toString() ? `?${params}` : ""}`,
    { headers: authHeaders() },
  );

  const data = await parseApiResponse(response);
  if (!response.ok)
    throw new Error(getApiError(data, "No se pudo cargar el calendario."));
  return data;
}

export async function crearReporteOperador(form) {
  const data = new FormData();
  data.append("cliente", form.cliente);
  if (form.servicio) data.append("servicio", form.servicio);
  data.append("motivo", form.motivo);
  data.append("descripcion", form.descripcion);
  if (form.evidencia) data.append("evidencia", form.evidencia);

  const response = await fetch(`${OPERADORES_BASE}/reportes/`, {
    method: "POST",
    headers: authHeaders(),
    body: data,
  });

  const result = await parseApiResponse(response);
  if (!response.ok)
    throw new Error(getApiError(result, "No se pudo crear el reporte."));
  return result;
}

export async function listarReportesRealizados() {
  const response = await fetch(`${OPERADORES_BASE}/reportes/`, {
    headers: authHeaders(),
  });

  const data = await parseApiResponse(response);
  if (!response.ok)
    throw new Error(getApiError(data, "No se pudieron cargar los reportes realizados."));
  return data;
}

export async function listarReportesRecibidos() {
  const response = await fetch(`${OPERADORES_BASE}/reportes/recibidos/`, {
    headers: authHeaders(),
  });

  const data = await parseApiResponse(response);
  if (!response.ok)
    throw new Error(getApiError(data, "No se pudieron cargar los reportes recibidos."));
  return data;
}

export async function solicitarCambioPerfilOperador(form) {
  const data = new FormData();
  data.append("datos_solicitados", JSON.stringify(form.datos_solicitados));
  if (form.motivo) data.append("motivo", form.motivo);
  if (form.fotografia_solicitada) {
    data.append("fotografia_solicitada", form.fotografia_solicitada);
  }

  const response = await fetch(`${OPERADORES_BASE}/perfil/solicitar-cambio/`, {
    method: "POST",
    headers: authHeaders(),
    body: data,
  });

  const result = await parseApiResponse(response);
  if (!response.ok)
    throw new Error(getApiError(result, "No se pudo enviar la solicitud."));
  return result;
}

export async function obtenerPerfilOperador() {
  const response = await fetch(`${OPERADORES_BASE}/perfil/`, {
    headers: authHeaders(),
  });

  const data = await parseApiResponse(response);
  if (!response.ok)
    throw new Error(getApiError(data, "No se pudo cargar el perfil del operador."));
  return data;
}

export async function listarSolicitudesCambioPerfilOperador() {
  const response = await fetch(`${OPERADORES_BASE}/perfil/mis-solicitudes/`, {
    headers: authHeaders(),
  });

  const data = await parseApiResponse(response);
  if (!response.ok)
    throw new Error(getApiError(data, "No se pudieron cargar las solicitudes."));
  return data;
}
