import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ClientLayout from "../../components/ClientLayout";
import { listarServiciosEnvio } from "../../services/clientService";

const INITIAL_FILTERS = {
  nombre: "",
  zona: "",
  operador: "",
  precio_min: "",
  precio_max: "",
  capacidad_min: "",
  capacidad_max: "",
  orden: "",
};

export default function CatalogoEnviosPage() {
  const navigate = useNavigate();
  const [servicios, setServicios] = useState([]);
  const [filtros, setFiltros] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const cargar = async (params = filtros) => {
    setLoading(true);
    setError("");

    try {
      const data = await listarServiciosEnvio(params);
      setServicios(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "No se pudieron cargar los servicios.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar(INITIAL_FILTERS);
  }, []);

  const setValue = (name, value) => {
    setFiltros((prev) => ({ ...prev, [name]: value }));
  };

  const buscar = (e) => {
    e.preventDefault();
    cargar(filtros);
  };

  const limpiar = () => {
    setFiltros(INITIAL_FILTERS);
    cargar(INITIAL_FILTERS);
  };

  return (
    <ClientLayout title="Servicios de envío">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        <header>
          <h1
            className="text-2xl font-bold"
            style={{ color: "var(--tf-text)" }}
          >
            Catálogo de envíos
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>
            Busca servicios logísticos activos por zona, operador, precio o
            capacidad.
          </p>
        </header>

        <form
          onSubmit={buscar}
          className="rounded-2xl p-5 grid gap-4 md:grid-cols-4"
          style={{
            background: "var(--tf-surface)",
            border: "1px solid var(--tf-border)",
          }}
        >
          <Input
            label="Nombre"
            value={filtros.nombre}
            onChange={(v) => setValue("nombre", v)}
          />
          <Input
            label="Zona"
            value={filtros.zona}
            onChange={(v) => setValue("zona", v)}
          />
          <Input
            label="Operador"
            value={filtros.operador}
            onChange={(v) => setValue("operador", v)}
          />
          <Select
            label="Ordenar"
            value={filtros.orden}
            onChange={(v) => setValue("orden", v)}
          />

          <Input
            label="Precio mínimo"
            type="number"
            value={filtros.precio_min}
            onChange={(v) => setValue("precio_min", v)}
          />
          <Input
            label="Precio máximo"
            type="number"
            value={filtros.precio_max}
            onChange={(v) => setValue("precio_max", v)}
          />
          <Input
            label="Capacidad mínima"
            type="number"
            value={filtros.capacidad_min}
            onChange={(v) => setValue("capacidad_min", v)}
          />
          <Input
            label="Capacidad máxima"
            type="number"
            value={filtros.capacidad_max}
            onChange={(v) => setValue("capacidad_max", v)}
          />

          <div className="md:col-span-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={limpiar}
              className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
              style={{
                background: "var(--tf-bg)",
                border: "1px solid var(--tf-border)",
                color: "var(--tf-text)",
              }}
            >
              Limpiar
            </button>

            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold text-white cursor-pointer"
              style={{ background: "var(--tf-green)", border: "none" }}
            >
              Buscar
            </button>
          </div>
        </form>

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
        ) : servicios.length === 0 ? (
          <section
            className="rounded-2xl p-8 text-center"
            style={{
              background: "var(--tf-surface)",
              border: "1px dashed var(--tf-border)",
            }}
          >
            <h2 className="font-bold" style={{ color: "var(--tf-text)" }}>
              No hay servicios disponibles
            </h2>
            <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>
              Intenta cambiar los filtros de búsqueda.
            </p>
          </section>
        ) : (
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {servicios.map((s) => (
              <article
                key={s.id}
                className="rounded-2xl p-5 flex flex-col gap-3 transition-all hover:-translate-y-1"
                style={{
                  background: "var(--tf-surface)",
                  border: "1px solid var(--tf-border)",
                }}
              >
                <div className="flex justify-between gap-3">
                  <div>
                    <h2
                      className="font-bold"
                      style={{ color: "var(--tf-text)" }}
                    >
                      {s.nombre}
                    </h2>
                    <p
                      className="text-xs mt-1"
                      style={{ color: "var(--tf-muted)" }}
                    >
                      {s.operador_nombre}
                    </p>
                  </div>

                  <span
                    className="text-xs font-bold"
                    style={{ color: "var(--tf-green)" }}
                  >
                    Q{s.precio}
                  </span>
                </div>

                <p
                  className="text-sm line-clamp-2"
                  style={{ color: "var(--tf-muted)" }}
                >
                  {s.descripcion}
                </p>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <Info label="Zona" value={s.zona_cobertura} />
                  <Info
                    label="Capacidad"
                    value={`${s.capacidad_carga_kg} kg`}
                  />
                  <Info
                    label="Calificación"
                    value={`${s.calificacion_promedio}/5`}
                  />
                  <Info label="Fotos" value={`${s.fotos?.length || 0}`} />
                </div>

                <button
                  onClick={() => navigate(`/cliente/envios/${s.id}`)}
                  className="mt-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer"
                  style={{ background: "var(--tf-green)", border: "none" }}
                >
                  Ver detalle
                </button>
              </article>
            ))}
          </section>
        )}
      </div>
    </ClientLayout>
  );
}

function Input({ label, value, onChange, type = "text" }) {
  return (
    <label className="flex flex-col gap-2">
      <span
        className="text-[10px] uppercase tracking-wider font-bold"
        style={{ color: "var(--tf-muted)" }}
      >
        {label}
      </span>
      <input
        type={type}
        value={value}
        min={type === "number" ? "0" : undefined}
        onChange={(e) => onChange(e.target.value)}
        className="px-4 py-3 rounded-xl text-sm outline-none"
        style={{
          background: "var(--tf-bg)",
          border: "1px solid var(--tf-border)",
          color: "var(--tf-text)",
        }}
      />
    </label>
  );
}

function Select({ label, value, onChange }) {
  return (
    <label className="flex flex-col gap-2">
      <span
        className="text-[10px] uppercase tracking-wider font-bold"
        style={{ color: "var(--tf-muted)" }}
      >
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="px-4 py-3 rounded-xl text-sm outline-none"
        style={{
          background: "var(--tf-bg)",
          border: "1px solid var(--tf-border)",
          color: "var(--tf-text)",
        }}
      >
        <option value="">Recientes</option>
        <option value="nombre">Alfabético</option>
        <option value="precio_asc">Precio menor</option>
        <option value="precio_desc">Precio mayor</option>
        <option value="capacidad_desc">Mayor capacidad</option>
        <option value="calificacion_desc">Mejor calificación</option>
      </select>
    </label>
  );
}

function Info({ label, value }) {
  return (
    <div
      className="rounded-xl p-3"
      style={{
        background: "var(--tf-bg)",
        border: "1px solid var(--tf-border)",
      }}
    >
      <p
        className="text-[10px] uppercase font-bold"
        style={{ color: "var(--tf-muted)" }}
      >
        {label}
      </p>
      <p className="font-bold mt-0.5" style={{ color: "var(--tf-text)" }}>
        {value}
      </p>
    </div>
  );
}
