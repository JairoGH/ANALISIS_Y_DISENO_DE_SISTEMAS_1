import { useEffect, useState } from "react";
import OperatorCalendar from "../../components/OperatorCalendar";
import OperatorLayout from "../../components/OperatorLayout";
import {
  listarCalendarioReservaciones,
  listarServicios,
} from "../../services/operatorServices";

function StatCard({ value, label, sub, accent, icon }) {
  return (
    <div
      className="rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1"
      style={{
        background: "var(--tf-surface)",
        border: "1px solid var(--tf-border)",
        boxShadow: "0 4px 20px rgba(0,0,0,0.02), 0 1px 3px rgba(0,0,0,0.03)",
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p
            className="text-3xl font-black mb-1 tracking-tight"
            style={{ color: accent || "var(--tf-text)" }}
          >
            {value ?? "—"}
          </p>
          <p
            className="text-xs font-bold uppercase tracking-wider opacity-80"
            style={{ color: "var(--tf-text)" }}
          >
            {label}
          </p>
        </div>
        {icon && (
          <div
            className="p-2.5 rounded-xl shrink-0"
            style={{
              background: "var(--tf-bg)",
              border: "1px solid var(--tf-border)",
            }}
          >
            {icon}
          </div>
        )}
      </div>
      {sub && (
        <p
          className="text-xs mt-3 pt-3 border-t font-medium"
          style={{ color: "var(--tf-muted)", borderColor: "var(--tf-border)" }}
        >
          {sub}
        </p>
      )}
    </div>
  );
}

function QuickLink({ label, desc, to }) {
  return (
    <a
      href={to}
      className="flex items-center justify-between p-4 rounded-xl transition-all duration-200 group"
      style={{
        background: "var(--tf-bg)",
        border: "1px solid var(--tf-border)",
        textDecoration: "none",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "var(--tf-green)";
        e.currentTarget.style.background = "var(--tf-surface)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--tf-border)";
        e.currentTarget.style.background = "var(--tf-bg)";
      }}
    >
      <div>
        <p
          className="text-sm font-bold group-hover:text-[var(--tf-green)] transition-colors"
          style={{ color: "var(--tf-text)" }}
        >
          {label}
        </p>
        <p className="text-xs mt-0.5" style={{ color: "var(--tf-muted)" }}>
          {desc}
        </p>
      </div>
      <span
        className="transform translate-x-0 group-hover:translate-x-1 transition-transform font-bold"
        style={{ color: "var(--tf-green)" }}
      >
        →
      </span>
    </a>
  );
}

export default function OperatorDashboard() {
  const [servicios, setServicios] = useState([]);
  const [reservaciones, setReservaciones] = useState([]);
  const [servicioCalendarioId, setServicioCalendarioId] = useState("");
  const [loading, setLoading] = useState(true);
  const [calendarLoading, setCalendarLoading] = useState(true);

  useEffect(() => {
    listarServicios()
      .then((data) => setServicios(Array.isArray(data) ? data : []))
      .catch(() => setServicios([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setCalendarLoading(true);
    listarCalendarioReservaciones({ servicioId: servicioCalendarioId })
      .then((data) => setReservaciones(Array.isArray(data) ? data : []))
      .catch(() => setReservaciones([]))
      .finally(() => setCalendarLoading(false));
  }, [servicioCalendarioId]);

  const activos = servicios.filter((s) => s.estado === "ACTIVO").length;
  const suspendidos = servicios.filter((s) => s.estado === "SUSPENDIDO").length;
  const conFotos = servicios.filter((s) => (s.fotos || []).length >= 3).length;
  const calificaciones = servicios.reduce(
    (t, s) => t + (s.calificaciones || []).length,
    0,
  );

  // Tarjeta principal (Opción 1: Calidad de Perfil)
  const cuartaCard = {
    value:
      servicios.length > 0
        ? `${Math.round((conFotos / servicios.length) * 100)}%`
        : "0%",
    label: "Calidad de Perfil",
    sub: "Servicios con ≥ 3 fotos",
    accent: "var(--tf-blue)",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    ),
  };

  // NUEVAS MÉTRICAS: Cálculos para la sección derecha sin repetir información estática
  const porcActivos =
    servicios.length > 0 ? Math.round((activos / servicios.length) * 100) : 0;

  const pesoPromedio =
    servicios.length > 0
      ? Math.round(
          servicios.reduce(
            (acc, s) => acc + Number(s.capacidad_carga_kg || 0),
            0,
          ) / servicios.length,
        )
      : 0;

  const precioPromedio =
    servicios.length > 0
      ? Math.round(
          servicios.reduce((acc, s) => acc + Number(s.precio || 0), 0) /
            servicios.length,
        )
      : 0;

  return (
    <OperatorLayout title="Dashboard">
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div
            className="w-10 h-10 border-3 rounded-full animate-spin"
            style={{
              borderColor: "var(--tf-border)",
              borderTopColor: "var(--tf-green)",
            }}
          />
        </div>
      ) : (
        <div className="flex flex-col gap-6 max-w-7xl mx-auto py-2">
          {/* Fila de Tarjetas Principales */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              value={servicios.length}
              label="Servicios"
              sub="Catálogo total registrado"
              accent="var(--tf-text)"
              icon={
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                  />
                </svg>
              }
            />
            <StatCard
              value={activos}
              label="Activos"
              sub="Visibles para el público"
              accent="var(--tf-green)"
              icon={
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              }
            />
            <StatCard
              value={suspendidos}
              label="Suspendidos"
              sub="Pausados temporalmente"
              accent="#d97706"
              icon={
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                  />
                </svg>
              }
            />
            <StatCard
              value={cuartaCard.value}
              label={cuartaCard.label}
              sub={cuartaCard.sub}
              accent={cuartaCard.accent}
              icon={cuartaCard.icon}
            />
          </div>

          {/* Bloque Central: Últimos Registros & Salud Operativa Nueva */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_0.7fr] gap-6">
            {/* Lista de últimos servicios */}
            <div
              className="rounded-2xl p-6"
              style={{
                background: "var(--tf-surface)",
                border: "1px solid var(--tf-border)",
              }}
            >
              <div className="flex items-center justify-between mb-5">
                <h2
                  className="text-sm font-bold uppercase tracking-wider"
                  style={{ color: "var(--tf-text)" }}
                >
                  Últimos servicios logísticos
                </h2>
                <span className="text-[11px] font-semibold opacity-70">
                  Mostrando últimos 6
                </span>
              </div>

              {servicios.length === 0 ? (
                <div className="text-center py-12 bg-[var(--tf-bg)] rounded-xl border border-dashed border-[var(--tf-border)]">
                  <p
                    className="text-xs font-medium"
                    style={{ color: "var(--tf-muted)" }}
                  >
                    No hay servicios registrados en la plataforma.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {servicios
                    .slice(-6)
                    .reverse()
                    .map((s) => {
                      const c =
                        s.estado === "ACTIVO"
                          ? {
                              bg: "#dcfce7",
                              text: "#15803d",
                              dot: "var(--tf-green)",
                            }
                          : { bg: "#fff4e5", text: "#b26200", dot: "#d97706" };

                      return (
                        <a
                          key={s.id}
                          href={`/operador/servicios/${s.id}`}
                          className="flex items-center justify-between py-3 px-4 rounded-xl transition-all hover:bg-[var(--tf-surface)] hover:scale-[1.005] group"
                          style={{
                            background: "var(--tf-bg)",
                            border: "1px solid var(--tf-border)",
                            textDecoration: "none",
                          }}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ background: c.dot }}
                            />
                            <div className="min-w-0">
                              <p
                                className="text-xs font-bold truncate group-hover:text-[var(--tf-green)] transition-colors"
                                style={{ color: "var(--tf-text)" }}
                              >
                                {s.nombre}
                              </p>
                              <p
                                className="text-[11px] mt-0.5 truncate"
                                style={{ color: "var(--tf-muted)" }}
                              >
                                {s.zona_cobertura} ·{" "}
                                <span className="font-medium">
                                  {s.capacidad_carga_kg} kg
                                </span>{" "}
                                ·{" "}
                                <span className="font-bold text-[var(--tf-text)]">
                                  Q{s.precio}
                                </span>
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className="text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider"
                              style={{ background: c.bg, color: c.text }}
                            >
                              {s.estado}
                            </span>
                            <span
                              className="text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                              style={{ color: "var(--tf-green)" }}
                            >
                              →
                            </span>
                          </div>
                        </a>
                      );
                    })}
                </div>
              )}
            </div>

            {/* SECCIÓN REESTRUCTURADA: Análisis de Salud de Flota (Sin repetir datos rígidos) */}
            <div
              className="rounded-2xl p-6 flex flex-col justify-between"
              style={{
                background: "var(--tf-surface)",
                border: "1px solid var(--tf-border)",
              }}
            >
              <h2
                className="text-sm font-bold uppercase tracking-wider mb-5"
                style={{ color: "var(--tf-text)" }}
              >
                Análisis Operativo
              </h2>

              <div className="grid grid-cols-2 gap-3 my-auto">
                <MiniStat
                  value={`${porcActivos}%`}
                  label="Disponibilidad"
                  bg="#dcfce7"
                  text="#15803d"
                />
                <MiniStat
                  value={`${pesoPromedio}kg`}
                  label="Carga Media"
                  bg="#e0f2fe"
                  text="#0369a1"
                />
                <MiniStat
                  value={`Q${precioPromedio}`}
                  label="Precio Medio"
                  bg="#fef9c3"
                  text="#92400e"
                />
                <MiniStat
                  value={calificaciones}
                  label="Feedback Total"
                  bg="#f3e8ff"
                  text="#6b21a8"
                />
              </div>
            </div>
          </div>

          <section className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
              <div>
                <h2
                  className="text-sm font-bold uppercase tracking-wider"
                  style={{ color: "var(--tf-text)" }}
                >
                  Agenda operativa
                </h2>
                <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>
                  Selecciona un día para ver sus reservaciones y abre una para revisar el detalle.
                </p>
              </div>
              <a
                href="/operador/calendario"
                className="px-4 py-2 rounded-xl text-xs font-bold"
                style={{
                  background: "var(--tf-green-bg)",
                  border: "1px solid #bbf7d0",
                  color: "var(--tf-green)",
                }}
              >
                Abrir calendario completo
              </a>
            </div>

            <OperatorCalendar
              eventos={reservaciones}
              servicios={servicios}
              servicioId={servicioCalendarioId}
              onServicioChange={setServicioCalendarioId}
              loading={calendarLoading}
            />
          </section>

          {/* Bloque Inferior: Gráfico de Comisiones & Accesos */}
          <div className="grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-6">
            {/* Distribución de Ganancias visual */}
            <div
              className="rounded-2xl p-6 flex flex-col justify-between"
              style={{
                background: "var(--tf-surface)",
                border: "1px solid var(--tf-border)",
              }}
            >
              <div>
                <h2
                  className="text-sm font-bold uppercase tracking-wider mb-1"
                  style={{ color: "var(--tf-text)" }}
                >
                  Esquema de Retención
                </h2>
                <p
                  className="text-xs mb-6"
                  style={{ color: "var(--tf-muted)" }}
                >
                  Distribución de ingresos por cada envío realizado.
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1.5">
                    <span style={{ color: "var(--tf-text)" }}>
                      Tu operación
                    </span>
                    <span style={{ color: "var(--tf-green)" }}>80%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[var(--tf-bg)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: "80%", background: "var(--tf-green)" }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1.5">
                    <span style={{ color: "var(--tf-muted)" }}>
                      Comisión de TrackFlow-HUB
                    </span>
                    <span style={{ color: "var(--tf-text)" }}>20%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[var(--tf-bg)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500 bg-neutral-400"
                      style={{ width: "20%" }}
                    />
                  </div>
                </div>
              </div>
              <div
                className="mt-4 bg-[var(--tf-bg)] p-3 rounded-xl border text-[11px] font-medium"
                style={{
                  color: "var(--tf-muted)",
                  borderColor: "var(--tf-border)",
                }}
              >
                💡 Las ganancias generadas por envíos reales aplican esta
                deducción automática del 20% retenida por el HUB.
              </div>
            </div>

            {/* Accesos rápidos */}
            <div
              className="rounded-2xl p-6 flex flex-col gap-3"
              style={{
                background: "var(--tf-surface)",
                border: "1px solid var(--tf-border)",
              }}
            >
              <h2
                className="text-sm font-bold uppercase tracking-wider mb-2"
                style={{ color: "var(--tf-text)" }}
              >
                Atajos de Gestión rápida
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <QuickLink
                  label="Crear servicio"
                  desc="Registrar nueva oferta de transporte"
                  to="/operador/servicios/nuevo"
                />
                <QuickLink
                  label="Gestionar catálogo"
                  desc={`${servicios.length} servicios registrados en total`}
                  to="/operador/servicios"
                />
                <QuickLink
                  label="Ver Calificaciones"
                  desc="Revisar opiniones de clientes reales"
                  to="/operador/servicios"
                />
                <QuickLink
                  label="Servicios suspendidos"
                  desc={`${suspendidos} ítems fuera de línea`}
                  to="/operador/servicios"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </OperatorLayout>
  );
}

function MiniStat({ value, label, bg, text }) {
  return (
    <div
      className="rounded-xl p-4 text-center flex flex-col justify-center items-center"
      style={{
        background: "var(--tf-bg)",
        border: "1px solid var(--tf-border)",
      }}
    >
      <p
        className="text-2xl font-black mb-1.5"
        style={{ color: "var(--tf-text)" }}
      >
        {value}
      </p>
      <span
        className="text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider"
        style={{ background: bg, color: text }}
      >
        {label}
      </span>
    </div>
  );
}
