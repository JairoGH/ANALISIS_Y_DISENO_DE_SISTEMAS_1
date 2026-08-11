import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import TransportLayout from "../components/TransportLayout";
import {
  listarSolicitudesCambioPerfilEmpresa,
  getFlotaEmpresa,
  getRutasEmpresa,
} from "../api/adminApi";

function IcTruck() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="1" y="3" width="15" height="13" rx="1" />
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </svg>
  );
}

function IcMap() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21 3 6" />
      <line x1="9" y1="3" x2="9" y2="18" />
      <line x1="15" y1="6" x2="15" y2="21" />
    </svg>
  );
}

function IcTicket() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <line x1="8" y1="6" x2="8" y2="18" />
      <line x1="16" y1="6" x2="16" y2="18" />
    </svg>
  );
}

function IcBell() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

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
          <p className="text-3xl font-black mb-1 tracking-tight" style={{ color: accent }}>
            {value}
          </p>
          <p className="text-xs font-bold uppercase tracking-wider opacity-80" style={{ color: "var(--tf-text)" }}>
            {label}
          </p>
        </div>

        <div
          className="p-2.5 rounded-xl shrink-0"
          style={{
            background: "var(--tf-bg)",
            border: "1px solid var(--tf-border)",
            color: accent,
          }}
        >
          {icon}
        </div>
      </div>

      <p className="text-xs mt-3 pt-3 border-t font-medium" style={{ color: "var(--tf-muted)", borderColor: "var(--tf-border)" }}>
        {sub}
      </p>
    </div>
  );
}

function QuickLink({ label, desc, to }) {
  return (
    <Link
      to={to}
      className="flex items-center justify-between p-4 rounded-xl transition-all duration-200 group"
      style={{
        background: "var(--tf-bg)",
        border: "1px solid var(--tf-border)",
        textDecoration: "none",
      }}
    >
      <div>
        <p className="text-sm font-bold group-hover:text-[var(--tf-green)] transition-colors" style={{ color: "var(--tf-text)" }}>
          {label}
        </p>
        <p className="text-xs mt-0.5" style={{ color: "var(--tf-muted)" }}>
          {desc}
        </p>
      </div>

      <span className="font-bold group-hover:translate-x-1 transition-transform" style={{ color: "var(--tf-green)" }}>
        →
      </span>
    </Link>
  );
}

export default function TransportDashboard() {
  const [notificacion, setNotificacion] = useState(null);
  const [hora, setHora] = useState("");
  const [metricas, setMetricas] = useState({ flota: 0, rutas: 0, cupones: 0 });
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const currentHour = new Date().getHours();

    if (currentHour < 12) setHora("Buenos días");
    else if (currentHour < 18) setHora("Buenas tardes");
    else setHora("Buenas noches");

    listarSolicitudesCambioPerfilEmpresa()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const ultima = data[0];

          if (ultima.estado === "ACEPTADO" || ultima.estado === "RECHAZADO") {
            setNotificacion(ultima);
          }
        }
      })
      .catch((err) => console.log("No se pudieron cargar las solicitudes", err));

    Promise.all([
      getFlotaEmpresa().catch(() => []),
      getRutasEmpresa().catch(() => []),
    ])
      .then(([flotaData, rutasData]) => {
        const countFlota = Array.isArray(flotaData)
          ? flotaData.length
          : flotaData.results
            ? flotaData.results.length
            : 0;

        const countRutas = Array.isArray(rutasData)
          ? rutasData.length
          : rutasData.results
            ? rutasData.results.length
            : 0;

        setMetricas((prev) => ({
          ...prev,
          flota: countFlota,
          rutas: countRutas,
        }));
      })
      .finally(() => setCargando(false));
  }, []);

  return (
    <TransportLayout title="Dashboard General">
      {cargando ? (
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

          <div>
            <h1 className="text-2xl font-black tracking-tight" style={{ color: "var(--tf-text)" }}>
              {hora}, equipo de Transporte
            </h1>
            <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>
              Resumen general de flota, rutas y actividad reciente de tu empresa.
            </p>
          </div>

          {notificacion && (
            <section
              className="rounded-2xl p-5 flex items-start justify-between gap-4"
              style={{
                background: "var(--tf-surface)",
                border: "1px solid var(--tf-border)",
              }}
            >
              <div className="flex gap-3">
                <div
                  className="p-2.5 rounded-xl"
                  style={{
                    background: "var(--tf-bg)",
                    border: "1px solid var(--tf-border)",
                    color: notificacion.estado === "ACEPTADO" ? "var(--tf-green)" : "#d97706",
                  }}
                >
                  <IcBell />
                </div>

                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider" style={{ color: "var(--tf-text)" }}>
                    Notificación de perfil
                  </h2>
                  <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>
                    Tu solicitud de actualización fue{" "}
                    <strong>{notificacion.estado}</strong>.
                  </p>

                  {notificacion.comentario_admin && (
                    <p
                      className="text-xs mt-3 p-3 rounded-xl border italic"
                      style={{
                        background: "var(--tf-bg)",
                        borderColor: "var(--tf-border)",
                        color: "var(--tf-muted)",
                      }}
                    >
                      “{notificacion.comentario_admin}”
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={() => setNotificacion(null)}
                className="text-sm font-bold opacity-60 hover:opacity-100"
                style={{ color: "var(--tf-text)" }}
              >
                ×
              </button>
            </section>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard
              value={metricas.flota}
              label="Flota activa"
              sub="Vehículos registrados actualmente"
              accent="var(--tf-text)"
              icon={<IcTruck />}
            />

            <StatCard
              value={metricas.rutas}
              label="Rutas creadas"
              sub="Rutas disponibles para operación"
              accent="var(--tf-green)"
              icon={<IcMap />}
            />

            <StatCard
              value={metricas.cupones}
              label="Cupones"
              sub="Promociones activas configuradas"
              accent="#d97706"
              icon={<IcTicket />}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-6">
            <section
              className="rounded-2xl p-6"
              style={{
                background: "var(--tf-surface)",
                border: "1px solid var(--tf-border)",
              }}
            >
              <h2 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: "var(--tf-text)" }}>
                Acciones rápidas
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <QuickLink
                  label="Añadir nueva ruta"
                  desc="Crear ruta de transporte"
                  to="/empresa/rutas"
                />
                <QuickLink
                  label="Registrar vehículo"
                  desc="Agregar unidad a la flota"
                  to="/empresa/flota"
                />
                <QuickLink
                  label="Actualizar perfil"
                  desc="Solicitar cambios de empresa"
                  to="/empresa/solicitud-cambio-perfil"
                />
                <QuickLink
                  label="Gestionar cupones"
                  desc="Administrar promociones"
                  to="/empresa/cupones"
                />
              </div>
            </section>

            <section
              className="rounded-2xl p-6"
              style={{
                background: "var(--tf-surface)",
                border: "1px solid var(--tf-border)",
              }}
            >
              <h2 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: "var(--tf-text)" }}>
                Estado operativo
              </h2>

              <div className="flex flex-col gap-3">
                <MiniStat label="Flota registrada" value={metricas.flota > 0 ? "Completa" : "Pendiente"} />
                <MiniStat label="Rutas disponibles" value={metricas.rutas > 0 ? "Activas" : "Sin rutas"} />
                <MiniStat label="Perfil de empresa" value={notificacion?.estado || "Sin cambios"} />
              </div>
            </section>
          </div>

          <section
            className="rounded-2xl p-6"
            style={{
              background: "var(--tf-surface)",
              border: "1px solid var(--tf-border)",
            }}
          >
            <h2 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: "var(--tf-text)" }}>
              Resumen operativo
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <InfoBox title="Disponibilidad" text="Tu empresa puede gestionar vehículos y rutas desde este panel." />
              <InfoBox title="Recomendación" text="Mantén actualizada la flota antes de crear nuevas rutas." />
              <InfoBox title="Actividad" text="Los datos se cargan automáticamente desde tus módulos registrados." />
            </div>
          </section>

        </div>
      )}
    </TransportLayout>
  );
}

function MiniStat({ label, value }) {
  return (
    <div
      className="p-4 rounded-xl flex items-center justify-between"
      style={{
        background: "var(--tf-bg)",
        border: "1px solid var(--tf-border)",
      }}
    >
      <span className="text-xs font-bold" style={{ color: "var(--tf-muted)" }}>
        {label}
      </span>
      <span className="text-xs font-black" style={{ color: "var(--tf-green)" }}>
        {value}
      </span>
    </div>
  );
}

function InfoBox({ title, text }) {
  return (
    <div
      className="p-4 rounded-xl"
      style={{
        background: "var(--tf-bg)",
        border: "1px solid var(--tf-border)",
      }}
    >
      <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--tf-text)" }}>
        {title}
      </p>
      <p className="text-xs mt-2 leading-relaxed" style={{ color: "var(--tf-muted)" }}>
        {text}
      </p>
    </div>
  );
}