import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import ClientLayout from "../../components/ClientLayout";
import { listarCarrito, limpiarCarrito } from "../../services/clientService";
import { listarMetodosPago, procesarCheckout } from "../../services/paymentServices";

function TipoBadge({ tipo }) {
  const [bg, text] = tipo === "ENVIO" ? ["#dcfce7", "#15803d"] : ["#e0f2fe", "#0369a1"];
  return (
    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: bg, color: text }}>
      {tipo}
    </span>
  );
}

export default function CheckoutCarritoPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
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
        const [carrito, pagos] = await Promise.all([listarCarrito(), listarMetodosPago()]);
        setItems(carrito.items || []);
        setTotal(carrito.total || 0);
        setMetodos(pagos);
        setMetodoPago(pagos[0]?.id || "");
      } catch (err) {
        setError(err.message || "No se pudo cargar el carrito.");
      } finally {
        setLoading(false);
      }
    }
    cargar();
  }, []);

  const metodoSeleccionado = useMemo(
    () => metodos.find((m) => Number(m.id) === Number(metodoPago)),
    [metodos, metodoPago]
  );

  const saldoSuficiente = metodoSeleccionado
    ? Number(metodoSeleccionado.saldo) >= Number(total)
    : false;

  const pagar = async () => {
    if (!metodoPago) { setError("Selecciona un metodo de pago."); return; }
    if (!saldoSuficiente) { setError("Saldo insuficiente en el metodo de pago seleccionado."); return; }
    if (items.length === 0) { setError("El carrito esta vacio."); return; }

    setPaying(true);
    setError("");
    try {
      for (const item of items) {
        const body = { metodo_pago: Number(metodoPago) };
        if (item.tipo === "ENVIO" && item.servicio_envio) {
          body.servicio_envio = item.servicio_envio;
        }
        if (item.tipo === "TRANSPORTE" && item.ruta) {
          body.ruta = item.ruta;
        }
        await procesarCheckout(body);
      }

      await limpiarCarrito();
      sessionStorage.setItem("checkout_carrito_completado", "true");
      navigate("/cliente/checkout-carrito/confirmacion");
    } catch (err) {
      setError(err.message || "No se pudo procesar el pago.");
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <ClientLayout title="Checkout">
        <div className="flex items-center justify-center h-52">
          <div className="w-9 h-9 border-2 rounded-full animate-spin" style={{ borderColor: "var(--tf-border)", borderTopColor: "var(--tf-green)" }} />
        </div>
      </ClientLayout>
    );
  }

  return (
    <ClientLayout title="Checkout">
      <div className="max-w-5xl mx-auto flex flex-col gap-6">
        <button
          onClick={() => navigate(-1)}
          className="text-xs font-bold cursor-pointer w-fit"
          style={{ color: "var(--tf-muted)", background: "none", border: "none" }}
        >
          Volver
        </button>

        {error && (
          <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "#fce8e6", color: "#a82216", border: "1px solid #fad4d0" }}>
            {error}
          </div>
        )}

        {items.length === 0 ? (
          <section className="rounded-2xl p-8 text-center" style={{ background: "var(--tf-surface)", border: "1px dashed var(--tf-border)" }}>
            <h2 className="font-bold" style={{ color: "var(--tf-text)" }}>El carrito esta vacio</h2>
            <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>
              Agrega servicios de envio o rutas de transporte antes de proceder al pago.
            </p>
            <div className="flex gap-3 justify-center mt-5">
              <button onClick={() => navigate("/cliente/envios")}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white cursor-pointer"
                style={{ background: "var(--tf-green)", border: "none" }}>
                Ver envios
              </button>
              <button onClick={() => navigate("/cliente/transporte")}
                className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}>
                Ver transporte
              </button>
            </div>
          </section>
        ) : (
          <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-6">
            <section className="rounded-2xl p-6" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
              <h2 className="text-lg font-bold mb-5" style={{ color: "var(--tf-text)" }}>
                Resumen del pedido ({items.length} {items.length === 1 ? "item" : "items"})
              </h2>

              <div className="flex flex-col gap-3">
                {items.map((item) => (
                  <div key={item.id} className="rounded-xl p-4"
                    style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <TipoBadge tipo={item.tipo} />
                        <p className="text-sm font-bold mt-1 truncate" style={{ color: "var(--tf-text)" }}>
                          {item.descripcion}
                        </p>
                        {item.fecha_inicio && (
                          <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>
                            {item.fecha_inicio} — {item.fecha_fin}
                          </p>
                        )}
                      </div>
                      <p className="text-sm font-bold shrink-0" style={{ color: "var(--tf-green)" }}>
                        Q{item.precio}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between mt-5 pt-4"
                style={{ borderTop: "1px solid var(--tf-border)" }}>
                <span className="text-sm font-bold" style={{ color: "var(--tf-text)" }}>Total</span>
                <span className="text-2xl font-black" style={{ color: "var(--tf-green)" }}>
                  Q{Number(total).toFixed(2)}
                </span>
              </div>
            </section>

            <section className="rounded-2xl p-6 flex flex-col gap-5"
              style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
              <h2 className="text-lg font-bold" style={{ color: "var(--tf-text)" }}>Metodo de pago</h2>

              {metodos.length === 0 ? (
                <div>
                  <p className="text-sm" style={{ color: "var(--tf-muted)" }}>
                    Necesitas registrar un metodo de pago antes de continuar.
                  </p>
                  <button
                    onClick={() => navigate("/cliente/metodos-pago")}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold text-white mt-4 cursor-pointer"
                    style={{ background: "var(--tf-green)", border: "none" }}
                  >
                    Ir a metodos de pago
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-bold mb-2 uppercase tracking-wide" style={{ color: "var(--tf-muted)" }}>
                      Selecciona un metodo
                    </label>
                    <select
                      value={metodoPago}
                      onChange={(e) => setMetodoPago(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                      style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}
                    >
                      {metodos.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.nombre} — Saldo Q{m.saldo}
                        </option>
                      ))}
                    </select>
                  </div>

                  {metodoSeleccionado && (
                    <div className="rounded-xl p-4 flex flex-col gap-2"
                      style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
                      <div className="flex justify-between text-sm">
                        <span style={{ color: "var(--tf-muted)" }}>Saldo disponible</span>
                        <span className="font-bold" style={{ color: "var(--tf-text)" }}>Q{metodoSeleccionado.saldo}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span style={{ color: "var(--tf-muted)" }}>Total a pagar</span>
                        <span className="font-bold" style={{ color: "var(--tf-green)" }}>Q{Number(total).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm pt-2" style={{ borderTop: "1px solid var(--tf-border)" }}>
                        <span style={{ color: "var(--tf-muted)" }}>Saldo restante</span>
                        <span className="font-bold" style={{ color: saldoSuficiente ? "var(--tf-green)" : "#a82216" }}>
                          Q{(Number(metodoSeleccionado.saldo) - Number(total)).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  )}

                  {!saldoSuficiente && metodoSeleccionado && (
                    <p className="text-xs font-bold" style={{ color: "#a82216" }}>
                      Saldo insuficiente. Recarga tu metodo o selecciona otro.
                    </p>
                  )}

                  <button
                    onClick={pagar}
                    disabled={paying || !saldoSuficiente || items.length === 0}
                    className="w-full py-3 rounded-xl text-sm font-bold text-white cursor-pointer disabled:opacity-50"
                    style={{ background: "var(--tf-green)", border: "none" }}
                  >
                    {paying ? "Procesando pago..." : `Pagar Q${Number(total).toFixed(2)}`}
                  </button>
                </>
              )}
            </section>
          </div>
        )}
      </div>
    </ClientLayout>
  );
}