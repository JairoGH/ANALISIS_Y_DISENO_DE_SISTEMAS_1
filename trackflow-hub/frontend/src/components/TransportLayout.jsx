import { NavLink } from "react-router-dom";
import { logout } from "../lib/api";

const NAV = [
  { to: "/empresa/dashboard", label: "Dashboard" },
  { to: "/empresa/cupones", label: "Cupones" },
  { to: "/empresa/reportes", label: "Reportes" },
  { to: "/empresa/flota", label: "Flota" },      
  { to: "/empresa/rutas", label: "Rutas" },
  { to: "/empresa/solicitud-cambio-perfil", label: "Mi Perfil" },
];

export default function TransportLayout({ children, title }) {
  return (
    <div className="flex min-h-screen" style={{ background: "var(--tf-bg)" }}>
      <aside className="w-60 fixed top-0 left-0 h-screen flex flex-col" style={{ background: "var(--tf-sidebar)" }}>
        <div className="px-5 py-5 text-white font-bold" style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          TrackFlow<span style={{ color: "#4ade80" }}>HUB</span>
        </div>
        <div className="px-5 py-3">
          <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ background: "rgba(74,222,128,0.12)", color: "#4ade80" }}>
            Empresa
          </span>
        </div>
        <nav className="flex-1 px-3 py-2 flex flex-col gap-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className="px-3 py-2.5 rounded-lg text-sm font-medium"
              style={({ isActive }) => ({
                background: isActive ? "rgba(74,222,128,0.14)" : "transparent",
                color: isActive ? "#4ade80" : "rgba(255,255,255,0.58)",
              })}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="px-3 py-4" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <button onClick={logout} className="w-full text-left px-3 py-2.5 rounded-lg text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>
            Cerrar sesion
          </button>
        </div>
      </aside>

      <div className="flex-1 ml-60">
        <header className="px-8 py-4 sticky top-0 z-30" style={{ background: "var(--tf-surface)", borderBottom: "1px solid var(--tf-border)" }}>
          <h1 className="text-lg font-semibold">{title}</h1>
        </header>
        <main className="p-8">{children}</main>
      </div>
    </div>
  );
}
