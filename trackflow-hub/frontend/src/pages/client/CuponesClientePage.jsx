import { useEffect, useState } from "react";
import ClientLayout from "../../components/ClientLayout";
import { canjearCupon, listarMisCupones } from "../../services/clientService";

function InfoBox({ label, value }) {
  return (
    <div className="rounded-xl p-3 flex flex-col justify-center items-center text-center" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
      <p className="text-[10px] uppercase font-bold tracking-wider" style={{ color: "var(--tf-muted)" }}>{label}</p>
      <p className="font-black text-lg mt-0.5" style={{ color: "var(--tf-green)" }}>{value}</p>
    </div>
  );
}

export default function CuponesClientePage() {
  const [codigo, setCodigo] = useState("");
  const [cupones, setCupones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");

  const cargarHistorial = () => {
    listarMisCupones()
      .then((data) => setCupones(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Error al cargar cupones:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    cargarHistorial();
  }, []);

  const handleCanjear = async (e) => {
    e.preventDefault();
    setError("");
    setExito("");

    if (!codigo.trim()) {
      setError("Por favor, ingresa un código de cupón.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await canjearCupon(codigo.trim());
      setExito(response.message || `¡Cupón canjeado con éxito! Obtuviste un ${response.descuento}% de descuento.`);
      setCodigo("");
      cargarHistorial();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ClientLayout title="Mis Cupones">
      <div className="max-w-4xl mx-auto flex flex-col gap-8">
        
        {/* Cabecera y Formulario de Canje */}
        <section className="rounded-2xl p-6 sm:p-8 flex flex-col gap-6" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)", boxShadow: "0 2px 10px rgba(0,0,0,0.02)" }}>
          <div>
            <h2 className="text-xl font-bold" style={{ color: "var(--tf-text)" }}>Canjear un código</h2>
            <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>Si recibiste un cupón de descuento, ingrésalo aquí para aplicarlo a tu cuenta.</p>
          </div>

          <form onSubmit={handleCanjear} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Ej. VERANO2026"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.toUpperCase())}
              className="flex-1 px-4 py-3 rounded-xl text-sm uppercase font-bold tracking-widest outline-none transition-colors"
              style={{ background: "var(--tf-bg)", color: "var(--tf-text)", border: "1px solid var(--tf-border)" }}
              disabled={submitting}
            />
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-xl text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50 whitespace-nowrap"
              style={{ background: "var(--tf-green)", border: "none" }}
            >
              {submitting ? "Validando..." : "Canjear Cupón"}
            </button>
          </form>

          {error && (
            <div className="rounded-xl px-4 py-3 text-sm font-medium" style={{ background: "#fce8e6", color: "#a82216", border: "1px solid #fad4d0" }}>
              {error}
            </div>
          )}

          {exito && (
            <div className="rounded-xl px-4 py-3 text-sm font-medium" style={{ background: "#dcfce7", color: "#15803d", border: "1px solid #bbf7d0" }}>
              {exito}
            </div>
          )}
        </section>

        {/* Historial de Cupones */}
        <section className="flex flex-col gap-4">
          <h3 className="text-lg font-bold" style={{ color: "var(--tf-text)" }}>Historial de Uso</h3>
          
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <div className="w-8 h-8 border-3 rounded-full animate-spin" style={{ borderColor: "var(--tf-border)", borderTopColor: "var(--tf-green)" }} />
            </div>
          ) : cupones.length === 0 ? (
            <div className="rounded-2xl p-10 text-center" style={{ background: "var(--tf-surface)", border: "1px dashed var(--tf-border)" }}>
              <p className="text-sm font-medium" style={{ color: "var(--tf-muted)" }}>Aún no has canjeado ningún cupón.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {cupones.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl p-5 flex flex-col gap-4"
                  style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--tf-muted)" }}>Código</p>
                      <h4 className="font-black text-xl tracking-wider mt-0.5" style={{ color: "var(--tf-text)" }}>{item.codigo}</h4>
                    </div>
                    <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-500">
                      CANJEADO
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed" style={{ color: "var(--tf-text)", opacity: 0.8 }}>
                    {item.descripcion || "Cupón de descuento general aplicable a tus servicios."}
                  </p>

                  <div className="grid grid-cols-2 gap-3 mt-auto pt-2">
                    <InfoBox label="Descuento" value={`${item.descuento}%`} />
                    <InfoBox label="Fecha de canje" value={new Date(item.fecha_canje).toLocaleDateString("es-GT")} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

      </div>
    </ClientLayout>
  );
}