import { useEffect, useState } from "react";
import AdminLayout from "../../components/AdminLayout";
import { listarIngresosPorTipoServicio } from "../../services/paymentServices";

export default function AdminIngresos() {
  const [data, setData] = useState({ resumen: [], detalle_servicios: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    listarIngresosPorTipoServicio()
      .then(setData)
      .catch((err) => setError(err.message || "No se pudieron cargar los ingresos."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout title="Ingresos por tipo de servicio">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        <header>
          <h1 className="text-2xl font-bold" style={{ color: "var(--tf-text)" }}>Ingresos generados</h1>
          <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>Totales netos considerando pagos y reembolsos.</p>
        </header>
        {error && <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "#fce8e6", color: "#a82216", border: "1px solid #fad4d0" }}>{error}</div>}
        {loading ? (
          <section className="rounded-2xl p-8" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>Cargando...</section>
        ) : (
          <>
            <section className="grid md:grid-cols-3 gap-4">
              {data.resumen?.map((item) => (
                <article key={item.tipo_servicio} className="rounded-2xl p-5" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
                  <p className="text-xs font-bold uppercase" style={{ color: "var(--tf-muted)" }}>{item.tipo_servicio}</p>
                  <p className="text-3xl font-bold mt-2" style={{ color: "var(--tf-green)" }}>Q{item.ingresos_netos.toFixed(2)}</p>
                  <p className="text-xs mt-2" style={{ color: "var(--tf-muted)" }}>Bruto Q{item.ingresos_brutos.toFixed(2)} - Reembolsos Q{item.reembolsos.toFixed(2)}</p>
                </article>
              ))}
            </section>
            <section className="rounded-2xl overflow-hidden" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
              <table className="w-full text-sm">
                <thead style={{ background: "var(--tf-bg)", color: "var(--tf-muted)" }}>
                  <tr><Th>Servicio</Th><Th>Zona</Th><Th>Total</Th></tr>
                </thead>
                <tbody>
                  {(data.detalle_servicios || []).map((item) => (
                    <tr key={`${item.servicio}-${item.zona}`} style={{ borderTop: "1px solid var(--tf-border)" }}>
                      <Td>{item.servicio}</Td><Td>{item.zona}</Td><Td>Q{item.total.toFixed(2)}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}
      </div>
    </AdminLayout>
  );
}

function Th({ children }) {
  return <th className="text-left px-4 py-3 text-[11px] uppercase tracking-wider">{children}</th>;
}

function Td({ children }) {
  return <td className="px-4 py-3" style={{ color: "var(--tf-text)" }}>{children || "-"}</td>;
}
