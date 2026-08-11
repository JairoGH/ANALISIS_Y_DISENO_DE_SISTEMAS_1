import { useNavigate } from 'react-router-dom'
import heroLogistics from '../assets/geminihub-logistics.webp'

// ── Iconos SVG inline ──────────────────────────────────────────────────────
function IconLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-white stroke-2">
      <path d="M12 2L2 7l10 5 10-5-10-5z"/>
      <path d="M2 17l10 5 10-5"/>
      <path d="M2 12l10 5 10-5"/>
    </svg>
  )
}

function IconBox() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current stroke-2">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
      <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
      <line x1="12" y1="22.08" x2="12" y2="12"/>
    </svg>
  )
}

function IconTruck() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current stroke-2">
      <rect x="1" y="3" width="15" height="13" rx="1"/>
      <path d="M16 8h4l3 5v3h-7V8z"/>
      <circle cx="5.5" cy="18.5" r="2.5"/>
      <circle cx="18.5" cy="18.5" r="2.5"/>
    </svg>
  )
}

function IconChart() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current stroke-2">
      <line x1="18" y1="20" x2="18" y2="10"/>
      <line x1="12" y1="20" x2="12" y2="4"/>
      <line x1="6" y1="20" x2="6" y2="14"/>
    </svg>
  )
}

function IconShield() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current stroke-2">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  )
}

function IconClock() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current stroke-2">
      <circle cx="12" cy="12" r="10"/>
      <polyline points="12 6 12 12 16 14"/>
    </svg>
  )
}

function IconUsers() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current stroke-2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  )
}


function IconArrowRight() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2">
      <line x1="5" y1="12" x2="19" y2="12"/>
      <polyline points="12 5 19 12 12 19"/>
    </svg>
  )
}

// ── Stat card ──────────────────────────────────────────────────────────────
function StatCard({ value, label, sublabel }) {
  return (
    <div className="rounded-2xl p-6 flex flex-col gap-2"
         style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
      <div className="flex items-center justify-between">
        <span className="text-3xl font-bold" style={{ color: 'var(--tf-text)' }}>{value}</span>

      </div>
      <p className="text-sm font-medium" style={{ color: 'var(--tf-text)' }}>{label}</p>
      <p className="text-xs" style={{ color: 'var(--tf-muted)' }}>{sublabel}</p>
    </div>
  )
}

// ── Feature card ───────────────────────────────────────────────────────────
function FeatureCard({ icon, title, desc, color }) {
  const colors = {
    green: { bg: 'var(--tf-green-bg)', text: 'var(--tf-green)' },
    teal:  { bg: '#e0f2fe',            text: 'var(--tf-teal)'  },
    amber: { bg: '#fef9c3',            text: '#b45309'          },
    purple:{ bg: '#f3e8ff',            text: '#7c3aed'          },
  }
  const c = colors[color] ?? colors.green

  return (
    <div className="rounded-2xl p-6 flex flex-col gap-4 transition-all duration-200 cursor-default"
         style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}
         onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.10)'}
         onMouseLeave={e => e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.06)'}>
      <div className="w-12 h-12 rounded-xl flex items-center justify-center"
           style={{ background: c.bg, color: c.text }}>
        {icon}
      </div>
      <div>
        <h3 className="font-semibold mb-1" style={{ color: 'var(--tf-text)' }}>{title}</h3>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--tf-muted)' }}>{desc}</p>
      </div>
    </div>
  )
}

// ── Step card ──────────────────────────────────────────────────────────────
function StepCard({ number, title, desc }) {
  return (
    <div className="flex gap-4">
      <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 mt-0.5"
           style={{ background: 'var(--tf-green)', color: 'white' }}>
        {number}
      </div>
      <div>
        <h4 className="font-semibold mb-1" style={{ color: 'var(--tf-text)' }}>{title}</h4>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--tf-muted)' }}>{desc}</p>
      </div>
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────
export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background: '#F7F6F3',
        color: '#2F3437',
        fontFamily: "'SF Pro Display', 'Geist Sans', 'Helvetica Neue', sans-serif",
      }}
    >

      {/* ── NAVBAR ── */}
      <nav style={{ background: '#0f2018', borderBottom: '1px solid rgba(255,255,255,0.06)' }}
           className="flex items-center justify-between px-5 md:px-8 py-4 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center"
               style={{ background: 'var(--tf-green)' }}>
            <IconLogo />
          </div>
          <span className="font-bold text-lg tracking-tight text-white">
            TrackFlow<span style={{ color: '#4ade80' }}>HUB</span>
          </span>
        </div>

        <div className="hidden md:flex items-center gap-8">
          {['Funciones', 'Como funciona', 'Contacto'].map(item => (
            <button key={item} className="text-sm font-medium transition-colors cursor-pointer"
                    style={{ color: 'rgba(255,255,255,0.7)', background: 'none', border: 'none', padding: 0 }}
                    onMouseEnter={e => e.currentTarget.style.color = 'white'}
                    onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.7)'}>
              {item}
            </button>
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => navigate('/login')}
            className="px-4 md:px-5 py-2 rounded-md text-sm font-medium transition-all cursor-pointer"
            style={{ border: '1px solid rgba(255,255,255,0.2)', color: 'white', background: 'transparent' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            Iniciar sesion
          </button>
          <button
            onClick={() => navigate('/registro')}
            className="px-4 md:px-5 py-2 rounded-md text-sm font-semibold transition-all cursor-pointer active:scale-[0.98]"
            style={{ background: 'var(--tf-green)', color: '#FFFFFF' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--tf-green-lt)'}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--tf-green)'}
          >
            Registrarse
          </button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="px-5 md:px-8 py-16 md:py-24" style={{ background: 'var(--tf-sidebar)' }}>
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-[0.86fr_1.14fr] gap-10 lg:gap-14 items-center">

            {/* Left: texto */}
            <div className="flex flex-col gap-7">
              <h1
                className="max-w-5xl text-5xl lg:text-6xl font-semibold"
                style={{
                  color: '#FFFFFF',
                  letterSpacing: '-0.035em',
                  lineHeight: 1.02,
                  fontFamily: "'Instrument Serif', 'Newsreader', 'Georgia', serif",
                }}
              >
                Logistica visible para cada envio, ruta y operador.
              </h1>

              <p className="text-lg leading-relaxed max-w-xl" style={{ color: 'rgba(255,255,255,0.68)' }}>
                TrackFlowHUB conecta clientes, operadores logisticos y empresas de transporte con registro verificado, seguimiento claro y control de operaciones desde un solo lugar.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={() => navigate('/registro')}
                  className="flex items-center gap-2 px-6 py-3 rounded-md font-semibold text-sm transition-all cursor-pointer active:scale-[0.98]"
                  style={{ background: 'var(--tf-green)', color: '#FFFFFF' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--tf-green-lt)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--tf-green)'}
                >
                  Comenzar gratis
                  <IconArrowRight />
                </button>
                <button
                  onClick={() => navigate('/login')}
                  className="px-6 py-3 rounded-md font-semibold text-sm transition-all cursor-pointer"
                  style={{ border: '1px solid rgba(255,255,255,0.2)', color: '#FFFFFF', background: 'transparent' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  Ya tengo cuenta
                </button>
              </div>

              
            </div>

            {/* Right: fotografia real */}
            <figure className="rounded-xl overflow-hidden" style={{ background: '#FFFFFF', border: '1px solid #EAEAEA' }}>
              <div className="relative overflow-hidden" style={{ aspectRatio: '16 / 10' }}>
                <img
                  src={heroLogistics}
                  alt="Flota TrackFlowHUB circulando por carretera en Guatemala"
                  className="w-full h-full object-cover transition-transform duration-700"
                  style={{ filter: 'saturate(0.78) contrast(1.02) brightness(0.98)' }}
                />
                <div className="absolute inset-0 pointer-events-none" style={{ background: 'rgba(247,246,243,0.08)' }} />
              </div>
              <figcaption className="grid gap-3 p-4 sm:grid-cols-3" style={{ borderTop: '1px solid #EAEAEA' }}>
                {[
                  ['12,400+', 'Envios completados'],
                  ['480+', 'Operadores activos'],
                  ['98.2%', 'Tasa de entrega'],
                ].map(([value, label]) => (
                  <div key={label}>
                    <p className="text-xl font-semibold" style={{ color: '#111111', letterSpacing: '-0.02em' }}>{value}</p>
                    <p className="text-xs mt-1" style={{ color: '#787774' }}>{label}</p>
                  </div>
                ))}
              </figcaption>
            </figure>

          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section className="px-8 py-10" style={{ background: 'var(--tf-surface)', borderBottom: '1px solid var(--tf-border)' }}>
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          <StatCard value="12,400+"  label="Envios completados"     sublabel="En los ultimos 30 dias"   color="green" />
          <StatCard value="3,200+"   label="Clientes registrados"   sublabel="Creciendo mensualmente"   color="teal"  />
          <StatCard value="480+"     label="Operadores activos"      sublabel="Verificados por el equipo" color="green" />
          <StatCard value="98.2%"    label="Tasa de entrega exitosa" sublabel="Promedio historico"        color="amber" />
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="px-8 py-16">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--tf-green)' }}>
              Funcionalidades
            </p>
            <h2 className="text-3xl font-bold mb-3" style={{ color: 'var(--tf-text)' }}>
              Todo lo que necesitas en un solo lugar
            </h2>
            <p className="text-base max-w-xl mx-auto" style={{ color: 'var(--tf-muted)' }}></p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <FeatureCard icon={<IconBox />}    color="green"  title="Gestion de envios"       desc="Registra, rastrea y gestiona paquetes con operadores logisticos verificados. Seguimiento en tiempo real desde la recoleccion hasta la entrega." />
            <FeatureCard icon={<IconTruck />}  color="teal"   title="Servicios de transporte" desc="Reserva rutas con empresas de transporte certificadas. Filtra por destino, precio, calificacion y tiempo estimado de entrega." />
            <FeatureCard icon={<IconChart />}  color="amber"  title="Reportes y analiticas"   desc="Panel completo con metricas, graficas de ingresos, historial de servicios y reportes descargables en PDF." />
            <FeatureCard icon={<IconShield />} color="green"  title="Pagos seguros"           desc="Tarjetas simuladas con validacion Luhn, wallet digital y carrito de compras persistente. Reembolsos automaticos en cancelaciones." />
            <FeatureCard icon={<IconClock />}  color="teal"   title="Disponibilidad 24/7"     desc="Agenda envios con al menos 24 horas de anticipacion. Vista de calendario para gestionar fechas sin conflictos." />
            <FeatureCard icon={<IconUsers />}  color="purple" title="Gestion de usuarios"     desc="Panel de administracion con roles diferenciados: clientes, operadores, empresas y administradores con 2FA." />
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="px-8 py-16" style={{ background: 'var(--tf-surface)' }}>
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

            <div>
              <p className="text-sm font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--tf-green)' }}>
                Como funciona
              </p>
              <h2 className="text-3xl font-bold mb-4" style={{ color: 'var(--tf-text)' }}>
                De la solicitud a la entrega en 4 pasos
              </h2>
              <p className="text-sm leading-relaxed mb-10" style={{ color: 'var(--tf-muted)' }}>
                El proceso esta disenado para ser simple, transparente y eficiente tanto para clientes como para operadores.
              </p>

              <div className="flex flex-col gap-7">
                <StepCard number="1" title="Crea tu cuenta"          desc="Registrate como cliente, operador logistico o empresa de transporte. La verificacion es rapida y segura." />
                <StepCard number="2" title="Busca o publica servicios" desc="Los clientes buscan y filtran operadores. Los operadores y empresas publican sus servicios y rutas disponibles." />
                <StepCard number="3" title="Realiza la reservacion"   desc="Selecciona fechas, confirma el servicio y realiza el pago. Todo queda registrado en tu panel." />
                <StepCard number="4" title="Seguimiento en tiempo real" desc="Monitorea el estado de tu envio o transporte. Recibe notificaciones y califica el servicio al finalizar." />
              </div>
            </div>

            {/* Panel decorativo de roles */}
            <div className="flex flex-col gap-4">
              {[
                { role: 'Cliente',            badge: '#dcfce7', badgeText: '#15803d',  desc: 'Busca servicios de envio y transporte, gestiona pagos, califica operadores y descarga reportes de tus envios.' },
                { role: 'Operador logistico', badge: '#e0f2fe', badgeText: '#0369a1',  desc: 'Publica servicios, gestiona tu calendario de envios, crea cupones y visualiza tus ganancias en tiempo real.' },
                { role: 'Empresa de transporte', badge: '#fef9c3', badgeText: '#92400e', desc: 'Carga rutas y flota via CSV, gestiona disponibilidad y recibe pagos con retencion del 90%.' },
                { role: 'Administrador',      badge: '#f3e8ff', badgeText: '#6b21a8',  desc: 'Aprueba registros, gestiona usuarios, revisa reportes globales y descarga analiticas completas en PDF.' },
              ].map(item => (
                <div key={item.role} className="rounded-xl p-5 flex gap-4 items-start"
                     style={{ background: 'var(--tf-bg)', border: '1px solid var(--tf-border)' }}>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap mt-0.5"
                        style={{ background: item.badge, color: item.badgeText }}>
                    {item.role}
                  </span>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--tf-muted)' }}>{item.desc}</p>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* ── CTA FINAL ── */}
      <section className="px-8 py-20" style={{ background: 'var(--tf-sidebar)' }}>
        <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-6">
          <h2 className="text-3xl font-bold text-white">
            Empieza a gestionar tus envios hoy
          </h2>
          <p className="text-base" style={{ color: 'rgba(255,255,255,0.6)' }}>
            Unete a miles de clientes y operadores que ya confian en TrackFlowHUB para sus operaciones logisticas diarias.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <button
              onClick={() => navigate('/registro')}
              className="flex items-center gap-2 px-8 py-3 rounded-xl font-semibold text-sm transition-all cursor-pointer"
              style={{ background: 'var(--tf-green)', color: 'white' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--tf-green-lt)'}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--tf-green)'}
            >
              Crear cuenta gratis
              <IconArrowRight />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="px-8 py-3 rounded-xl font-semibold text-sm transition-all cursor-pointer"
              style={{ border: '1px solid rgba(255,255,255,0.2)', color: 'white', background: 'transparent' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              Iniciar sesion
            </button>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background: '#0f2018', borderTop: '1px solid rgba(255,255,255,0.06)' }}
              className="px-8 py-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                 style={{ background: 'var(--tf-green)' }}>
              <IconLogo />
            </div>
            <span className="font-bold text-sm text-white">
              TrackFlow<span style={{ color: '#4ade80' }}>HUB</span>
            </span>
          </div>
          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
            2026 TrackFlow-HUB · AyD1 Escuela de Vacaciones · USAC
          </p>
        </div>
      </footer>

    </div>
  )
}
