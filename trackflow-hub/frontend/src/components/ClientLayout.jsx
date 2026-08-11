import { NavLink, useNavigate } from "react-router-dom";
import CarritoDrawer from '../components/CarritoDrawer';

const NAV = [
  { to: "/cliente/dashboard", label: "Dashboard", Icon: IcGrid },
  { to: "/cliente/envios", label: "Servicios de envío", Icon: IcBox },
  { to: "/cliente/transporte", label: "Transporte", Icon: IcTruck },
  { to: "/cliente/mis-envios", label: "Mis envíos", Icon: IcCalendar },
  { to: "/cliente/mis-servicios", label: "Mis servicios", Icon: IcList },
  { to: "/cliente/metodos-pago", label: "Metodos de pago", Icon: IcCard },
  { to: "/cliente/pagos", label: "Pagos", Icon: IcMoney },
  { to: "/cliente/reportes", label: "Historial de Reportes", Icon: IcFlag },
  { to: "/cliente/cupones", label: "Mis Cupones", Icon: IcTicket },
  { to: "/cliente/perfil", label: "Mi Perfil", Icon: IcUser },

];

function IcTruck() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2">
      <rect x="1" y="3" width="15" height="13" rx="1" />
      <path d="M16 8h4l3 3v5h-7V8z" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </svg>
  );
}

function IcTicket() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2">
      <path d="M15 5.5a2.5 2.5 0 0 1-5 0V5h-4v4.5a2.5 2.5 0 0 0 0 5V19h4v-.5a2.5 2.5 0 0 1 5 0V19h4v-4.5a2.5 2.5 0 0 0 0-5V5h-4v.5z" />
      <line x1="12" y1="9" x2="12" y2="15" strokeDasharray="2 2" />
    </svg>
  );
}

function IcList() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2">
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  );
}

function IcGrid() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-4 h-4 fill-none stroke-current stroke-2"
    >
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}

function IcBox() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-4 h-4 fill-none stroke-current stroke-2"
    >
      <path d="M21 16V8a2 2 0 0 0-1-1.73L13 2.27a2 2 0 0 0-2 0L4 6.27A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <path d="M3.3 7 12 12l8.7-5" />
      <path d="M12 22V12" />
    </svg>
  );
}

function IcCalendar() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-4 h-4 fill-none stroke-current stroke-2"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function IcFlag() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-4 h-4 fill-none stroke-current stroke-2"
    >
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <line x1="4" y1="22" x2="4" y2="15" />
    </svg>
  );
}

function IcCard() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  );
}

function IcMoney() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2">
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <circle cx="12" cy="12" r="2" />
      <path d="M6 9v6M18 9v6" />
    </svg>
  );
}

function IcLogout() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-4 h-4 fill-none stroke-current stroke-2"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

export default function ClientLayout({ children, title }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="flex min-h-screen" style={{ background: "var(--tf-bg)" }}>
      <aside
        className="w-60 flex flex-col shrink-0 fixed top-0 left-0 h-screen z-40"
        style={{
          background: "var(--tf-sidebar)",
          borderRight: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div
          className="flex items-center gap-3 px-5 py-5"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}
        >
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: "var(--tf-green)" }}
          >
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 fill-none stroke-white stroke-2"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>

          <span className="font-bold text-sm text-white">
            TrackFlow<span style={{ color: "#4ade80" }}>HUB</span>
          </span>
        </div>

        <div className="px-5 py-3">
          <span
            className="text-xs px-2.5 py-1 rounded-full font-medium"
            style={{ background: "rgba(74,222,128,0.12)", color: "#4ade80" }}
          >
            Cliente
          </span>
        </div>

        <nav className="flex-1 px-3 py-2 flex flex-col gap-0.5 overflow-y-auto">
          {NAV.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150"
              style={({ isActive }) => ({
                background: isActive ? "rgba(74,222,128,0.14)" : "transparent",
                color: isActive ? "#4ade80" : "rgba(255,255,255,0.58)",
              })}
            >
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>

        <div
          className="px-3 py-4"
          style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
        >
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer"
            style={{
              color: "rgba(255,255,255,0.45)",
              background: "transparent",
              border: "none",
            }}
          >
            <IcLogout />
            Cerrar sesion
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 ml-60">
        <header
          className="flex items-center px-8 py-4 sticky top-0 z-30"
          style={{
            background: "var(--tf-surface)",
            borderBottom: "1px solid var(--tf-border)",
          }}
        >
          <h1
            className="text-lg font-semibold"
            style={{ color: "var(--tf-text)" }}
          >
            {title}
          </h1>
        </header>

        <main className="flex-1 p-8 overflow-auto">{children}</main>
        <CarritoDrawer />
      </div>
    </div>
  );
}

function IcUser() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}