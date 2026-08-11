import { useEffect, useMemo, useState } from "react";
import OperatorLayout from "../../components/OperatorLayout";
import {
  crearReporteOperador,
  listarReportesRealizados,
  listarReportesRecibidos,
  listarReservaciones,
  listarServicios,
} from "../../services/operatorServices";
import { descargarReportePDF } from "../../services/promotionServices";
import { normalizeMediaUrl } from "../../lib/api";

const INITIAL_FORM = {
  cliente: "",
  servicio: "",
  motivo: "",
  descripcion: "",
  evidencia: null,
};

function Status({ value }) {
  const tone = {
    ENVIADO: ["rgba(59,130,246,0.12)", "#2563eb"],
    EN_REVISION: ["rgba(217,119,6,0.12)", "#b45309"],
    ACEPTADO: ["rgba(34,197,94,0.12)", "var(--tf-green)"],
    RECHAZADO: ["rgba(220,38,38,0.10)", "#b91c1c"],
  }[value] || ["var(--tf-bg)", "var(--tf-muted)"];

  return (
    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold" style={{ background: tone[0], color: tone[1] }}>
      {value}
    </span>
  );
}

function formatDate(value) {
  if (!value) return "Sin fecha";
  return new Intl.DateTimeFormat("es-GT", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function ReportesPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [servicios, setServicios] = useState([]);
  const [reservaciones, setReservaciones] = useState([]);
  const [realizados, setRealizados] = useState([]);
  const [recibidos, setRecibidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pdfLoading, setPdfLoading] = useState("");
  const [detalleReporte, setDetalleReporte] = useState(null);

  const clientes = useMemo(() => {
    const map = new Map();
    reservaciones.forEach((item) => {
      if (!item.cliente) return;
      map.set(item.cliente, {
        id: item.cliente,
        nombre: item.cliente_nombre || item.cliente_email || `Cliente #${item.cliente}`,
        email: item.cliente_email,
      });
    });
    return Array.from(map.values());
  }, [reservaciones]);

  const cargar = async () => {
    setLoading(true);
    setError("");
    try {
      const [serviciosData, reservacionesData, realizadosData, recibidosData] = await Promise.all([
        listarServicios(),
        listarReservaciones(),
        listarReportesRealizados(),
        listarReportesRecibidos(),
      ]);
      setServicios(Array.isArray(serviciosData) ? serviciosData : []);
      setReservaciones(Array.isArray(reservacionesData) ? reservacionesData : []);
      setRealizados(Array.isArray(realizadosData) ? realizadosData : []);
      setRecibidos(Array.isArray(recibidosData) ? recibidosData : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const setValue = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
    setMessage("");
  };

  const validar = () => {
    if (!form.cliente) return "Selecciona un cliente.";
    if (!form.motivo.trim()) return "El motivo es obligatorio.";
    if (!form.descripcion.trim()) return "La descripcion es obligatoria.";
    return "";
  };

  const enviar = async (e) => {
    e.preventDefault();
    const validationError = validar();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      await crearReporteOperador(form);
      setForm(INITIAL_FORM);
      setMessage("Reporte enviado correctamente.");
      await cargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const descargar = async (tipo) => {
    setPdfLoading(tipo);
    setError("");
    setMessage("");
    try {
      await descargarReportePDF("operador", tipo);
      setMessage("Reporte PDF descargado correctamente.");
    } catch (err) {
      setError(err.message);
    } finally {
      setPdfLoading("");
    }
  };

  return (
    <OperatorLayout title="Reportes">
      <div className="max-w-6xl mx-auto grid grid-cols-1 xl:grid-cols-[0.9fr_1.1fr] gap-6">
        <section className="flex flex-col gap-4">
          <header>
            <h1 className="text-2xl font-bold" style={{ color: "var(--tf-text)" }}>Reportar cliente</h1>
            <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>
              Registra incidentes relacionados con informacion falsa, incumplimientos o danos intencionales.
            </p>
          </header>

          {error && <div className="rounded-xl px-4 py-3 text-xs font-medium" style={{ background: "#fce8e6", color: "#a82216" }}>{error}</div>}
          {message && <div className="rounded-xl px-4 py-3 text-xs font-medium" style={{ background: "#dcfce7", color: "#15803d" }}>{message}</div>}

          <form onSubmit={enviar} className="rounded-2xl p-6 flex flex-col gap-4" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
            <Field label="Cliente">
              {clientes.length > 0 ? (
                <select value={form.cliente} onChange={(e) => setValue("cliente", e.target.value)} className="input-like">
                  <option value="">Seleccionar cliente</option>
                  {clientes.map((cliente) => (
                    <option key={cliente.id} value={cliente.id}>
                      {cliente.nombre} {cliente.email ? `- ${cliente.email}` : ""}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="number"
                  min="1"
                  value={form.cliente}
                  onChange={(e) => setValue("cliente", e.target.value)}
                  className="input-like"
                  placeholder="ID del cliente"
                />
              )}
            </Field>

            <Field label="Servicio relacionado">
              <select value={form.servicio} onChange={(e) => setValue("servicio", e.target.value)} className="input-like">
                <option value="">Sin servicio especifico</option>
                {servicios.map((servicio) => (
                  <option key={servicio.id} value={servicio.id}>{servicio.nombre}</option>
                ))}
              </select>
            </Field>

            <Field label="Motivo">
              <input value={form.motivo} onChange={(e) => setValue("motivo", e.target.value)} className="input-like" placeholder="Informacion falsa de destino" />
            </Field>

            <Field label="Descripcion">
              <textarea value={form.descripcion} onChange={(e) => setValue("descripcion", e.target.value)} rows={4} className="input-like resize-none" placeholder="Describe el incidente con el mayor detalle posible." />
            </Field>

            <Field label="Evidencia">
              <input type="file" accept="image/*,video/*,.pdf" onChange={(e) => setValue("evidencia", e.target.files?.[0] || null)} className="text-xs" style={{ color: "var(--tf-muted)" }} />
            </Field>

            <button disabled={submitting || loading} className="px-5 py-2.5 rounded-xl text-xs font-bold text-white disabled:opacity-60" style={{ background: "var(--tf-green)" }}>
              {submitting ? "Enviando..." : "Crear reporte"}
            </button>
          </form>

          {/* <section className="rounded-2xl p-5" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
            <h2 className="text-sm font-bold mb-3" style={{ color: "var(--tf-text)" }}>PDF del operador</h2>
            <div className="flex flex-wrap gap-2">
              {["ganancias", "servicios", "clientes", "calificaciones", "general"].map((tipo) => (
                <button key={tipo} onClick={() => descargar(tipo)} disabled={pdfLoading === tipo} className="px-3 py-2 rounded-lg text-xs font-bold disabled:opacity-60" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}>
                  {pdfLoading === tipo ? "Generando..." : tipo}
                </button>
              ))}
            </div>
          </section> */}
        </section>

        <section className="flex flex-col gap-6">
          <div className="rounded-2xl p-6" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-bold" style={{ color: "var(--tf-text)" }}>Reportes realizados</h2>
                <p className="text-xs" style={{ color: "var(--tf-muted)" }}>Historial de reportes que has enviado contra clientes.</p>
              </div>
            </div>

            {loading ? (
              <div className="h-32 flex items-center justify-center">
                <div className="w-8 h-8 border-2 rounded-full animate-spin" style={{ borderColor: "var(--tf-border)", borderTopColor: "var(--tf-green)" }} />
              </div>
            ) : realizados.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm font-bold" style={{ color: "var(--tf-text)" }}>No has enviado reportes</p>
                <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>Los reportes creados apareceran aqui.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {realizados.map((reporte) => (
                  <ReporteCard key={reporte.id} reporte={reporte} onClick={() => setDetalleReporte(reporte)} />
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl p-6" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
          <div className="flex items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg font-bold" style={{ color: "var(--tf-text)" }}>Reportes recibidos</h2>
              <p className="text-xs" style={{ color: "var(--tf-muted)" }}>Incidentes reportados por clientes sobre tus servicios.</p>
            </div>
            <button onClick={cargar} className="px-3 py-2 rounded-lg text-xs font-bold" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}>
              Actualizar
            </button>
          </div>

          {loading ? (
            <div className="h-44 flex items-center justify-center">
              <div className="w-8 h-8 border-2 rounded-full animate-spin" style={{ borderColor: "var(--tf-border)", borderTopColor: "var(--tf-green)" }} />
            </div>
          ) : recibidos.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-bold" style={{ color: "var(--tf-text)" }}>No tienes reportes recibidos</p>
              <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>Los reportes de clientes apareceran aqui.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {recibidos.map((reporte) => (
                <ReporteCard key={reporte.id} reporte={reporte} onClick={() => setDetalleReporte(reporte)} />
              ))}
            </div>
          )}
          </div>
        </section>
      </div>

      <ReporteDetalleModal reporte={detalleReporte} onClose={() => setDetalleReporte(null)} />
    </OperatorLayout>
  );
}

function ReporteCard({ reporte, onClick }) {
  const evidenciaUrl = normalizeMediaUrl(reporte.evidencia);

  return (
    <button
      onClick={onClick}
      className="w-full rounded-xl p-4 text-left transition-all"
      style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "var(--tf-green)";
        e.currentTarget.style.background = "var(--tf-surface)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--tf-border)";
        e.currentTarget.style.background = "var(--tf-bg)";
      }}
    >
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold" style={{ color: "var(--tf-text)" }}>{reporte.motivo}</h3>
          <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>
            Cliente: {reporte.cliente_email || `#${reporte.cliente}`}
          </p>
        </div>
        <Status value={reporte.estado} />
      </div>
      <p className="text-xs mt-3" style={{ color: "var(--tf-muted)" }}>{reporte.descripcion}</p>
      <div className="flex flex-wrap gap-3 mt-3 text-[11px]" style={{ color: "var(--tf-muted)" }}>
        <span>{formatDate(reporte.fecha_creacion)}</span>
        {reporte.servicio_nombre && <span>Servicio: {reporte.servicio_nombre}</span>}
        {evidenciaUrl && (
          <a
            href={evidenciaUrl}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            style={{ color: "var(--tf-green)" }}
          >
            Ver evidencia
          </a>
        )}
        <span style={{ color: "var(--tf-green)" }}>Ver detalle</span>
      </div>
    </button>
  );
}

function ReporteDetalleModal({ reporte, onClose }) {
  if (!reporte) return null;
  const evidenciaUrl = normalizeMediaUrl(reporte.evidencia);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.45)" }}>
      <div className="w-full max-w-3xl rounded-2xl overflow-hidden shadow-2xl" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
        <div className="px-6 py-4 flex items-start justify-between gap-4" style={{ borderBottom: "1px solid var(--tf-border)" }}>
          <div>
            <p className="text-[10px] uppercase font-black tracking-wider" style={{ color: "var(--tf-muted)" }}>
              Reporte #{reporte.id}
            </p>
            <h2 className="text-lg font-black mt-1" style={{ color: "var(--tf-text)" }}>
              {reporte.motivo}
            </h2>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-xl text-lg font-bold" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-muted)" }}>
            x
          </button>
        </div>

        <div className="p-6 flex flex-col gap-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Info label="Estado" value={<Status value={reporte.estado} />} />
            <Info label="Origen" value={reporte.origen === "OPERADOR" ? "Reporte realizado" : "Reporte recibido"} />
            <Info label="Fecha" value={formatDate(reporte.fecha_creacion)} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Info label="Cliente" value={reporte.cliente_email || `Cliente #${reporte.cliente}`} />
            <Info label="Servicio" value={reporte.servicio_nombre || "Sin servicio especifico"} />
          </div>

          <div className="rounded-xl p-4" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
            <p className="text-[10px] uppercase font-black tracking-wider mb-2" style={{ color: "var(--tf-muted)" }}>
              Descripcion
            </p>
            <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: "var(--tf-text)" }}>
              {reporte.descripcion}
            </p>
          </div>

          <div className="rounded-xl p-4" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
            <p className="text-[10px] uppercase font-black tracking-wider mb-2" style={{ color: "var(--tf-muted)" }}>
              Evidencia
            </p>
            {evidenciaUrl ? (
              <a href={evidenciaUrl} target="_blank" rel="noreferrer" className="inline-flex px-4 py-2 rounded-lg text-xs font-bold" style={{ background: "var(--tf-green-bg)", color: "var(--tf-green)", border: "1px solid #bbf7d0" }}>
                Abrir evidencia
              </a>
            ) : (
              <p className="text-sm" style={{ color: "var(--tf-muted)" }}>No se adjunto evidencia.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-xl p-4" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
      <p className="text-[10px] uppercase font-black tracking-wider" style={{ color: "var(--tf-muted)" }}>{label}</p>
      <div className="text-sm font-bold mt-1 break-words" style={{ color: "var(--tf-text)" }}>{value}</div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[10px] uppercase tracking-wider font-bold" style={{ color: "var(--tf-muted)" }}>{label}</span>
      {children}
    </label>
  );
}
