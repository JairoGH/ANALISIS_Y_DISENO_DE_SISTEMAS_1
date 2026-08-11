import { API_BASE_URL, authHeaders, parseApiResponse, getApiError } from "../lib/api";

const EMPRESA_BASE = `${API_BASE_URL}/usuarios/registro/empresa`;

export async function solicitarCambioPerfilEmpresa(form) {
  const response = await fetch(`${EMPRESA_BASE}/perfil/solicitar-cambio/`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      datos_solicitados: form.datos_solicitados,
      motivo: form.motivo
    }),
  });

  const result = await parseApiResponse(response);
  if (!response.ok) {
    throw new Error(getApiError(result, "No se pudo enviar la solicitud."));
  }
  return result;
}

export async function listarSolicitudesCambioPerfilEmpresa() {
  const response = await fetch(`${EMPRESA_BASE}/perfil/mis-solicitudes/`, {
    headers: authHeaders(),
  });

  const data = await parseApiResponse(response);
  if (!response.ok) {
    throw new Error(getApiError(data, "No se pudieron cargar las solicitudes."));
  }
  return data;
}