import { useEffect, useState } from 'react'
import AdminLayout from '../../components/AdminLayout'
import { getUsuarios, vetoUsuario, editUsuario } from '../../api/adminApi'

const ROL_COLORS = {
  CLIENTE:  { bg: '#dcfce7', text: '#15803d' },
  OPERADOR: { bg: '#e0f2fe', text: '#0369a1' },
  EMPRESA:  { bg: '#fef9c3', text: '#92400e' },
  ADMIN:    { bg: '#f3e8ff', text: '#6b21a8' },
}

function Badge({ text, bg, color }) {
  return (
    <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ background: bg, color }}>{text}</span>
  )
}

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center"
         style={{ background: 'rgba(0,0,0,0.45)' }}>
      <div className="w-full max-w-md rounded-2xl p-6 shadow-xl"
           style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)' }}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold" style={{ color: 'var(--tf-text)' }}>{title}</h2>
          <button onClick={onClose} className="cursor-pointer rounded-lg p-1 transition-colors"
                  style={{ background: 'none', border: 'none', color: 'var(--tf-muted)' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--tf-text)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--tf-muted)'}>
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

function Field({ label, type = 'text', value, onChange }) {
  return (
    <div>
      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--tf-muted)' }}>{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)}
             className="w-full px-3 py-2 rounded-lg text-sm outline-none"
             style={{ background: 'var(--tf-bg)', border: '1px solid var(--tf-border)', color: 'var(--tf-text)' }}
             onFocus={e => e.currentTarget.style.borderColor = 'var(--tf-green)'}
             onBlur={e  => e.currentTarget.style.borderColor = 'var(--tf-border)'} />
    </div>
  )
}

function Btn({ children, onClick, variant = 'primary', disabled }) {
  const styles = {
    primary:  { background: 'var(--tf-green)',  color: 'white',            border: 'none' },
    danger:   { background: '#fee2e2',           color: 'var(--tf-danger)', border: '1px solid #fecaca' },
    ghost:    { background: 'var(--tf-bg)',      color: 'var(--tf-muted)',  border: '1px solid var(--tf-border)' },
  }
  return (
    <button onClick={onClick} disabled={disabled}
            className="px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-all disabled:opacity-40"
            style={styles[variant]}>
      {children}
    </button>
  )
}

export default function AdminUsuarios() {
  const [usuarios,   setUsuarios]   = useState([])
  const [loading,    setLoading]    = useState(true)
  const [error,      setError]      = useState('')
  const [busqueda,   setBusqueda]   = useState('')
  const [filtroRol,  setFiltroRol]  = useState('todos')
  const [filtroState,setFiltroState]= useState('todos')

  const [vetoModal, setVetoModal]   = useState({ open: false, usuario: null, motivo: '' })
  const [editModal, setEditModal]   = useState({ open: false, usuario: null, form: {} })
  const [saving,    setSaving]      = useState(false)
  const [toast,     setToast]       = useState('')

  useEffect(() => {
    getUsuarios()
      .then(data => { setUsuarios(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(err  => { setError(err.message); setLoading(false) })
  }, [])

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const handleVeto = async () => {
    if (!vetoModal.motivo.trim()) return
    setSaving(true)
    try {
      await vetoUsuario(vetoModal.usuario.id, vetoModal.motivo)
      setUsuarios(prev => prev.map(u => u.id === vetoModal.usuario.id ? { ...u, is_active: false, vetado: true, motivo_veto: vetoModal.motivo } : u))
      setVetoModal({ open: false, usuario: null, motivo: '' })
      showToast('Usuario vetado correctamente.')
    } catch (e) { alert(e.message) }
    finally { setSaving(false) }
  }

  const openEdit = u => setEditModal({
    open: true,
    usuario: u,
    form: { nombre: u.nombre || '', apellido: u.apellido || '', email: u.email, telefono: u.telefono || '', rol: u.rol },
  })

  const handleEdit = async () => {
    setSaving(true)
    try {
      const updated = await editUsuario(editModal.usuario.id, editModal.form)
      setUsuarios(prev => prev.map(u => u.id === editModal.usuario.id ? { ...u, ...updated.usuario } : u))
      setEditModal({ open: false, usuario: null, form: {} })
      showToast('Usuario actualizado correctamente.')
    } catch (e) { alert(e.message) }
    finally { setSaving(false) }
  }

  const filtrados = usuarios.filter(u => {
    const q = busqueda.toLowerCase()
    const matchQ = `${u.nombre || ''} ${u.apellido || ''} ${u.email}`.toLowerCase().includes(q)
    const matchR  = filtroRol === 'todos'   || u.rol === filtroRol
    const vetado = Boolean(u.vetado || !u.is_active)
    const matchS  = filtroState === 'todos' || (filtroState === 'activo' ? !vetado : vetado)
    return matchQ && matchR && matchS
  })

  return (
    <AdminLayout title="Gestion de Usuarios">

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl text-sm font-medium shadow-lg"
             style={{ background: 'var(--tf-green)', color: 'white' }}>{toast}</div>
      )}

      {/* Filtros */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input type="text" placeholder="Buscar por nombre o correo..."
               value={busqueda} onChange={e => setBusqueda(e.target.value)}
               className="px-4 py-2 rounded-lg text-sm outline-none"
               style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)', color: 'var(--tf-text)', minWidth: 240 }}
               onFocus={e => e.currentTarget.style.borderColor = 'var(--tf-green)'}
               onBlur={e  => e.currentTarget.style.borderColor = 'var(--tf-border)'} />
        <select value={filtroRol} onChange={e => setFiltroRol(e.target.value)}
                className="px-4 py-2 rounded-lg text-sm outline-none cursor-pointer"
                style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)', color: 'var(--tf-text)' }}>
          <option value="todos">Todos los roles</option>
          <option value="CLIENTE">Clientes</option>
          <option value="OPERADOR">Operadores</option>
          <option value="EMPRESA">Empresas</option>
          <option value="ADMIN">Administradores</option>
        </select>
        <select value={filtroState} onChange={e => setFiltroState(e.target.value)}
                className="px-4 py-2 rounded-lg text-sm outline-none cursor-pointer"
                style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)', color: 'var(--tf-text)' }}>
          <option value="todos">Todos los estados</option>
          <option value="activo">Activos</option>
          <option value="vetado">Vetados</option>
        </select>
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
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="rounded-2xl overflow-hidden"
             style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)' }}>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--tf-border)' }}>
                {['Nombre', 'Correo', 'Rol', 'Estado', 'Acciones'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide"
                      style={{ color: 'var(--tf-muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtrados.length === 0 && (
                <tr><td colSpan={5} className="text-center py-14 text-sm" style={{ color: 'var(--tf-muted)' }}>
                  No se encontraron usuarios.
                </td></tr>
              )}
              {filtrados.map((u, i) => {
                const rc = ROL_COLORS[u.rol] || ROL_COLORS.CLIENTE
                return (
                  <tr key={u.id}
                      style={{ background: i % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.015)', borderBottom: '1px solid var(--tf-border)' }}>
                    <td className="px-5 py-3 font-medium" style={{ color: 'var(--tf-text)' }}>
                      {u.nombre ? `${u.nombre} ${u.apellido || ''}`.trim() : '—'}
                    </td>
                    <td className="px-5 py-3" style={{ color: 'var(--tf-muted)' }}>{u.email}</td>
                    <td className="px-5 py-3"><Badge text={u.rol} bg={rc.bg} color={rc.text} /></td>
                    <td className="px-5 py-3">
                      <Badge
                        text={u.vetado || !u.is_active ? 'Vetado' : 'Activo'}
                        bg={u.vetado || !u.is_active ? '#fee2e2' : '#dcfce7'}
                        color={u.vetado || !u.is_active ? '#b91c1c' : '#15803d'} />
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(u)}
                                className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all"
                                style={{ background: 'var(--tf-green-bg)', color: 'var(--tf-green)', border: '1px solid #bbf7d0' }}
                                onMouseEnter={e => e.currentTarget.style.background = '#bbf7d0'}
                                onMouseLeave={e => e.currentTarget.style.background = 'var(--tf-green-bg)'}>
                          Editar
                        </button>
                        {!u.vetado && u.is_active && (
                          <button onClick={() => setVetoModal({ open: true, usuario: u, motivo: '' })}
                                  className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all"
                                  style={{ background: '#fee2e2', color: 'var(--tf-danger)', border: '1px solid #fecaca' }}
                                  onMouseEnter={e => e.currentTarget.style.background = '#fecaca'}
                                  onMouseLeave={e => e.currentTarget.style.background = '#fee2e2'}>
                            Vetar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal veto */}
      {vetoModal.open && (
        <Modal title="Vetar usuario" onClose={() => setVetoModal({ open: false, usuario: null, motivo: '' })}>
          <p className="text-sm mb-4" style={{ color: 'var(--tf-muted)' }}>
            Vas a vetar a{' '}
            <strong style={{ color: 'var(--tf-text)' }}>
              {vetoModal.usuario?.nombre} {vetoModal.usuario?.apellido} ({vetoModal.usuario?.email})
            </strong>.
            El usuario recibira un correo con el motivo.
          </p>
          <div className="mb-5">
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--tf-muted)' }}>
              Motivo del veto *
            </label>
            <textarea rows={3} value={vetoModal.motivo}
                      onChange={e => setVetoModal(m => ({ ...m, motivo: e.target.value }))}
                      placeholder="Describe el motivo..."
                      className="w-full px-3 py-2 rounded-lg text-sm outline-none resize-none"
                      style={{ background: 'var(--tf-bg)', border: '1px solid var(--tf-border)', color: 'var(--tf-text)' }}
                      onFocus={e => e.currentTarget.style.borderColor = 'var(--tf-green)'}
                      onBlur={e  => e.currentTarget.style.borderColor = 'var(--tf-border)'} />
          </div>
          <div className="flex gap-3 justify-end">
            <Btn variant="ghost"  onClick={() => setVetoModal({ open: false, usuario: null, motivo: '' })}>Cancelar</Btn>
            <Btn variant="danger" onClick={handleVeto} disabled={!vetoModal.motivo.trim() || saving}>
              {saving ? 'Procesando...' : 'Confirmar veto'}
            </Btn>
          </div>
        </Modal>
      )}

      {/* Modal editar */}
      {editModal.open && (
        <Modal title="Editar usuario" onClose={() => setEditModal({ open: false, usuario: null, form: {} })}>
          <div className="flex flex-col gap-4 mb-5">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Nombre"   value={editModal.form.nombre}   onChange={v => setEditModal(m => ({ ...m, form: { ...m.form, nombre: v } }))} />
              <Field label="Apellido" value={editModal.form.apellido} onChange={v => setEditModal(m => ({ ...m, form: { ...m.form, apellido: v } }))} />
            </div>
            <Field label="Correo electronico" type="email" value={editModal.form.email}    onChange={v => setEditModal(m => ({ ...m, form: { ...m.form, email: v } }))} />
            <Field label="Telefono"           value={editModal.form.telefono} onChange={v => setEditModal(m => ({ ...m, form: { ...m.form, telefono: v } }))} />
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--tf-muted)' }}>Rol</label>
              <select value={editModal.form.rol}
                      onChange={e => setEditModal(m => ({ ...m, form: { ...m.form, rol: e.target.value } }))}
                      className="w-full px-3 py-2 rounded-lg text-sm outline-none cursor-pointer"
                      style={{ background: 'var(--tf-bg)', border: '1px solid var(--tf-border)', color: 'var(--tf-text)' }}>
                <option value="CLIENTE">Cliente</option>
                <option value="OPERADOR">Operador</option>
                <option value="EMPRESA">Empresa</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <Btn variant="ghost"   onClick={() => setEditModal({ open: false, usuario: null, form: {} })}>Cancelar</Btn>
            <Btn variant="primary" onClick={handleEdit} disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </Btn>
          </div>
        </Modal>
      )}

    </AdminLayout>
  )
}
