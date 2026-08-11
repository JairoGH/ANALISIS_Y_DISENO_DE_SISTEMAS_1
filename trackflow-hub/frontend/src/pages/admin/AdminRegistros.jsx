import { useEffect, useState } from 'react'
import AdminLayout from '../../components/AdminLayout'
import {
  getOperadoresPendientes, getEmpresasPendientes,
  aceptarOperador, rechazarOperador, agendarReunionEmpresa,
  aceptarEmpresa, rechazarEmpresa,
  crearAdmin,
} from '../../api/adminApi'

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center"
         style={{ background: 'rgba(0,0,0,0.45)' }}>
      <div className="w-full max-w-lg rounded-2xl p-6 shadow-xl max-h-screen overflow-y-auto"
           style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)' }}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold" style={{ color: 'var(--tf-text)' }}>{title}</h2>
          <button onClick={onClose} className="cursor-pointer rounded-lg p-1"
                  style={{ background: 'none', border: 'none', color: 'var(--tf-muted)' }}>
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current stroke-2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

function Field({ label, type = 'text', value, onChange, placeholder }) {
  return (
    <div>
      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--tf-muted)' }}>{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
             className="w-full px-3 py-2 rounded-lg text-sm outline-none"
             style={{ background: 'var(--tf-bg)', border: '1px solid var(--tf-border)', color: 'var(--tf-text)' }}
             onFocus={e => e.currentTarget.style.borderColor = 'var(--tf-green)'}
             onBlur={e  => e.currentTarget.style.borderColor = 'var(--tf-border)'} />
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div>
      <p className="text-xs" style={{ color: 'var(--tf-muted)' }}>{label}</p>
      <p className="text-sm font-medium" style={{ color: 'var(--tf-text)' }}>{value || '—'}</p>
    </div>
  )
}

function getMediaUrl(path) {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path
  return path.startsWith('/') ? path : `/${path}`
}

export default function AdminRegistros() {
  const [tab, setTab]               = useState('operadores')
  const [operadores, setOperadores] = useState([])
  const [empresas,   setEmpresas]   = useState([])
  const [loading,    setLoading]    = useState(true)
  const [toast,      setToast]      = useState({ msg: '', type: 'success' })

  const [reunionModal, setReunionModal] = useState({ open: false, empresa: null, fecha: '', hora: '', enlace: '' })
  const [adminModal,   setAdminModal]   = useState({ open: false, form: { nombre: '', apellido: '', email: '', telefono: '', password: '', confirm_password: '', basicUser: '', basicPass: '' } })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setLoading(true)
    Promise.allSettled([getOperadoresPendientes(), getEmpresasPendientes()])
      .then(([o, e]) => {
        if (o.status === 'fulfilled') setOperadores(Array.isArray(o.value) ? o.value : [])
        if (e.status === 'fulfilled') setEmpresas(Array.isArray(e.value) ? e.value : [])
        setLoading(false)
      })
  }, [])

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast({ msg: '' }), 3500) }

  const handleAceptar = async id => {
    try {
      await aceptarOperador(id)
      setOperadores(prev => prev.filter(o => o.id !== id))
      showToast('Operador aceptado. Se envio contrasena temporal por correo.')
    } catch (e) { showToast(e.message, 'error') }
  }

  const handleRechazar = async id => {
    try {
      await rechazarOperador(id)
      setOperadores(prev => prev.filter(o => o.id !== id))
      showToast('Operador rechazado. Se notifico al usuario.')
    } catch (e) { showToast(e.message, 'error') }
  }

  const handleAceptarEmpresa = async id => {
    try {
      await aceptarEmpresa(id)
      setEmpresas(prev => prev.filter(e => e.id !== id))
      showToast('Empresa aceptada. Se enviaron credenciales por correo.')
    } catch (e) { showToast(e.message, 'error') }
  }

  const handleRechazarEmpresa = async id => {
    try {
      await rechazarEmpresa(id)
      setEmpresas(prev => prev.filter(e => e.id !== id))
      showToast('Empresa rechazada. Se notifico por correo.')
    } catch (e) { showToast(e.message, 'error') }
  }

  const handleReunion = async () => {
    const { empresa, fecha, hora, enlace } = reunionModal
    if (!fecha || !hora || !enlace) return
    setSaving(true)
    try {
      const data = await agendarReunionEmpresa(empresa.id, { fecha, hora, enlace })
      setEmpresas(prev => prev.map(e => e.id === empresa.id ? { ...e, ...(data.empresa || {}), reunion_agendada: true } : e))
      setReunionModal({ open: false, empresa: null, fecha: '', hora: '', enlace: '' })
      showToast('Reunion agendada. Se envio la informacion por correo.')
    } catch (e) { showToast(e.message, 'error') }
    finally { setSaving(false) }
  }

  const handleCrearAdmin = async () => {
    const { basicUser, basicPass, ...payload } = adminModal.form
    if (!basicUser || !basicPass) { showToast('Debes proporcionar credenciales de Basic Auth.', 'error'); return }
    const basicToken = btoa(`${basicUser}:${basicPass}`)
    setSaving(true)
    try {
      await crearAdmin(payload, basicToken)
      setAdminModal({ open: false, form: { nombre: '', apellido: '', email: '', telefono: '', password: '', confirm_password: '', basicUser: '', basicPass: '' } })
      showToast('Administrador creado exitosamente.')
    } catch (e) { showToast(e.message, 'error') }
    finally { setSaving(false) }
  }

  const lista = tab === 'operadores' ? operadores : empresas

  return (
    <AdminLayout title="Solicitudes de Registro">

      {toast.msg && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl text-sm font-medium shadow-lg"
             style={{ background: toast.type === 'error' ? '#fee2e2' : 'var(--tf-green)', color: toast.type === 'error' ? 'var(--tf-danger)' : 'white' }}>
          {toast.msg}
        </div>
      )}

      {/* Header con boton crear admin */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-1 p-1 rounded-xl"
             style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)' }}>
          {['operadores', 'empresas'].map(t => (
            <button key={t} onClick={() => setTab(t)}
                    className="px-5 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer capitalize"
                    style={{ background: tab === t ? 'var(--tf-green)' : 'transparent', color: tab === t ? 'white' : 'var(--tf-muted)' }}>
              {t === 'operadores' ? 'Operadores logisticos' : 'Empresas de transporte'}
            </button>
          ))}
        </div>
        <button onClick={() => setAdminModal(m => ({ ...m, open: true }))}
                className="px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-all"
                style={{ background: 'var(--tf-green)', color: 'white', border: 'none' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--tf-green-lt)'}
                onMouseLeave={e => e.currentTarget.style.background = 'var(--tf-green)'}>
          + Nuevo administrador
        </button>
      </div>

      {loading && (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 rounded-full animate-spin"
               style={{ borderColor: 'var(--tf-border)', borderTopColor: 'var(--tf-green)' }} />
        </div>
      )}

      {!loading && lista.length === 0 && (
        <div className="text-center py-20 text-sm" style={{ color: 'var(--tf-muted)' }}>
          No hay solicitudes pendientes en esta seccion.
        </div>
      )}

      {!loading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {lista.map(item => (
            <div key={item.id} className="rounded-2xl p-5"
                 style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>

              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="font-semibold" style={{ color: 'var(--tf-text)' }}>
                    {tab === 'operadores'
                      ? `${item.nombre || ''} ${item.apellido || ''}`.trim() || '—'
                      : item.nombre_empresa || '—'}
                  </p>
                  <p className="text-sm mt-0.5" style={{ color: 'var(--tf-muted)' }}>{item.correo || item.email}</p>
                </div>
                <span className="text-xs font-semibold px-2 py-1 rounded-full"
                      style={{ background: '#fef9c3', color: '#92400e' }}>Pendiente</span>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                {tab === 'operadores' ? (
                  <>
                    <InfoRow label="DPI / CUI"    value={item.dpi_cui || item.dpi} />
                    <InfoRow label="Telefono"     value={item.telefono} />
                    <InfoRow label="Zona"         value={item.zona_operacion} />
                    <InfoRow label="Genero"       value={item.genero} />
                  </>
                ) : (
                  <>
                    <InfoRow label="NIT"          value={item.nit} />
                    <InfoRow label="Telefono"     value={item.telefono} />
                    <InfoRow label="Licencia"     value={item.numero_licencia_operativa || item.licencia_operativa} />
                    {item.reunion_agendada && (
                      <InfoRow label="Cita" value={`${item.reunion_fecha || ''} ${item.reunion_hora || ''}`.trim() || 'Agendada'} />
                    )}
                  </>
                )}
              </div>

              {tab === 'operadores' && (
                <div className="mb-4">
                  <p className="text-xs font-medium mb-2" style={{ color: 'var(--tf-muted)' }}>Fotografia</p>
                  {item.fotografia_url || item.fotografia ? (
                    <a
                      href={getMediaUrl(item.fotografia_url || item.fotografia)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-3 rounded-xl p-2 transition-all"
                      style={{ background: 'var(--tf-bg)', border: '1px solid var(--tf-border)', color: 'var(--tf-text)' }}
                    >
                      <img
                        src={getMediaUrl(item.fotografia_url || item.fotografia)}
                        alt={`Fotografia de ${item.nombre || 'operador'}`}
                        className="h-16 w-16 rounded-lg object-cover"
                        style={{ border: '1px solid var(--tf-border)' }}
                      />
                      <span className="text-sm font-medium">Ver fotografia del operador</span>
                    </a>
                  ) : (
                    <p className="text-sm" style={{ color: 'var(--tf-muted)' }}>No hay fotografia registrada.</p>
                  )}
                </div>
              )}

              {tab === 'operadores' ? (
                <div className="flex gap-2">
                  <button onClick={() => handleAceptar(item.id)}
                          className="flex-1 py-2 rounded-lg text-sm font-medium cursor-pointer transition-all"
                          style={{ background: '#dcfce7', color: '#15803d', border: '1px solid #bbf7d0' }}
                          onMouseEnter={e => e.currentTarget.style.background = '#bbf7d0'}
                          onMouseLeave={e => e.currentTarget.style.background = '#dcfce7'}>
                    Aceptar
                  </button>
                  <button onClick={() => handleRechazar(item.id)}
                          className="flex-1 py-2 rounded-lg text-sm font-medium cursor-pointer transition-all"
                          style={{ background: '#fee2e2', color: 'var(--tf-danger)', border: '1px solid #fecaca' }}
                          onMouseEnter={e => e.currentTarget.style.background = '#fecaca'}
                          onMouseLeave={e => e.currentTarget.style.background = '#fee2e2'}>
                    Rechazar
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  <button onClick={() => handleAceptarEmpresa(item.id)}
                          className="py-2 rounded-lg text-sm font-medium cursor-pointer transition-all"
                          style={{ background: '#dcfce7', color: '#15803d', border: '1px solid #bbf7d0' }}>
                    Aprobar
                  </button>
                  <button onClick={() => handleRechazarEmpresa(item.id)}
                          className="py-2 rounded-lg text-sm font-medium cursor-pointer transition-all"
                          style={{ background: '#fee2e2', color: 'var(--tf-danger)', border: '1px solid #fecaca' }}>
                    Rechazar
                  </button>
                  <button
                    onClick={() => setReunionModal({ open: true, empresa: item, fecha: '', hora: '', enlace: item.reunion_enlace || 'https://meet.google.com/ayd-trackflow-demo' })}
                    disabled={item.reunion_agendada}
                    className="py-2 rounded-lg text-sm font-medium cursor-pointer transition-all disabled:opacity-40"
                    style={{ background: '#e0f2fe', color: 'var(--tf-teal)', border: '1px solid #bae6fd' }}>
                    {item.reunion_agendada ? 'Cita lista' : 'Agendar cita'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal reunion */}
      {reunionModal.open && (
        <Modal title="Agendar reunion virtual" onClose={() => setReunionModal({ open: false, empresa: null, fecha: '', hora: '', enlace: '' })}>
          <p className="text-sm mb-5" style={{ color: 'var(--tf-muted)' }}>
            Con <strong style={{ color: 'var(--tf-text)' }}>{reunionModal.empresa?.nombre_empresa}</strong>.
            Se enviara la informacion por correo electronico.
          </p>
          <div className="flex flex-col gap-4 mb-5">
            <Field label="Fecha" type="date" value={reunionModal.fecha} onChange={v => setReunionModal(m => ({ ...m, fecha: v }))} />
            <Field label="Hora"  type="time" value={reunionModal.hora}  onChange={v => setReunionModal(m => ({ ...m, hora: v }))} />
            <Field label="Enlace de reunion (Meet / Zoom)" type="url" placeholder="https://meet.google.com/..."
                   value={reunionModal.enlace} onChange={v => setReunionModal(m => ({ ...m, enlace: v }))} />
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setReunionModal({ open: false, empresa: null, fecha: '', hora: '', enlace: '' })}
                    className="px-4 py-2 rounded-lg text-sm font-medium cursor-pointer"
                    style={{ background: 'var(--tf-bg)', color: 'var(--tf-muted)', border: '1px solid var(--tf-border)' }}>
              Cancelar
            </button>
            <button onClick={handleReunion} disabled={!reunionModal.fecha || !reunionModal.hora || !reunionModal.enlace || saving}
                    className="px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-40"
                    style={{ background: 'var(--tf-green)', color: 'white', border: 'none' }}>
              {saving ? 'Enviando...' : 'Enviar invitacion'}
            </button>
          </div>
        </Modal>
      )}

      {/* Modal crear admin */}
      {adminModal.open && (
        <Modal title="Crear nuevo administrador" onClose={() => setAdminModal(m => ({ ...m, open: false }))}>
          <div className="flex flex-col gap-4 mb-5">
            <div className="p-3 rounded-xl text-xs" style={{ background: '#fef9c3', color: '#92400e' }}>
              Esta accion requiere credenciales de administrador activo (Basic Auth) para autorizar la creacion.
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Tu usuario (email admin)" value={adminModal.form.basicUser}
                     onChange={v => setAdminModal(m => ({ ...m, form: { ...m.form, basicUser: v } }))} />
              <Field label="Tu contrasena" type="password" value={adminModal.form.basicPass}
                     onChange={v => setAdminModal(m => ({ ...m, form: { ...m.form, basicPass: v } }))} />
            </div>
            <hr style={{ borderColor: 'var(--tf-border)' }} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Nombre" value={adminModal.form.nombre}
                     onChange={v => setAdminModal(m => ({ ...m, form: { ...m.form, nombre: v } }))} />
              <Field label="Apellido" value={adminModal.form.apellido}
                     onChange={v => setAdminModal(m => ({ ...m, form: { ...m.form, apellido: v } }))} />
            </div>
            <Field label="Correo electronico" type="email" value={adminModal.form.email}
                   onChange={v => setAdminModal(m => ({ ...m, form: { ...m.form, email: v } }))} />
            <Field label="Telefono" value={adminModal.form.telefono}
                   onChange={v => setAdminModal(m => ({ ...m, form: { ...m.form, telefono: v } }))} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Contrasena" type="password" value={adminModal.form.password}
                     onChange={v => setAdminModal(m => ({ ...m, form: { ...m.form, password: v } }))} />
              <Field label="Confirmar contrasena" type="password" value={adminModal.form.confirm_password}
                     onChange={v => setAdminModal(m => ({ ...m, form: { ...m.form, confirm_password: v } }))} />
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setAdminModal(m => ({ ...m, open: false }))}
                    className="px-4 py-2 rounded-lg text-sm font-medium cursor-pointer"
                    style={{ background: 'var(--tf-bg)', color: 'var(--tf-muted)', border: '1px solid var(--tf-border)' }}>
              Cancelar
            </button>
            <button onClick={handleCrearAdmin} disabled={saving}
                    className="px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-40"
                    style={{ background: 'var(--tf-green)', color: 'white', border: 'none' }}>
              {saving ? 'Creando...' : 'Crear administrador'}
            </button>
          </div>
        </Modal>
      )}

    </AdminLayout>
  )
}
