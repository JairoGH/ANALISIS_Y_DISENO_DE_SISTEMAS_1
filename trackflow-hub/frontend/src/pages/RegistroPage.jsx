import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL, getApiError, parseApiResponse } from '../lib/api'
import heroLogistics from '../assets/geminihub-logistics.webp'

const ROLES = [
  {
    id: 'cliente',
    title: 'Cliente',
    description: 'Gestiona envios, pagos y seguimiento desde una cuenta personal.',
    endpoint: '/usuarios/registro/cliente/',
  },
  {
    id: 'operador',
    title: 'Operador logistico',
    description: 'Postula tu perfil para operar servicios logisticos verificados.',
    endpoint: '/usuarios/registro/operador/',
  },
  {
    id: 'empresa',
    title: 'Empresa de transporte',
    description: 'Registra tu empresa para publicar rutas, flota y disponibilidad.',
    endpoint: '/usuarios/registro/empresa/',
  },
]

const INITIAL_FORM = {
  nombre: '',
  apellido: '',
  telefono: '',
  telefono_respaldo: '',
  email: '',
  password: '',
  password_confirmacion: '',
  direccion_origen_predeterminada: '',
  dpi_cui: '',
  fotografia: null,
  zona_operacion: '',
  genero: '',
  nombre_empresa: '',
  nit: '',
  numero_licencia_operativa: '',
}

function IconLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-white stroke-2">
      <path d="M12 2L2 7l10 5 10-5-10-5z" />
      <path d="M2 17l10 5 10-5" />
      <path d="M2 12l10 5 10-5" />
    </svg>
  )
}

function IconArrowRight() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  )
}

function IconCheck() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2.5">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function Field({ label, value, onChange, type = 'text', placeholder, required = false, error }) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-[0.08em] mb-2" style={{ color: '#787774' }}>
        {label}{required ? ' *' : ''}
      </label>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        className="w-full px-4 py-3 rounded-lg text-sm outline-none transition-colors"
        style={{
          background: '#FBFBFA',
          border: `1px solid ${error ? '#E8A4A2' : '#EAEAEA'}`,
          color: '#2F3437',
        }}
      />
      {error && <p className="mt-1.5 text-xs" style={{ color: '#9F2F2D' }}>{error}</p>}
    </div>
  )
}

function SelectField({ label, value, onChange, options, required = false, error }) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-[0.08em] mb-2" style={{ color: '#787774' }}>
        {label}{required ? ' *' : ''}
      </label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full px-4 py-3 rounded-lg text-sm outline-none transition-colors cursor-pointer"
        style={{
          background: '#FBFBFA',
          border: `1px solid ${error ? '#E8A4A2' : '#EAEAEA'}`,
          color: '#2F3437',
        }}
      >
        <option value="">Selecciona una opcion</option>
        {options.map(option => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      {error && <p className="mt-1.5 text-xs" style={{ color: '#9F2F2D' }}>{error}</p>}
    </div>
  )
}

function FileField({ label, onChange, required = false, error, value }) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-[0.08em] mb-2" style={{ color: '#787774' }}>
        {label}{required ? ' *' : ''}
      </label>
      <label
        className="flex min-h-12 items-center justify-between gap-3 rounded-lg px-4 py-3 text-sm cursor-pointer transition-all"
        style={{ background: '#FBFBFA', border: `1px solid ${error ? '#E8A4A2' : '#EAEAEA'}`, color: '#787774' }}
      >
        <span className="truncate">{value?.name || 'Sube una imagen JPG o PNG'}</span>
        <span className="font-semibold" style={{ color: '#346538' }}>Elegir</span>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={e => onChange(e.target.files?.[0] || null)}
        />
      </label>
      {error && <p className="mt-1.5 text-xs" style={{ color: '#9F2F2D' }}>{error}</p>}
    </div>
  )
}

function Notice({ type, message }) {
  if (!message) return null
  const isError = type === 'error'
  return (
    <div
      className="rounded-lg px-4 py-3 text-sm"
      style={{
        background: isError ? '#FDEBEC' : '#EDF3EC',
        border: `1px solid ${isError ? '#F4C7C8' : '#DCE8DA'}`,
        color: isError ? '#9F2F2D' : '#346538',
      }}
    >
      {message}
    </div>
  )
}

function PasswordMeter({ password, confirmation }) {
  const checks = [
    { label: 'Al menos 8 caracteres', ok: password.length >= 8 },
    { label: 'Incluye letras y numeros', ok: /[A-Za-z]/.test(password) && /\d/.test(password) },
    { label: 'Confirmacion coincide', ok: password.length > 0 && password === confirmation },
  ]

  return (
    <div className="grid gap-2 rounded-lg p-4" style={{ background: '#F7F6F3', border: '1px solid #EAEAEA' }}>
      {checks.map(check => (
        <div key={check.label} className="flex items-center gap-2 text-xs" style={{ color: check.ok ? '#346538' : '#787774' }}>
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-md" style={{ background: check.ok ? '#EDF3EC' : '#EFEDE7', color: '#346538' }}>
            {check.ok ? <IconCheck /> : null}
          </span>
          {check.label}
        </div>
      ))}
    </div>
  )
}

function VerificationPanel({ email, onVerified }) {
  const [token, setToken] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const verifyEmail = async () => {
    setError('')
    setSuccess('')
    if (!token.trim()) {
      setError('Ingresa el codigo enviado a tu correo.')
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/usuarios/verificar/confirmar/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, token }),
      })
      const data = await parseApiResponse(response)
      if (!response.ok) {
        setError(getApiError(data, 'No se pudo verificar el correo.'))
        return
      }
      setSuccess(data.mensaje || 'Correo verificado correctamente.')
      onVerified()
    } catch {
      setError('No se pudo conectar con el servidor.')
    } finally {
      setLoading(false)
    }
  }

  const resendToken = async () => {
    setError('')
    setSuccess('')
    setResending(true)
    try {
      const response = await fetch(`${API_BASE_URL}/usuarios/verificar/solicitar/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await parseApiResponse(response)
      if (!response.ok) {
        setError(getApiError(data, 'No se pudo reenviar el codigo.'))
        return
      }
      setSuccess(data.mensaje || 'Codigo reenviado al correo.')
    } catch {
      setError('No se pudo conectar con el servidor.')
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="rounded-xl p-5 flex flex-col gap-4" style={{ background: '#0f2018', color: 'var(--tf-white)', border: '1px solid rgba(255,255,255,0.08)' }}>
      <div>
        <h3 className="text-lg font-semibold tracking-tight">Verifica tu correo</h3>
        <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.64)' }}>
          Enviamos un codigo a {email}. Confirmalo para activar el acceso seguro.
        </p>
      </div>
      <input
        value={token}
        onChange={e => setToken(e.target.value.toUpperCase())}
        placeholder="CODIGO"
        maxLength={6}
        className="w-full rounded-lg px-4 py-3 text-center text-lg font-bold tracking-[0.35em] outline-none"
        style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.18)', color: 'white' }}
      />
      <Notice type="error" message={error} />
      <Notice type="success" message={success} />
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={verifyEmail}
          disabled={loading}
          className="flex-1 rounded-md px-4 py-3 text-sm font-semibold cursor-pointer disabled:opacity-50 active:scale-[0.98]"
          style={{ background: 'var(--tf-green)', color: '#FFFFFF' }}
        >
          {loading ? 'Verificando...' : 'Confirmar correo'}
        </button>
        <button
          onClick={resendToken}
          disabled={resending}
          className="rounded-md px-4 py-3 text-sm font-semibold cursor-pointer disabled:opacity-50"
          style={{ background: 'transparent', color: 'white', border: '1px solid rgba(255,255,255,0.22)' }}
        >
          {resending ? 'Enviando...' : 'Reenviar'}
        </button>
      </div>
    </div>
  )
}

export default function RegistroPage() {
  const navigate = useNavigate()
  const [selectedRole, setSelectedRole] = useState('cliente')
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [registeredEmail, setRegisteredEmail] = useState('')
  const [verified, setVerified] = useState(false)

  const role = useMemo(() => ROLES.find(item => item.id === selectedRole), [selectedRole])

  const setValue = (name, value) => {
    setForm(prev => ({ ...prev, [name]: value }))
    setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const validate = () => {
    const nextErrors = {}
    const required = ['nombre', 'apellido', 'telefono', 'email']

    if (selectedRole === 'cliente') required.push('direccion_origen_predeterminada', 'password', 'password_confirmacion')
    if (selectedRole === 'operador') required.push('dpi_cui', 'fotografia', 'zona_operacion', 'genero')
    if (selectedRole === 'empresa') required.push('nombre_empresa', 'nit', 'numero_licencia_operativa')

    required.forEach(field => {
      const value = form[field]
      if (value === null || value === undefined || String(value).trim() === '') {
        nextErrors[field] = 'Este campo es requerido.'
      }
    })

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = 'Ingresa un correo valido.'
    }
    if (selectedRole === 'cliente' && form.password && form.password.length < 8) {
      nextErrors.password = 'La contrasena debe tener al menos 8 caracteres.'
    }
    if (selectedRole === 'cliente' && form.password !== form.password_confirmacion) {
      nextErrors.password_confirmacion = 'Las contrasenas no coinciden.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const buildPayload = () => {
    const common = {
      nombre: form.nombre.trim(),
      apellido: form.apellido.trim(),
      telefono: form.telefono.trim(),
      email: form.email.trim(),
    }

    if (selectedRole === 'cliente') {
      return {
        type: 'json',
        body: {
          ...common,
          password: form.password,
          password_confirmacion: form.password_confirmacion,
          direccion_origen_predeterminada: form.direccion_origen_predeterminada.trim(),
        },
      }
    }

    if (selectedRole === 'empresa') {
      return {
        type: 'json',
        body: {
          ...common,
          telefono_respaldo: form.telefono_respaldo.trim(),
          nombre_empresa: form.nombre_empresa.trim(),
          nit: form.nit.trim(),
          numero_licencia_operativa: form.numero_licencia_operativa.trim(),
        },
      }
    }

    const data = new FormData()
    Object.entries({
      ...common,
      dpi_cui: form.dpi_cui.trim(),
      telefono_respaldo: form.telefono_respaldo.trim(),
      zona_operacion: form.zona_operacion.trim(),
      genero: form.genero,
    }).forEach(([key, value]) => data.append(key, value))
    data.append('fotografia', form.fotografia)
    return { type: 'form', body: data }
  }

  const handleSubmit = async event => {
    event.preventDefault()
    setError('')
    setMessage('')
    setVerified(false)

    if (!validate()) return

    const payload = buildPayload()
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}${role.endpoint}`, {
        method: 'POST',
        headers: payload.type === 'json' ? { 'Content-Type': 'application/json' } : undefined,
        body: payload.type === 'json' ? JSON.stringify(payload.body) : payload.body,
      })
      const data = await parseApiResponse(response)
      if (!response.ok) {
        setError(getApiError(data, 'No se pudo crear el registro.'))
        return
      }
      setRegisteredEmail(selectedRole === 'cliente' ? form.email.trim() : '')
      setMessage(data.mensaje || 'Registro creado correctamente.')
    } catch {
      setError('No se pudo conectar con el servidor.')
    } finally {
      setLoading(false)
    }
  }

  const resetForRole = id => {
    setSelectedRole(id)
    setErrors({})
    setError('')
    setMessage('')
    setRegisteredEmail('')
    setVerified(false)
  }

  return (
    <main
      className="min-h-screen overflow-x-hidden w-full max-w-full"
      style={{
        background: '#F7F6F3',
        color: '#2F3437',
        fontFamily: "'SF Pro Display', 'Geist Sans', 'Helvetica Neue', sans-serif",
      }}
    >
      <nav style={{ background: '#0f2018', borderBottom: '1px solid rgba(255,255,255,0.06)' }}
           className="sticky top-0 z-50 flex items-center justify-between px-5 md:px-8 py-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-3 cursor-pointer"
            style={{ background: 'none', border: 'none', padding: 0 }}
          >
            <span className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'var(--tf-green)' }}>
              <IconLogo />
            </span>
            <span className="font-bold text-lg tracking-tight text-white">
              TrackFlow<span style={{ color: '#4ade80' }}>HUB</span>
            </span>
          </button>

          <button
            onClick={() => navigate('/login')}
            className="rounded-md px-4 md:px-5 py-2 text-sm font-semibold cursor-pointer transition-colors"
            style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: 'white' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            Iniciar sesion
          </button>
      </nav>

      <section className="px-4 py-12 md:px-8 md:py-20">
        <div className="mx-auto grid max-w-6xl items-start gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <aside className="lg:sticky lg:top-24 overflow-hidden rounded-xl" style={{ background: 'var(--tf-sidebar)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="p-6 md:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: '#4ade80' }}>
                Registro TrackFlowHUB
              </p>
              <h1
                className="mt-4 max-w-xl text-4xl font-semibold md:text-5xl"
                style={{
                  color: '#FFFFFF',
                  letterSpacing: '-0.035em',
                  lineHeight: 1.02,
                  fontFamily: "'Instrument Serif', 'Newsreader', 'Georgia', serif",
                }}
              >
                Crea una cuenta segun tu rol logistico.
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed" style={{ color: 'rgba(255,255,255,0.68)' }}>
                Elige cliente, operador o empresa de transporte. El correo se verifica con codigo y los perfiles operativos pasan por revision administrativa.
              </p>
            </div>

            <div className="relative h-52 overflow-hidden border-y" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
              <img
                src={heroLogistics}
                alt="Carretera con flota TrackFlowHUB en ruta"
                className="h-full w-full object-cover"
                style={{ filter: 'saturate(0.72) contrast(1.02) brightness(0.82)' }}
              />
              <div className="absolute inset-0" style={{ background: 'rgba(15,32,24,0.12)' }} />
            </div>

            <div className="grid gap-1 p-4 md:p-5">
              {[
                ['01', 'Datos basicos', 'Identidad, telefono y correo de acceso.'],
                ['02', 'Perfil por rol', 'Campos especificos para cliente, operador o empresa.'],
                ['03', 'Correo verificado', 'Codigo enviado al email antes del primer ingreso.'],
              ].map(([step, title, desc]) => (
                <div key={step} className="grid grid-cols-[3rem_1fr] gap-3 rounded-lg p-3" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
                  <span style={{ color: '#4ade80', fontFamily: "'Geist Mono', 'SF Mono', monospace", fontSize: 12 }}>{step}</span>
                  <div>
                    <p className="text-sm font-semibold text-white">{title}</p>
                    <p className="mt-1 text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.55)' }}>{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </aside>

          <div>
            <div className="mb-4 rounded-xl p-4 md:p-5" style={{ background: '#FFFFFF', border: '1px solid #EAEAEA' }}>
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-semibold" style={{ color: '#111111' }}>Selecciona el tipo de cuenta</p>
                  <p className="text-sm" style={{ color: '#787774' }}>Los campos se ajustan automaticamente al rol.</p>
                </div>
                <span className="w-fit rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em]" style={{ background: '#EDF3EC', color: '#346538' }}>
                  Registro seguro
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="rounded-xl p-4 md:p-6"
                  style={{ background: '#FFFFFF', border: '1px solid #EAEAEA', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
              <div className="grid gap-3 md:grid-cols-3">
                {ROLES.map((item, index) => {
                  const active = selectedRole === item.id
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => resetForRole(item.id)}
                      className="group overflow-hidden rounded-xl p-4 text-left transition-all duration-200 cursor-pointer"
                      style={{
                        background: active ? '#EDF3EC' : '#FBFBFA',
                        border: `1px solid ${active ? '#BFD4BD' : '#EAEAEA'}`,
                        color: '#2F3437',
                        boxShadow: active ? '0 2px 8px rgba(0,0,0,0.04)' : 'none',
                      }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="block text-sm font-bold">{item.title}</span>
                        <span className="rounded-md px-2 py-1 text-[10px] font-semibold" style={{ background: active ? '#FFFFFF' : '#F7F6F3', color: active ? '#346538' : '#787774', fontFamily: "'Geist Mono', 'SF Mono', monospace" }}>
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <span className="mt-3 block text-xs leading-relaxed" style={{ color: '#787774' }}>{item.description}</span>
                    </button>
                  )
                })}
              </div>

              <div className="mt-6 border-t pt-6" style={{ borderColor: '#EAEAEA' }}>
                <p className="mb-4 text-xs font-semibold uppercase tracking-[0.1em]" style={{ color: '#787774' }}>
                  Datos de acceso
                </p>
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="Nombre" value={form.nombre} onChange={value => setValue('nombre', value)} required error={errors.nombre} />
                  <Field label="Apellido" value={form.apellido} onChange={value => setValue('apellido', value)} required error={errors.apellido} />
                  <Field label="Telefono" value={form.telefono} onChange={value => setValue('telefono', value)} required error={errors.telefono} placeholder="502 0000 0000" />
                  <Field label="Correo electronico" type="email" value={form.email} onChange={value => setValue('email', value)} required error={errors.email} placeholder="correo@empresa.com" />
                  {selectedRole === 'cliente' && (
                    <>
                      <Field label="Contrasena" type="password" value={form.password} onChange={value => setValue('password', value)} required error={errors.password} />
                      <Field label="Confirmar contrasena" type="password" value={form.password_confirmacion} onChange={value => setValue('password_confirmacion', value)} required error={errors.password_confirmacion} />
                    </>
                  )}
                </div>
              </div>
              {selectedRole === 'cliente' && (
                <div className="mt-4">
                  <PasswordMeter password={form.password} confirmation={form.password_confirmacion} />
                </div>
              )}

              <div className="mt-6 border-t pt-6" style={{ borderColor: '#EAEAEA' }}>
                <p className="mb-4 text-xs font-semibold uppercase tracking-[0.1em]" style={{ color: '#787774' }}>
                  Perfil de {role.title.toLowerCase()}
                </p>

                {selectedRole === 'cliente' && (
                  <div>
                    <Field
                      label="Direccion de origen predeterminada"
                      value={form.direccion_origen_predeterminada}
                      onChange={value => setValue('direccion_origen_predeterminada', value)}
                      required
                      error={errors.direccion_origen_predeterminada}
                      placeholder="Zona, municipio, departamento"
                    />
                  </div>
                )}

                {selectedRole === 'operador' && (
                  <div className="grid gap-4 md:grid-cols-2">
                    <Field label="DPI/CUI" value={form.dpi_cui} onChange={value => setValue('dpi_cui', value)} required error={errors.dpi_cui} />
                    <Field label="Telefono de respaldo" value={form.telefono_respaldo} onChange={value => setValue('telefono_respaldo', value)} />
                    <Field label="Zona de operacion" value={form.zona_operacion} onChange={value => setValue('zona_operacion', value)} required error={errors.zona_operacion} />
                    <SelectField
                      label="Genero"
                      value={form.genero}
                      onChange={value => setValue('genero', value)}
                      required
                      error={errors.genero}
                      options={[
                        { value: 'MASCULINO', label: 'Masculino' },
                        { value: 'FEMENINO', label: 'Femenino' },
                        { value: 'OTRO', label: 'Otro' },
                      ]}
                    />
                    <div className="md:col-span-2">
                      <FileField label="Fotografia" value={form.fotografia} onChange={value => setValue('fotografia', value)} required error={errors.fotografia} />
                    </div>
                  </div>
                )}

                {selectedRole === 'empresa' && (
                  <div className="grid gap-4 md:grid-cols-2">
                    <Field label="Nombre de empresa" value={form.nombre_empresa} onChange={value => setValue('nombre_empresa', value)} required error={errors.nombre_empresa} />
                    <Field label="NIT" value={form.nit} onChange={value => setValue('nit', value)} required error={errors.nit} />
                    <Field label="Licencia operativa" value={form.numero_licencia_operativa} onChange={value => setValue('numero_licencia_operativa', value)} required error={errors.numero_licencia_operativa} />
                    <Field label="Telefono de respaldo" value={form.telefono_respaldo} onChange={value => setValue('telefono_respaldo', value)} />
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-col gap-3 border-t pt-6" style={{ borderColor: '#EAEAEA' }}>
                <Notice type="error" message={error} />
                <Notice type="success" message={message} />

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 rounded-md px-6 py-3 text-sm font-bold cursor-pointer transition-all disabled:opacity-50 active:scale-[0.98]"
                  style={{ background: 'var(--tf-green)', color: '#FFFFFF' }}
                  onMouseEnter={e => { if (!loading) e.currentTarget.style.background = 'var(--tf-green-lt)' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'var(--tf-green)' }}
                >
                  {loading ? 'Creando registro...' : `Crear cuenta de ${role.title.toLowerCase()}`}
                  {!loading && <IconArrowRight />}
                </button>
              </div>

              {registeredEmail && !verified && (
                <div className="mt-6">
                  <VerificationPanel email={registeredEmail} onVerified={() => setVerified(true)} />
                </div>
              )}

              {verified && (
                <div className="mt-6 rounded-xl p-5 flex flex-col gap-4" style={{ background: '#EDF3EC', border: '1px solid #DCE8DA' }}>
                  <div>
                    <h3 className="font-semibold" style={{ color: '#346538' }}>Correo verificado</h3>
                    <p className="mt-1 text-sm" style={{ color: '#5F6663' }}>
                      Ya puedes iniciar sesion. Si eres operador o empresa, el administrador todavia debe aprobar tu solicitud.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="w-fit rounded-md px-5 py-2.5 text-sm font-semibold cursor-pointer"
                    style={{ background: 'var(--tf-green)', color: '#FFFFFF' }}
                  >
                    Ir a login
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      </section>
    </main>
  )
}
