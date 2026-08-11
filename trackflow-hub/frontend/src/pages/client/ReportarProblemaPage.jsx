import { useState, useEffect } from "react";
import ClientLayout from "../../components/ClientLayout";
import { crearReporte, listarMisEnvios } from "../../services/clientService";
import { useNavigate } from "react-router-dom";

// Componentes reutilizables adaptados a tu diseño
function InputFile({ label, onChange, accept }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[10px] uppercase tracking-wider font-bold" style={{ color: "var(--tf-muted)" }}>
        {label}
      </span>
      <input
        type="file"
        onChange={onChange}
        accept={accept}
        className="px-4 py-3 rounded-xl text-sm outline-none"
        style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}
      />
    </label>
  );
}

function Select({ label, value, onChange, options, required }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[10px] uppercase tracking-wider font-bold" style={{ color: "var(--tf-muted)" }}>
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <select
        value={value}
        onChange={onChange}
        required={required}
        className="px-4 py-3 rounded-xl text-sm outline-none cursor-pointer"
        style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}
      >
        {options.map((opt, idx) => (
          <option key={idx} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function Textarea({ label, value, onChange, required }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[10px] uppercase tracking-wider font-bold" style={{ color: "var(--tf-muted)" }}>
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <textarea
        value={value}
        onChange={onChange}
        required={required}
        rows="4"
        className="px-4 py-3 rounded-xl text-sm outline-none resize-none"
        style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}
      />
    </label>
  );
}

export default function ReportarProblemaPage() {
  const [servicios, setServicios] = useState([]);
  const [formData, setFormData] = useState({
    servicio: "",
    motivo: "DAÑO",
    descripcion: "",
    evidencia: null,
  });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    listarMisEnvios()
      .then(setServicios)
      .catch(() => setError("Error al cargar los servicios."));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError("");

    const data = new FormData();
    data.append("servicio", formData.servicio);
    data.append("motivo", formData.motivo);
    data.append("descripcion", formData.descripcion);
    if (formData.evidencia) data.append("evidencia", formData.evidencia);

try {
      await crearReporte(data);
      setExito("¡Reporte enviado con éxito! Redirigiendo a tu historial...");
      
      setTimeout(() => {
        navigate("/cliente/reportes");
      }, 2000);
      
    } catch (err) {
      setError(err.message);
      setCargando(false); 
    }
  };

  // Opciones mapeadas para el select de servicios
  const opcionesServicios = [
    { value: "", label: "Selecciona un servicio" },
    ...servicios.map((s) => ({
      value: s.servicio,
      label: `Servicio #${s.servicio} - ${s.servicio_nombre || "Envío"}`,
    })),
  ];

  const opcionesMotivos = [
    { value: "DAÑO", label: "Daño en producto" },
    { value: "RETRASO", label: "Retraso en entrega" },
    { value: "OTRO", label: "Otro motivo" },
  ];

  return (
    <ClientLayout title="Centro de Ayuda">
      <div className="max-w-3xl mx-auto flex flex-col gap-6">
        <header className="tf-panel p-5">
          <p className="text-[11px] uppercase tracking-wider font-black" style={{ color: "var(--tf-green)" }}>
            Nuevo reporte
          </p>
          <h1 className="text-2xl font-black mt-1" style={{ color: "var(--tf-text)" }}>
            Reportar un Problema
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>
            Describe el inconveniente y adjunta evidencia para que podamos ayudarte.
          </p>
        </header>

        {error && (
          <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "#fce8e6", color: "#a82216", border: "1px solid #fad4d0" }}>
            {error}
          </div>
        )}

        {exito && (
          <div className="rounded-xl px-4 py-3 text-sm font-medium" style={{ background: "#dcfce7", color: "#15803d", border: "1px solid #bbf7d0" }}>
            {exito}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="tf-panel p-6 flex flex-col gap-5"
        >
          <div className="grid md:grid-cols-2 gap-5">
            <Select
              label="Servicio Afectado"
              value={formData.servicio}
              onChange={(e) => setFormData({ ...formData, servicio: e.target.value })}
              options={opcionesServicios}
              required
            />
            
            <Select
              label="Motivo del reporte"
              value={formData.motivo}
              onChange={(e) => setFormData({ ...formData, motivo: e.target.value })}
              options={opcionesMotivos}
              required
            />
          </div>

          <Textarea
            label="Descripción detallada"
            value={formData.descripcion}
            onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
            required
          />

          <InputFile
            label="Evidencia fotográfica (Opcional)"
            accept="image/*,video/*"
            onChange={(e) => setFormData({ ...formData, evidencia: e.target.files[0] })}
          />

          <div className="flex justify-end mt-2">
            <button
              type="submit"
              disabled={cargando}
              className="tf-button tf-button--primary disabled:opacity-50"
            >
              {cargando ? "Enviando reporte..." : "Enviar Reporte"}
            </button>
          </div>
        </form>
      </div>
    </ClientLayout>
  );
}
