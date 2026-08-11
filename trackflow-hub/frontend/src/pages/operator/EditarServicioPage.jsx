import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import OperatorLayout from "../../components/OperatorLayout";
import {
  editarServicio,
  obtenerServicio,
} from "../../services/operatorServices";

const INITIAL_FORM = {
  nombre: "",
  descripcion: "",
  zona_cobertura: "",
  capacidad_carga_kg: "",
  precio: "",
};

export default function EditarServicioPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const setValue = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  useEffect(() => {
    async function cargar() {
      setLoading(true);
      setError("");

      try {
        const servicio =
          location.state?.servicio || (await obtenerServicio(id));

        setForm({
          nombre: servicio.nombre || "",
          descripcion: servicio.descripcion || "",
          zona_cobertura: servicio.zona_cobertura || "",
          capacidad_carga_kg: servicio.capacidad_carga_kg || "",
          precio: servicio.precio || "",
        });
      } catch (err) {
        setError(err.message || "No se pudo cargar el servicio.");
      } finally {
        setLoading(false);
      }
    }

    cargar();
  }, [id, location.state]);

  const validar = () => {
    if (!form.nombre.trim()) return "El nombre es obligatorio.";
    if (!form.descripcion.trim()) return "La descripción es obligatoria.";
    if (!form.zona_cobertura.trim())
      return "La zona de cobertura es obligatoria.";
    if (!form.capacidad_carga_kg || Number(form.capacidad_carga_kg) <= 0) {
      return "La capacidad de carga debe ser mayor a 0.";
    }
    if (!form.precio || Number(form.precio) <= 0) {
      return "El precio debe ser mayor a 0.";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validar();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError("");

    try {
      await editarServicio(id, form);
      navigate("/operador/servicios");
    } catch (err) {
      setError(err.message || "No se pudo editar el servicio.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <OperatorLayout title="Editar servicio">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        <header>
          <button
            onClick={() => navigate("/operador/servicios")}
            className="text-xs font-semibold bg-transparent border-none p-0 cursor-pointer mb-2"
            style={{ color: "var(--tf-green)" }}
          >
            ← Volver a servicios
          </button>

          <h1
            className="text-2xl font-bold"
            style={{ color: "var(--tf-text)" }}
          >
            Editar servicio de envío
          </h1>

          <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>
            Actualiza los datos principales del servicio. Las fotografías se
            administran desde el detalle.
          </p>
        </header>

        {error && (
          <div
            className="rounded-xl px-4 py-3 text-xs font-medium"
            style={{
              background: "#fce8e6",
              color: "#a82216",
              border: "1px solid #fad4d0",
            }}
          >
            {error}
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
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl p-6 flex flex-col gap-5"
            style={{
              background: "var(--tf-surface)",
              border: "1px solid var(--tf-border)",
            }}
          >
            <div className="grid gap-4 md:grid-cols-2">
              <Field
                label="Nombre del servicio"
                value={form.nombre}
                onChange={(value) => setValue("nombre", value)}
                placeholder="Servicio Express"
              />

              <Field
                label="Zona de cobertura"
                value={form.zona_cobertura}
                onChange={(value) => setValue("zona_cobertura", value)}
                placeholder="Ciudad Guatemala"
              />

              <Field
                label="Capacidad de carga (kg)"
                type="number"
                value={form.capacidad_carga_kg}
                onChange={(value) => setValue("capacidad_carga_kg", value)}
                placeholder="50"
              />

              <Field
                label="Precio por envío"
                type="number"
                value={form.precio}
                onChange={(value) => setValue("precio", value)}
                placeholder="100"
              />
            </div>

            <TextArea
              label="Descripción"
              value={form.descripcion}
              onChange={(value) => setValue("descripcion", value)}
              placeholder="Describe el servicio, condiciones, horarios o detalles importantes."
            />

            <div
              className="flex flex-col sm:flex-row gap-3 justify-end border-t pt-5"
              style={{ borderColor: "var(--tf-border)" }}
            >
              <button
                type="button"
                onClick={() => navigate("/operador/servicios")}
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
                style={{
                  background: "var(--tf-green)",
                  border: "none",
                }}
              >
                {saving ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </form>
        )}
      </div>
    </OperatorLayout>
  );
}

function Field({ label, value, onChange, type = "text", placeholder }) {
  return (
    <div>
      <label
        className="block text-[10px] uppercase tracking-wider font-bold mb-2"
        style={{ color: "var(--tf-muted)" }}
      >
        {label}
      </label>

      <input
        type={type}
        value={value}
        min={type === "number" ? "0" : undefined}
        step={type === "number" ? "0.01" : undefined}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 rounded-xl text-sm outline-none"
        style={{
          background: "var(--tf-bg)",
          border: "1px solid var(--tf-border)",
          color: "var(--tf-text)",
        }}
      />
    </div>
  );
}

function TextArea({ label, value, onChange, placeholder }) {
  return (
    <div>
      <label
        className="block text-[10px] uppercase tracking-wider font-bold mb-2"
        style={{ color: "var(--tf-muted)" }}
      >
        {label}
      </label>

      <textarea
        value={value}
        placeholder={placeholder}
        rows={4}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 rounded-xl text-sm outline-none resize-none"
        style={{
          background: "var(--tf-bg)",
          border: "1px solid var(--tf-border)",
          color: "var(--tf-text)",
        }}
      />
    </div>
  );
}
