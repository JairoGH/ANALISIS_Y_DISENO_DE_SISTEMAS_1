import { useEffect, useState } from "react";
import AdminLayout from "../../components/AdminLayout";
import { listarEnviosAdmin } from "../../services/adminServices";

const INITIAL_FILTERS = {
  operador: "",
  destino: "",
};

function formatDate(value) {
  if (!value) return "Sin fecha";
  return new Intl.DateTimeFormat("es-GT", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function AdminEnvios() {
  const [envios, setEnvios] = useState([]);
  const [filtros, setFiltros] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const cargar = async (params = filtros) => {
    setLoading(true);
    setError("");

    try {
      const data = await listarEnviosAdmin(params);
      setEnvios(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "No se pudieron cargar los envíos.");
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
    <AdminLayout title="Envíos por operador y destino">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        <header>
          <h1
            className="text-2xl font-bold"
            style={{ color: "var(--tf-text)" }}
          >
            Envíos registrados
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>
            Consulta las reservaciones de envío filtrando por operador o
            destino.
          </p>
        </header>

        <form
          onSubmit={buscar}
          className="rounded-2xl p-5 grid gap-4 md:grid-cols-[1fr_1fr_auto_auto]"
          style={{
            background: "var(--tf-surface)",
            border: "1px solid var(--tf-border)",
          }}
        >
          <Field label="Operador">
            <input
              type="text"
              min="1"
              value={filtros.operador}
              onChange={(e) => setValue("operador", e.target.value)}
              placeholder="Ej. Juan Pérez"
              className="input-like"
            />
          </Field>

          <Field label="Destino">
            <input
              value={filtros.destino}
              onChange={(e) => setValue("destino", e.target.value)}
              placeholder="Ej. Antigua"
              className="input-like"
            />
          </Field>

          <button
            type="button"
            onClick={limpiar}
            className="self-end px-4 py-3 rounded-xl text-xs font-bold cursor-pointer"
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
            className="self-end px-5 py-3 rounded-xl text-xs font-bold text-white cursor-pointer"
            style={{ background: "var(--tf-green)", border: "none" }}
          >
            Buscar
          </button>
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

        <section
          className="rounded-2xl overflow-hidden"
          style={{
            background: "var(--tf-surface)",
            border: "1px solid var(--tf-border)",
          }}
        >
          {loading ? (
            <div className="h-52 flex items-center justify-center">
              <div
                className="w-9 h-9 border-2 rounded-full animate-spin"
                style={{
                  borderColor: "var(--tf-border)",
                  borderTopColor: "var(--tf-green)",
                }}
              />
            </div>
          ) : envios.length === 0 ? (
            <div className="p-8 text-center">
              <h2 className="font-bold" style={{ color: "var(--tf-text)" }}>
                No hay envíos registrados
              </h2>
              <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>
                Intenta cambiar los filtros.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead
                  style={{
                    background: "var(--tf-bg)",
                    color: "var(--tf-muted)",
                  }}
                >
                  <tr>
                    <Th>ID</Th>
                    <Th>Servicio</Th>
                    <Th>Operador</Th>
                    <Th>Cliente</Th>
                    <Th>Destino</Th>
                    <Th>Inicio</Th>
                    <Th>Estado</Th>
                  </tr>
                </thead>
                <tbody>
                  {envios.map((envio) => (
                    <tr
                      key={envio.id}
                      style={{ borderTop: "1px solid var(--tf-border)" }}
                    >
                      <Td>#{envio.id}</Td>
                      <Td>{envio.servicio_nombre}</Td>
                      <Td>{envio.operador_nombre}</Td>
                      <Td>{envio.cliente_nombre}</Td>
                      <Td>{envio.direccion_destino}</Td>
                      <Td>{formatDate(envio.fecha_inicio)}</Td>
                      <Td>
                        <span
                          className="px-2.5 py-1 rounded-full text-[11px] font-bold"
                          style={{
                            background: "#dcfce7",
                            color: "#15803d",
                          }}
                        >
                          {envio.estado}
                        </span>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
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

function Th({ children }) {
  return (
    <th className="text-left px-4 py-3 text-[11px] uppercase tracking-wider">
      {children}
    </th>
  );
}

function Td({ children }) {
  return (
    <td className="px-4 py-3" style={{ color: "var(--tf-text)" }}>
      {children || "—"}
    </td>
  );
}
