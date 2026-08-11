import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import ClientLayout from "../../components/ClientLayout";

export default function ConfirmacionCompraPage() {
  const navigate = useNavigate();
  const compra = useMemo(() => {
    try {
      return JSON.parse(sessionStorage.getItem("ultima_compra") || "{}");
    } catch {
      return {};
    }
  }, []);

  return (
    <ClientLayout title="Confirmacion de compra">
      <section className="max-w-3xl mx-auto rounded-2xl p-8 text-center" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
        <div className="w-14 h-14 mx-auto rounded-full flex items-center justify-center" style={{ background: "rgba(74,222,128,0.16)", color: "var(--tf-green)" }}>
          <span className="text-2xl font-bold">OK</span>
        </div>
        <h1 className="text-2xl font-bold mt-5" style={{ color: "var(--tf-text)" }}>Pago exitoso</h1>
        <p className="text-sm mt-2" style={{ color: "var(--tf-muted)" }}>Tu reservacion fue confirmada correctamente.</p>
        <div className="grid sm:grid-cols-3 gap-3 mt-6 text-left">
          <Info label="Reservacion" value={compra.reservacion?.id ? `#${compra.reservacion.id}` : "-"} />
          <Info label="Monto" value={compra.pago?.monto ? `Q${compra.pago.monto}` : "-"} />
          <Info label="Nuevo saldo" value={compra.metodo_pago?.saldo ? `Q${compra.metodo_pago.saldo}` : "-"} />
        </div>
        <div className="flex flex-wrap justify-center gap-3 mt-7">
          <button onClick={() => navigate("/cliente/mis-envios")} className="px-5 py-2.5 rounded-xl text-xs font-bold text-white" style={{ background: "var(--tf-green)", border: "none" }}>Ver mis envios</button>
          <button onClick={() => navigate("/cliente/pagos")} className="px-5 py-2.5 rounded-xl text-xs font-bold" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}>Ver pagos</button>
        </div>
      </section>
    </ClientLayout>
  );
}

function Info({ label, value }) {
  return <div className="rounded-xl p-4" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}><p className="text-[10px] uppercase font-bold" style={{ color: "var(--tf-muted)" }}>{label}</p><p className="font-bold mt-1" style={{ color: "var(--tf-text)" }}>{value}</p></div>;
}
