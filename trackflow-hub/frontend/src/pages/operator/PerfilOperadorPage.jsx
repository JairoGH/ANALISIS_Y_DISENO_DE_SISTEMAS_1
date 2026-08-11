import { useEffect, useState } from "react";
import OperatorLayout from "../../components/OperatorLayout";
import {
  listarSolicitudesCambioPerfilOperador,
  obtenerPerfilOperador,
  solicitarCambioPerfilOperador,
} from "../../services/operatorServices";

const INITIAL_FORM = {
  nombre: "",
  apellido: "",
  telefono: "",
  telefono_respaldo: "",
  zona_operacion: "",
  genero: "",
  fotografia_solicitada: null,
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

export default function PerfilOperadorPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [perfilActual, setPerfilActual] = useState(null);
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const cargarSolicitudes = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listarSolicitudesCambioPerfilOperador();
      setSolicitudes(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const cargarPerfil = async () => {
    const data = await obtenerPerfilOperador();
    setPerfilActual(data);
    setForm((prev) => ({
      ...prev,
      nombre: data.nombre || "",
      apellido: data.apellido || "",
      telefono: data.telefono || "",
      telefono_respaldo: data.telefono_respaldo || "",
      zona_operacion: data.zona_operacion || "",
      genero: data.genero || "",
    }));
  };

  useEffect(() => {
    setLoading(true);
    setError("");
    Promise.all([cargarPerfil(), cargarSolicitudes()])
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const setValue = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
    setMessage("");
  };

  const buildDatos = () => {
    const datos = {};
    ["nombre", "apellido", "telefono", "telefono_respaldo", "zona_operacion", "genero"].forEach((campo) => {
      const nuevo = String(form[campo] || "").trim();
      const anterior = String(perfilActual?.[campo] || "").trim();
      if (nuevo && nuevo !== anterior) datos[campo] = nuevo;
    });
    if (form.fotografia_solicitada) datos.fotografia = "Cambio de fotografia adjunto";
    return datos;
  };

  const enviar = async (e) => {
    e.preventDefault();
    const datos_solicitados = buildDatos();

    if (Object.keys(datos_solicitados).length === 0) {
      setError("Completa al menos un campo para solicitar el cambio.");
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      await solicitarCambioPerfilOperador({
        datos_solicitados,
        motivo: form.motivo,
        fotografia_solicitada: form.fotografia_solicitada,
      });
      setForm((prev) => ({ ...prev, fotografia_solicitada: null, motivo: "" }));
      setMessage("Solicitud enviada correctamente.");
      await cargarSolicitudes();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <OperatorLayout title="Cambios de perfil">
      <div className="max-w-6xl mx-auto grid grid-cols-1 xl:grid-cols-[0.95fr_1.05fr] gap-6">
        <section className="flex flex-col gap-4">
          <header>
            <h1 className="text-2xl font-bold" style={{ color: "var(--tf-text)" }}>
              Solicitar cambio de perfil
            </h1>
            <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>
              Edita los datos que quieres cambiar. Solo enviaremos los campos modificados.
            </p>
          </header>

          {error && <div className="rounded-xl px-4 py-3 text-xs font-medium" style={{ background: "#fce8e6", color: "#a82216" }}>{error}</div>}
          {message && <div className="rounded-xl px-4 py-3 text-xs font-medium" style={{ background: "#dcfce7", color: "#15803d" }}>{message}</div>}

          <form onSubmit={enviar} className="rounded-2xl p-6 flex flex-col gap-4" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
            {perfilActual?.fotografia_url && (
              <div className="flex items-center gap-3 rounded-xl p-3" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
                <img src={perfilActual.fotografia_url} alt="Perfil actual" className="w-14 h-14 rounded-xl object-cover" />
                <div>
                  <p className="text-sm font-bold" style={{ color: "var(--tf-text)" }}>{perfilActual.nombre} {perfilActual.apellido}</p>
                  <p className="text-xs" style={{ color: "var(--tf-muted)" }}>{perfilActual.email}</p>
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Nombre">
                <input className="input-like" value={form.nombre} onChange={(e) => setValue("nombre", e.target.value)} placeholder="Nuevo nombre" />
              </Field>
              <Field label="Apellido">
                <input className="input-like" value={form.apellido} onChange={(e) => setValue("apellido", e.target.value)} placeholder="Nuevo apellido" />
              </Field>
              <Field label="Telefono">
                <input className="input-like" value={form.telefono} onChange={(e) => setValue("telefono", e.target.value)} placeholder="Nuevo telefono" />
              </Field>
              <Field label="Telefono respaldo">
                <input className="input-like" value={form.telefono_respaldo} onChange={(e) => setValue("telefono_respaldo", e.target.value)} placeholder="Nuevo respaldo" />
              </Field>
              <Field label="Zona operacion">
                <input className="input-like" value={form.zona_operacion} onChange={(e) => setValue("zona_operacion", e.target.value)} placeholder="Nueva zona" />
              </Field>
              <Field label="Genero">
                <select className="input-like" value={form.genero} onChange={(e) => setValue("genero", e.target.value)}>
                  <option value="">Sin cambio</option>
                  <option value="MASCULINO">Masculino</option>
                  <option value="FEMENINO">Femenino</option>
                  <option value="OTRO">Otro</option>
                </select>
              </Field>
            </div>

            <Field label="Nueva fotografia">
              <input type="file" accept="image/*" onChange={(e) => setValue("fotografia_solicitada", e.target.files?.[0] || null)} className="text-xs" style={{ color: "var(--tf-muted)" }} />
            </Field>

            <Field label="Motivo">
              <textarea className="input-like resize-none" rows={4} value={form.motivo} onChange={(e) => setValue("motivo", e.target.value)} placeholder="Explica por que necesitas actualizar estos datos." />
            </Field>

            <button disabled={submitting} className="px-5 py-2.5 rounded-xl text-xs font-bold text-white disabled:opacity-60" style={{ background: "var(--tf-green)" }}>
              {submitting ? "Enviando..." : "Enviar solicitud"}
            </button>
          </form>
        </section>

        <section className="rounded-2xl p-6" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
          <div className="flex items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg font-bold" style={{ color: "var(--tf-text)" }}>Mis solicitudes</h2>
              <p className="text-xs" style={{ color: "var(--tf-muted)" }}>Consulta el estado de cada solicitud enviada.</p>
            </div>
            <button onClick={cargarSolicitudes} className="px-3 py-2 rounded-lg text-xs font-bold" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}>
              Actualizar
            </button>
          </div>

          {loading ? (
            <div className="h-44 flex items-center justify-center">
              <div className="w-8 h-8 border-2 rounded-full animate-spin" style={{ borderColor: "var(--tf-border)", borderTopColor: "var(--tf-green)" }} />
            </div>
          ) : solicitudes.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-bold" style={{ color: "var(--tf-text)" }}>No has enviado solicitudes</p>
              <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>Cuando solicites cambios, se mostraran aqui.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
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
                      <span key={campo} className="px-2.5 py-1 rounded-full text-[11px] font-bold" style={{ background: "var(--tf-surface)", color: "var(--tf-muted)", border: "1px solid var(--tf-border)" }}>
                        {campo}
                      </span>
                    ))}
                  </div>
                  {solicitud.motivo && <p className="text-xs mt-3" style={{ color: "var(--tf-muted)" }}>{solicitud.motivo}</p>}
                  {solicitud.comentario_admin && (
                    <p className="text-xs mt-3 font-medium" style={{ color: "var(--tf-text)" }}>
                      Admin: {solicitud.comentario_admin}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </OperatorLayout>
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
