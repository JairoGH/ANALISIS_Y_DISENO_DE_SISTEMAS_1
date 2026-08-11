import { useEffect, useState } from 'react'
import AdminLayout from '../../components/AdminLayout'
import { getInformacionAdmin } from '../../api/adminApi'

function Badge({ children }) {
  return (
    <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ background: '#e0f2fe', color: '#0369a1' }}>
      {children}
    </span>
  )
}

function Section({ title, subtitle, columns, rows, renderRow }) {
  return (
    <section className="rounded-2xl overflow-hidden mb-7"
             style={{ background: 'var(--tf-surface)', border: '1px solid var(--tf-border)' }}>
      <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--tf-border)' }}>
        <h2 className="text-sm font-semibold" style={{ color: 'var(--tf-text)' }}>{title}</h2>
        <p className="text-xs mt-1" style={{ color: 'var(--tf-muted)' }}>{subtitle}</p>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr style={{ borderBottom: '1px solid var(--tf-border)' }}>
            {columns.map(col => (
              <th key={col} className="text-left px-5 py-3 text-xs font-semibold uppercase"
                  style={{ color: 'var(--tf-muted)' }}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="text-center py-12" style={{ color: 'var(--tf-muted)' }}>
                No hay datos registrados.
              </td>
            </tr>
          )}
          {rows.map((row, index) => renderRow(row, index))}
        </tbody>
      </table>
    </section>
  )
}

export default function AdminInformacion() {
  const [data, setData] = useState({ servicios_envio: [], envios: [], servicios_transporte: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getInformacionAdmin()
      .then(res => { setData(res); setLoading(false) })
      .catch(err => { setError(err.message); setLoading(false) })
  }, [])

  return (
    <AdminLayout title="Visualizacion de Informacion">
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
        <>
          <Section
            title="Servicios de envio"
            subtitle="Ordenados por zona geografica y operador."
            columns={['Servicio', 'Zona', 'Operador', 'Capacidad', 'Precio', 'Estado']}
            rows={data.servicios_envio || []}
            renderRow={(s, i) => (
              <tr key={s.id} style={{ background: i % 2 ? 'rgba(0,0,0,0.015)' : 'transparent', borderBottom: '1px solid var(--tf-border)' }}>
                <td className="px-5 py-3 font-medium" style={{ color: 'var(--tf-text)' }}>{s.nombre}</td>
                <td className="px-5 py-3"><Badge>{s.zona}</Badge></td>
                <td className="px-5 py-3" style={{ color: 'var(--tf-muted)' }}>{s.operador}</td>
                <td className="px-5 py-3" style={{ color: 'var(--tf-muted)' }}>{s.capacidad_carga_kg} kg</td>
                <td className="px-5 py-3" style={{ color: 'var(--tf-text)' }}>Q{s.precio}</td>
                <td className="px-5 py-3" style={{ color: 'var(--tf-muted)' }}>{s.estado}</td>
              </tr>
            )}
          />

          <Section
            title="Envios registrados"
            subtitle="Ordenados por destino y operador."
            columns={['Servicio', 'Cliente', 'Operador', 'Destino', 'Fecha', 'Estado']}
            rows={data.envios || []}
            renderRow={(e, i) => (
              <tr key={e.id} style={{ background: i % 2 ? 'rgba(0,0,0,0.015)' : 'transparent', borderBottom: '1px solid var(--tf-border)' }}>
                <td className="px-5 py-3 font-medium" style={{ color: 'var(--tf-text)' }}>{e.servicio}</td>
                <td className="px-5 py-3" style={{ color: 'var(--tf-muted)' }}>{e.cliente}</td>
                <td className="px-5 py-3" style={{ color: 'var(--tf-muted)' }}>{e.operador}</td>
                <td className="px-5 py-3" style={{ color: 'var(--tf-text)' }}>{e.destino}</td>
                <td className="px-5 py-3" style={{ color: 'var(--tf-muted)' }}>{e.fecha_inicio ? new Date(e.fecha_inicio).toLocaleDateString('es-GT') : '—'}</td>
                <td className="px-5 py-3" style={{ color: 'var(--tf-muted)' }}>{e.estado}</td>
              </tr>
            )}
          />

          <Section
            title="Servicios de transporte"
            subtitle="Rutas registradas por empresa de transporte."
            columns={['Empresa', 'Origen', 'Destino', 'Salida', 'Precio', 'Estado']}
            rows={data.servicios_transporte || []}
            renderRow={(r, i) => (
              <tr key={r.id} style={{ background: i % 2 ? 'rgba(0,0,0,0.015)' : 'transparent', borderBottom: '1px solid var(--tf-border)' }}>
                <td className="px-5 py-3 font-medium" style={{ color: 'var(--tf-text)' }}>{r.empresa}</td>
                <td className="px-5 py-3" style={{ color: 'var(--tf-muted)' }}>{r.origen}</td>
                <td className="px-5 py-3" style={{ color: 'var(--tf-text)' }}>{r.destino}</td>
                <td className="px-5 py-3" style={{ color: 'var(--tf-muted)' }}>{r.fecha_hora_salida ? new Date(r.fecha_hora_salida).toLocaleDateString('es-GT') : '—'}</td>
                <td className="px-5 py-3" style={{ color: 'var(--tf-text)' }}>Q{r.precio}</td>
                <td className="px-5 py-3" style={{ color: 'var(--tf-muted)' }}>{r.estado}</td>
              </tr>
            )}
          />
        </>
      )}
    </AdminLayout>
  )
}
