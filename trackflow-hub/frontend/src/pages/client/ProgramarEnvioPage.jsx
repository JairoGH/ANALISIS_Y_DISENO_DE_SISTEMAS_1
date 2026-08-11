import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ClientLayout from "../../components/ClientLayout";
import {
  obtenerServicioEnvio,
  programarEnvio,
} from "../../services/clientService";

function getTomorrowMinDateTime() {
  const date = new Date();
  date.setHours(date.getHours() + 25);
  return date.toISOString().slice(0, 16);
}

export default function ProgramarEnvioPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [servicio, setServicio] = useState(null);
  const [form, setForm] = useState({
    fecha_inicio: "",
    fecha_fin: "",
    direccion_origen: "",
    direccion_destino: "",
    notas: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setLoading(true);
    obtenerServicioEnvio(id)
      .then(setServicio)
      .catch((err) => setError(err.message || "No se pudo cargar el servicio."))
      .finally(() => setLoading(false));
  }, [id]);

  const setValue = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
    setMessage("");
  };

  const validar = () => {
    if (!form.fecha_inicio) return "La fecha de inicio es obligatoria.";
    if (!form.fecha_fin) return "La fecha final es obligatoria.";
    if (!form.direccion_origen.trim())
      return "La dirección de origen es obligatoria.";
    if (!form.direccion_destino.trim())
      return "La dirección de destino es obligatoria.";

    const inicio = new Date(form.fecha_inicio);
    const fin = new Date(form.fecha_fin);
    const minimo = new Date();
    minimo.setHours(minimo.getHours() + 24);

    if (inicio < minimo) {
      return "El envío debe programarse con al menos 24 horas de anticipación.";
    }

    if (fin <= inicio) {
      return "La fecha final debe ser mayor que la fecha inicial.";
    }

    return "";
  };

  const enviar = async (e) => {
    e.preventDefault();

    const validationError = validar();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const data = await programarEnvio({
        servicio: Number(id),
        fecha_inicio: new Date(form.fecha_inicio).toISOString(),
        fecha_fin: new Date(form.fecha_fin).toISOString(),
        direccion_origen: form.direccion_origen,
        direccion_destino: form.direccion_destino,
        notas: form.notas,
      });

      setMessage("Envío programado correctamente.");
      setTimeout(() => navigate(`/cliente/checkout/${data.reservacion.id}`), 700);
    } catch (err) {
      setError(err.message || "No se pudo programar el envío.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ClientLayout title="Programar envío">
      <div className="max-w-5xl mx-auto flex flex-col gap-6">
        <button
          onClick={() => navigate(`/cliente/envios/${id}`)}
          className="text-xs font-semibold w-fit cursor-pointer"
          style={{
            color: "var(--tf-green)",
            background: "transparent",
            border: "none",
          }}
        >
          ← Volver al detalle
        </button>

        {loading ? (
          <div className="flex items-center justify-center h-52">
            <div
              className="w-9 h-9 border-2 rounded-full animate-spin"
              style={{
                borderColor: "var(--tf-border)",
                borderTopColor: "var(--tf-green)",
              }}
            />
          </div>
        ) : (
          <>
            {servicio && (
              <section
                className="rounded-2xl p-5"
                style={{
                  background: "var(--tf-surface)",
                  border: "1px solid var(--tf-border)",
                }}
              >
                <h1
                  className="text-xl font-bold"
                  style={{ color: "var(--tf-text)" }}
                >
                  {servicio.nombre}
                </h1>
                <p
                  className="text-sm mt-1"
                  style={{ color: "var(--tf-muted)" }}
                >
                  Operador: {servicio.operador_nombre} · Zona:{" "}
                  {servicio.zona_cobertura} · Precio: Q{servicio.precio}
                </p>
              </section>
            )}

            {error && (
              <div
                className="rounded-xl px-4 py-3 text-sm"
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
                className="rounded-xl px-4 py-3 text-sm"
                style={{
                  background: "#dcfce7",
                  color: "#15803d",
                  border: "1px solid #bbf7d0",
                }}
              >
                {message}
              </div>
            )}

            <form
              onSubmit={enviar}
              className="rounded-2xl p-6 flex flex-col gap-5"
              style={{
                background: "var(--tf-surface)",
                border: "1px solid var(--tf-border)",
              }}
            >
              <div className="grid md:grid-cols-2 gap-4">
                <Field label="Fecha y hora de inicio">
                  <input
                    type="datetime-local"
                    min={getTomorrowMinDateTime()}
                    value={form.fecha_inicio}
                    onChange={(e) => setValue("fecha_inicio", e.target.value)}
                    className="input-like"
                  />
                </Field>

                <Field label="Fecha y hora final">
                  <input
                    type="datetime-local"
                    min={form.fecha_inicio || getTomorrowMinDateTime()}
                    value={form.fecha_fin}
                    onChange={(e) => setValue("fecha_fin", e.target.value)}
                    className="input-like"
                  />
                </Field>

                <Field label="Dirección origen">
                  <input
                    value={form.direccion_origen}
                    onChange={(e) =>
                      setValue("direccion_origen", e.target.value)
                    }
                    placeholder="Zona 1, Ciudad de Guatemala"
                    className="input-like"
                  />
                </Field>

                <Field label="Dirección destino">
                  <input
                    value={form.direccion_destino}
                    onChange={(e) =>
                      setValue("direccion_destino", e.target.value)
                    }
                    placeholder="Zona 10, Ciudad de Guatemala"
                    className="input-like"
                  />
                </Field>
              </div>

              <Field label="Notas">
                <textarea
                  rows={4}
                  value={form.notas}
                  onChange={(e) => setValue("notas", e.target.value)}
                  placeholder="Indicaciones adicionales para el operador."
                  className="input-like resize-none"
                />
              </Field>

              <div
                className="flex justify-end gap-3 border-t pt-5"
                style={{ borderColor: "var(--tf-border)" }}
              >
                <button
                  type="button"
                  onClick={() => navigate(`/cliente/envios/${id}`)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                  style={{
                    background: "var(--tf-bg)",
                    border: "1px solid var(--tf-border)",
                    color: "var(--tf-text)",
                  }}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer disabled:opacity-60"
                  style={{ background: "var(--tf-green)", border: "none" }}
                >
                  {saving ? "Programando..." : "Programar envío"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </ClientLayout>
  );
}

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-2">
      <span
        className="text-[10px] uppercase tracking-wider font-bold"
        style={{ color: "var(--tf-muted)" }}
      >
        {label}
      </span>
      {children}
    </label>
  );
}
