import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  listarCarrito,
  eliminarDelCarrito,
  limpiarCarrito,
} from "../services/clientService";

function IcX() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function IcCart() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current stroke-2">
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  );
}

export default function CarritoDrawer() {
  const navigate = useNavigate();
  const [abierto, setAbierto] = useState(false);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [cantidad, setCantidad] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const cargar = async () => {
    if (!abierto) return;
    setLoading(true);
    setError("");
    try {
      const data = await listarCarrito();
      setItems(data.items || []);
      setTotal(data.total || 0);
      setCantidad(data.cantidad || 0);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, [abierto]);

  const handleEliminar = async (id) => {
    try {
      await eliminarDelCarrito(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      setCantidad((c) => Math.max(0, c - 1));
    } catch (e) {
      setError(e.message);
    }
  };

  const handleLimpiar = async () => {
    try {
      await limpiarCarrito();
      setItems([]);
      setTotal(0);
      setCantidad(0);
    } catch (e) {
      setError(e.message);
    }
  };

  const handlePagar = () => {
    setAbierto(false);
    navigate("/cliente/checkout-carrito");
  };

  return (
    <>
      <button
        onClick={() => setAbierto(true)}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full flex items-center justify-center shadow-lg cursor-pointer transition-transform hover:scale-105"
        style={{ background: "var(--tf-green)", color: "white", border: "none" }}
        title="Ver carrito"
      >
        <IcCart />
        {cantidad > 0 && (
          <span
            className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center"
            style={{ background: "#dc2626", color: "white" }}
          >
            {cantidad}
          </span>
        )}
      </button>

      {abierto && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0"
            style={{ background: "rgba(0,0,0,0.45)" }}
            onClick={() => setAbierto(false)}
          />

          <div
            className="relative w-full max-w-md h-full flex flex-col shadow-2xl z-10"
            style={{ background: "var(--tf-surface)", borderLeft: "1px solid var(--tf-border)" }}
          >
            <div
              className="flex items-center justify-between px-6 py-5"
              style={{ borderBottom: "1px solid var(--tf-border)" }}
            >
              <div>
                <h2 className="text-lg font-black" style={{ color: "var(--tf-text)" }}>Carrito</h2>
                <p className="text-xs mt-0.5" style={{ color: "var(--tf-muted)" }}>
                  {cantidad} {cantidad === 1 ? "item" : "items"}
                </p>
              </div>
              <button
                onClick={() => setAbierto(false)}
                className="cursor-pointer"
                style={{ background: "none", border: "none", color: "var(--tf-muted)" }}
              >
                <IcX />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-3">
              {error && (
                <div
                  className="rounded-xl px-4 py-3 text-sm"
                  style={{ background: "#fce8e6", color: "#a82216", border: "1px solid #fad4d0" }}
                >
                  {error}
                </div>
              )}

              {loading ? (
                <div className="flex items-center justify-center h-32">
                  <div
                    className="w-8 h-8 border-2 rounded-full animate-spin"
                    style={{ borderColor: "var(--tf-border)", borderTopColor: "var(--tf-green)" }}
                  />
                </div>
              ) : items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 gap-3">
                  <p className="text-sm font-bold" style={{ color: "var(--tf-text)" }}>El carrito esta vacio</p>
                  <p className="text-xs text-center" style={{ color: "var(--tf-muted)" }}>
                    Agrega servicios de envio o rutas de transporte desde el catalogo.
                  </p>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl p-4 flex items-start justify-between gap-3"
                    style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                          style={{
                            background: item.tipo === "ENVIO" ? "#dcfce7" : "#e0f2fe",
                            color: item.tipo === "ENVIO" ? "#15803d" : "#0369a1",
                          }}
                        >
                          {item.tipo}
                        </span>
                      </div>
                      <p className="text-sm font-bold truncate" style={{ color: "var(--tf-text)" }}>
                        {item.descripcion}
                      </p>
                      <p className="text-xs mt-1 font-bold" style={{ color: "var(--tf-green)" }}>
                        Q{item.precio}
                      </p>
                      {item.fecha_inicio && (
                        <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>
                          {item.fecha_inicio} — {item.fecha_fin}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleEliminar(item.id)}
                      className="cursor-pointer shrink-0 mt-1"
                      style={{ background: "none", border: "none", color: "var(--tf-muted)" }}
                    >
                      <IcX />
                    </button>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="px-6 py-5" style={{ borderTop: "1px solid var(--tf-border)" }}>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-bold" style={{ color: "var(--tf-text)" }}>Total</span>
                  <span className="text-2xl font-black" style={{ color: "var(--tf-green)" }}>
                    Q{Number(total).toFixed(2)}
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={handlePagar}
                    className="w-full py-3 rounded-xl text-sm font-bold text-white cursor-pointer"
                    style={{ background: "var(--tf-green)", border: "none" }}
                  >
                    Proceder al pago
                  </button>
                  <button
                    onClick={handleLimpiar}
                    className="w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                    style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-muted)" }}
                  >
                    Vaciar carrito
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}