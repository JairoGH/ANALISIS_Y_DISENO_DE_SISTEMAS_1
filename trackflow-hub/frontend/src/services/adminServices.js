import {
  API_BASE_URL,
  authHeaders,
  getApiError,
  parseApiResponse,
} from "../lib/api";

const ADMIN_BASE = `${API_BASE_URL}/administrator`;

export async function listarEnviosAdmin(filtros = {}) {
  const params = new URLSearchParams();

  Object.entries(filtros).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, value);
    }
  });

  const response = await fetch(
    `${ADMIN_BASE}/envios-operador-destino/${params.toString() ? `?${params}` : ""}`,
    { headers: authHeaders() },
  );

  const data = await parseApiResponse(response);
  if (!response.ok) {
    throw new Error(getApiError(data, "No se pudieron cargar los envíos."));
  }

  return data;
}
