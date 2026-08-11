import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ClientLayout from "../../components/ClientLayout";
import { listarMisServicios, cancelarReservacionTransporte, calificarRuta } from "../../services/clientService";

const ESTADO_TONE = {
  ACTIVO:      ["#dcfce7", "#15803d"],
  EN_TRANSITO: ["#e0f2fe", "#0369a1"],
  ENTREGADO:   ["#dcfce7", "#15803d"],
  CANCELADO:   ["#fce8e6", "#a82216"],
};

function EstadoBadge({ estado }) {
  const [bg, text] = ESTADO_TONE[estado] || ["var(--tf-bg)", "var(--tf-muted)"];
  return (
    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold" style={{ background: bg, color: text }}>
      {estado}
    </span>
  );
}

function TipoBadge({ tipo }) {
  const [bg, text] = tipo === "ENVIO" ? ["#dcfce7", "#15803d"] : ["#e0f2fe", "#0369a1"];
  return (
    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold" style={{ background: bg, color: text }}>
      {tipo}
    </span>
  );
}

function ModalCalificar({ reservacion, onClose, onGuardado }) {
  const [puntuacion, setPuntuacion] = useState(5);
  const [comentario, setComentario] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleGuardar = async () => {
    setSaving(true);
    setError("");
    try {
      await calificarRuta({ ruta: reservacion.ruta_id, reservacion: reservacion.id, puntuacion, comentario });
      onGuardado();
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.45)" }}>
      <div className="w-full max-w-md rounded-2xl p-6" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
        <h2 className="text-base font-bold mb-1" style={{ color: "var(--tf-text)" }}>Calificar servicio</h2>
        <p className="text-xs mb-5" style={{ color: "var(--tf-muted)" }}>{reservacion.descripcion}</p>

        {error && (
          <div className="rounded-xl px-4 py-3 text-sm mb-4" style={{ background: "#fce8e6", color: "#a82216", border: "1px solid #fad4d0" }}>
            {error}
          </div>
        )}

        <div className="mb-4">
          <label className="block text-xs font-bold mb-2" style={{ color: "var(--tf-muted)" }}>Puntuacion (1-5)</label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} onClick={() => setPuntuacion(n)}
                className="w-10 h-10 rounded-xl text-sm font-bold cursor-pointer transition-all"
                style={{ background: n <= puntuacion ? "var(--tf-green)" : "var(--tf-bg)", color: n <= puntuacion ? "white" : "var(--tf-muted)", border: "1px solid var(--tf-border)" }}>
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-5">
          <label className="block text-xs font-bold mb-2" style={{ color: "var(--tf-muted)" }}>Comentario (opcional)</label>
          <textarea rows={3} value={comentario} onChange={(e) => setComentario(e.target.value)}
            placeholder="Describe tu experiencia..."
            className="w-full px-4 py-3 rounded-xl text-sm outline-none resize-none"
            style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }} />
        </div>

        <div className="flex gap-3 justify-end">
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
            style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-muted)" }}>
            Cancelar
          </button>
          <button onClick={handleGuardar} disabled={saving}
            className="px-5 py-2 rounded-xl text-xs font-bold text-white cursor-pointer disabled:opacity-50"
            style={{ background: "var(--tf-green)", border: "none" }}>
            {saving ? "Guardando..." : "Enviar calificacion"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MisServiciosPage() {
  const navigate = useNavigate();
  const [servicios, setServicios] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState("");
  const [filtro, setFiltro]       = useState("todos");
  const [calModal, setCalModal]   = useState(null);
  const [toast, setToast]         = useState("");

  const cargar = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listarMisServicios();
      setServicios(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const mostrarToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const handleCancelar = async (id) => {
    try {
      await cancelarReservacionTransporte(id);
      mostrarToast("Reservacion cancelada correctamente.");
      cargar();
    } catch (e) {
      mostrarToast(e.message);
    }
  };

  const filtrados = servicios.filter((s) => {
    if (filtro === "todos") return true;
    if (filtro === "envio") return s.tipo === "ENVIO";
    if (filtro === "transporte") return s.tipo === "TRANSPORTE";
    return s.estado === filtro;
  });

  return (
    <ClientLayout title="Mis servicios">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl text-sm font-medium shadow-lg"
          style={{ background: "var(--tf-green)", color: "white" }}>
          {toast}
        </div>
      )}

      {calModal && (
        <ModalCalificar
          reservacion={calModal}
          onClose={() => setCalModal(null)}
          onGuardado={cargar}
        />
      )}

      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        <header>
          <h1 className="text-2xl font-bold" style={{ color: "var(--tf-text)" }}>Mis servicios</h1>
          <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>
            Historial de envios y transportes contratados o completados.
          </p>
        </header>

        <div className="flex gap-2 flex-wrap">
          {[
            ["todos", "Todos"],
            ["envio", "Envios"],
            ["transporte", "Transportes"],
            ["ACTIVO", "Activos"],
            ["ENTREGADO", "Entregados"],
            ["CANCELADO", "Cancelados"],
          ].map(([key, label]) => (
            <button key={key} onClick={() => setFiltro(key)}
              className="px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all"
              style={{
                background: filtro === key ? "var(--tf-green)" : "var(--tf-surface)",
                color: filtro === key ? "white" : "var(--tf-muted)",
                border: "1px solid var(--tf-border)",
              }}>
              {label}
            </button>
          ))}
        </div>

        {error && (
          <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "#fce8e6", color: "#a82216", border: "1px solid #fad4d0" }}>
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-52">
            <div className="w-9 h-9 border-2 rounded-full animate-spin" style={{ borderColor: "var(--tf-border)", borderTopColor: "var(--tf-green)" }} />
          </div>
        ) : filtrados.length === 0 ? (
          <section className="rounded-2xl p-8 text-center" style={{ background: "var(--tf-surface)", border: "1px dashed var(--tf-border)" }}>
            <h2 className="font-bold" style={{ color: "var(--tf-text)" }}>Sin servicios</h2>
            <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>Aqui apareceran tus envios y transportes contratados.</p>
            <div className="flex gap-3 justify-center mt-4">
              <button onClick={() => navigate("/cliente/envios")}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white cursor-pointer"
                style={{ background: "var(--tf-green)", border: "none" }}>
                Ver envios
              </button>
              <button onClick={() => navigate("/cliente/transporte")}
                className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}>
                Ver transporte
              </button>
            </div>
          </section>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtrados.map((s) => (
              <article key={`${s.tipo}-${s.id}`} className="rounded-2xl p-5 flex flex-col gap-3"
                style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-2">
                    <TipoBadge tipo={s.tipo} />
                    <EstadoBadge estado={s.estado} />
                  </div>
                </div>

                <p className="text-sm font-bold" style={{ color: "var(--tf-text)" }}>{s.descripcion}</p>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl p-3" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
                    <p className="text-[10px] uppercase font-bold" style={{ color: "var(--tf-muted)" }}>Precio</p>
                    <p className="font-bold mt-0.5" style={{ color: "var(--tf-green)" }}>Q{s.precio_pagado}</p>
                  </div>
                  <div className="rounded-xl p-3" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
                    <p className="text-[10px] uppercase font-bold" style={{ color: "var(--tf-muted)" }}>Fecha</p>
                    <p className="font-bold mt-0.5" style={{ color: "var(--tf-text)" }}>
                      {s.fecha ? new Date(s.fecha).toLocaleDateString("es-GT") : "—"}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2 mt-1">
                  {s.puede_cancelar && s.tipo === "TRANSPORTE" && (
                    <button onClick={() => handleCancelar(s.id)}
                      className="flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer"
                      style={{ background: "#fce8e6", color: "#a82216", border: "1px solid #fad4d0" }}>
                      Cancelar
                    </button>
                  )}
                  {s.estado === "ENTREGADO" && !s.calificado && s.tipo === "TRANSPORTE" && (
                    <button onClick={() => setCalModal(s)}
                      className="flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer"
                      style={{ background: "var(--tf-green-bg)", color: "var(--tf-green)", border: "1px solid #bbf7d0" }}>
                      Calificar
                    </button>
                  )}
                  {s.calificado && (
                    <span className="flex-1 py-2 rounded-xl text-xs font-bold text-center"
                      style={{ background: "var(--tf-bg)", color: "var(--tf-muted)", border: "1px solid var(--tf-border)" }}>
                      Ya calificado
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </ClientLayout>
  );
}