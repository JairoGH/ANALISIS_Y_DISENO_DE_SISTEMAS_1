import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ClientLayout from "../../components/ClientLayout";
import { cancelarReservacion } from "../../services/paymentServices";
import { listarMisEnvios, calificarServicio, agregarAlCarrito } from "../../services/clientService";

function formatDate(value) {
  if (!value) return "Sin fecha";
  return new Intl.DateTimeFormat("es-GT", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function Estado({ value }) {
  const tone = {
    ACTIVO:     ["#dcfce7", "#15803d"],
    CONFIRMADO: ["#dcfce7", "#15803d"],
    CANCELADO:  ["#fce8e6", "#a82216"],
    ENTREGADO:  ["#e0f2fe", "#0369a1"],
    PENDIENTE:  ["#fff4e5", "#b26200"],
  }[value] || ["var(--tf-bg)", "var(--tf-muted)"];

  return (
    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold" style={{ background: tone[0], color: tone[1] }}>
      {value}
    </span>
  );
}

function StarRating({ rating, setRating }) {
  return (
    <div className="flex gap-2 justify-center mb-4">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          onClick={() => setRating(star)}
          className={`w-10 h-10 cursor-pointer transition-colors ${star <= rating ? "text-yellow-400 fill-current" : "text-gray-300"}`}
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  );
}

export default function MisEnviosPage() {
  const navigate = useNavigate();
  const [envios, setEnvios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");
  const [accionId, setAccionId] = useState(null);
  const [toast, setToast] = useState({ msg: "", tipo: "success" });

  const [modal, setModal] = useState({ isOpen: false, servicioId: null, nombreServicio: "" });
  const [puntuacion, setPuntuacion] = useState(5);
  const [comentario, setComentario] = useState("");
  const [enviandoCalificacion, setEnviandoCalificacion] = useState(false);
  const [mensajeModal, setMensajeModal] = useState({ tipo: "", texto: "" });

  const mostrarToast = (msg, tipo = "success") => {
    setToast({ msg, tipo });
    setTimeout(() => setToast({ msg: "" }), 3000);
  };

  const cargar = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listarMisEnvios();
      setEnvios(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "No se pudieron cargar tus envios.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const puedeCancelar = (envio) => {
    if (envio.estado === "CANCELADO" || envio.estado === "ENTREGADO") return false;
    const limite = new Date();
    limite.setHours(limite.getHours() + 24);
    return new Date(envio.fecha_inicio) > limite;
  };

  const cancelar = async (envio) => {
    if (!window.confirm("Deseas cancelar esta reservacion?")) return;
    setAccionId(envio.id);
    setError("");
    try {
      await cancelarReservacion(envio.id);
      await cargar();
    } catch (err) {
      setError(err.message || "No se pudo cancelar la reservacion.");
    } finally {
      setAccionId(null);
    }
  };

  const handleAgregarAlCarrito = async (envio) => {
    setAccionId(envio.id);
    try {
      await agregarAlCarrito({ tipo: "ENVIO", servicio_envio: envio.servicio });
      mostrarToast("Envio agregado al carrito.");
    } catch (err) {
      mostrarToast(err.message || "No se pudo agregar al carrito.", "error");
    } finally {
      setAccionId(null);
    }
  };

  const enviosFiltrados = envios.filter((envio) => {
    const cumpleEstado = filtroEstado === "TODOS" || envio.estado === filtroEstado;
    const termino = search.toLowerCase();
    const cumpleBusqueda =
      search === "" ||
      envio.id?.toString().includes(termino) ||
      envio.servicio_nombre?.toLowerCase().includes(termino) ||
      `servicio #${envio.servicio}`.toLowerCase().includes(termino) ||
      envio.direccion_origen?.toLowerCase().includes(termino) ||
      envio.direccion_destino?.toLowerCase().includes(termino);
    return cumpleEstado && cumpleBusqueda;
  });

  const estadosDisponibles = ["TODOS", "PENDIENTE", "ACTIVO", "ENTREGADO", "CANCELADO"];

  const abrirModal = (servicioId, nombreServicio) => {
    setModal({ isOpen: true, servicioId, nombreServicio });
    setPuntuacion(5);
    setComentario("");
    setMensajeModal({ tipo: "", texto: "" });
  };

  const cerrarModal = () => setModal({ isOpen: false, servicioId: null, nombreServicio: "" });

  const submitCalificacion = async (e) => {
    e.preventDefault();
    setEnviandoCalificacion(true);
    setMensajeModal({ tipo: "", texto: "" });
    try {
      await calificarServicio({ servicio: modal.servicioId, puntuacion, comentario });
      setMensajeModal({ tipo: "exito", texto: "Gracias por tu calificacion." });
      setEnvios((prev) =>
        prev.map((envio) =>
          envio.servicio === modal.servicioId ? { ...envio, ya_calificado: true } : envio
        )
      );
      setTimeout(() => cerrarModal(), 1500);
    } catch (err) {
      setMensajeModal({ tipo: "error", texto: err.message });
    } finally {
      setEnviandoCalificacion(false);
    }
  };

  return (
    <ClientLayout title="Mis envios">
      {toast.msg && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl text-sm font-medium shadow-lg"
          style={{ background: toast.tipo === "error" ? "#fee2e2" : "var(--tf-green)", color: toast.tipo === "error" ? "#a82216" : "white" }}>
          {toast.msg}
        </div>
      )}

      <div className="max-w-7xl mx-auto flex flex-col gap-6 relative">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: "var(--tf-text)" }}>
              Mis envios programados
            </h1>
            <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>
              Consulta tus reservaciones, fechas, destinos y estado actual.
            </p>
          </div>
          <button
            onClick={() => navigate("/cliente/checkout-carrito")}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer"
            style={{ background: "var(--tf-green)", border: "none" }}
          >
            Ir al carrito y pagar
          </button>
        </header>

        {error && (
          <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "#fce8e6", color: "#a82216", border: "1px solid #fad4d0" }}>
            {error}
          </div>
        )}

        {!loading && envios.length > 0 && (
          <div className="flex flex-col lg:flex-row gap-4 p-4 rounded-2xl items-center justify-between"
            style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
            <div className="relative w-full lg:max-w-md">
              <input
                type="text"
                placeholder="Buscar por ID, servicio, origen o destino..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-4 pr-4 py-2 text-sm rounded-xl outline-none"
                style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}
              />
            </div>
            <div className="flex flex-wrap gap-2 w-full lg:w-auto justify-start lg:justify-end">
              {estadosDisponibles.map((est) => {
                const esActivo = filtroEstado === est;
                return (
                  <button
                    key={est}
                    onClick={() => setFiltroEstado(est)}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all uppercase tracking-wider"
                    style={{
                      background: esActivo ? "var(--tf-green)" : "var(--tf-bg)",
                      color: esActivo ? "#ffffff" : "var(--tf-muted)",
                      border: esActivo ? "1px solid var(--tf-green)" : "1px solid var(--tf-border)",
                    }}
                  >
                    {est}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-52">
            <div className="w-9 h-9 border-2 rounded-full animate-spin" style={{ borderColor: "var(--tf-border)", borderTopColor: "var(--tf-green)" }} />
          </div>
        ) : envios.length === 0 ? (
          <section className="rounded-2xl p-8 text-center" style={{ background: "var(--tf-surface)", border: "1px dashed var(--tf-border)" }}>
            <h2 className="font-bold" style={{ color: "var(--tf-text)" }}>Aun no tienes envios programados</h2>
            <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>Cuando programes un servicio, aparecera en esta seccion.</p>
          </section>
        ) : enviosFiltrados.length === 0 ? (
          <section className="text-center py-12">
            <h3 className="font-bold text-lg" style={{ color: "var(--tf-text)" }}>No se encontraron envios</h3>
            <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>Prueba cambiando los filtros o el termino de busqueda.</p>
          </section>
        ) : (
          <section className="grid gap-4">
            {enviosFiltrados.map((envio) => (
              <article key={envio.id} className="rounded-2xl p-5"
                style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div>
                    <h2 className="font-bold" style={{ color: "var(--tf-text)" }}>
                      {envio.servicio_nombre || `Servicio #${envio.servicio}`}
                    </h2>
                    <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>Reservacion #{envio.id}</p>
                  </div>
                  <Estado value={envio.estado} />
                </div>

                <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-3 mt-5">
                  <Info label="Inicio" value={formatDate(envio.fecha_inicio)} />
                  <Info label="Fin" value={formatDate(envio.fecha_fin)} />
                  <Info label="Origen" value={envio.direccion_origen} />
                  <Info label="Destino" value={envio.direccion_destino} />
                </div>

                {envio.notas && (
                  <p className="text-sm mt-4" style={{ color: "var(--tf-muted)" }}>
                    <b>Notas:</b> {envio.notas}
                  </p>
                )}

                {envio.estado === "ENTREGADO" && !envio.ya_calificado && (
                  <div className="mt-5 flex justify-end border-t pt-4" style={{ borderColor: "var(--tf-border)" }}>
                    <button
                      onClick={() => abrirModal(envio.servicio, envio.servicio_nombre || `Servicio #${envio.servicio}`)}
                      className="px-4 py-2 text-sm font-medium rounded-lg text-white transition-all"
                      style={{ background: "var(--tf-green)" }}
                    >
                      Calificar Servicio
                    </button>
                  </div>
                )}

                {envio.ya_calificado && (
                  <div className="mt-5 flex justify-end border-t pt-4" style={{ borderColor: "var(--tf-border)" }}>
                    <span className="text-sm font-bold" style={{ color: "var(--tf-muted)" }}>Servicio calificado</span>
                  </div>
                )}

                <div className="flex flex-wrap gap-3 mt-4">
                  {envio.estado === "PENDIENTE" && (
                    <button
                      onClick={() => handleAgregarAlCarrito(envio)}
                      disabled={accionId === envio.id}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-60 cursor-pointer"
                      style={{ background: "var(--tf-green)", border: "none" }}
                    >
                      {accionId === envio.id ? "Agregando..." : "Agregar al carrito"}
                    </button>
                  )}
                  {puedeCancelar(envio) && (
                    <button
                      onClick={() => cancelar(envio)}
                      disabled={accionId === envio.id}
                      className="px-4 py-2 rounded-xl text-xs font-bold disabled:opacity-60 cursor-pointer"
                      style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "#a82216" }}
                    >
                      {accionId === envio.id ? "Cancelando..." : "Cancelar reservacion"}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </section>
        )}
      </div>

      {modal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/30 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl relative">
            <button onClick={cerrarModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 cursor-pointer"
              style={{ background: "none", border: "none" }}>
              X
            </button>
            <h3 className="text-xl font-bold text-center mb-2">Calificar Servicio</h3>
            <p className="text-sm text-center text-gray-500 mb-6">{modal.nombreServicio}</p>
            <form onSubmit={submitCalificacion}>
              <StarRating rating={puntuacion} setRating={setPuntuacion} />
              <div className="mt-4 mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Comentario (Opcional)</label>
                <textarea
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none resize-none"
                  rows="3"
                  placeholder="Como fue tu experiencia?"
                />
              </div>
              {mensajeModal.texto && (
                <div className={`p-3 mb-4 rounded-lg text-sm text-center ${mensajeModal.tipo === "exito" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                  {mensajeModal.texto}
                </div>
              )}
              <button
                type="submit"
                disabled={enviandoCalificacion}
                className="w-full py-2.5 rounded-lg text-white font-bold transition-all disabled:opacity-50"
                style={{ background: "var(--tf-green)" }}
              >
                {enviandoCalificacion ? "Enviando..." : "Enviar Calificacion"}
              </button>
            </form>
          </div>
        </div>
      )}
    </ClientLayout>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-xl p-3" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
      <p className="text-[10px] uppercase font-bold" style={{ color: "var(--tf-muted)" }}>{label}</p>
      <p className="text-sm font-bold mt-0.5" style={{ color: "var(--tf-text)" }}>{value || "—"}</p>
    </div>
  );
}