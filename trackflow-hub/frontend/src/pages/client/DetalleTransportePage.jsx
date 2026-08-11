import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ClientLayout from "../../components/ClientLayout";
import {
  obtenerTransporte,
  obtenerOperadoresSugeridos,
  agregarAlCarrito,
} from "../../services/clientService";

function Info({ label, value }) {
  return (
    <div className="rounded-xl p-4" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
      <p className="text-[10px] uppercase font-bold" style={{ color: "var(--tf-muted)" }}>{label}</p>
      <p className="font-bold mt-1" style={{ color: "var(--tf-text)" }}>{value || "—"}</p>
    </div>
  );
}

function OperadorCard({ op, onAgregar }) {
  return (
    <div className="rounded-xl p-4 flex items-center justify-between gap-4"
      style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
      <div>
        <p className="text-sm font-bold" style={{ color: "var(--tf-text)" }}>{op.nombre}</p>
        <p className="text-xs mt-0.5" style={{ color: "var(--tf-muted)" }}>{op.zona_operacion}</p>
        <p className="text-xs mt-1 font-bold" style={{ color: "var(--tf-green)" }}>
          {op.calificacion_promedio}/5 ({op.total_calificaciones} calif.)
        </p>
        <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>
          {op.servicio_nombre} — Q{op.precio}
        </p>
      </div>
      <button
        onClick={() => onAgregar(op)}
        className="px-3 py-2 rounded-xl text-xs font-bold text-white cursor-pointer shrink-0"
        style={{ background: "var(--tf-green)", border: "none" }}
      >
        Agregar
      </button>
    </div>
  );
}

export default function DetalleTransportePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ruta, setRuta] = useState(null);
  const [sugeridos, setSugeridos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingSugeridos, setLoadingSugeridos] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    obtenerTransporte(id)
      .then(setRuta)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));

    obtenerOperadoresSugeridos(id)
      .then((data) => setSugeridos(data?.sugeridos || []))
      .catch(() => setSugeridos([]))
      .finally(() => setLoadingSugeridos(false));
  }, [id]);

  const mostrarToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const handleAgregarRuta = async () => {
    try {
      await agregarAlCarrito({ tipo: "TRANSPORTE", ruta: Number(id) });
      mostrarToast("Ruta agregada al carrito.");
    } catch (e) {
      mostrarToast(e.message);
    }
  };

  const handleAgregarOperador = async (op) => {
    try {
      await agregarAlCarrito({ tipo: "ENVIO", servicio_envio: op.servicio_id });
      mostrarToast(`${op.servicio_nombre} agregado al carrito.`);
    } catch (e) {
      mostrarToast(e.message);
    }
  };

  if (loading) {
    return (
      <ClientLayout title="Detalle de ruta">
        <div className="flex items-center justify-center h-52">
          <div className="w-9 h-9 border-2 rounded-full animate-spin" style={{ borderColor: "var(--tf-border)", borderTopColor: "var(--tf-green)" }} />
        </div>
      </ClientLayout>
    );
  }

  if (error || !ruta) {
    return (
      <ClientLayout title="Detalle de ruta">
        <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "#fce8e6", color: "#a82216", border: "1px solid #fad4d0" }}>
          {error || "Ruta no encontrada."}
        </div>
      </ClientLayout>
    );
  }

  return (
    <ClientLayout title="Detalle de ruta">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl text-sm font-medium shadow-lg"
          style={{ background: "var(--tf-green)", color: "white" }}>
          {toast}
        </div>
      )}

      <div className="max-w-5xl mx-auto flex flex-col gap-6">
        <button
          onClick={() => navigate("/cliente/transporte")}
          className="text-xs font-bold cursor-pointer w-fit"
          style={{ color: "var(--tf-muted)", background: "none", border: "none" }}
        >
          Volver al catalogo
        </button>

        <section className="rounded-2xl p-6"
          style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl font-black" style={{ color: "var(--tf-text)" }}>
                {ruta.origen} → {ruta.destino}
              </h1>
              <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>{ruta.empresa_nombre}</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-black" style={{ color: "var(--tf-green)" }}>Q{ruta.precio}</p>
              <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>por persona</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
            <Info label="Fecha de salida" value={ruta.fecha_hora_salida ? new Date(ruta.fecha_hora_salida).toLocaleString("es-GT") : "—"} />
            <Info label="Duracion estimada" value={ruta.tiempo_estimado_horas ? `${ruta.tiempo_estimado_horas} horas` : "—"} />
            <Info label="Tipo de vehiculo" value={ruta.tipo_vehiculo} />
            <Info label="Capacidad de carga" value={ruta.capacidad_kg ? `${ruta.capacidad_kg} kg` : "—"} />
          </div>

          <div className="grid grid-cols-2 gap-3 mt-3">
            <Info label="Calificacion promedio" value={ruta.calificacion_promedio ? `${ruta.calificacion_promedio}/5 (${ruta.total_calificaciones} resenas)` : "Sin calificaciones"} />
            <Info label="Estado" value={ruta.estado} />
          </div>

          <button
            onClick={handleAgregarRuta}
            className="mt-6 px-6 py-3 rounded-xl text-sm font-bold text-white cursor-pointer"
            style={{ background: "var(--tf-green)", border: "none" }}
          >
            Agregar al carrito
          </button>
        </section>

        <section className="rounded-2xl p-6"
          style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
          <h2 className="text-lg font-bold mb-1" style={{ color: "var(--tf-text)" }}>
            Operadores sugeridos para esta zona
          </h2>
          <p className="text-sm mb-5" style={{ color: "var(--tf-muted)" }}>
            Operadores logisticos mejor calificados disponibles en {ruta.destino}.
          </p>

          {loadingSugeridos ? (
            <div className="flex items-center justify-center h-24">
              <div className="w-7 h-7 border-2 rounded-full animate-spin" style={{ borderColor: "var(--tf-border)", borderTopColor: "var(--tf-green)" }} />
            </div>
          ) : sugeridos.length === 0 ? (
            <p className="text-sm" style={{ color: "var(--tf-muted)" }}>
              No hay operadores disponibles en esta zona por el momento.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {sugeridos.map((op) => (
                <OperadorCard key={op.id} op={op} onAgregar={handleAgregarOperador} />
              ))}
            </div>
          )}
        </section>
      </div>
    </ClientLayout>
  );
}