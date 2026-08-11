import {
  API_BASE_URL,
  authHeaders,
  getApiError,
  parseApiResponse,
} from "../lib/api";

const PAGOS_BASE = `${API_BASE_URL}/pagos`;

async function requestJson(path, options = {}, fallback = "No se pudo completar la solicitud.") {
  const response = await fetch(`${PAGOS_BASE}${path}`, options);
  const data = await parseApiResponse(response);
  if (!response.ok) {
    throw new Error(getApiError(data, fallback));
  }
  return data;
}

export function listarMetodosPago() {
  return requestJson("/metodos/", { headers: authHeaders() }, "No se pudieron cargar los metodos de pago.");
}

export function registrarTarjeta(form) {
  return requestJson(
    "/metodos/tarjeta/",
    {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(form),
    },
    "No se pudo registrar la tarjeta.",
  );
}

export function registrarMetodoAlternativo(form) {
  return requestJson(
    "/metodos/alternativo/",
    {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(form),
    },
    "No se pudo registrar el metodo alternativo.",
  );
}

export function procesarCheckout(form) {
  return requestJson(
    "/checkout/",
    {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(form),
    },
    "No se pudo procesar el pago.",
  );
}

export function cancelarReservacion(reservacionId) {
  return requestJson(
    `/reservaciones/${reservacionId}/cancelar/`,
    {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
    },
    "No se pudo cancelar la reservacion.",
  );
}

export function listarHistorialPagos() {
  return requestJson("/historial/", { headers: authHeaders() }, "No se pudo cargar el historial de pagos.");
}

export function listarIngresosPorTipoServicio() {
  return requestJson(
    "/admin/ingresos-tipo-servicio/",
    { headers: authHeaders() },
    "No se pudieron cargar los ingresos.",
  );
}
