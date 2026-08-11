import { useEffect, useState } from "react";
import TransportLayout from "../components/TransportLayout";
import {
  listarSolicitudesCambioPerfilEmpresa,
  solicitarCambioPerfilEmpresa,
  obtenerPerfilEmpresa
} from "../api/adminApi";

const INITIAL_FORM = {
  nombre: "",
  apellido: "",
  telefono: "",
  telefono_respaldo: "",
  nombre_empresa: "",
  nit: "",
  numero_licencia_operativa: "",
  motivo: "",
};

function Status({ value }) {
  const tone = {
    PENDIENTE: ["rgba(217,119,6,0.12)", "#b45309"],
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

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[10px] uppercase tracking-wider font-bold" style={{ color: "var(--tf-muted)" }}>{label}</span>
      {children}
    </label>
  );
}

export default function SolicitudCambioPerfilEmpresaPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [perfilActual, setPerfilActual] = useState(null);
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const cargarDatos = async () => {
    setLoading(true);
    setError("");
    try {

      const [perfilData, solicitudesData] = await Promise.all([
        obtenerPerfilEmpresa(),
        listarSolicitudesCambioPerfilEmpresa()
      ]);

      setPerfilActual(perfilData);
      setSolicitudes(Array.isArray(solicitudesData) ? solicitudesData : []);

      setForm({
        nombre: perfilData.nombre || "",
        apellido: perfilData.apellido || "",
        telefono: perfilData.telefono || "",
        telefono_respaldo: perfilData.telefono_respaldo || "",
        nombre_empresa: perfilData.nombre_empresa || "",
        nit: perfilData.nit || "",
        numero_licencia_operativa: perfilData.numero_licencia_operativa || "",
        motivo: "",
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const setValue = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
    setMessage("");
  };

  const buildDatos = () => {
    const datos = {};
    const campos = [
      "nombre", "apellido", "telefono", "telefono_respaldo", 
      "nombre_empresa", "nit", "numero_licencia_operativa"
    ];
    
    campos.forEach((campo) => {
      const nuevo = String(form[campo] || "").trim();
      const anterior = String(perfilActual?.[campo] || "").trim();

      if (nuevo !== "" && nuevo !== anterior) {
        datos[campo] = nuevo;
      }
    });
    return datos;
  };

  const enviar = async (e) => {
    e.preventDefault();
    const datos_solicitados = buildDatos();

    if (Object.keys(datos_solicitados).length === 0) {
      setError("No has realizado ningún cambio en tus datos. Modifica al menos un campo para solicitar actualización.");
      return;
    }

    if (!form.motivo.trim()) {
      setError("Por favor, ingresa un motivo para el cambio.");
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      await solicitarCambioPerfilEmpresa({
        datos_solicitados,
        motivo: form.motivo,
      });
      setMessage("Solicitud enviada correctamente. El administrador la revisará pronto.");
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <TransportLayout title="Cambios de perfil">
      <div className="max-w-6xl mx-auto grid grid-cols-1 xl:grid-cols-[0.95fr_1.05fr] gap-6">
        
        {/* FORMULARIO DE SOLICITUD */}
        <section className="flex flex-col gap-4">
          <header>
            <h1 className="text-2xl font-bold" style={{ color: "var(--tf-text)" }}>
              Actualizar datos de empresa
            </h1>
            <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>
              Edita únicamente los campos que necesites actualizar. Solo se enviarán a revisión los datos modificados.
            </p>
          </header>

          {error && <div className="rounded-xl px-4 py-3 text-xs font-medium" style={{ background: "#fce8e6", color: "#a82216" }}>{error}</div>}
          {message && <div className="rounded-xl px-4 py-3 text-xs font-medium" style={{ background: "#dcfce7", color: "#15803d" }}>{message}</div>}

          <form onSubmit={enviar} className="rounded-2xl p-6 flex flex-col gap-4" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
            
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Nombre (Encargado)">
                <input className="w-full px-3 py-2 rounded-lg text-sm border outline-none focus:border-green-500" value={form.nombre} onChange={(e) => setValue("nombre", e.target.value)} placeholder="Ej. Juan" />
              </Field>
              <Field label="Apellido (Encargado)">
                <input className="w-full px-3 py-2 rounded-lg text-sm border outline-none focus:border-green-500" value={form.apellido} onChange={(e) => setValue("apellido", e.target.value)} placeholder="Ej. Pérez" />
              </Field>
              <Field label="Teléfono principal">
                <input className="w-full px-3 py-2 rounded-lg text-sm border outline-none focus:border-green-500" value={form.telefono} onChange={(e) => setValue("telefono", e.target.value)} placeholder="Ej. 12345678" />
              </Field>
              <Field label="Teléfono Respaldo">
                <input className="w-full px-3 py-2 rounded-lg text-sm border outline-none focus:border-green-500" value={form.telefono_respaldo} onChange={(e) => setValue("telefono_respaldo", e.target.value)} placeholder="Ej. 87654321" />
              </Field>
            </div>

            <hr className="my-2 border-t border-gray-200" style={{ borderColor: 'var(--tf-border)' }} />

            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Nombre de Empresa">
                <input className="w-full px-3 py-2 rounded-lg text-sm border outline-none focus:border-green-500" value={form.nombre_empresa} onChange={(e) => setValue("nombre_empresa", e.target.value)} placeholder="Ej. Transportes Rapidos" />
              </Field>
              <Field label="NIT de Empresa">
                <input className="w-full px-3 py-2 rounded-lg text-sm border outline-none focus:border-green-500" value={form.nit} onChange={(e) => setValue("nit", e.target.value)} placeholder="Ej. 123456-7" />
              </Field>
              <Field label="Licencia Operativa">
                <input className="w-full px-3 py-2 rounded-lg text-sm border outline-none focus:border-green-500" value={form.numero_licencia_operativa} onChange={(e) => setValue("numero_licencia_operativa", e.target.value)} placeholder="Ej. LIC-001" />
              </Field>
            </div>

            <Field label="Motivo del cambio">
              <textarea className="w-full px-3 py-2 rounded-lg text-sm border outline-none focus:border-green-500 resize-none" rows={3} value={form.motivo} onChange={(e) => setValue("motivo", e.target.value)} placeholder="Explica brevemente por qué necesitas actualizar estos datos." />
            </Field>

            <button disabled={submitting || loading} className="px-5 py-2.5 mt-2 rounded-xl text-xs font-bold text-white disabled:opacity-60 transition-opacity" style={{ background: "var(--tf-green)" }}>
              {submitting ? "Enviando solicitud..." : "Solicitar revisión de cambios"}
            </button>
          </form>
        </section>

        {/* HISTORIAL DE SOLICITUDES */}
        <section className="rounded-2xl p-6" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
          <div className="flex items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg font-bold" style={{ color: "var(--tf-text)" }}>Historial de cambios</h2>
              <p className="text-xs" style={{ color: "var(--tf-muted)" }}>Consulta el estado de cada solicitud enviada.</p>
            </div>
            <button onClick={cargarDatos} disabled={loading} className="px-3 py-2 rounded-lg text-xs font-bold cursor-pointer hover:opacity-80 transition-opacity disabled:opacity-50" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}>
              {loading ? "Cargando..." : "Actualizar"}
            </button>
          </div>

          {loading ? (
            <div className="h-44 flex items-center justify-center">
              <div className="w-8 h-8 border-2 rounded-full animate-spin" style={{ borderColor: "var(--tf-border)", borderTopColor: "var(--tf-green)" }} />
            </div>
          ) : solicitudes.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-bold" style={{ color: "var(--tf-text)" }}>No has enviado solicitudes</p>
              <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>Cuando solicites cambios, se mostrarán aquí.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3 h-[600px] overflow-y-auto pr-2">
              {solicitudes.map((solicitud) => (
                <article key={solicitud.id} className="rounded-xl p-4" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold" style={{ color: "var(--tf-text)" }}>
                        Solicitud #{solicitud.id}
                      </p>
                      <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>{formatDate(solicitud.fecha_creacion)}</p>
                    </div>
                    <Status value={solicitud.estado} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {Object.keys(solicitud.datos_solicitados || {}).map((campo) => (
                      <span key={campo} className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase" style={{ background: "var(--tf-surface)", color: "var(--tf-muted)", border: "1px solid var(--tf-border)" }}>
                        {campo.replace(/_/g, ' ')}
                      </span>
                    ))}
                  </div>
                  {solicitud.motivo && <p className="text-xs mt-3" style={{ color: "var(--tf-muted)" }}><strong>Motivo:</strong> {solicitud.motivo}</p>}
                  {solicitud.comentario_admin && (
                    <p className="text-xs mt-3 font-medium" style={{ color: "var(--tf-text)" }}>
                      <strong>Respuesta de Admin:</strong> {solicitud.comentario_admin}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </TransportLayout>
  );
}