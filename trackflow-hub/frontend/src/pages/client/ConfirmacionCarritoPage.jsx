import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ClientLayout from "../../components/ClientLayout";

export default function ConfirmacionCarritoPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const ok = sessionStorage.getItem("checkout_carrito_completado");
    if (!ok) navigate("/cliente/dashboard");
    return () => sessionStorage.removeItem("checkout_carrito_completado");
  }, [navigate]);

  return (
    <ClientLayout title="Compra confirmada">
      <div className="max-w-lg mx-auto flex flex-col items-center text-center gap-6 py-16">
        <div className="w-20 h-20 rounded-full flex items-center justify-center"
          style={{ background: "var(--tf-green-bg)" }}>
          <svg viewBox="0 0 24 24" className="w-10 h-10 fill-none stroke-current stroke-2"
            style={{ color: "var(--tf-green)" }}>
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>

        <div>
          <h1 className="text-2xl font-black" style={{ color: "var(--tf-text)" }}>
            Pago procesado correctamente
          </h1>
          <p className="text-sm mt-2" style={{ color: "var(--tf-muted)" }}>
            Todos los servicios de tu carrito fueron confirmados. Puedes consultar el estado de cada uno en tu historial.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 justify-center">
          <button
            onClick={() => navigate("/cliente/mis-servicios")}
            className="px-5 py-3 rounded-xl text-sm font-bold text-white cursor-pointer"
            style={{ background: "var(--tf-green)", border: "none" }}
          >
            Ver mis servicios
          </button>
          <button
            onClick={() => navigate("/cliente/dashboard")}
            className="px-5 py-3 rounded-xl text-sm font-bold cursor-pointer"
            style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}
          >
            Ir al dashboard
          </button>
        </div>
      </div>
    </ClientLayout>
  );
}