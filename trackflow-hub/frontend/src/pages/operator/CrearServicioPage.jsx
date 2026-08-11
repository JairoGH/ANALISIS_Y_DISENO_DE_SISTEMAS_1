import { useState } from "react";
import { useNavigate } from "react-router-dom";
import OperatorLayout from "../../components/OperatorLayout";
import { crearServicio } from "../../services/operatorServices";

const INITIAL_FORM = {
  nombre: "",
  descripcion: "",
  zona_cobertura: "",
  capacidad_carga_kg: "",
  precio: "",
  fotos: [],
};

export default function CrearServicioPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const setValue = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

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
    if (!form.fotos || form.fotos.length < 3) {
      return "Debes subir mínimo 3 fotografías.";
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

    setLoading(true);
    setError("");

    try {
      await crearServicio(form);
      navigate("/operador/servicios");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <OperatorLayout title="Crear servicio">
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
            Registrar servicio de envío
          </h1>

          <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>
            Completa la información del servicio logístico y agrega mínimo 3
            fotografías.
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

          <FileField
            label="Fotografías del vehículo/bodega"
            files={form.fotos}
            onChange={(files) => setValue("fotos", files)}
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
              disabled={loading}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer disabled:opacity-60"
              style={{
                background: "var(--tf-green)",
                border: "none",
              }}
            >
              {loading ? "Guardando..." : "Crear servicio"}
            </button>
          </div>
        </form>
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

function FileField({ label, files, onChange }) {
  return (
    <div>
      <label
        className="block text-[10px] uppercase tracking-wider font-bold mb-2"
        style={{ color: "var(--tf-muted)" }}
      >
        {label}
      </label>

      <label
        className="block rounded-2xl p-5 cursor-pointer text-center transition-all"
        style={{
          background: "var(--tf-bg)",
          border: "1px dashed var(--tf-border)",
          color: "var(--tf-muted)",
        }}
      >
        <input
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => onChange(Array.from(e.target.files || []))}
        />

        <p
          className="text-sm font-semibold"
          style={{ color: "var(--tf-text)" }}
        >
          Seleccionar fotografías
        </p>
        <p className="text-xs mt-1">Debes seleccionar mínimo 3 imágenes.</p>
      </label>

      {files.length > 0 && (
        <div className="mt-3 grid gap-2 md:grid-cols-3">
          {files.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="rounded-xl px-3 py-2 text-xs truncate"
              style={{
                background: "var(--tf-bg)",
                border: "1px solid var(--tf-border)",
                color: "var(--tf-text)",
              }}
            >
              {file.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
