import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ClientLayout from "../../components/ClientLayout";
import { listarTransporte } from "../../services/clientService";

const INITIAL_FILTERS = {
  destino: "",
  fecha: "",
  empresa: "",
  tipo: "",
  precio_min: "",
  precio_max: "",
  orden: "",
};

function Input({ label, value, onChange, type = "text" }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[10px] uppercase tracking-wider font-bold" style={{ color: "var(--tf-muted)" }}>
        {label}
      </span>
      <input
        type={type}
        value={value}
        min={type === "number" ? "0" : undefined}
        onChange={(e) => onChange(e.target.value)}
        className="px-4 py-3 rounded-xl text-sm outline-none"
        style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}
      />
    </label>
  );
}

function Select({ label, value, onChange }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[10px] uppercase tracking-wider font-bold" style={{ color: "var(--tf-muted)" }}>
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="px-4 py-3 rounded-xl text-sm outline-none"
        style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}
      >
        <option value="">Proxima salida</option>
        <option value="precio_asc">Precio menor</option>
        <option value="precio_desc">Precio mayor</option>
        <option value="calificacion">Mejor calificacion</option>
      </select>
    </label>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-xl p-3" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
      <p className="text-[10px] uppercase font-bold" style={{ color: "var(--tf-muted)" }}>{label}</p>
      <p className="font-bold mt-0.5" style={{ color: "var(--tf-text)" }}>{value}</p>
    </div>
  );
}

function Estrellas({ valor }) {
  if (!valor) return <span style={{ color: "var(--tf-muted)" }} className="text-xs">Sin calificaciones</span>;
  return (
    <span className="text-xs font-bold" style={{ color: "var(--tf-green)" }}>
      {valor}/5
    </span>
  );
}

export default function CatalogoTransportePage() {
  const navigate = useNavigate();
  const [rutas, setRutas] = useState([]);
  const [filtros, setFiltros] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const cargar = async (params = filtros) => {
    setLoading(true);
    setError("");
    try {
      const data = await listarTransporte(params);
      setRutas(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "No se pudieron cargar las rutas.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(INITIAL_FILTERS); }, []);

  const setValue = (name, value) => setFiltros((prev) => ({ ...prev, [name]: value }));

  const buscar = (e) => { e.preventDefault(); cargar(filtros); };

  const limpiar = () => { setFiltros(INITIAL_FILTERS); cargar(INITIAL_FILTERS); };

  return (
    <ClientLayout title="Servicios de transporte">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        <header>
          <h1 className="text-2xl font-bold" style={{ color: "var(--tf-text)" }}>
            Catalogo de transporte
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>
            Busca rutas activas por destino, empresa, precio o fecha de salida.
          </p>
        </header>

        <form
          onSubmit={buscar}
          className="rounded-2xl p-5 grid gap-4 md:grid-cols-4"
          style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}
        >
          <Input label="Destino" value={filtros.destino} onChange={(v) => setValue("destino", v)} />
          <Input label="Fecha de salida" type="date" value={filtros.fecha} onChange={(v) => setValue("fecha", v)} />
          <Input label="Empresa" value={filtros.empresa} onChange={(v) => setValue("empresa", v)} />
          <Input label="Tipo de vehiculo" value={filtros.tipo} onChange={(v) => setValue("tipo", v)} />
          <Input label="Precio minimo" type="number" value={filtros.precio_min} onChange={(v) => setValue("precio_min", v)} />
          <Input label="Precio maximo" type="number" value={filtros.precio_max} onChange={(v) => setValue("precio_max", v)} />
          <Select label="Ordenar por" value={filtros.orden} onChange={(v) => setValue("orden", v)} />

          <div className="md:col-span-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={limpiar}
              className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
              style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}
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
          <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "#fce8e6", color: "#a82216", border: "1px solid #fad4d0" }}>
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-52">
            <div className="w-9 h-9 border-2 rounded-full animate-spin" style={{ borderColor: "var(--tf-border)", borderTopColor: "var(--tf-green)" }} />
          </div>
        ) : rutas.length === 0 ? (
          <section className="rounded-2xl p-8 text-center" style={{ background: "var(--tf-surface)", border: "1px dashed var(--tf-border)" }}>
            <h2 className="font-bold" style={{ color: "var(--tf-text)" }}>No hay rutas disponibles</h2>
            <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>Intenta cambiar los filtros de busqueda.</p>
          </section>
        ) : (
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {rutas.map((r) => (
              <article
                key={r.id}
                className="rounded-2xl p-5 flex flex-col gap-3 transition-all hover:-translate-y-1"
                style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}
              >
                <div className="flex justify-between gap-3">
                  <div>
                    <h2 className="font-bold" style={{ color: "var(--tf-text)" }}>
                      {r.origen} → {r.destino}
                    </h2>
                    <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>{r.empresa_nombre}</p>
                  </div>
                  <span className="text-xs font-bold" style={{ color: "var(--tf-green)" }}>Q{r.precio}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <Info label="Salida" value={r.fecha_hora_salida ? new Date(r.fecha_hora_salida).toLocaleDateString("es-GT") : "—"} />
                  <Info label="Duracion" value={r.tiempo_estimado_horas ? `${r.tiempo_estimado_horas}h` : "—"} />
                  <Info label="Estado" value={r.estado} />
                  <div className="rounded-xl p-3" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
                    <p className="text-[10px] uppercase font-bold" style={{ color: "var(--tf-muted)" }}>Calificacion</p>
                    <div className="mt-0.5"><Estrellas valor={r.calificacion_promedio} /></div>
                  </div>
                </div>

                <button
                  onClick={() => navigate(`/cliente/transporte/${r.id}`)}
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