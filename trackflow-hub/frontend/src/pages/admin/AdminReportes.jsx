import { useEffect, useState } from 'react'
import AdminLayout from '../../components/AdminLayout'
import { getReportes, getResumenAdminReportes, cambiarEstadoReporte, sancionarUsuario, adminPdfUrl } from '../../api/adminApi'

const PDF_REPORTES = [
  ['completo', 'Reporte completo'],
  ['logs', 'Logs registros/vetos'],
  ['usuarios', 'Usuarios por tipo'],
  ['zonas', 'Zonas con envios'],
  ['servicios', 'Servicios usados'],
  ['ingresos', 'Ingresos'],
  ['reportes', 'Estados de reportes'],
  ['gastos', 'Mayor gasto'],
  ['envios', 'Historial envios'],
  ['transporte', 'Historial transporte'],
  ['destinos', 'Destinos frecuentes'],
  ['uso-clientes', 'Uso clientes'],
]

const PDF_DESCRIPCIONES = {
  completo: 'Resumen integral de usuarios, envios, ingresos y reportes.',
  logs: 'Registros, aprobaciones y usuarios vetados.',
  usuarios: 'Distribucion de usuarios por rol dentro de la plataforma.',
  zonas: 'Zonas con actividad de envios y cobertura.',
  servicios: 'Servicios mas usados por clientes y operadores.',
  ingresos: 'Totales financieros y movimientos relevantes.',
  reportes: 'Estado general de reportes y moderacion.',
  gastos: 'Clientes con mayor gasto acumulado.',
  envios: 'Historial administrativo de envios.',
  transporte: 'Historial de transporte y rutas.',
  destinos: 'Destinos frecuentes dentro del sistema.',
  'uso-clientes': 'Patrones de uso de clientes activos.',
}

const ESTADOS = {
  ENVIADO:     { label: 'Enviado',     bg: '#e0f2fe', text: '#0369a1' },
  EN_REVISION: { label: 'En revision', bg: '#fef9c3', text: '#92400e' },
  ACEPTADO:    { label: 'Aceptado',    bg: '#dcfce7', text: '#15803d' },
  RECHAZADO:   { label: 'Rechazado',   bg: '#fee2e2', text: '#b91c1c' },
}

function Badge({ estado }) {
  const e = ESTADOS[estado] || ESTADOS.ENVIADO
  return <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: e.bg, color: e.text }}>{e.label}</span>
}

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.45)' }}>
      <div className="w-full max-w-md rounded-2xl p-6 shadow-xl"
           style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)' }}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold" style={{ color: 'var(--tf-text)' }}>{title}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--tf-muted)' }}>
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

function PdfPreviewModal({ preview, onClose, onDownload, onPrint }) {
  if (!preview.open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5" style={{ background: 'rgba(0,0,0,0.58)' }}>
      <div className="w-full max-w-6xl h-[88vh] rounded-2xl shadow-xl flex flex-col overflow-hidden"
           style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)' }}>
        <div className="flex items-center justify-between gap-3 px-5 py-3"
             style={{ borderBottom: '1px solid var(--tf-border)' }}>
          <div>
            <h2 className="text-sm font-semibold" style={{ color: 'var(--tf-text)' }}>{preview.title}</h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--tf-muted)' }}>Previsualizacion PDF</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onDownload}
                    className="tf-button tf-button--primary">
              Descargar
            </button>
            <button onClick={onPrint}
                    className="tf-button">
              Imprimir
            </button>
            <button onClick={onClose}
                    className="tf-button tf-button--danger">
              Cerrar
            </button>
          </div>
        </div>
        {preview.loading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="w-8 h-8 border-2 rounded-full animate-spin"
                 style={{ borderColor: 'var(--tf-border)', borderTopColor: 'var(--tf-green)' }} />
          </div>
        ) : preview.error ? (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="max-w-lg rounded-2xl p-5 text-center"
                 style={{ background: '#fee2e2', color: 'var(--tf-danger)', border: '1px solid #fecaca' }}>
              <p className="text-sm font-semibold">No se pudo cargar el PDF.</p>
              <p className="text-xs mt-2">{preview.error}</p>
            </div>
          </div>
        ) : (
          <iframe
            id="admin-pdf-preview-frame"
            title={preview.title}
            src={preview.url}
            className="flex-1 w-full"
            style={{ border: 'none', background: 'white' }}
          />
        )}
      </div>
    </div>
  )
}

export default function AdminReportes() {
  const [reportes,     setReportes]     = useState([])
  const [loading,      setLoading]      = useState(true)
  const [error,        setError]        = useState('')
  const [filtro,       setFiltro]       = useState('todos')
  const [detalle,      setDetalle]      = useState(null)
  const [accionModal,  setAccionModal]  = useState({ open: false, reporte: null })
  const [saving,       setSaving]       = useState(false)
  const [toast,        setToast]        = useState({ msg: '' })
  const [resumen,      setResumen]      = useState(null)
  const [pdfPreview,   setPdfPreview]   = useState({ open: false, tipo: '', title: '', url: '', filename: '', loading: false, error: '' })

  useEffect(() => {
    Promise.allSettled([getReportes(), getResumenAdminReportes()])
      .then(([r, s]) => {
        if (r.status === 'fulfilled') setReportes(Array.isArray(r.value) ? r.value : [])
        else setError(r.reason.message)
        if (s.status === 'fulfilled') setResumen(s.value)
        setLoading(false)
      })
  }, [])

  useEffect(() => () => {
    if (pdfPreview.url) URL.revokeObjectURL(pdfPreview.url)
  }, [pdfPreview.url])

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast({ msg: '' }), 3000) }

  const handleCambioEstado = async (id, estado) => {
    setSaving(true)
    try {
      await cambiarEstadoReporte(id, estado)
      setReportes(prev => prev.map(r => r.id === id ? { ...r, estado } : r))
      setDetalle(null)
      showToast('Estado actualizado correctamente.')
    } catch (e) { showToast(e.message, 'error') }
    finally { setSaving(false) }
  }

  const handleSancion = async (userId, tipo) => {
    setSaving(true)
    try {
      await sancionarUsuario(userId, tipo, `Sancion aplicada desde reporte #${accionModal.reporte?.id}`)
      setAccionModal({ open: false, reporte: null })
      showToast(`Sancion aplicada: ${tipo}`)
    } catch (e) { showToast(e.message, 'error') }
    finally { setSaving(false) }
  }

  const obtenerPdf = async tipo => {
    const res = await fetch(adminPdfUrl(tipo), {
      headers: { Authorization: `Bearer ${localStorage.getItem('access')}` },
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      throw new Error(data.error || `Error ${res.status}`)
    }
    return res.blob()
  }

  const previsualizarPdf = async (tipo, label) => {
    if (pdfPreview.url) URL.revokeObjectURL(pdfPreview.url)
    setPdfPreview({ open: true, tipo, title: label, url: '', filename: `admin-${tipo}.pdf`, loading: true, error: '' })
    try {
      const blob = await obtenerPdf(tipo)
      const url = URL.createObjectURL(blob)
      setPdfPreview({ open: true, tipo, title: label, url, filename: `admin-${tipo}.pdf`, loading: false, error: '' })
    } catch (e) {
      setPdfPreview({ open: true, tipo, title: label, url: '', filename: `admin-${tipo}.pdf`, loading: false, error: e.message })
      showToast(e.message, 'error')
    }
  }

  const descargarPdf = async (tipo = pdfPreview.tipo) => {
    try {
      let url = pdfPreview.url
      let revoke = false
      if (!url || tipo !== pdfPreview.tipo) {
        const blob = await obtenerPdf(tipo)
        url = URL.createObjectURL(blob)
        revoke = true
      }
      const a = document.createElement('a')
      a.href = url
      a.download = `admin-${tipo}.pdf`
      a.click()
      if (revoke) URL.revokeObjectURL(url)
    } catch (e) {
      showToast(e.message, 'error')
    }
  }

  const imprimirPdf = () => {
    const frame = document.getElementById('admin-pdf-preview-frame')
    if (!frame?.contentWindow) {
      showToast('Abre primero la previsualizacion del PDF.', 'error')
      return
    }
    frame.contentWindow.focus()
    frame.contentWindow.print()
  }

  const cerrarPreview = () => {
    if (pdfPreview.url) URL.revokeObjectURL(pdfPreview.url)
    setPdfPreview({ open: false, tipo: '', title: '', url: '', filename: '', loading: false, error: '' })
  }

  const filtrados = reportes.filter(r => filtro === 'todos' || r.estado === filtro)

  const counts = Object.keys(ESTADOS).reduce((acc, k) => {
    acc[k] = reportes.filter(r => r.estado === k).length
    return acc
  }, {})

  return (
    <AdminLayout title="Gestion de Reportes">

      {toast.msg && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl text-sm font-medium shadow-lg"
             style={{ background: toast.type === 'error' ? '#fee2e2' : 'var(--tf-green)', color: toast.type === 'error' ? 'var(--tf-danger)' : 'white' }}>
          {toast.msg}
        </div>
      )}

      {/* Reportes PDF */}
      <div className="tf-panel p-5 mb-6">
        <div className="mb-5">
          <p className="text-[11px] uppercase tracking-wider font-black" style={{ color: 'var(--tf-green)' }}>
            Biblioteca PDF
          </p>
          <h2 className="text-xl font-black mt-1" style={{ color: 'var(--tf-text)' }}>
            Reportes administrativos
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--tf-muted)' }}>
            Abre una vista previa antes de descargar o imprimir.
          </p>
        </div>
        <div className="tf-report-grid">
          {PDF_REPORTES.map(([tipo, label]) => (
            <button key={tipo} onClick={() => previsualizarPdf(tipo, label)}
                    className="tf-report-card">
              <div className="flex items-start justify-between gap-3">
                <span className="tf-report-card__icon">
                  <PdfIcon />
                </span>
                <span className="tf-report-card__meta">Preview</span>
              </div>
              <h3 className="text-sm font-black mt-4" style={{ color: 'var(--tf-text)' }}>{label}</h3>
              <p className="text-xs leading-relaxed mt-1" style={{ color: 'var(--tf-muted)' }}>
                {PDF_DESCRIPCIONES[tipo] || 'Reporte administrativo disponible en PDF.'}
              </p>
            </button>
          ))}
        </div>
      </div>

      {resumen?.logs_registros_vetos && (
        <div className="rounded-2xl overflow-hidden mb-6"
             style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)' }}>
          <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--tf-border)' }}>
            <h2 className="text-sm font-semibold" style={{ color: 'var(--tf-text)' }}>Logs de registros y vetos</h2>
            <p className="text-xs mt-1" style={{ color: 'var(--tf-muted)' }}>
              Conteos requeridos por el enunciado y detalle de usuarios vetados.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 p-5">
            {Object.entries(resumen.logs_registros_vetos).map(([key, value]) => (
              <div key={key} className="rounded-xl p-3"
                   style={{ background: 'var(--tf-bg)', border: '1px solid var(--tf-border)' }}>
                <p className="text-xl font-bold" style={{ color: 'var(--tf-text)' }}>{value}</p>
                <p className="text-[11px] mt-1" style={{ color: 'var(--tf-muted)' }}>
                  {key.replaceAll('_', ' ')}
                </p>
              </div>
            ))}
          </div>
          {resumen.logs_vetos_detalle?.length > 0 && (
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderTop: '1px solid var(--tf-border)', borderBottom: '1px solid var(--tf-border)' }}>
                  {['Usuario', 'Rol', 'Motivo', 'Fecha registro'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold uppercase" style={{ color: 'var(--tf-muted)' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {resumen.logs_vetos_detalle.map((u, i) => (
                  <tr key={`${u.usuario}-${i}`} style={{ borderBottom: '1px solid var(--tf-border)' }}>
                    <td className="px-5 py-3" style={{ color: 'var(--tf-text)' }}>{u.usuario}</td>
                    <td className="px-5 py-3" style={{ color: 'var(--tf-muted)' }}>{u.rol}</td>
                    <td className="px-5 py-3" style={{ color: 'var(--tf-text)' }}>{u.motivo}</td>
                    <td className="px-5 py-3" style={{ color: 'var(--tf-muted)' }}>{u.fecha_registro ? new Date(u.fecha_registro).toLocaleDateString('es-GT') : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Resumen de estados */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {Object.entries(ESTADOS).map(([key, val]) => (
          <div key={key} className="rounded-xl p-4 text-center cursor-pointer transition-all"
               style={{ background: 'var(--tf-surface)', border: `2px solid ${filtro === key ? val.text : 'var(--tf-border)'}` }}
               onClick={() => setFiltro(filtro === key ? 'todos' : key)}>
            <p className="text-2xl font-bold" style={{ color: val.text }}>{counts[key] || 0}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--tf-muted)' }}>{val.label}</p>
          </div>
        ))}
      </div>

      {/* Filtro */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {[['todos', 'Todos'], ...Object.entries(ESTADOS).map(([k, v]) => [k, v.label])].map(([key, label]) => (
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
          {error} — Los reportes se mostraran cuando el endpoint este disponible en el backend.
        </div>
      )}

      {!loading && filtrados.length === 0 && !error && (
        <div className="text-center py-20 text-sm" style={{ color: 'var(--tf-muted)' }}>No hay reportes en esta categoria.</div>
      )}

      {!loading && !error && (
        <div className="rounded-2xl overflow-hidden"
             style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)' }}>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--tf-border)' }}>
                {['ID', 'Tipo', 'Reportante', 'Reportado', 'Fecha', 'Estado', 'Acciones'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide"
                      style={{ color: 'var(--tf-muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtrados.map((r, i) => (
                <tr key={r.id}
                    style={{ background: i % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.015)', borderBottom: '1px solid var(--tf-border)' }}>
                  <td className="px-5 py-3 font-mono text-xs" style={{ color: 'var(--tf-muted)' }}>#{r.id}</td>
                  <td className="px-5 py-3 text-sm" style={{ color: 'var(--tf-text)' }}>{r.tipo || '—'}</td>
                  <td className="px-5 py-3 text-sm" style={{ color: 'var(--tf-text)' }}>{r.reportante || '—'}</td>
                  <td className="px-5 py-3 text-sm" style={{ color: 'var(--tf-text)' }}>{r.reportado || '—'}</td>
                  <td className="px-5 py-3 text-xs" style={{ color: 'var(--tf-muted)' }}>{r.fecha ? new Date(r.fecha).toLocaleDateString('es-GT') : '—'}</td>
                  <td className="px-5 py-3"><Badge estado={r.estado} /></td>
                  <td className="px-5 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => setDetalle(r)}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
                              style={{ background: 'var(--tf-green-bg)', color: 'var(--tf-green)', border: '1px solid #bbf7d0' }}>
                        Ver
                      </button>
                      {r.estado === 'ENVIADO' && (
                        <button onClick={() => handleCambioEstado(r.id, 'EN_REVISION')}
                                className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
                                style={{ background: '#fef9c3', color: '#92400e', border: '1px solid #fde68a' }}>
                          Revisar
                        </button>
                      )}
                      {r.estado === 'EN_REVISION' && (
                        <>
                          <button onClick={() => { handleCambioEstado(r.id, 'ACEPTADO'); setAccionModal({ open: true, reporte: r }) }}
                                  className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
                                  style={{ background: '#dcfce7', color: '#15803d', border: '1px solid #bbf7d0' }}>
                            Aceptar
                          </button>
                          <button onClick={() => handleCambioEstado(r.id, 'RECHAZADO')}
                                  className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
                                  style={{ background: '#fee2e2', color: 'var(--tf-danger)', border: '1px solid #fecaca' }}>
                            Rechazar
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal detalle */}
      {detalle && (
        <Modal title={`Reporte #${detalle.id}`} onClose={() => setDetalle(null)}>
          <div className="flex flex-col gap-3 mb-5">
            {[
              ['Tipo', detalle.tipo],
              ['Reportante', detalle.reportante],
              ['Reportado',  detalle.reportado],
              ['Fecha',      detalle.fecha ? new Date(detalle.fecha).toLocaleString('es-GT') : '—'],
              ['Motivo',      detalle.motivo],
              ['Descripcion',detalle.descripcion],
            ].map(([label, val]) => (
              <div key={label}>
                <p className="text-xs" style={{ color: 'var(--tf-muted)' }}>{label}</p>
                <p className="text-sm" style={{ color: 'var(--tf-text)' }}>{val || '—'}</p>
              </div>
            ))}
            <div>
              <p className="text-xs mb-1" style={{ color: 'var(--tf-muted)' }}>Estado actual</p>
              <Badge estado={detalle.estado} />
            </div>
            {detalle.evidencia && (
              <div>
                <p className="text-xs" style={{ color: 'var(--tf-muted)' }}>Evidencia</p>
                <a href={detalle.evidencia} target="_blank" rel="noreferrer"
                   className="text-sm font-medium underline"
                   style={{ color: 'var(--tf-green)' }}>
                  Ver archivo adjunto
                </a>
              </div>
            )}
          </div>
          <div className="flex justify-end">
            <button onClick={() => setDetalle(null)}
                    className="px-4 py-2 rounded-lg text-sm font-medium cursor-pointer"
                    style={{ background: 'var(--tf-bg)', color: 'var(--tf-muted)', border: '1px solid var(--tf-border)' }}>
              Cerrar
            </button>
          </div>
        </Modal>
      )}

      {/* Modal sancion */}
      {accionModal.open && (
        <Modal title="Aplicar sancion al usuario reportado" onClose={() => setAccionModal({ open: false, reporte: null })}>
          <p className="text-sm mb-5" style={{ color: 'var(--tf-muted)' }}>
            Selecciona la accion a tomar contra el usuario reportado.
          </p>
          <div className="flex flex-col gap-3">
            {[
              { tipo: 'SUSPENSION_TEMPORAL', label: 'Suspension temporal', style: { background: '#fef9c3', color: '#92400e', border: '1px solid #fde68a' } },
              { tipo: 'VETO_PERMANENTE',     label: 'Veto permanente',     style: { background: '#fee2e2', color: 'var(--tf-danger)', border: '1px solid #fecaca' } },
            ].map(({ tipo, label, style }) => (
              <button key={tipo} onClick={() => handleSancion(accionModal.reporte?.reportado_id, tipo)}
                      disabled={saving}
                      className="w-full py-2.5 rounded-lg text-sm font-semibold cursor-pointer transition-all disabled:opacity-40"
                      style={style}>
                {label}
              </button>
            ))}
            <button onClick={() => setAccionModal({ open: false, reporte: null })}
                    className="w-full py-2.5 rounded-lg text-sm font-medium cursor-pointer"
                    style={{ background: 'var(--tf-bg)', color: 'var(--tf-muted)', border: '1px solid var(--tf-border)' }}>
              Sin sancion adicional
            </button>
          </div>
        </Modal>
      )}

      <PdfPreviewModal
        preview={pdfPreview}
        onClose={cerrarPreview}
        onDownload={() => descargarPdf(pdfPreview.tipo)}
        onPrint={imprimirPdf}
      />

    </AdminLayout>
  )
}

function PdfIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2">
      <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z" />
      <path d="M14 2v5h5" />
      <path d="M8 13h8" />
      <path d="M8 17h5" />
    </svg>
  )
}
