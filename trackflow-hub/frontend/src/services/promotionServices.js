import {
  API_BASE_URL,
  authHeaders,
  getApiError,
  parseApiResponse,
} from "../lib/api";

const BASE = `${API_BASE_URL}/promotions`;

export async function listarCupones() {
  const response = await fetch(`${BASE}/cupones/`, { headers: authHeaders() });
  const data = await parseApiResponse(response);
  if (!response.ok) throw new Error(getApiError(data, "No se pudieron cargar los cupones."));
  return data;
}

export async function crearCupon(form) {
  const response = await fetch(`${BASE}/cupones/`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(form),
  });
  const data = await parseApiResponse(response);
  if (!response.ok) throw new Error(getApiError(data, "No se pudo crear el cupon."));
  return data;
}

export async function enviarCupon(id, correos, mensaje) {
  const response = await fetch(`${BASE}/cupones/${id}/enviar/`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ correos, mensaje }),
  });
  const data = await parseApiResponse(response);
  if (!response.ok) throw new Error(getApiError(data, "No se pudo enviar el cupon."));
  return data;
}

export async function eliminarCupon(id) {
  const response = await fetch(`${BASE}/cupones/${id}/`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  if (!response.ok && response.status !== 204) {
    const data = await parseApiResponse(response);
    throw new Error(getApiError(data, "No se pudo eliminar el cupon."));
  }
}

export async function descargarReportePDF(rol, tipo) {
  const blob = await obtenerReportePDF(rol, tipo);
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `reporte-${rol}-${tipo}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export async function obtenerReportePDF(rol, tipo) {
  const response = await fetch(`${BASE}/reportes/${rol}/${tipo}/`, {
    headers: authHeaders(),
  });
  if (!response.ok) {
    const data = await parseApiResponse(response);
    throw new Error(getApiError(data, "No se pudo generar el reporte."));
  }
  return response.blob();
}
