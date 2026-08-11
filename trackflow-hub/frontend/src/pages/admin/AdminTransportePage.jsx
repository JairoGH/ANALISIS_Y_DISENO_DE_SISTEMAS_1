import { useEffect, useState } from "react";
import AdminLayout from "../../components/AdminLayout";
import { listarAdminTransporte } from "../../services/clientService";

function Info({ label, value }) {
  return (
    <div>
      <p className="text-xs" style={{ color: "var(--tf-muted)" }}>{label}</p>
      <p className="text-sm font-medium" style={{ color: "var(--tf-text)" }}>{value || "—"}</p>
    </div>
  );
}

const ESTADO_TONE = {
  ACTIVA:    ["#dcfce7", "#15803d"],
  SUSPENDIDA:["#fef9c3", "#92400e"],
  CANCELADA: ["#fce8e6", "#a82216"],
};

function EstadoBadge({ estado }) {
  const [bg, text] = ESTADO_TONE[estado] || ["var(--tf-bg)", "var(--tf-muted)"];
  return (
    <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: bg, color: text }}>
      {estado}
    </span>
  );
}

export default function AdminTransportePage() {
  const [rutas, setRutas]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState("");
  const [zona, setZona]         = useState("");
  const [empresa, setEmpresa]   = useState("");
  const [vista, setVista]       = useState("tabla");

  const cargar = async (z = zona, e = empresa) => {
    setLoading(true);
    setError("");
    try {
      const data = await listarAdminTransporte({ zona: z, empresa: e });
      setRutas(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar("", ""); }, []);

  const buscar = (e) => { e.preventDefault(); cargar(zona, empresa); };

  const limpiar = () => { setZona(""); setEmpresa(""); cargar("", ""); };

  const porEmpresa = rutas.reduce((acc, r) => {
    if (!acc[r.empresa]) acc[r.empresa] = [];
    acc[r.empresa].push(r);
    return acc;
  }, {});

  return (
    <AdminLayout title="Transporte por zona y empresa">
      <div className="flex flex-col gap-6">

        <form onSubmit={buscar} className="rounded-2xl p-5 flex flex-wrap gap-4 items-end"
          style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
          <label className="flex flex-col gap-1.5 flex-1 min-w-[200px]">
            <span className="text-xs font-bold uppercase tracking-wide" style={{ color: "var(--tf-muted)" }}>Zona / destino</span>
            <input value={zona} onChange={(e) => setZona(e.target.value)} placeholder="Ej: Ciudad de Guatemala"
              className="px-4 py-2.5 rounded-xl text-sm outline-none"
              style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }} />
          </label>
          <label className="flex flex-col gap-1.5 flex-1 min-w-[200px]">
            <span className="text-xs font-bold uppercase tracking-wide" style={{ color: "var(--tf-muted)" }}>Empresa</span>
            <input value={empresa} onChange={(e) => setEmpresa(e.target.value)} placeholder="Nombre de la empresa"
              className="px-4 py-2.5 rounded-xl text-sm outline-none"
              style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }} />
          </label>
          <div className="flex gap-2">
            <button type="button" onClick={limpiar}
              className="px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
              style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}>
              Limpiar
            </button>
            <button type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer"
              style={{ background: "var(--tf-green)", border: "none" }}>
              Buscar
            </button>
          </div>
        </form>

        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <p className="text-sm font-semibold" style={{ color: "var(--tf-text)" }}>
              {rutas.length} rutas encontradas
            </p>
          </div>
          <div className="flex gap-1 p-1 rounded-xl" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
            {[["tabla", "Tabla"], ["empresa", "Por empresa"]].map(([key, label]) => (
              <button key={key} onClick={() => setVista(key)}
                className="px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all"
                style={{ background: vista === key ? "var(--tf-green)" : "transparent", color: vista === key ? "white" : "var(--tf-muted)", border: "none" }}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "#fee2e2", color: "var(--tf-danger)", border: "1px solid #fecaca" }}>
            {error} — Este modulo estara completamente disponible cuando el endpoint del backend este activo.
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 rounded-full animate-spin" style={{ borderColor: "var(--tf-border)", borderTopColor: "var(--tf-green)" }} />
          </div>
        ) : rutas.length === 0 && !error ? (
          <div className="text-center py-20 text-sm" style={{ color: "var(--tf-muted)" }}>
            No se encontraron rutas con los filtros aplicados.
          </div>
        ) : vista === "tabla" ? (
          <div className="rounded-2xl overflow-hidden"
            style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--tf-border)" }}>
                  {["Origen", "Destino", "Empresa", "Estado", "Precio", "Salida", "Reservaciones", "Calificacion"].map((h) => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wide"
                      style={{ color: "var(--tf-muted)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rutas.map((r, i) => (
                  <tr key={r.id} style={{ background: i % 2 === 0 ? "transparent" : "rgba(0,0,0,0.015)", borderBottom: "1px solid var(--tf-border)" }}>
                    <td className="px-5 py-3 font-medium" style={{ color: "var(--tf-text)" }}>{r.origen}</td>
                    <td className="px-5 py-3 font-medium" style={{ color: "var(--tf-text)" }}>{r.destino}</td>
                    <td className="px-5 py-3" style={{ color: "var(--tf-muted)" }}>{r.empresa}</td>
                    <td className="px-5 py-3"><EstadoBadge estado={r.estado} /></td>
                    <td className="px-5 py-3 font-bold" style={{ color: "var(--tf-green)" }}>Q{r.precio}</td>
                    <td className="px-5 py-3 text-xs" style={{ color: "var(--tf-muted)" }}>
                      {r.fecha_salida ? new Date(r.fecha_salida).toLocaleDateString("es-GT") : "—"}
                    </td>
                    <td className="px-5 py-3 text-center font-bold" style={{ color: "var(--tf-text)" }}>
                      {r.total_reservaciones}
                    </td>
                    <td className="px-5 py-3 text-xs" style={{ color: "var(--tf-muted)" }}>
                      {r.calificacion_promedio ? `${r.calificacion_promedio}/5` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {Object.entries(porEmpresa).map(([nombreEmpresa, rutasEmpresa]) => (
              <div key={nombreEmpresa} className="rounded-2xl p-6"
                style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-base font-bold" style={{ color: "var(--tf-text)" }}>{nombreEmpresa}</h3>
                  <span className="text-xs px-2.5 py-1 rounded-full font-semibold"
                    style={{ background: "var(--tf-green-bg)", color: "var(--tf-green)" }}>
                    {rutasEmpresa.length} rutas
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {rutasEmpresa.map((r) => (
                    <div key={r.id} className="rounded-xl p-4"
                      style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
                      <div className="flex items-start justify-between mb-3">
                        <p className="text-sm font-bold" style={{ color: "var(--tf-text)" }}>
                          {r.origen} → {r.destino}
                        </p>
                        <EstadoBadge estado={r.estado} />
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <Info label="Precio" value={`Q${r.precio}`} />
                        <Info label="Reservas" value={r.total_reservaciones} />
                        <Info label="Calificacion" value={r.calificacion_promedio ? `${r.calificacion_promedio}/5` : "—"} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}