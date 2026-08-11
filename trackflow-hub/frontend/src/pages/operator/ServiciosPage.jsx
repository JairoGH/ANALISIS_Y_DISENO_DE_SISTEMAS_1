import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import OperatorLayout from "../../components/OperatorLayout";
import {
  listarServicios,
  suspenderServicio,
  eliminarServicio,
} from "../../services/operatorServices";

function InfoField({ label, value, isAccent }) {
  return (
    <div
      className="rounded-xl p-3"
      style={{
        background: "var(--tf-bg)",
        border: "1px solid var(--tf-border)",
      }}
    >
      <p
        className="text-[10px] uppercase tracking-wider font-bold"
        style={{ color: "var(--tf-muted)" }}
      >
        {label}
      </p>
      <p
        className="mt-0.5 text-sm font-bold"
        style={{ color: isAccent ? "var(--tf-green)" : "var(--tf-text)" }}
      >
        {value}
      </p>
    </div>
  );
}

export default function ServiciosPage() {
  const navigate = useNavigate();
  const [servicios, setServicios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");

  // NUEVO: Estado para controlar el modal de confirmación personalizado
  const [servicioParaEliminar, setServicioParaEliminar] = useState(null);

  const triggerMessage = (txt) => {
    setMessage(txt);
    setTimeout(() => setMessage(""), 4000);
  };

  const triggerError = (txt) => {
    setError(txt);
    setTimeout(() => setError(""), 4000);
  };

  const cargarServicios = async () => {
    setError("");
    setLoading(true);
    try {
      const data = await listarServicios();
      setServicios(Array.isArray(data) ? data : []);
    } catch (err) {
      triggerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarServicios();
  }, []);

  const cambiarEstado = async (id) => {
    setError("");
    setMessage("");
    try {
      const data = await suspenderServicio(id);
      triggerMessage(data.message || "Estado del servicio actualizado.");
      await cargarServicios();
    } catch (err) {
      triggerError(err.message);
    }
  };

  // MODIFICADO: Ahora ejecuta la eliminación real tras confirmar en el modal personalizado
  const confirmarEliminar = async () => {
    if (!servicioParaEliminar) return;

    const id = servicioParaEliminar;
    setServicioParaEliminar(null); // Cerrar modal inmediatamente
    setError("");
    setMessage("");
    try {
      await eliminarServicio(id);
      triggerMessage("Servicio eliminado correctamente.");
      await cargarServicios();
    } catch (err) {
      triggerError(err.message);
    }
  };

  const serviciosFiltrados = useMemo(() => {
    return servicios.filter((servicio) => {
      const cumpleBusqueda =
        (servicio.nombre || "")
          .toLowerCase()
          .includes(busqueda.toLowerCase()) ||
        (servicio.zona_cobertura || "")
          .toLowerCase()
          .includes(busqueda.toLowerCase());

      const cumpleEstado =
        filtroEstado === "TODOS" || servicio.estado === filtroEstado;

      return cumpleBusqueda && cumpleEstado;
    });
  }, [servicios, busqueda, filtroEstado]);

  return (
    <OperatorLayout title="Servicios">
      <div className="flex flex-col gap-6 max-w-6xl mx-auto py-4">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <button
              onClick={() => navigate("/operador/dashboard")}
              className="text-xs font-semibold flex items-center gap-1 bg-transparent border-none p-0 transition-all cursor-pointer mb-1"
              style={{ color: "var(--tf-green)" }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.8")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            >
              ← Volver al centro operativo
            </button>
            <h1
              className="text-2xl font-bold tracking-tight"
              style={{ color: "var(--tf-text)" }}
            >
              Servicios de envío
            </h1>
            <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>
              Modifica, suspende temporalmente o registra nuevos servicios de
              logística en tu catálogo.
            </p>
          </div>

          <button
            onClick={() => navigate("/operador/servicios/nuevo")}
            className="rounded-xl px-4 py-2.5 text-xs font-bold transition-all text-white cursor-pointer self-start md:self-auto"
            style={{
              background: "var(--tf-green)",
              border: "none",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.9")}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
          >
            + Crear servicio
          </button>
        </header>

        {error && (
          <div
            className="rounded-xl px-4 py-3 text-xs font-medium animate-fadeIn"
            style={{
              background: "#fce8e6",
              color: "#a82216",
              border: "1px solid #fad4d0",
            }}
          >
            {error}
          </div>
        )}

        {message && (
          <div
            className="rounded-xl px-4 py-3 text-xs font-medium animate-fadeIn"
            style={{
              background: "#dcfce7",
              color: "#15803d",
              border: "1px solid #bbf7d0",
            }}
          >
            {message}
          </div>
        )}

        {!loading && servicios.length > 0 && (
          <div
            className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl"
            style={{
              background: "var(--tf-surface)",
              border: "1px solid var(--tf-border)",
            }}
          >
            <div className="flex-1 max-w-md relative">
              <input
                type="text"
                placeholder="Buscar por nombre o zona..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full text-xs px-4 py-2.5 rounded-xl transition-all focus:outline-none"
                style={{
                  background: "var(--tf-bg)",
                  border: "1px solid var(--tf-border)",
                  color: "var(--tf-text)",
                }}
                onFocus={(e) =>
                  (e.currentTarget.style.borderColor = "var(--tf-green)")
                }
                onBlur={(e) =>
                  (e.currentTarget.style.borderColor = "var(--tf-border)")
                }
              />
            </div>

            <div className="flex gap-1.5 self-start md:self-auto">
              {["TODOS", "ACTIVO", "SUSPENDIDO"].map((estado) => (
                <button
                  key={estado}
                  onClick={() => setFiltroEstado(estado)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer"
                  style={{
                    background:
                      filtroEstado === estado ? "var(--tf-bg)" : "transparent",
                    border: "1px solid",
                    borderColor:
                      filtroEstado === estado
                        ? "var(--tf-border)"
                        : "transparent",
                    color:
                      filtroEstado === estado
                        ? "var(--tf-text)"
                        : "var(--tf-muted)",
                  }}
                >
                  {estado === "TODOS"
                    ? "Todos"
                    : estado === "ACTIVO"
                      ? "Activos"
                      : "Suspendidos"}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div
              className="w-8 h-8 border-2 rounded-full animate-spin"
              style={{
                borderColor: "var(--tf-border)",
                borderTopColor: "var(--tf-green)",
              }}
            />
          </div>
        ) : servicios.length === 0 ? (
          <div
            className="rounded-2xl p-8 text-center"
            style={{
              background: "var(--tf-surface)",
              border: "1px solid var(--tf-border)",
            }}
          >
            <p
              className="text-sm font-semibold"
              style={{ color: "var(--tf-text)" }}
            >
              Aún no tienes servicios registrados
            </p>
            <p
              className="text-xs mt-1 max-w-sm mx-auto"
              style={{ color: "var(--tf-muted)" }}
            >
              Comienza por estructurar un nuevo servicio logístico definiendo su
              cobertura, cobros y capacidades.
            </p>
          </div>
        ) : serviciosFiltrados.length === 0 ? (
          <div
            className="rounded-2xl p-8 text-center"
            style={{
              background: "var(--tf-surface)",
              border: "1px solid var(--tf-border)",
            }}
          >
            <p
              className="text-sm font-medium"
              style={{ color: "var(--tf-muted)" }}
            >
              No se encontraron servicios que coincidan con tu búsqueda.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {serviciosFiltrados.map((servicio) => {
              const gananciaOperador = (
                Number(servicio.precio || 0) * 0.8
              ).toFixed(2);

              return (
                <article
                  key={servicio.id}
                  className="rounded-2xl p-6 transition-all"
                  style={{
                    background: "var(--tf-surface)",
                    border: "1px solid var(--tf-border)",
                    boxShadow: "0 1px 4px rgba(0,0,0,0.03)",
                  }}
                >
                  <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-3 mb-2">
                        <h3
                          className="text-lg font-bold"
                          style={{ color: "var(--tf-text)" }}
                        >
                          {servicio.nombre || `Servicio #${servicio.id}`}
                        </h3>

                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                          style={{
                            background:
                              servicio.estado === "ACTIVO"
                                ? "#dcfce7"
                                : "#fff4e5",
                            color:
                              servicio.estado === "ACTIVO"
                                ? "#15803d"
                                : "#b26200",
                            border:
                              servicio.estado === "ACTIVO"
                                ? "1px solid #bbf7d0"
                                : "1px solid #ffe7c4",
                          }}
                        >
                          {servicio.estado}
                        </span>
                      </div>

                      {servicio.descripcion && (
                        <p
                          className="text-xs mb-4 max-w-3xl"
                          style={{
                            color: "var(--tf-muted)",
                            lineHeight: "1.5",
                          }}
                        >
                          {servicio.descripcion}
                        </p>
                      )}

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <InfoField
                          label="Zona Cobertura"
                          value={servicio.zona_cobertura}
                        />
                        <InfoField
                          label="Capacidad de Carga"
                          value={`${servicio.capacidad_carga_kg} kg`}
                        />
                        <InfoField
                          label="Precio Base"
                          value={`Q${Number(servicio.precio).toFixed(2)}`}
                        />
                        <InfoField
                          label="Tu Retención (80%)"
                          value={`Q${gananciaOperador}`}
                          isAccent
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 lg:flex-col lg:w-40 lg:justify-center shrink-0">
                      <button
                        onClick={() =>
                          navigate(`/operador/servicios/${servicio.id}`)
                        }
                        className="flex-1 lg:w-full text-center rounded-xl px-3 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer"
                        style={{
                          background: "var(--tf-bg)",
                          border: "1px solid var(--tf-border)",
                          color: "var(--tf-text)",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.borderColor = "var(--tf-text)")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.borderColor =
                            "var(--tf-border)")
                        }
                      >
                        Ver Detalle
                      </button>

                      <button
                        onClick={() =>
                          navigate(
                            `/operador/servicios/${servicio.id}/editar`,
                            { state: { servicio } },
                          )
                        }
                        className="flex-1 lg:w-full text-center rounded-xl px-3 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer"
                        style={{
                          background: "var(--tf-bg)",
                          border: "1px solid var(--tf-border)",
                          color: "var(--tf-text)",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.borderColor =
                            "var(--tf-green)")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.borderColor =
                            "var(--tf-border)")
                        }
                      >
                        Editar
                      </button>

                      <button
                        onClick={() => cambiarEstado(servicio.id)}
                        className="flex-1 lg:w-full text-center rounded-xl px-3 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer"
                        style={{
                          background:
                            servicio.estado === "ACTIVO"
                              ? "#fff4e5"
                              : "#e0f2fe",
                          border: "1px solid transparent",
                          color:
                            servicio.estado === "ACTIVO"
                              ? "#b26200"
                              : "#0369a1",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.borderColor =
                            servicio.estado === "ACTIVO"
                              ? "#b26200"
                              : "#0369a1")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.borderColor = "transparent")
                        }
                      >
                        {servicio.estado === "ACTIVO" ? "Suspender" : "Activar"}
                      </button>

                      <button
                        onClick={() => setServicioParaEliminar(servicio.id)} // MODIFICADO: Abre el modal personalizado
                        className="flex-1 lg:w-full text-center rounded-xl px-3 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer"
                        style={{
                          background: "#fff0F0",
                          border: "1px solid transparent",
                          color: "#c53030",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.borderColor = "#c53030")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.borderColor = "transparent")
                        }
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* NUEVO: Modal de Confirmación Estilizado */}
      {servicioParaEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div
            className="w-full max-w-sm rounded-2xl p-6 shadow-xl border mx-4 animate-scale-up"
            style={{
              background: "var(--tf-surface)",
              borderColor: "var(--tf-border)",
            }}
          >
            <h3
              className="text-base font-bold mb-2"
              style={{ color: "var(--tf-text)" }}
            >
              ¿Eliminar servicio?
            </h3>
            <p className="text-xs mb-5" style={{ color: "var(--tf-muted)" }}>
              Esta acción no se puede deshacer. El servicio de envío se borrará
              permanentemente de tu catálogo.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setServicioParaEliminar(null)}
                className="rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer border hover:bg-black/5 transition-colors"
                style={{
                  color: "var(--tf-text)",
                  borderColor: "var(--tf-border)",
                  background: "transparent",
                }}
              >
                Cancelar
              </button>
              <button
                onClick={confirmarEliminar}
                className="rounded-xl px-4 py-2 text-xs font-bold text-white cursor-pointer transition-all active:scale-95"
                style={{ background: "#c53030" }}
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </OperatorLayout>
  );
}
