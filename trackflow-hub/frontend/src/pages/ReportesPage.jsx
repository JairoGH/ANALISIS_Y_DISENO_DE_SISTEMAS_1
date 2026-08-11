import { useEffect, useState } from "react";
import OperatorLayout from "../components/OperatorLayout";
import TransportLayout from "../components/TransportLayout";
import { obtenerReportePDF } from "../services/promotionServices";

const REPORTES = {
  operador: [
    { tipo: "general", label: "Reporte operativo completo", desc: "Resumen ejecutivo de ingresos, servicios, clientes y calificaciones." },
    { tipo: "ganancias", label: "Ganancias generales", desc: "Totales cobrados, comision de plataforma y utilidad del operador." },
    { tipo: "servicios", label: "Ganancias por servicio", desc: "Rendimiento financiero por cada servicio publicado." },
    { tipo: "clientes", label: "Historial de clientes", desc: "Actividad, reservaciones y pagos asociados a tus clientes." },
    { tipo: "calificaciones", label: "Calificaciones", desc: "Puntuaciones y comentarios recibidos por servicio." },
  ],
  empresa: [
    { tipo: "general", label: "Reporte completo", desc: "Vista general de ganancias, rutas, flota y calificaciones." },
    { tipo: "ganancias", label: "Ganancias", desc: "Ingresos por rutas y comision de plataforma." },
    { tipo: "servicios", label: "Historial de servicios", desc: "Servicios de transporte registrados y su estado." },
    { tipo: "calificaciones", label: "Calificaciones", desc: "Opinion de clientes y desempeno del servicio." },
    { tipo: "rutas", label: "Estado de rutas", desc: "Seguimiento operativo de rutas disponibles." },
    { tipo: "flota", label: "Flota", desc: "Inventario y estado de unidades registradas." },
  ],
};

const TITULOS = {
  operador: {
    page: "Gestion de Reportes",
    section: "Reportes operativos",
    table: "Biblioteca operativa",
    copy: "Selecciona una tarjeta para abrir la previsualizacion PDF.",
  },
  empresa: {
    page: "Gestion de Reportes",
    section: "Reportes de empresa",
    table: "Biblioteca de empresa",
    copy: "Selecciona una tarjeta para abrir la previsualizacion PDF.",
  },
};

function PdfPreviewModal({ preview, onClose, onDownload, onPrint }) {
  if (!preview.open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5" style={{ background: "rgba(0,0,0,0.58)" }}>
      <div className="w-full max-w-6xl h-[88vh] rounded-2xl shadow-xl flex flex-col overflow-hidden" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-3" style={{ borderBottom: "1px solid var(--tf-border)" }}>
          <div>
            <h2 className="text-sm font-semibold" style={{ color: "var(--tf-text)" }}>{preview.title}</h2>
            <p className="text-xs mt-0.5" style={{ color: "var(--tf-muted)" }}>Previsualizacion PDF</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onDownload} className="tf-button tf-button--primary">Descargar</button>
            <button onClick={onPrint} className="tf-button">Imprimir</button>
            <button onClick={onClose} className="tf-button tf-button--danger">Cerrar</button>
          </div>
        </div>

        {preview.loading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="w-8 h-8 border-2 rounded-full animate-spin" style={{ borderColor: "var(--tf-border)", borderTopColor: "var(--tf-green)" }} />
          </div>
        ) : preview.error ? (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="max-w-lg rounded-2xl p-5 text-center" style={{ background: "#fee2e2", color: "var(--tf-danger)", border: "1px solid #fecaca" }}>
              <p className="text-sm font-semibold">No se pudo cargar el PDF.</p>
              <p className="text-xs mt-2">{preview.error}</p>
            </div>
          </div>
        ) : (
          <iframe id="role-pdf-preview-frame" title={preview.title} src={preview.url} className="flex-1 w-full" style={{ border: "none", background: "white" }} />
        )}
      </div>
    </div>
  );
}

function ReportesContent({ rol }) {
  const [toast, setToast] = useState({ msg: "" });
  const [preview, setPreview] = useState({ open: false, tipo: "", title: "", url: "", loading: false, error: "" });
  const textos = TITULOS[rol] || TITULOS.operador;

  useEffect(() => () => {
    if (preview.url) URL.revokeObjectURL(preview.url);
  }, [preview.url]);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "" }), 3000);
  };

  const previsualizarPdf = async (tipo, label) => {
    if (preview.url) URL.revokeObjectURL(preview.url);
    setPreview({ open: true, tipo, title: label, url: "", loading: true, error: "" });
    try {
      const blob = await obtenerReportePDF(rol, tipo);
      const url = URL.createObjectURL(blob);
      setPreview({ open: true, tipo, title: label, url, loading: false, error: "" });
    } catch (error) {
      setPreview({ open: true, tipo, title: label, url: "", loading: false, error: error.message });
      showToast(error.message, "error");
    }
  };

  const descargarPdf = async (tipo = preview.tipo) => {
    try {
      let url = preview.url;
      let revoke = false;
      if (!url || tipo !== preview.tipo) {
        const blob = await obtenerReportePDF(rol, tipo);
        url = URL.createObjectURL(blob);
        revoke = true;
      }
      const link = document.createElement("a");
      link.href = url;
      link.download = `${rol}-${tipo}.pdf`;
      link.click();
      if (revoke) URL.revokeObjectURL(url);
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  const imprimirPdf = () => {
    const frame = document.getElementById("role-pdf-preview-frame");
    if (!frame?.contentWindow) {
      showToast("Abre primero la previsualizacion del PDF.", "error");
      return;
    }
    frame.contentWindow.focus();
    frame.contentWindow.print();
  };

  const cerrarPreview = () => {
    if (preview.url) URL.revokeObjectURL(preview.url);
    setPreview({ open: false, tipo: "", title: "", url: "", loading: false, error: "" });
  };

  return (
    <>
      {toast.msg && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl text-sm font-medium shadow-lg" style={{ background: toast.type === "error" ? "#fee2e2" : "var(--tf-green)", color: toast.type === "error" ? "var(--tf-danger)" : "white" }}>
          {toast.msg}
        </div>
      )}

      <div className="tf-module-shell">
        <section className="tf-panel p-5 mb-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-5">
            <div>
              <p className="text-[11px] uppercase tracking-wider font-black" style={{ color: "var(--tf-green)" }}>Biblioteca PDF</p>
              <h2 className="text-xl font-black mt-1" style={{ color: "var(--tf-text)" }}>{textos.section}</h2>
              <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>{textos.copy}</p>
            </div>
          </div>

          <div className="tf-report-grid">
            {REPORTES[rol].map(({ tipo, label, desc }) => (
              <button key={tipo} onClick={() => previsualizarPdf(tipo, label)} className="tf-report-card">
                <div className="flex items-start justify-between gap-3">
                  <span className="tf-report-card__icon"><PdfIcon /></span>
                  <span className="tf-report-card__meta">Preview</span>
                </div>
                <h3 className="text-sm font-black mt-4" style={{ color: "var(--tf-text)" }}>{label}</h3>
                <p className="text-xs leading-relaxed mt-1" style={{ color: "var(--tf-muted)" }}>{desc}</p>
              </button>
            ))}
          </div>
        </section>

        <section className="tf-panel overflow-hidden">
          <div className="px-5 py-4" style={{ borderBottom: "1px solid var(--tf-border)" }}>
            <h2 className="text-sm font-semibold" style={{ color: "var(--tf-text)" }}>{textos.table}</h2>
            <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>Descarga directa o abre una vista previa antes de imprimir.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--tf-border)" }}>
                  {["ID", "Reporte", "Tipo", "Formato", "Acciones"].map((header) => (
                    <th key={header} className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--tf-muted)" }}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {REPORTES[rol].map(({ tipo, label }, index) => (
                  <tr key={tipo} style={{ background: index % 2 === 0 ? "transparent" : "rgba(26,122,74,0.025)", borderBottom: "1px solid var(--tf-border)" }}>
                    <td className="px-5 py-3 font-mono text-xs" style={{ color: "var(--tf-muted)" }}>#{index + 1}</td>
                    <td className="px-5 py-3 text-sm font-semibold" style={{ color: "var(--tf-text)" }}>{label}</td>
                    <td className="px-5 py-3 text-sm" style={{ color: "var(--tf-text)" }}>{rol === "empresa" ? "Empresa" : "Operador"}</td>
                    <td className="px-5 py-3 text-xs" style={{ color: "var(--tf-muted)" }}>PDF</td>
                    <td className="px-5 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => previsualizarPdf(tipo, label)} className="tf-button tf-button--primary">Ver</button>
                        <button onClick={() => descargarPdf(tipo)} className="tf-button">Descargar</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <PdfPreviewModal preview={preview} onClose={cerrarPreview} onDownload={() => descargarPdf(preview.tipo)} onPrint={imprimirPdf} />
    </>
  );
}

function PdfIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2">
      <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z" />
      <path d="M14 2v5h5" />
      <path d="M8 13h8" />
      <path d="M8 17h5" />
    </svg>
  );
}

export default function ReportesPage({ rol = "operador" }) {
  if (rol === "empresa") {
    return (
      <TransportLayout title={TITULOS.empresa.page}>
        <ReportesContent rol="empresa" />
      </TransportLayout>
    );
  }

  return (
    <OperatorLayout title={TITULOS.operador.page}>
      <ReportesContent rol="operador" />
    </OperatorLayout>
  );
}
