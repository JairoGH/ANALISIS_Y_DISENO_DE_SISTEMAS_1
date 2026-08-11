import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OperatorLayout from "../../components/OperatorLayout";
import {
  obtenerServicio,
  obtenerCalificaciones,
  responderCalificacion,
  agregarFotosServicio,
  eliminarFotoServicio,
} from "../../services/operatorServices";

function getMediaUrl(url) {
  if (!url) return "";
  try {
    return new URL(url, window.location.origin).pathname;
  } catch {
    return url.startsWith("/") ? url : `/${url}`;
  }
}

export default function DetalleServicioPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [servicio, setServicio] = useState(null);
  const [calificaciones, setCalificaciones] = useState([]);
  const [respuestas, setRespuestas] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [nuevasFotos, setNuevasFotos] = useState([]);
  const [subiendoFotos, setSubiendoFotos] = useState(false);
  const [eliminandoFotoId, setEliminandoFotoId] = useState(null);

  // Estado para controlar el modal de confirmación personalizado
  const [fotoParaEliminar, setFotoParaEliminar] = useState(null);

  // Temporizador para desvanecer alertas automáticamente (4 segundos)
  useEffect(() => {
    if (error || message) {
      const timer = setTimeout(() => {
        setError("");
        setMessage("");
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [error, message]);

  const cargar = async () => {
    setLoading(true);
    setError("");

    try {
      const servicioData = await obtenerServicio(id);
      const calificacionesData = await obtenerCalificaciones(id);

      setServicio(servicioData);
      setCalificaciones(
        Array.isArray(calificacionesData) ? calificacionesData : [],
      );
    } catch (err) {
      setError(err.message || "No se pudo cargar el detalle.");
    } finally {
      setLoading(false);
    }
  };

  const agregarFotos = async () => {
    if (!nuevasFotos.length) {
      setError("Selecciona al menos una fotografía.");
      return;
    }

    setSubiendoFotos(true);
    setError("");
    setMessage("");

    try {
      await agregarFotosServicio(id, nuevasFotos);
      setNuevasFotos([]);
      setMessage("Fotografías agregadas correctamente.");
      await cargar();
    } catch (err) {
      setError(err.message || "No se pudieron agregar las fotografías.");
    } finally {
      setSubiendoFotos(false);
    }
  };

  // Se ejecuta tras confirmar en el modal personalizado
  const confirmarEliminarFoto = async () => {
    if (!fotoParaEliminar) return;

    const fotoId = fotoParaEliminar;
    setFotoParaEliminar(null); // Cerrar modal inmediatamente
    setEliminandoFotoId(fotoId);
    setError("");
    setMessage("");

    try {
      await eliminarFotoServicio(id, fotoId);
      setMessage("Fotografía eliminada correctamente.");
      await cargar();
    } catch (err) {
      setError(err.message || "No se pudo eliminar la fotografía.");
    } finally {
      setEliminandoFotoId(null);
    }
  };

  useEffect(() => {
    cargar();
  }, [id]);

  const responder = async (calificacionId) => {
    const respuesta = respuestas[calificacionId] || "";

    if (!respuesta.trim()) {
      setError("La respuesta no puede estar vacía.");
      return;
    }

    try {
      await responderCalificacion(calificacionId, respuesta);
      setMessage("Respuesta registrada correctamente.");
      setRespuestas((prev) => ({ ...prev, [calificacionId]: "" }));
      await cargar();
    } catch (err) {
      setError(err.message || "No se pudo responder la calificación.");
    }
  };

  return (
    <OperatorLayout title="Detalle servicio">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        <button
          onClick={() => navigate("/operador/servicios")}
          className="text-xs font-semibold bg-transparent border-none p-0 cursor-pointer w-fit hover:opacity-80 transition-opacity"
          style={{ color: "var(--tf-green)" }}
        >
          ← Volver a servicios
        </button>

        {error && (
          <div
            className="rounded-xl px-4 py-3 text-xs font-medium transition-all duration-300 shadow-sm"
            style={{
              background: "#fce8e6",
              color: "#a82216",
              border: "1px solid #fad4d0",
            }}
          >
            {error}
          </div>
        )}

        {message && (
          <div
            className="rounded-xl px-4 py-3 text-xs font-medium transition-all duration-300 shadow-sm"
            style={{
              background: "#dcfce7",
              color: "#15803d",
              border: "1px solid #bbf7d0",
            }}
          >
            {message}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div
              className="w-8 h-8 border-2 rounded-full animate-spin"
              style={{
                borderColor: "var(--tf-border)",
                borderTopColor: "var(--tf-green)",
              }}
            />
          </div>
        ) : servicio ? (
          <>
            {/* Sección de detalles del servicio */}
            <section
              className="rounded-2xl p-6"
              style={{
                background: "var(--tf-surface)",
                border: "1px solid var(--tf-border)",
              }}
            >
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h1
                      className="text-2xl font-bold"
                      style={{ color: "var(--tf-text)" }}
                    >
                      {servicio.nombre}
                    </h1>

                    <span
                      className="text-[10px] font-bold px-2.5 py-0.5 rounded-full"
                      style={{
                        background:
                          servicio.estado === "ACTIVO" ? "#dcfce7" : "#fff4e5",
                        color:
                          servicio.estado === "ACTIVO" ? "#15803d" : "#b26200",
                      }}
                    >
                      {servicio.estado}
                    </span>
                  </div>

                  <p
                    className="text-sm mt-3 max-w-3xl"
                    style={{ color: "var(--tf-muted)" }}
                  >
                    {servicio.descripcion}
                  </p>
                </div>

                <button
                  onClick={() =>
                    navigate(`/operador/servicios/${servicio.id}/editar`, {
                      state: { servicio },
                    })
                  }
                  className="rounded-xl px-4 py-2.5 text-xs font-bold text-white cursor-pointer hover:brightness-95 transition-all"
                  style={{ background: "var(--tf-green)", border: "none" }}
                >
                  Editar servicio
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
                <Info label="Zona" value={servicio.zona_cobertura} />
                <Info
                  label="Capacidad"
                  value={`${servicio.capacidad_carga_kg} kg`}
                />
                <Info
                  label="Precio"
                  value={`Q${Number(servicio.precio).toFixed(2)}`}
                />
                <Info
                  label="Ganancia operador"
                  value={`Q${servicio.ganancia_operador}`}
                  accent
                />
              </div>
            </section>

            {/* Sección de fotografías del servicio */}
            <section
              className="rounded-2xl p-6"
              style={{
                background: "var(--tf-surface)",
                border: "1px solid var(--tf-border)",
              }}
            >
              <h2
                className="text-sm font-semibold mb-4"
                style={{ color: "var(--tf-text)" }}
              >
                Fotografías del servicio
              </h2>

              {servicio.fotos?.length ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {servicio.fotos.map((foto) => (
                    <div
                      key={foto.id}
                      className="relative group overflow-hidden rounded-xl"
                    >
                      <img
                        src={getMediaUrl(foto.foto)}
                        alt="Foto del servicio"
                        className="w-full h-48 object-cover rounded-xl transition-transform duration-300 group-hover:scale-105"
                        style={{ border: "1px solid var(--tf-border)" }}
                      />

                      <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />

                      <button
                        onClick={() => setFotoParaEliminar(foto.id)}
                        disabled={eliminandoFotoId !== null}
                        className="absolute top-3 right-3 rounded-xl px-3 py-1.5 text-xs font-bold shadow-md cursor-pointer transition-all active:scale-95 disabled:opacity-50"
                        style={{
                          background: "#fff0F0",
                          color: "#c53030",
                          border: "1px solid #fecaca",
                        }}
                      >
                        {eliminandoFotoId === foto.id
                          ? "Eliminando..."
                          : "Eliminar"}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm" style={{ color: "var(--tf-muted)" }}>
                  No hay fotografías registradas.
                </p>
              )}

              {/* Zona de arrastrar/seleccionar archivos */}
              <div
                className="mt-6 rounded-2xl p-6 border-dashed border-2 flex flex-col items-center justify-center transition-colors"
                style={{
                  background: "var(--tf-bg)",
                  borderColor: "var(--tf-border)",
                }}
              >
                <label className="w-full flex flex-col items-center justify-center cursor-pointer text-center">
                  <div
                    className="p-3 bg-white/80 rounded-full shadow-sm mb-2"
                    style={{ border: "1px solid var(--tf-border)" }}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      style={{ color: "var(--tf-green)" }}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                  <span
                    className="text-xs font-bold"
                    style={{ color: "var(--tf-text)" }}
                  >
                    Haz clic para buscar fotografías
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) =>
                      setNuevasFotos(Array.from(e.target.files || []))
                    }
                    className="hidden"
                  />
                </label>

                {nuevasFotos.length > 0 && (
                  <div className="mt-4 flex flex-col items-center">
                    <span
                      className="text-xs font-semibold px-3 py-1 rounded-full border"
                      style={{
                        background: "var(--tf-surface)",
                        borderColor: "var(--tf-border)",
                        color: "var(--tf-text)",
                      }}
                    >
                      📎 {nuevasFotos.length} fotografía(s) seleccionada(s)
                    </span>

                    <button
                      onClick={agregarFotos}
                      disabled={subiendoFotos}
                      className="mt-4 rounded-xl px-5 py-2.5 text-xs font-bold text-white cursor-pointer disabled:opacity-60 hover:brightness-95 transition-all shadow-sm"
                      style={{ background: "var(--tf-green)" }}
                    >
                      {subiendoFotos ? "Subiendo..." : "Subir Fotografías"}
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* Sección completa de calificaciones y comentarios */}
            <section
              className="rounded-2xl p-6"
              style={{
                background: "var(--tf-surface)",
                border: "1px solid var(--tf-border)",
              }}
            >
              <h2
                className="text-sm font-semibold mb-4"
                style={{ color: "var(--tf-text)" }}
              >
                Calificaciones y comentarios
              </h2>

              {calificaciones.length === 0 ? (
                <p className="text-sm" style={{ color: "var(--tf-muted)" }}>
                  Este servicio aún no tiene calificaciones.
                </p>
              ) : (
                <div className="flex flex-col gap-4">
                  {calificaciones.map((calificacion) => (
                    <article
                      key={calificacion.id}
                      className="rounded-xl p-4"
                      style={{
                        background: "var(--tf-bg)",
                        border: "1px solid var(--tf-border)",
                      }}
                    >
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <p
                          className="text-sm font-bold"
                          style={{ color: "var(--tf-text)" }}
                        >
                          Puntuación: {calificacion.puntuacion}/5
                        </p>
                        <span
                          className="text-xs"
                          style={{ color: "var(--tf-muted)" }}
                        >
                          {calificacion.cliente_nombre}
                        </span>
                      </div>

                      <p
                        className="text-sm"
                        style={{ color: "var(--tf-muted)" }}
                      >
                        {calificacion.comentario || "Sin comentario."}
                      </p>

                      {calificacion.respuesta_operador ? (
                        <div
                          className="mt-3 rounded-xl p-3"
                          style={{ background: "#dcfce7", color: "#15803d" }}
                        >
                          <p className="text-xs font-bold">
                            Respuesta del operador
                          </p>
                          <p className="text-sm mt-1">
                            {calificacion.respuesta_operador}
                          </p>
                        </div>
                      ) : (
                        <div className="mt-4 flex flex-col gap-2">
                          <textarea
                            rows={3}
                            value={respuestas[calificacion.id] || ""}
                            onChange={(e) =>
                              setRespuestas((prev) => ({
                                ...prev,
                                [calificacion.id]: e.target.value,
                              }))
                            }
                            placeholder="Escribe una respuesta..."
                            className="w-full rounded-xl px-4 py-3 text-sm outline-none resize-none"
                            style={{
                              background: "var(--tf-surface)",
                              border: "1px solid var(--tf-border)",
                              color: "var(--tf-text)",
                            }}
                          />

                          <button
                            onClick={() => responder(calificacion.id)}
                            className="w-fit rounded-xl px-4 py-2 text-xs font-bold text-white cursor-pointer hover:brightness-95 transition-all"
                            style={{ background: "var(--tf-green)" }}
                          >
                            Responder comentario
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : null}
      </div>

      {/* Modal de Confirmación Estilizado */}
      {fotoParaEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div
            className="w-full max-w-sm rounded-2xl p-6 shadow-xl border mx-4"
            style={{
              background: "var(--tf-surface)",
              borderColor: "var(--tf-border)",
            }}
          >
            <h3
              className="text-base font-bold mb-2"
              style={{ color: "var(--tf-text)" }}
            >
              ¿Eliminar fotografía?
            </h3>
            <p className="text-xs mb-5" style={{ color: "var(--tf-muted)" }}>
              Esta acción no se puede deshacer. La foto desaparecerá
              permanentemente del servicio.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setFotoParaEliminar(null)}
                className="rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer border hover:bg-black/5 transition-colors"
                style={{
                  color: "var(--tf-text)",
                  borderColor: "var(--tf-border)",
                  background: "transparent",
                }}
              >
                Cancelar
              </button>
              <button
                onClick={confirmarEliminarFoto}
                className="rounded-xl px-4 py-2 text-xs font-bold text-white cursor-pointer transition-all active:scale-95"
                style={{ background: "#c53030" }}
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </OperatorLayout>
  );
}

function Info({ label, value, accent }) {
  return (
    <div
      className="rounded-xl p-3"
      style={{
        background: "var(--tf-bg)",
        border: "1px solid var(--tf-border)",
      }}
    >
      <p
        className="text-[10px] uppercase tracking-wider font-bold"
        style={{ color: "var(--tf-muted)" }}
      >
        {label}
      </p>
      <p
        className="mt-0.5 text-sm font-bold"
        style={{ color: accent ? "var(--tf-green)" : "var(--tf-text)" }}
      >
        {value}
      </p>
    </div>
  );
}
