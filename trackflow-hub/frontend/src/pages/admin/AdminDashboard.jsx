import { useEffect, useState } from 'react'
import AdminLayout from '../../components/AdminLayout'
import { getUsuarios, getOperadoresPendientes, getEmpresasPendientes, getReportes } from '../../api/adminApi'

function StatCard({ value, label, sub, accent }) {
  return (
    <div className="rounded-2xl p-6"
         style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
      <p className="text-3xl font-bold mb-1" style={{ color: accent || 'var(--tf-text)' }}>{value ?? '—'}</p>
      <p className="text-sm font-medium" style={{ color: 'var(--tf-text)' }}>{label}</p>
      {sub && <p className="text-xs mt-1" style={{ color: 'var(--tf-muted)' }}>{sub}</p>}
    </div>
  )
}

function QuickLink({ label, desc, to }) {
  return (
    <a href={to}
       className="flex items-center justify-between p-4 rounded-xl transition-all"
       style={{ background: 'var(--tf-bg)', border: '1px solid var(--tf-border)', textDecoration: 'none' }}
       onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--tf-green)'}
       onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--tf-border)'}>
      <div>
        <p className="text-sm font-medium" style={{ color: 'var(--tf-text)' }}>{label}</p>
        <p className="text-xs mt-0.5" style={{ color: 'var(--tf-muted)' }}>{desc}</p>
      </div>
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2 shrink-0"
           style={{ color: 'var(--tf-green)' }}>
        <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
      </svg>
    </a>
  )
}

export default function AdminDashboard() {
  const [usuarios,   setUsuarios]   = useState([])
  const [operadores, setOperadores] = useState([])
  const [empresas,   setEmpresas]   = useState([])
  const [reportes,   setReportes]   = useState([])
  const [loading,    setLoading]    = useState(true)

  useEffect(() => {
    Promise.allSettled([
      getUsuarios(),
      getOperadoresPendientes(),
      getEmpresasPendientes(),
      getReportes(),
    ]).then(([u, o, e, r]) => {
      if (u.status === 'fulfilled') setUsuarios(Array.isArray(u.value) ? u.value : [])
      if (o.status === 'fulfilled') setOperadores(Array.isArray(o.value) ? o.value : [])
      if (e.status === 'fulfilled') setEmpresas(Array.isArray(e.value) ? e.value : [])
      if (r.status === 'fulfilled') setReportes(Array.isArray(r.value) ? r.value : [])
      setLoading(false)
    })
  }, [])

  const totalActivos    = usuarios.filter(u => u.is_active).length
  const pendientesTotal = operadores.length + empresas.length
  const reportesPend    = reportes.filter(r => r.estado === 'ENVIADO').length
  const byRol           = rol => usuarios.filter(u => u.rol === rol).length

  return (
    <AdminLayout title="Dashboard">
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 rounded-full animate-spin"
               style={{ borderColor: 'var(--tf-border)', borderTopColor: 'var(--tf-green)' }} />
        </div>
      ) : (
        <div className="flex flex-col gap-8">

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard value={usuarios.length} label="Usuarios totales"       sub="Todos los roles"        accent="var(--tf-text)"   />
            <StatCard value={totalActivos}     label="Usuarios activos"       sub="Sin restricciones"      accent="var(--tf-green)"  />
            <StatCard value={pendientesTotal}  label="Solicitudes pendientes" sub="Operadores y empresas"  accent="#d97706"          />
            <StatCard value={reportesPend}     label="Reportes sin revisar"   sub="Estado: Enviado"        accent="var(--tf-danger)" />
          </div>

          <div className="rounded-2xl p-6"
               style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)' }}>
            <h2 className="text-sm font-semibold mb-5" style={{ color: 'var(--tf-text)' }}>
              Distribucion por rol
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { rol: 'CLIENTE',  label: 'Clientes',   badge: '#dcfce7', badgeText: '#15803d' },
                { rol: 'OPERADOR', label: 'Operadores', badge: '#e0f2fe', badgeText: '#0369a1' },
                { rol: 'EMPRESA',  label: 'Empresas',   badge: '#fef9c3', badgeText: '#92400e' },
                { rol: 'ADMIN',    label: 'Admins',     badge: '#f3e8ff', badgeText: '#6b21a8' },
              ].map(({ rol, label, badge, badgeText }) => (
                <div key={rol} className="rounded-xl p-4 text-center"
                     style={{ background: 'var(--tf-bg)', border: '1px solid var(--tf-border)' }}>
                  <p className="text-2xl font-bold mb-1" style={{ color: 'var(--tf-text)' }}>{byRol(rol)}</p>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                        style={{ background: badge, color: badgeText }}>{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl p-6 flex flex-col gap-3"
                 style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)' }}>
              <h2 className="text-sm font-semibold mb-2" style={{ color: 'var(--tf-text)' }}>Accesos rapidos</h2>
              <QuickLink label="Solicitudes de registro"   desc={`${pendientesTotal} pendientes`}  to="/admin/registros" />
              <QuickLink label="Gestion de usuarios"       desc={`${usuarios.length} registrados`} to="/admin/usuarios"  />
              <QuickLink label="Reportes de la plataforma" desc={`${reportesPend} sin revisar`}    to="/admin/reportes"  />
              <QuickLink label="Cambios de perfil"         desc="Solicitudes por aprobar"           to="/admin/perfiles"  />
              <QuickLink label="Informacion operativa"      desc="Servicios, envios y transporte"    to="/admin/informacion"  />
            </div>

            <div className="rounded-2xl p-6"
                 style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)' }}>
              <h2 className="text-sm font-semibold mb-4" style={{ color: 'var(--tf-text)' }}>Ultimos usuarios registrados</h2>
              {usuarios.length === 0 ? (
                <p className="text-sm" style={{ color: 'var(--tf-muted)' }}>No hay datos disponibles.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {usuarios.slice(-6).reverse().map(u => {
                    const cols = {
                      CLIENTE:  { bg: '#dcfce7', text: '#15803d' },
                      OPERADOR: { bg: '#e0f2fe', text: '#0369a1' },
                      EMPRESA:  { bg: '#fef9c3', text: '#92400e' },
                      ADMIN:    { bg: '#f3e8ff', text: '#6b21a8' },
                    }
                    const c = cols[u.rol] || cols.CLIENTE
                    return (
                      <div key={u.id} className="flex items-center justify-between py-2 px-3 rounded-lg"
                           style={{ background: 'var(--tf-bg)' }}>
                        <p className="text-sm" style={{ color: 'var(--tf-text)' }}>{u.email}</p>
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full"
                              style={{ background: c.bg, color: c.text }}>{u.rol}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

        </div>
      )}
    </AdminLayout>
  )
}
