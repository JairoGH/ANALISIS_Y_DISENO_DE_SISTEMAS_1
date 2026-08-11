import { useEffect, useState } from "react";
import ClientLayout from "../../components/ClientLayout";
import { listarHistorialPagos } from "../../services/paymentServices";

function formatDate(value) {
  return new Intl.DateTimeFormat("es-GT", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export default function HistorialPagosPage() {
  const [pagos, setPagos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    listarHistorialPagos()
      .then((data) => setPagos(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message || "No se pudo cargar el historial."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ClientLayout title="Historial de pagos">
      <section className="max-w-6xl mx-auto rounded-2xl overflow-hidden" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
        <div className="p-6">
          <h1 className="text-2xl font-bold" style={{ color: "var(--tf-text)" }}>Pagos y reembolsos</h1>
          {error && <p className="text-sm mt-3" style={{ color: "#a82216" }}>{error}</p>}
        </div>
        {loading ? (
          <p className="p-6 text-sm" style={{ color: "var(--tf-muted)" }}>Cargando...</p>
        ) : pagos.length === 0 ? (
          <p className="p-6 text-sm" style={{ color: "var(--tf-muted)" }}>Aun no tienes movimientos.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead style={{ background: "var(--tf-bg)", color: "var(--tf-muted)" }}>
                <tr><Th>Fecha</Th><Th>Tipo</Th><Th>Estado</Th><Th>Servicio</Th><Th>Metodo</Th><Th>Monto</Th></tr>
              </thead>
              <tbody>
                {pagos.map((pago) => (
                  <tr key={pago.id} style={{ borderTop: "1px solid var(--tf-border)" }}>
                    <Td>{formatDate(pago.fecha_creacion)}</Td>
                    <Td>{pago.tipo}</Td>
                    <Td>{pago.estado}</Td>
                    <Td>{pago.reservacion_detalle?.servicio_nombre}</Td>
                    <Td>{pago.metodo_nombre}</Td>
                    <Td>Q{pago.monto}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </ClientLayout>
  );
}

function Th({ children }) {
  return <th className="text-left px-4 py-3 text-[11px] uppercase tracking-wider">{children}</th>;
}

function Td({ children }) {
  return <td className="px-4 py-3" style={{ color: "var(--tf-text)" }}>{children || "-"}</td>;
}
