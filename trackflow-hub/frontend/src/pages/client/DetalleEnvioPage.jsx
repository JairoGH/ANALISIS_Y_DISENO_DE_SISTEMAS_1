import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ClientLayout from "../../components/ClientLayout";
import { obtenerServicioEnvio, agregarAlCarrito } from "../../services/clientService";

function getMediaUrl(url) {
  if (!url) return "";
  try {
    return new URL(url, window.location.origin).pathname;
  } catch {
    return url.startsWith("/") ? url : `/${url}`;
  }
}

export default function DetalleEnvioPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [servicio, setServicio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState({ msg: "", tipo: "success" });
  const [agregando, setAgregando] = useState(false);

  const mostrarToast = (msg, tipo = "success") => {
    setToast({ msg, tipo });
    setTimeout(() => setToast({ msg: "" }), 3000);
  };

  useEffect(() => {
    setLoading(true);
    setError("");
    obtenerServicioEnvio(id)
      .then(setServicio)
      .catch((err) => setError(err.message || "No se pudo cargar el servicio."))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAgregarAlCarrito = async () => {
    setAgregando(true);
    try {
      await agregarAlCarrito({ tipo: "ENVIO", servicio_envio: Number(id) });
      mostrarToast("Servicio agregado al carrito.");
    } catch (err) {
      mostrarToast(err.message || "No se pudo agregar al carrito.", "error");
    } finally {
      setAgregando(false);
    }
  };

  return (
    <ClientLayout title="Detalle de servicio">
      {toast.msg && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl text-sm font-medium shadow-lg"
          style={{ background: toast.tipo === "error" ? "#fee2e2" : "var(--tf-green)", color: toast.tipo === "error" ? "#a82216" : "white" }}>
          {toast.msg}
        </div>
      )}

      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        <button
          onClick={() => navigate("/cliente/envios")}
          className="text-xs font-semibold w-fit cursor-pointer"
          style={{ color: "var(--tf-green)", background: "transparent", border: "none" }}
        >
          Volver al catalogo
        </button>

        {error && (
          <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "#fce8e6", color: "#a82216", border: "1px solid #fad4d0" }}>
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-52">
            <div className="w-9 h-9 border-2 rounded-full animate-spin" style={{ borderColor: "var(--tf-border)", borderTopColor: "var(--tf-green)" }} />
          </div>
        ) : servicio ? (
          <>
            <section className="rounded-2xl p-6" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
                <div>
                  <h1 className="text-2xl font-bold" style={{ color: "var(--tf-text)" }}>{servicio.nombre}</h1>
                  <p className="text-sm mt-2" style={{ color: "var(--tf-muted)" }}>
                    Operador: <b>{servicio.operador_nombre}</b>
                  </p>
                  <p className="text-sm mt-4 max-w-3xl" style={{ color: "var(--tf-muted)" }}>{servicio.descripcion}</p>
                </div>

                <div className="flex flex-col gap-2 shrink-0">
                  <button
                    onClick={() => navigate(`/cliente/envios/${servicio.id}/programar`)}
                    className="px-5 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer"
                    style={{ background: "var(--tf-green)", border: "none" }}
                  >
                    Programar envio
                  </button>
                  <button
                    onClick={handleAgregarAlCarrito}
                    disabled={agregando}
                    className="px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-60"
                    style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}
                  >
                    {agregando ? "Agregando..." : "Agregar al carrito"}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
                <Info label="Zona" value={servicio.zona_cobertura} />
                <Info label="Capacidad" value={`${servicio.capacidad_carga_kg} kg`} />
                <Info label="Precio" value={`Q${servicio.precio}`} accent />
                <Info label="Calificacion" value={`${servicio.calificacion_promedio}/5`} />
              </div>
            </section>

            <section className="rounded-2xl p-6" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
              <h2 className="text-sm font-bold mb-4" style={{ color: "var(--tf-text)" }}>Fotografias del servicio</h2>
              {servicio.fotos?.length ? (
                <div className="grid gap-4 md:grid-cols-3">
                  {servicio.fotos.map((foto) => (
                    <img
                      key={foto.id}
                      src={getMediaUrl(foto.foto)}
                      alt="Foto del servicio"
                      className="w-full h-52 object-cover rounded-xl"
                      style={{ border: "1px solid var(--tf-border)" }}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-sm" style={{ color: "var(--tf-muted)" }}>Este servicio no tiene fotografias registradas.</p>
              )}
            </section>
          </>
        ) : null}
      </div>
    </ClientLayout>
  );
}

function Info({ label, value, accent }) {
  return (
    <div className="rounded-xl p-3" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
      <p className="text-[10px] uppercase font-bold" style={{ color: "var(--tf-muted)" }}>{label}</p>
      <p className="font-bold mt-0.5" style={{ color: accent ? "var(--tf-green)" : "var(--tf-text)" }}>{value}</p>
    </div>
  );
}