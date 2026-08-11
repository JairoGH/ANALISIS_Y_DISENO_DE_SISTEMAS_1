import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ClientLayout from "../../components/ClientLayout";
import { obtenerReservacionCliente } from "../../services/clientService";
import { listarMetodosPago, procesarCheckout } from "../../services/paymentServices";

function formatDate(value) {
  return new Intl.DateTimeFormat("es-GT", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export default function CheckoutPage() {
  const { reservacionId } = useParams();
  const navigate = useNavigate();
  const [reservacion, setReservacion] = useState(null);
  const [metodos, setMetodos] = useState([]);
  const [metodoPago, setMetodoPago] = useState("");
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargar() {
      setLoading(true);
      setError("");
      try {
        const [reserva, pagos] = await Promise.all([obtenerReservacionCliente(reservacionId), listarMetodosPago()]);
        setReservacion(reserva);
        setMetodos(pagos);
        setMetodoPago(pagos[0]?.id || "");
      } catch (err) {
        setError(err.message || "No se pudo cargar el checkout.");
      } finally {
        setLoading(false);
      }
    }
    cargar();
  }, [reservacionId]);

  const metodoSeleccionado = useMemo(() => metodos.find((item) => Number(item.id) === Number(metodoPago)), [metodos, metodoPago]);

  const pagar = async () => {
    if (!metodoPago) {
      setError("Selecciona un metodo de pago.");
      return;
    }
    setPaying(true);
    setError("");
    try {
      const data = await procesarCheckout({ reservacion: Number(reservacionId), metodo_pago: Number(metodoPago) });
      sessionStorage.setItem("ultima_compra", JSON.stringify(data));
      navigate(`/cliente/checkout/${reservacionId}/confirmacion`);
    } catch (err) {
      setError(err.message || "No se pudo procesar el pago.");
    } finally {
      setPaying(false);
    }
  };

  return (
    <ClientLayout title="Checkout">
      <div className="max-w-5xl mx-auto grid lg:grid-cols-[1.1fr_0.9fr] gap-6">
        {loading ? (
          <section className="rounded-2xl p-8" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>Cargando...</section>
        ) : reservacion ? (
          <>
            <section className="rounded-2xl p-6" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
              <h1 className="text-xl font-bold" style={{ color: "var(--tf-text)" }}>Resumen de compra</h1>
              <div className="grid gap-3 mt-5">
                <Info label="Servicio" value={reservacion.servicio_nombre} />
                <Info label="Inicio" value={formatDate(reservacion.fecha_inicio)} />
                <Info label="Destino" value={reservacion.direccion_destino} />
                <Info label="Estado" value={reservacion.estado} />
              </div>
            </section>
            <section className="rounded-2xl p-6" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
              <h2 className="text-xl font-bold" style={{ color: "var(--tf-text)" }}>Metodo de pago</h2>
              {error && <div className="rounded-xl px-4 py-3 text-sm mt-4" style={{ background: "#fce8e6", color: "#a82216", border: "1px solid #fad4d0" }}>{error}</div>}
              {metodos.length === 0 ? (
                <div className="mt-5">
                  <p className="text-sm" style={{ color: "var(--tf-muted)" }}>Registra un metodo antes de pagar.</p>
                  <button onClick={() => navigate("/cliente/metodos-pago")} className="px-4 py-2.5 rounded-xl text-xs font-bold text-white mt-4" style={{ background: "var(--tf-green)", border: "none" }}>Ir a metodos</button>
                </div>
              ) : (
                <>
                  <select value={metodoPago} onChange={(e) => setMetodoPago(e.target.value)} className="input-like mt-5">
                    {metodos.map((metodo) => <option key={metodo.id} value={metodo.id}>{metodo.nombre} - saldo Q{metodo.saldo}</option>)}
                  </select>
                  <div className="rounded-xl p-4 mt-4" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
                    <Info label="Total" value={`Q${reservacion.precio}`} accent />
                    <Info label="Saldo disponible" value={`Q${metodoSeleccionado?.saldo || "0.00"}`} />
                  </div>
                  <button onClick={pagar} disabled={paying || reservacion.estado === "CONFIRMADO"} className="w-full px-5 py-3 rounded-xl text-xs font-bold text-white mt-5 disabled:opacity-60" style={{ background: "var(--tf-green)", border: "none" }}>
                    {paying ? "Procesando..." : reservacion.estado === "CONFIRMADO" ? "Ya confirmado" : "Pagar y confirmar"}
                  </button>
                </>
              )}
            </section>
          </>
        ) : null}
      </div>
    </ClientLayout>
  );
}

function Info({ label, value, accent }) {
  return <div><p className="text-[10px] uppercase font-bold" style={{ color: "var(--tf-muted)" }}>{label}</p><p className="text-sm font-bold mt-0.5" style={{ color: accent ? "var(--tf-green)" : "var(--tf-text)" }}>{value || "-"}</p></div>;
}
