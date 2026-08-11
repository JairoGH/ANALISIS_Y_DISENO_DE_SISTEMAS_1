import { useEffect, useState } from 'react'
import AdminLayout from '../../components/AdminLayout'
import { getCambiosPerfil, resolverCambio } from '../../api/adminApi'

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.45)' }}>
      <div className="w-full max-w-4xl rounded-2xl shadow-xl max-h-[92vh] overflow-hidden flex flex-col"
           style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)' }}>
        <div className="flex items-center justify-between px-6 py-4"
             style={{ borderBottom: '1px solid var(--tf-border)' }}>
          <h2 className="text-base font-semibold" style={{ color: 'var(--tf-text)' }}>{title}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--tf-muted)' }}>
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current stroke-2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  )
}

function DiffRow({ label, anterior, nuevo }) {
  const cambio = String(anterior || '') !== String(nuevo || '')
  const isMedia = String(label).toLowerCase().includes('fotografia')
  const renderValue = (value, color) => {
    if (!value) return <span style={{ color: 'var(--tf-muted)' }}>—</span>
    if (isMedia && typeof value === 'string') {
      return (
        <a href={value} target="_blank" rel="noreferrer" className="font-medium underline"
           style={{ color }}>
          Ver imagen
        </a>
      )
    }
    return <span style={{ color }}>{String(value)}</span>
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-[0.8fr_1fr_1fr] gap-3 p-3"
         style={{ borderBottom: '1px solid var(--tf-border)' }}>
      <p className="text-xs font-semibold uppercase" style={{ color: 'var(--tf-muted)' }}>{label}</p>
      <p className="text-sm break-words">{renderValue(anterior, cambio ? '#b91c1c' : 'var(--tf-muted)')}</p>
      <p className="text-sm font-medium break-words">{renderValue(nuevo, cambio ? '#15803d' : 'var(--tf-text)')}</p>
    </div>
  )
}

export default function AdminPerfiles() {
  const [cambios,  setCambios]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState('')
  const [detalle,  setDetalle]  = useState(null)
  const [saving,   setSaving]   = useState(false)
  const [toast,    setToast]    = useState({ msg: '' })
  const [filtro,   setFiltro]   = useState('todos')
  const [comentarioAdmin, setComentarioAdmin] = useState('')

  useEffect(() => {
    getCambiosPerfil()
      .then(data => { setCambios(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(err  => { setError(err.message); setLoading(false) })
  }, [])

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast({ msg: '' }), 3000) }

  const abrirDetalle = solicitud => {
    setDetalle(solicitud)
    setComentarioAdmin('')
  }

  const handleResolver = async (id, accion, solicitud = detalle) => {
    if (!solicitud) {
      showToast('Abre el detalle de la solicitud antes de resolverla.', 'error')
      return
    }
    if (accion === 'rechazar' && !comentarioAdmin.trim()) {
      showToast('Debes escribir el motivo del rechazo.', 'error')
      return
    }
    setSaving(true)
    try {
      const data = await resolverCambio(id, accion, { 
        comentario_admin: comentarioAdmin.trim(),
        tipo_usuario: solicitud.tipo_usuario
      })
      const solicitudActualizada = data.solicitud || { id, estado: accion === 'aceptar' ? 'ACEPTADO' : 'RECHAZADO' }
      setCambios(prev => prev.map(c => c.id === id ? { ...c, ...solicitudActualizada } : c))
      setDetalle(null)
      setComentarioAdmin('')
      showToast(accion === 'aceptar' ? 'Cambio aceptado. Se notifico al usuario.' : 'Cambio rechazado. Se notifico al usuario.')
    } catch (e) { showToast(e.message, 'error') }
    finally { setSaving(false) }
  }

  const filtrados = cambios.filter(c => filtro === 'todos' || c.tipo_usuario === filtro)

  const ESTADO_COLORS = {
    PENDIENTE: { bg: '#fef9c3', text: '#92400e' },
    ACEPTADO:  { bg: '#dcfce7', text: '#15803d' },
    RECHAZADO: { bg: '#fee2e2', text: '#b91c1c' },
  }

  return (
    <AdminLayout title="Cambios de Perfil">

      {toast.msg && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl text-sm font-medium shadow-lg"
             style={{ background: toast.type === 'error' ? '#fee2e2' : 'var(--tf-green)', color: toast.type === 'error' ? 'var(--tf-danger)' : 'white' }}>
          {toast.msg}
        </div>
      )}

      {/* Resumen */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Pendientes', count: cambios.filter(c => c.estado === 'PENDIENTE').length, bg: '#fef9c3', text: '#92400e' },
          { label: 'Aceptados',  count: cambios.filter(c => c.estado === 'ACEPTADO').length,  bg: '#dcfce7', text: '#15803d' },
          { label: 'Rechazados', count: cambios.filter(c => c.estado === 'RECHAZADO').length, bg: '#fee2e2', text: '#b91c1c' },
        ].map(({ label, count, bg, text }) => (
          <div key={label} className="rounded-xl p-5 text-center"
               style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)' }}>
            <p className="text-3xl font-bold" style={{ color: text }}>{count}</p>
            <p className="text-sm mt-1" style={{ color: 'var(--tf-muted)' }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {[['todos', 'Todos'], ['OPERADOR', 'Operadores'], ['EMPRESA', 'Empresas']].map(([key, label]) => (
          <button key={key} onClick={() => setFiltro(key)}
                  className="px-4 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition-all"
                  style={{
                    background: filtro === key ? 'var(--tf-green)' : 'var(--tf-surface)',
                    color:      filtro === key ? 'white'            : 'var(--tf-muted)',
                    border: '1px solid var(--tf-border)',
                  }}>
            {label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 rounded-full animate-spin"
               style={{ borderColor: 'var(--tf-border)', borderTopColor: 'var(--tf-green)' }} />
        </div>
      )}
      {error && (
        <div className="px-4 py-3 rounded-xl text-sm mb-4"
             style={{ background: '#fee2e2', color: 'var(--tf-danger)', border: '1px solid #fecaca' }}>
          {error} — Este modulo estara disponible cuando el backend implemente el endpoint.
        </div>
      )}

      {!loading && filtrados.length === 0 && !error && (
        <div className="text-center py-20 text-sm" style={{ color: 'var(--tf-muted)' }}>
          No hay solicitudes de cambio de perfil pendientes.
        </div>
      )}

      {!loading && !error && filtrados.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtrados.map(c => {
            const ec = ESTADO_COLORS[c.estado] || ESTADO_COLORS.PENDIENTE
            return (
              <div key={c.id} className="rounded-2xl p-5"
                   style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)' }}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="font-semibold" style={{ color: 'var(--tf-text)' }}>
                      {c.nombre_usuario || c.email || `ID ${c.usuario_id}`}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--tf-muted)' }}>
                      {c.tipo_usuario} — {c.fecha ? new Date(c.fecha).toLocaleDateString('es-GT') : '—'}
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-2 py-1 rounded-full"
                        style={{ background: ec.bg, color: ec.text }}>{c.estado}</span>
                </div>

                <p className="text-sm mb-4" style={{ color: 'var(--tf-muted)' }}>
                  Solicitud de cambio en: <strong style={{ color: 'var(--tf-text)' }}>{c.campos_modificados?.join(', ') || 'Informacion de perfil'}</strong>
                </p>

                <div className="flex gap-2">
                  <button onClick={() => abrirDetalle(c)}
                          className="flex-1 py-2 rounded-lg text-sm font-medium cursor-pointer transition-all"
                          style={{ background: 'var(--tf-green-bg)', color: 'var(--tf-green)', border: '1px solid #bbf7d0' }}>
                    Ver cambios
                  </button>
                  {c.estado === 'PENDIENTE' && (
                    <>
                      <button onClick={() => handleResolver(c.id, 'aceptar', c)} disabled={saving}
                              className="flex-1 py-2 rounded-lg text-sm font-medium cursor-pointer transition-all disabled:opacity-40"
                              style={{ background: '#dcfce7', color: '#15803d', border: '1px solid #bbf7d0' }}>
                        Aceptar
                      </button>
                      <button onClick={() => abrirDetalle(c)} disabled={saving}
                              className="flex-1 py-2 rounded-lg text-sm font-medium cursor-pointer transition-all disabled:opacity-40"
                              style={{ background: '#fee2e2', color: 'var(--tf-danger)', border: '1px solid #fecaca' }}>
                        Rechazar
                      </button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal detalle de cambios */}
      {detalle && (
        <Modal title={`Cambios solicitados — ${detalle.nombre_usuario || detalle.email}`} onClose={() => setDetalle(null)}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
            <div className="rounded-xl p-3" style={{ background: 'var(--tf-bg)', border: '1px solid var(--tf-border)' }}>
              <p className="text-[10px] font-bold uppercase" style={{ color: 'var(--tf-muted)' }}>Usuario</p>
              <p className="text-sm font-semibold mt-1" style={{ color: 'var(--tf-text)' }}>{detalle.email}</p>
            </div>
            <div className="rounded-xl p-3" style={{ background: 'var(--tf-bg)', border: '1px solid var(--tf-border)' }}>
              <p className="text-[10px] font-bold uppercase" style={{ color: 'var(--tf-muted)' }}>Tipo</p>
              <p className="text-sm font-semibold mt-1" style={{ color: 'var(--tf-text)' }}>{detalle.tipo_usuario}</p>
            </div>
            <div className="rounded-xl p-3" style={{ background: 'var(--tf-bg)', border: '1px solid var(--tf-border)' }}>
              <p className="text-[10px] font-bold uppercase" style={{ color: 'var(--tf-muted)' }}>Estado</p>
              <p className="text-sm font-semibold mt-1" style={{ color: 'var(--tf-text)' }}>{detalle.estado}</p>
            </div>
          </div>

          {detalle.motivo && (
            <div className="rounded-xl p-4 mb-5" style={{ background: 'var(--tf-bg)', border: '1px solid var(--tf-border)' }}>
              <p className="text-[10px] font-bold uppercase mb-1" style={{ color: 'var(--tf-muted)' }}>Motivo del operador</p>
              <p className="text-sm" style={{ color: 'var(--tf-text)' }}>{detalle.motivo}</p>
            </div>
          )}

          <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--tf-border)' }}>
            <div className="hidden md:grid md:grid-cols-[0.8fr_1fr_1fr] gap-3 p-3" style={{ background: 'var(--tf-bg)' }}>
              <p className="text-xs font-semibold uppercase" style={{ color: 'var(--tf-muted)' }}>Campo</p>
              <p className="text-xs font-semibold uppercase" style={{ color: '#b91c1c' }}>Anterior</p>
              <p className="text-xs font-semibold uppercase" style={{ color: '#15803d' }}>Nuevo</p>
            </div>
            {detalle.cambios && Object.entries(detalle.cambios).map(([campo, vals]) => (
              <DiffRow key={campo} label={campo} anterior={vals.anterior} nuevo={vals.nuevo} />
            ))}
          </div>

          {!detalle.cambios && (
            <p className="text-sm py-4 text-center" style={{ color: 'var(--tf-muted)' }}>
              No hay detalle de cambios disponible.
            </p>
          )}

          {detalle.estado === 'PENDIENTE' && (
            <label className="block mt-5">
              <span className="block text-[10px] font-bold uppercase mb-2" style={{ color: 'var(--tf-muted)' }}>
                Comentario para el usuario
              </span>
              <textarea
                value={comentarioAdmin}
                onChange={(e) => setComentarioAdmin(e.target.value)}
                rows={3}
                placeholder="Obligatorio si rechazas. Ejemplo: el NIT no coincide con los documentos enviados."
                className="w-full rounded-xl px-4 py-3 text-sm resize-none"
                style={{ background: 'var(--tf-bg)', border: '1px solid var(--tf-border)', color: 'var(--tf-text)' }}
              />
            </label>
          )}

          <div className="flex gap-3 mt-5 justify-end">
            {detalle.estado === 'PENDIENTE' && (
              <>
                <button onClick={() => handleResolver(detalle.id, 'rechazar')} disabled={saving}
                        className="px-4 py-2 rounded-lg text-sm font-medium cursor-pointer disabled:opacity-40"
                        style={{ background: '#fee2e2', color: 'var(--tf-danger)', border: '1px solid #fecaca' }}>
                  Rechazar
                </button>
                <button onClick={() => handleResolver(detalle.id, 'aceptar')} disabled={saving}
                        className="px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-40"
                        style={{ background: 'var(--tf-green)', color: 'white', border: 'none' }}>
                  {saving ? 'Guardando...' : 'Aceptar cambios'}
                </button>
              </>
            )}
            {detalle.estado !== 'PENDIENTE' && (
              <button onClick={() => setDetalle(null)}
                      className="px-4 py-2 rounded-lg text-sm font-medium cursor-pointer"
                      style={{ background: 'var(--tf-bg)', color: 'var(--tf-muted)', border: '1px solid var(--tf-border)' }}>
                Cerrar
              </button>
            )}
          </div>
        </Modal>
      )}

    </AdminLayout>
  )
}
