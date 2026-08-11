import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import ClientLayout from "../../components/ClientLayout";
import {
  listarMisEnvios,
  listarServiciosEnvio,
} from "../../services/clientService";

function formatDate(value) {
  if (!value) return "Sin fecha";
  return new Intl.DateTimeFormat("es-GT", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatShortDate(value) {
  if (!value) return "Sin fecha";
  return new Intl.DateTimeFormat("es-GT", {
    day: "2-digit",
    month: "short",
  }).format(new Date(value));
}

function QuickCard({ title, desc, action, onClick }) {
  return (
    <button
      onClick={onClick}
      className="text-left rounded-2xl p-5 transition-all hover:-translate-y-1 cursor-pointer"
      style={{
        background: "var(--tf-surface)",
        border: "1px solid var(--tf-border)",
        color: "var(--tf-text)",
      }}
    >
      <h3 className="text-sm font-bold">{title}</h3>
      <p className="text-xs mt-2" style={{ color: "var(--tf-muted)" }}>
        {desc}
      </p>
      <p
        className="text-xs font-bold mt-4"
        style={{ color: "var(--tf-green)" }}
      >
        {action} →
      </p>
    </button>
  );
}

function StatCard({ value, label, sub }) {
  return (
    <div
      className="rounded-2xl p-5"
      style={{
        background: "var(--tf-surface)",
        border: "1px solid var(--tf-border)",
      }}
    >
      <p className="text-3xl font-black" style={{ color: "var(--tf-green)" }}>
        {value}
      </p>
      <p
        className="text-xs font-bold uppercase mt-1"
        style={{ color: "var(--tf-text)" }}
      >
        {label}
      </p>
      <p className="text-xs mt-2" style={{ color: "var(--tf-muted)" }}>
        {sub}
      </p>
    </div>
  );
}

function EstadoBadge({ estado }) {
  const tone = {
    ACTIVO: ["#dcfce7", "#15803d"],
    EN_TRANSITO: ["#e0f2fe", "#0369a1"],
    ENTREGADO: ["#dcfce7", "#15803d"],
    CANCELADO: ["#fce8e6", "#a82216"],
  }[estado] || ["var(--tf-bg)", "var(--tf-muted)"];

  return (
    <span
      className="px-2.5 py-1 rounded-full text-[10px] font-bold"
      style={{ background: tone[0], color: tone[1] }}
    >
      {estado}
    </span>
  );
}

export default function ClientDashboard() {
  const navigate = useNavigate();
  const [servicios, setServicios] = useState([]);
  const [envios, setEnvios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const cargarDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const [serviciosData, enviosData] = await Promise.all([
        listarServiciosEnvio(),
        listarMisEnvios(),
      ]);

      setServicios(Array.isArray(serviciosData) ? serviciosData : []);
      setEnvios(Array.isArray(enviosData) ? enviosData : []);
    } catch (err) {
      setError(err.message || "No se pudo cargar el dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDashboard();
  }, []);

  const resumen = useMemo(() => {
    const proximoEnvio = envios
      .filter(
        (e) =>
          e.estado !== "CANCELADO" && new Date(e.fecha_inicio) >= new Date(),
      )
      .sort((a, b) => new Date(a.fecha_inicio) - new Date(b.fecha_inicio))[0];

    return {
      serviciosDisponibles: servicios.length,
      totalEnvios: envios.length,
      proximoEnvio,
      entregados: envios.filter((e) => e.estado === "ENTREGADO").length,
    };
  }, [servicios, envios]);

  const ultimosEnvios = envios.slice(0, 3);

  return (
    <ClientLayout title="Dashboard cliente">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        <section
          className="rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5"
          style={{
            background: "var(--tf-surface)",
            border: "1px solid var(--tf-border)",
          }}
        >
          <div>
            <p
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: "var(--tf-green)" }}
            >
              Bienvenido a TrackFlow-HUB
            </p>
            <h1
              className="text-2xl font-black mt-2"
              style={{ color: "var(--tf-text)" }}
            >
              Gestiona tus envíos en un solo lugar
            </h1>
            <p
              className="text-sm mt-2 max-w-2xl"
              style={{ color: "var(--tf-muted)" }}
            >
              Busca servicios disponibles, programa reservaciones con 24 horas
              de anticipación y consulta el estado de tus envíos.
            </p>
          </div>

          <button
            onClick={() => navigate("/cliente/envios")}
            className="px-5 py-3 rounded-xl text-xs font-bold text-white cursor-pointer"
            style={{ background: "var(--tf-green)", border: "none" }}
          >
            Buscar servicio
          </button>
        </section>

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

        <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard
            value={loading ? "..." : resumen.serviciosDisponibles}
            label="Servicios disponibles"
            sub="Servicios activos para programar."
          />

          <StatCard
            value={loading ? "..." : resumen.totalEnvios}
            label="Mis envíos"
            sub="Reservaciones creadas por ti."
          />

          <StatCard
            value={
              loading
                ? "..."
                : resumen.proximoEnvio
                  ? formatShortDate(resumen.proximoEnvio.fecha_inicio)
                  : "Sin fecha"
            }
            label="Próximo envío"
            sub={
              resumen.proximoEnvio
                ? resumen.proximoEnvio.direccion_destino
                : "Programa un servicio desde el catálogo."
            }
          />

          <StatCard
            value={loading ? "..." : resumen.entregados}
            label="Entregados"
            sub="Servicios completados."
          />
        </section>

        <section className="grid grid-cols-1 xl:grid-cols-[1.1fr_0.9fr] gap-6">
          <div
            className="rounded-2xl p-6"
            style={{
              background: "var(--tf-surface)",
              border: "1px solid var(--tf-border)",
            }}
          >
            <h2
              className="text-lg font-bold"
              style={{ color: "var(--tf-text)" }}
            >
              Acciones rápidas
            </h2>
            <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>
              Inicia los flujos principales del cliente.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
              <QuickCard
                title="Buscar servicios"
                desc="Explora operadores por zona, precio, capacidad y calificación."
                action="Explorar catálogo"
                onClick={() => navigate("/cliente/envios")}
              />

              <QuickCard
                title="Mis envíos"
                desc="Consulta reservaciones programadas, activas o finalizadas."
                action="Ver historial"
                onClick={() => navigate("/cliente/mis-envios")}
              />

              <QuickCard
                title="Programar envío"
                desc="Selecciona un servicio y reserva con al menos 24 horas de anticipación."
                action="Ir al catálogo"
                onClick={() => navigate("/cliente/envios")}
              />

              <QuickCard
                title="Soporte"
                desc="Reporta problemas relacionados con tus servicios contratados."
                action="Crear reporte"
                onClick={() => navigate("/cliente/reportes")}
              />

              <QuickCard
                title="Transporte"
                desc="Busca rutas activas por destino, empresa, precio o fecha de salida."
                action="Ver rutas"
                onClick={() => navigate("/cliente/transporte")}
              />

              <QuickCard
                title="Mis servicios"
                desc="Consulta todos tus envíos y transportes contratados o completados."
                action="Ver historial completo"
                onClick={() => navigate("/cliente/mis-servicios")}
              />
            </div>
          </div>

          <div
            className="rounded-2xl p-6"
            style={{
              background: "var(--tf-surface)",
              border: "1px solid var(--tf-border)",
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2
                  className="text-lg font-bold"
                  style={{ color: "var(--tf-text)" }}
                >
                  Últimos envíos
                </h2>
                <p
                  className="text-sm mt-1"
                  style={{ color: "var(--tf-muted)" }}
                >
                  Tus reservaciones más recientes.
                </p>
              </div>

              <button
                onClick={() => navigate("/cliente/mis-envios")}
                className="text-xs font-bold cursor-pointer"
                style={{
                  color: "var(--tf-green)",
                  background: "transparent",
                  border: "none",
                }}
              >
                Ver todos →
              </button>
            </div>

            <div className="flex flex-col gap-3 mt-5">
              {loading ? (
                <p className="text-sm" style={{ color: "var(--tf-muted)" }}>
                  Cargando envíos...
                </p>
              ) : ultimosEnvios.length === 0 ? (
                <div
                  className="rounded-xl p-4 text-center"
                  style={{
                    background: "var(--tf-bg)",
                    border: "1px dashed var(--tf-border)",
                  }}
                >
                  <p
                    className="text-sm font-bold"
                    style={{ color: "var(--tf-text)" }}
                  >
                    Aún no tienes envíos
                  </p>
                  <p
                    className="text-xs mt-1"
                    style={{ color: "var(--tf-muted)" }}
                  >
                    Cuando programes uno, aparecerá aquí.
                  </p>
                </div>
              ) : (
                ultimosEnvios.map((envio) => (
                  <article
                    key={envio.id}
                    className="rounded-xl p-4"
                    style={{
                      background: "var(--tf-bg)",
                      border: "1px solid var(--tf-border)",
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3
                          className="text-sm font-bold"
                          style={{ color: "var(--tf-text)" }}
                        >
                          {envio.servicio_nombre ||
                            `Servicio #${envio.servicio}`}
                        </h3>
                        <p
                          className="text-xs mt-1"
                          style={{ color: "var(--tf-muted)" }}
                        >
                          {envio.direccion_origen} → {envio.direccion_destino}
                        </p>
                      </div>
                      <EstadoBadge estado={envio.estado} />
                    </div>

                    <p
                      className="text-xs mt-3"
                      style={{ color: "var(--tf-muted)" }}
                    >
                      Inicio: <b>{formatDate(envio.fecha_inicio)}</b>
                    </p>
                  </article>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </ClientLayout>
  );
}
