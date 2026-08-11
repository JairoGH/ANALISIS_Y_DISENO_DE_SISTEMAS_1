import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ClientLayout from "../../components/ClientLayout";
import { listarMisReportes } from "../../services/clientService";
import { getSafeMediaUrl } from "../../lib/api";

function EstadoBadge({ estado }) {
  const config = {
    PENDIENTE: { bg: "#fef9c3", text: "#a16207" },
    EN_REVISION: { bg: "#e0f2fe", text: "#0369a1" },
    RESUELTO: { bg: "#dcfce7", text: "#15803d" },
    RECHAZADO: { bg: "#fee2e2", text: "#b91c1c" },
  };

  const estilo = config[estado] || { bg: "var(--tf-bg)", text: "var(--tf-text)" };

  return (
    <span
      className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider"
      style={{ background: estilo.bg, color: estilo.text }}
    >
      {estado}
    </span>
  );
}

function InfoBox({ label, value }) {
  return (
    <div className="rounded-xl p-3" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
      <p className="text-[10px] uppercase font-bold" style={{ color: "var(--tf-muted)" }}>{label}</p>
      <p className="font-bold text-sm mt-0.5" style={{ color: "var(--tf-text)" }}>{value}</p>
    </div>
  );
}

export default function HistorialReportesPage() {
  const [reportes, setReportes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    listarMisReportes()
      .then((data) => setReportes(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ClientLayout title="Mis Reportes">
      <div className="tf-module-shell flex flex-col gap-6">
        <header className="tf-panel p-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-wider font-black" style={{ color: "var(--tf-green)" }}>
              Centro de soporte
            </p>
            <h1 className="text-2xl font-black mt-1" style={{ color: "var(--tf-text)" }}>
              Historial de Ayuda
            </h1>
            <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>
              Consulta el estado de los problemas que has reportado.
            </p>
          </div>
          
          <button
            onClick={() => navigate("/cliente/reportar-problema")}
            className="tf-button tf-button--primary"
          >
            Crear nuevo reporte
          </button>
        </header>

        {error && (
          <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "#fce8e6", color: "#a82216", border: "1px solid #fad4d0" }}>
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-52">
            <div className="w-9 h-9 border-3 rounded-full animate-spin" style={{ borderColor: "var(--tf-border)", borderTopColor: "var(--tf-green)" }} />
          </div>
        ) : reportes.length === 0 ? (
          <section className="tf-panel p-12 text-center">
            <h2 className="font-bold text-lg" style={{ color: "var(--tf-text)" }}>No tienes reportes activos</h2>
            <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>Si tienes algún problema con un servicio, no dudes en contactarnos.</p>
          </section>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {reportes.map((reporte) => (
              <article
                key={reporte.id}
                className="tf-panel p-5 flex flex-col gap-4 transition-all hover:-translate-y-1"
              >
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <h2 className="font-black text-lg" style={{ color: "var(--tf-text)" }}>
                      Servicio #{reporte.servicio}
                    </h2>
                    <p className="text-xs font-bold uppercase tracking-wider mt-1" style={{ color: "var(--tf-muted)" }}>
                      Motivo: {reporte.motivo}
                    </p>
                  </div>
                  <EstadoBadge estado={reporte.estado || "PENDIENTE"} />
                </div>

                <div className="p-4 rounded-xl text-sm" style={{ background: "var(--tf-bg)", color: "var(--tf-text)", border: "1px solid var(--tf-border)" }}>
                  <p className="font-medium opacity-90 leading-relaxed">
                    {reporte.descripcion}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-auto">
                  <InfoBox 
                    label="Fecha de creación" 
                    value={new Date(reporte.fecha_creacion).toLocaleDateString("es-GT", { day: '2-digit', month: 'short', year: 'numeric' })} 
                  />
                  {reporte.evidencia ? (
                    <a
                      href={getSafeMediaUrl(reporte.evidencia)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl p-3 flex flex-col justify-center items-center text-center transition-colors"
                      style={{ background: "var(--tf-green-bg)", border: "1px solid rgba(26,122,74,0.22)", color: "var(--tf-green)", textDecoration: "none" }}
                    >
                      <span className="text-[10px] uppercase font-bold tracking-wider">Evidencia</span>
                      <span className="text-sm font-bold mt-0.5">Ver archivo</span>
                    </a>
                  ) : (
                    <InfoBox label="Evidencia adjunta" value="Ninguna" />
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </ClientLayout>
  );
}
