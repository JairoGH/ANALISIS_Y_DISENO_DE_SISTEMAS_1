import { NavLink } from 'react-router-dom'
import { logout } from '../lib/api'

const NAV = [
  { to: '/admin/dashboard',  label: 'Dashboard',              Icon: IcGrid    },
  { to: '/admin/registros',  label: 'Solicitudes de Registro', Icon: IcClip    },
  { to: '/admin/usuarios',   label: 'Usuarios',               Icon: IcUsers   },
  { to: '/admin/reportes',   label: 'Reportes',               Icon: IcFlag    },
  { to: '/admin/perfiles',   label: 'Cambios de Perfil',      Icon: IcPencil  },
  { to: '/admin/envios',     label: 'Envíos',                 Icon: IcFlag    },
  { to: '/admin/informacion', label: 'Información',            Icon: IcInfo    },
  { to: '/admin/ingresos',   label: 'Ingresos',                Icon: IcMoney   },
]

function IcGrid() {
  return <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
}
function IcClip() {
  return <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>
}
function IcUsers() {
  return <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
}
function IcFlag() {
  return <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
}
function IcPencil() {
  return <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
}
function IcInfo() {
  return <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
}
function IcMoney() {
  return <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 9v6M18 9v6"/></svg>
}
function IcLogout() {
  return <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
}

export default function AdminLayout({ children, title }) {
  return (
    <div className="flex min-h-screen" style={{ background: 'var(--tf-bg)' }}>

      <aside className="w-60 flex flex-col shrink-0 fixed top-0 left-0 h-screen z-40"
             style={{ background: 'var(--tf-sidebar)', borderRight: '1px solid rgba(255,255,255,0.06)' }}>

        <div className="flex items-center gap-3 px-5 py-5"
             style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="w-8 h-8 rounded-xl flex items-center justify-center"
               style={{ background: 'var(--tf-green)' }}>
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-white stroke-2">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/>
              <path d="M2 17l10 5 10-5"/>
              <path d="M2 12l10 5 10-5"/>
            </svg>
          </div>
          <span className="font-bold text-sm text-white">
            TrackFlow<span style={{ color: '#4ade80' }}>HUB</span>
          </span>
        </div>

        <div className="px-5 py-3">
          <span className="text-xs px-2.5 py-1 rounded-full font-medium"
                style={{ background: 'rgba(74,222,128,0.12)', color: '#4ade80' }}>
            Administrador
          </span>
        </div>

        <nav className="flex-1 px-3 py-2 flex flex-col gap-0.5 overflow-y-auto">
          {NAV.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150"
              style={({ isActive }) => ({
                background: isActive ? 'rgba(74,222,128,0.14)' : 'transparent',
                color:      isActive ? '#4ade80'                : 'rgba(255,255,255,0.58)',
              })}
            >
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 py-4" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer"
            style={{ color: 'rgba(255,255,255,0.45)', background: 'transparent', border: 'none' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'white' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.45)' }}
          >
            <IcLogout />
            Cerrar sesion
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 ml-60">
        <header className="flex items-center px-8 py-4 sticky top-0 z-30"
                style={{ background: 'var(--tf-surface)', borderBottom: '1px solid var(--tf-border)' }}>
          <h1 className="text-lg font-semibold" style={{ color: 'var(--tf-text)' }}>{title}</h1>
        </header>
        <main className="flex-1 p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
