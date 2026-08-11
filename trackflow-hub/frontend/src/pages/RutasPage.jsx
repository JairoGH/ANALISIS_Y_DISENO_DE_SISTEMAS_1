import React, { useState, useEffect } from "react";
import TransportLayout from "../components/TransportLayout";
import {
  API_BASE_URL,
  authHeaders,
  parseApiResponse,
  getApiError,
} from "../lib/api";

export default function RutasPage() {
  const [rutas, setRutas] = useState([]);
  const [error, setError] = useState("");
  const [mensajeExito, setMensajeExito] = useState("");

  const [nuevaRuta, setNuevaRuta] = useState({
    origen: "",
    destino: "",
    fechaHoraSalida: "",
    precio: "",
  });
  const [rutaEditando, setRutaEditando] = useState(null);

  const [archivo, setArchivo] = useState(null);
  const [cargandoCSV, setCargandoCSV] = useState(false);

  const [modalAccion, setModalAccion] = useState({
    visible: false,
    id: null,
    accion: "",
  });

  const API_URL = `${API_BASE_URL}/usuarios/registro/empresa/rutas/`;

  const obtenerRutas = async () => {
    try {
      const response = await fetch(API_URL, { headers: authHeaders() });
      if (!response.ok) throw new Error("Error al obtener las rutas");
      const data = await parseApiResponse(response);
      setRutas(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError("No se pudieron cargar las rutas del servidor.");
    }
  };

  useEffect(() => {
    obtenerRutas();
  }, []);

  const handleCrearOEditarRuta = async (e) => {
    e.preventDefault();
    setError("");
    setMensajeExito("");

    const method = rutaEditando ? "PUT" : "POST";
    const url = rutaEditando ? `${API_URL}${rutaEditando}/` : API_URL;

    const datosEnvio = {
      origen: nuevaRuta.origen,
      destino: nuevaRuta.destino,
      fecha_hora_salida: nuevaRuta.fechaHoraSalida,
      precio: parseFloat(nuevaRuta.precio),
    };

    try {
      const response = await fetch(url, {
        method,
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify(datosEnvio),
      });

      const data = await parseApiResponse(response);

      if (!response.ok) {
        throw new Error(
          getApiError(data, "Formato o datos inválidos. Verifica los campos."),
        );
      }

      setMensajeExito(
        rutaEditando
          ? "Ruta actualizada exitosamente."
          : "Ruta creada exitosamente.",
      );
      obtenerRutas();
      setNuevaRuta({
        origen: "",
        destino: "",
        fechaHoraSalida: "",
        precio: "",
      });
      setRutaEditando(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const cargarParaEdicion = (ruta) => {
    setError("");
    setMensajeExito("");
    setRutaEditando(ruta.id);

    const fechaFormateada = ruta.fecha_hora_salida
      ? ruta.fecha_hora_salida.substring(0, 16)
      : "";

    setNuevaRuta({
      origen: ruta.origen,
      destino: ruta.destino,
      fechaHoraSalida: fechaFormateada,
      precio: ruta.precio,
    });
  };

  const cancelarEdicion = () => {
    setRutaEditando(null);
    setNuevaRuta({ origen: "", destino: "", fechaHoraSalida: "", precio: "" });
    setError("");
    setMensajeExito("");
  };

  const confirmarCambioEstado = async () => {
    const { id, accion } = modalAccion;

    setModalAccion({ visible: false, id: null, accion: "" });
    setError("");
    setMensajeExito("");

    try {
      const response = await fetch(`${API_URL}${id}/${accion}/`, {
        method: "PATCH",
        headers: authHeaders({ "Content-Type": "application/json" }),
      });

      const data = await parseApiResponse(response);

      if (!response.ok) {
        throw new Error(getApiError(data, `No se pudo ${accion} la ruta.`));
      }

      let msj = "cancelada";
      if (accion === "suspender") msj = "suspendida";
      if (accion === "activar") msj = "reactivada";

      setMensajeExito(`La ruta fue ${msj} correctamente.`);
      obtenerRutas();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleFileChange = (e) => {
    const fileSelected = e.target.files[0];

    setError("");
    setMensajeExito("");

    if (fileSelected && !fileSelected.name.endsWith(".csv")) {
      setError("El archivo debe tener extensión .csv válida.");
      setArchivo(null);
      return;
    }

    setArchivo(fileSelected);
  };

  const handleUploadCSV = async (e) => {
    e.preventDefault();

    if (!archivo) return setError("Selecciona un archivo CSV primero.");

    setCargandoCSV(true);
    setError("");
    setMensajeExito("");

    const formData = new FormData();
    formData.append("file", archivo);

    try {
      const response = await fetch(`${API_URL}importar-csv/`, {
        method: "POST",
        headers: authHeaders(),
        body: formData,
      });

      const data = await parseApiResponse(response);

      if (!response.ok) {
        throw new Error(
          getApiError(data, "Ocurrió un error procesando el archivo CSV."),
        );
      }

      setMensajeExito(data.status || "Rutas importadas exitosamente.");
      setArchivo(null);
      obtenerRutas();
    } catch (err) {
      setError(err.message);
    } finally {
      setCargandoCSV(false);
    }
  };

  return (
    <TransportLayout title="Gestión de Rutas y Viajes">
      <div className="w-full max-w-6xl mx-auto space-y-6 relative px-4">
        {error && (
          <div
            className="p-4 text-sm rounded-lg"
            style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444" }}
          >
            {error}
          </div>
        )}

        {mensajeExito && (
          <div
            className="p-4 text-sm rounded-lg"
            style={{ background: "var(--tf-green-bg)", color: "#16a34a" }}
          >
            {mensajeExito}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 p-6 rounded-lg bg-white shadow-sm border border-gray-200">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold text-gray-800">
                {rutaEditando ? "Editar Ruta" : "Agregar Ruta Manual"}
              </h2>
            </div>

            <form
              onSubmit={handleCrearOEditarRuta}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-600">
                  Origen
                </label>
                <input
                  type="text"
                  value={nuevaRuta.origen}
                  onChange={(e) =>
                    setNuevaRuta({ ...nuevaRuta, origen: e.target.value })
                  }
                  className="w-full rounded-md p-2 text-sm bg-white border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1 text-gray-600">
                  Destino
                </label>
                <input
                  type="text"
                  value={nuevaRuta.destino}
                  onChange={(e) =>
                    setNuevaRuta({ ...nuevaRuta, destino: e.target.value })
                  }
                  className="w-full rounded-md p-2 text-sm bg-white border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1 text-gray-600">
                  Fecha y Hora
                </label>
                <input
                  type="datetime-local"
                  value={nuevaRuta.fechaHoraSalida}
                  onChange={(e) =>
                    setNuevaRuta({
                      ...nuevaRuta,
                      fechaHoraSalida: e.target.value,
                    })
                  }
                  className="w-full rounded-md p-2 text-sm bg-white border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1 text-gray-600">
                  Precio (Q)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={nuevaRuta.precio}
                  onChange={(e) =>
                    setNuevaRuta({ ...nuevaRuta, precio: e.target.value })
                  }
                  className="w-full rounded-md p-2 text-sm bg-white border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>

              <div className="md:col-span-2 flex justify-end items-center gap-3 mt-2">
                {rutaEditando && (
                  <button
                    type="button"
                    onClick={cancelarEdicion}
                    className="px-4 py-2 rounded-lg text-sm font-medium transition-colors border"
                    style={{
                      background: "#fff",
                      borderColor: "var(--tf-border)",
                      color: "var(--tf-text)",
                    }}
                  >
                    Cancelar
                  </button>
                )}

                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  style={{
                    background: rutaEditando ? "#eab308" : "var(--tf-green)",
                    color: "white",
                  }}
                >
                  {rutaEditando ? "Guardar Cambios" : "Crear Ruta"}
                </button>
              </div>
            </form>
          </div>

          <div className="p-6 rounded-lg bg-white shadow-sm border border-gray-200">
            <h2 className="font-semibold mb-2 text-gray-800">
              Carga Masiva (CSV)
            </h2>
            <p className="text-xs mb-4 text-gray-500">
              Columnas: origen, destino, fecha_hora_salida, precio
            </p>

            <form onSubmit={handleUploadCSV} className="space-y-4">
              <label className="flex flex-col items-center justify-center w-full h-24 border border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 p-2 text-center transition-colors">
                <span className="text-xs text-gray-600 font-medium">
                  {archivo ? archivo.name : "Subir archivo .csv"}
                </span>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              <button
                type="submit"
                disabled={cargandoCSV || !archivo}
                className="w-full px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50 transition-colors"
                style={{ background: "var(--tf-green)", color: "white" }}
              >
                {cargandoCSV ? "Importando..." : "Importar Rutas"}
              </button>
            </form>
          </div>
        </div>

        <div className="rounded-lg overflow-hidden bg-white shadow-sm border border-gray-200">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left text-gray-600">
              <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3">Trayecto</th>
                  <th className="px-6 py-3">Salida</th>
                  <th className="px-6 py-3">Precio</th>
                  <th className="px-6 py-3" style={{ color: "#16a34a" }}>
                    Tu Ganancia (90%)
                  </th>
                  <th className="px-6 py-3">Estado</th>
                  <th className="px-6 py-3 text-right">Acciones</th>
                </tr>
              </thead>

              <tbody className="bg-white">
                {rutas.map((ruta) => (
                  <tr
                    key={ruta.id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="px-6 py-4 text-gray-900 font-medium">
                      {ruta.origen} ➔ {ruta.destino}
                    </td>

                    <td className="px-6 py-4">
                      {new Date(ruta.fecha_hora_salida).toLocaleString()}
                    </td>

                    <td className="px-6 py-4">
                      Q. {parseFloat(ruta.precio).toFixed(2)}
                    </td>

                    <td className="px-6 py-4 font-semibold text-green-600">
                      Q.{" "}
                      {ruta.ganancia_empresa
                        ? parseFloat(ruta.ganancia_empresa).toFixed(2)
                        : (ruta.precio * 0.9).toFixed(2)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 text-xs rounded-full font-medium ${
                          ruta.estado === "ACTIVA"
                            ? "bg-green-100 text-green-800"
                            : ruta.estado === "SUSPENDIDA"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                        }`}
                      >
                        {ruta.estado}
                      </span>
                    </td>

                    {/* ACÁ ESTÁ LA FILA DE ACCIONES CORREGIDA EN UNA SOLA LÍNEA */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-3 whitespace-nowrap">
                        {ruta.estado !== "CANCELADA" ? (
                          <button
                            onClick={() => cargarParaEdicion(ruta)}
                            className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
                          >
                            Editar
                          </button>
                        ) : (
                          <span className="text-gray-400 text-xs italic">
                            Sin acciones
                          </span>
                        )}

                        {ruta.estado === "ACTIVA" && (
                          <>
                            <button
                              onClick={() =>
                                setModalAccion({
                                  visible: true,
                                  id: ruta.id,
                                  accion: "suspender",
                                })
                              }
                              className="text-yellow-600 hover:text-yellow-800 font-medium transition-colors"
                            >
                              Suspender
                            </button>

                            <button
                              onClick={() =>
                                setModalAccion({
                                  visible: true,
                                  id: ruta.id,
                                  accion: "cancelar",
                                })
                              }
                              className="text-red-600 hover:text-red-800 font-medium transition-colors"
                            >
                              Cancelar
                            </button>
                          </>
                        )}

                        {ruta.estado === "SUSPENDIDA" && (
                          <>
                            <button
                              onClick={() =>
                                setModalAccion({
                                  visible: true,
                                  id: ruta.id,
                                  accion: "activar",
                                })
                              }
                              className="text-green-600 hover:text-green-800 font-medium transition-colors"
                            >
                              Activar
                            </button>

                            <button
                              onClick={() =>
                                setModalAccion({
                                  visible: true,
                                  id: ruta.id,
                                  accion: "cancelar",
                                })
                              }
                              className="text-red-600 hover:text-red-800 font-medium transition-colors"
                            >
                              Cancelar
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {rutas.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-6 py-4 text-center text-gray-500"
                    >
                      No hay rutas registradas.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {modalAccion.visible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl p-6 shadow-xl border mx-4 bg-white border-gray-200 transform transition-all">
            <h3 className="text-base font-bold mb-2 text-gray-900 capitalize">
              ¿{modalAccion.accion} Ruta?
            </h3>

            <p className="text-xs mb-5 text-gray-500">
              {modalAccion.accion === "cancelar" &&
                "Esta acción no se puede deshacer. La ruta será cancelada permanentemente."}
              {modalAccion.accion === "suspender" &&
                "La ruta quedará inactiva temporalmente. Podrás reactivarla más adelante."}
              {modalAccion.accion === "activar" &&
                "La ruta volverá a estar disponible para todos los clientes."}
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() =>
                  setModalAccion({ visible: false, id: null, accion: "" })
                }
                className="rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer border hover:bg-gray-50 transition-colors text-gray-700 border-gray-300"
              >
                Cerrar
              </button>

              <button
                onClick={confirmarCambioEstado}
                className="rounded-xl px-4 py-2 text-xs font-bold text-white cursor-pointer transition-all active:scale-95"
                style={{
                  background:
                    modalAccion.accion === "cancelar"
                      ? "#dc2626"
                      : modalAccion.accion === "suspender"
                        ? "#ca8a04"
                        : "#16a34a",
                }}
              >
                Sí, {modalAccion.accion}
              </button>
            </div>
          </div>
        </div>
      )}
    </TransportLayout>
  );
}
