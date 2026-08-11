import { useMemo, useState } from "react";
import { API_BASE_URL } from "../lib/api";

const WEEK_DAYS = ["Lun", "Mar", "Mie", "Jue", "Vie", "Sab", "Dom"];

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function sameDay(a, b) {
  return dateKey(a) === dateKey(b);
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date, amount) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

function formatMonth(date) {
  return new Intl.DateTimeFormat("es-GT", {
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatLongDate(date) {
  return new Intl.DateTimeFormat("es-GT", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatTime(value) {
  if (!value) return "--:--";
  return new Intl.DateTimeFormat("es-GT", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatDateTime(value) {
  if (!value) return "Sin fecha";
  return new Intl.DateTimeFormat("es-GT", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function estadoTone(estado) {
  if (estado === "ACTIVO" || estado === "ENTREGADO") return ["rgba(34,197,94,0.12)", "var(--tf-green)"];
  if (estado === "EN_TRANSITO") return ["rgba(217,119,6,0.12)", "#b45309"];
  if (estado === "CANCELADO") return ["rgba(220,38,38,0.10)", "#b91c1c"];
  return ["var(--tf-bg)", "var(--tf-muted)"];
}

function monthCells(monthDate) {
  const first = startOfMonth(monthDate);
  const startOffset = (first.getDay() + 6) % 7;
  const gridStart = new Date(first);
  gridStart.setDate(first.getDate() - startOffset);

  return Array.from({ length: 42 }, (_, index) => {
    const cell = new Date(gridStart);
    cell.setDate(gridStart.getDate() + index);
    return cell;
  });
}

function MiniBadge({ estado }) {
  const [background, color] = estadoTone(estado);
  return (
    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ background, color }}>
      {estado}
    </span>
  );
}

function ReservationModal({ event, onClose }) {
  const [cargando, setCargando] = useState(false);

  if (!event) return null;

  const marcarEnvioComoEntregado = async () => {
    // Se eliminó el window.confirm como solicitaste
    setCargando(true);
    try {
      const token = localStorage.getItem("access") || localStorage.getItem("token");
      
      // Usamos API_BASE_URL para evitar el error de CORS y "Failed to fetch"
      const response = await fetch(`${API_BASE_URL}/usuarios/registro/operador/reservaciones/${event.id}/entregar/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Error al entregar.");

      window.location.reload(); // Recarga rápida y limpia para actualizar vistas
    } catch (error) {
      alert(error.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.45)" }}>
      <div className="w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
        <div className="px-6 py-4 flex items-start justify-between gap-4" style={{ borderBottom: "1px solid var(--tf-border)" }}>
          <div>
            <p className="text-[10px] uppercase font-black tracking-wider" style={{ color: "var(--tf-muted)" }}>
              Reservacion #{event.id}
            </p>
            <h2 className="text-lg font-black mt-1" style={{ color: "var(--tf-text)" }}>
              {event.servicio_nombre}
            </h2>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-xl text-lg font-bold transition-colors hover:bg-gray-100" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-muted)" }}>
            ✕
          </button>
        </div>

        <div className="p-6 flex flex-col gap-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Info label="Estado" value={<MiniBadge estado={event.estado} />} />
            <Info label="Inicio" value={formatDateTime(event.start)} />
            <Info label="Fin" value={formatDateTime(event.end)} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Info label="Cliente" value={event.cliente_nombre || "Sin cliente"} />
            <Info label="Servicio" value={event.servicio_nombre || `#${event.servicio_id}`} />
            <Info label="Origen" value={event.direccion_origen || "Sin origen"} />
            <Info label="Destino" value={event.direccion_destino || "Sin destino"} />
          </div>

          {/* Botón rediseñado con el estilo Trackflow */}
          {event.estado !== "ENTREGADO" && event.estado !== "CANCELADO" && (
            <div className="pt-4 mt-2" style={{ borderTop: "1px dashed var(--tf-border)" }}>
              <button
                onClick={marcarEnvioComoEntregado}
                disabled={cargando}
                className="w-full py-3.5 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90 disabled:opacity-50 flex justify-center items-center gap-2"
                style={{ background: "var(--tf-green)", border: "none" }}
              >
                {cargando ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  "Marcar como Entregado"
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-xl p-4" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
      <p className="text-[10px] uppercase font-black tracking-wider" style={{ color: "var(--tf-muted)" }}>{label}</p>
      <div className="text-sm font-bold mt-1 break-words" style={{ color: "var(--tf-text)" }}>{value}</div>
    </div>
  );
}

export default function OperatorCalendar({
  eventos = [],
  servicios = [],
  servicioId = "",
  onServicioChange,
  loading = false,
}) {
  const [monthDate, setMonthDate] = useState(startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState(null);

  const eventsByDay = useMemo(() => {
    return eventos.reduce((acc, event) => {
      const key = dateKey(new Date(event.start));
      acc[key] = acc[key] || [];
      acc[key].push(event);
      return acc;
    }, {});
  }, [eventos]);

  const selectedEvents = eventsByDay[dateKey(selectedDate)] || [];
  const cells = monthCells(monthDate);
  const activeService = servicios.find((servicio) => String(servicio.id) === String(servicioId));
  const goToMonth = (nextMonth) => {
    const normalized = startOfMonth(nextMonth);
    setMonthDate(normalized);
    setSelectedDate(normalized);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1.25fr_0.75fr] gap-6">
      <section className="rounded-2xl overflow-hidden" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
        <div className="p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4" style={{ borderBottom: "1px solid var(--tf-border)" }}>
          <div>
            <p className="text-[10px] uppercase font-black tracking-wider" style={{ color: "var(--tf-muted)" }}>
              Calendario mensual
            </p>
            <h2 className="text-2xl font-black capitalize mt-1" style={{ color: "var(--tf-text)" }}>
              {formatMonth(monthDate)}
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <select
              value={servicioId}
              onChange={(e) => onServicioChange?.(e.target.value)}
              className="input-like sm:w-64"
            >
              <option value="">Todos los servicios</option>
              {servicios.map((servicio) => (
                <option key={servicio.id} value={servicio.id}>
                  {servicio.nombre}
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <button onClick={() => goToMonth(addMonths(monthDate, -1))} className="w-10 h-10 rounded-xl font-bold" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}>
                {"<"}
              </button>
              <button onClick={() => { const today = new Date(); setMonthDate(startOfMonth(today)); setSelectedDate(today); }} className="px-4 h-10 rounded-xl text-xs font-bold" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}>
                Hoy
              </button>
              <button onClick={() => goToMonth(addMonths(monthDate, 1))} className="w-10 h-10 rounded-xl font-bold" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}>
                {">"}
              </button>
            </div>
          </div>
        </div>

        <div className="p-5">
          <div className="grid grid-cols-7 gap-2 mb-2">
            {WEEK_DAYS.map((day) => (
              <div key={day} className="text-center text-[10px] font-black uppercase" style={{ color: "var(--tf-muted)" }}>
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {cells.map((cell) => {
              const key = dateKey(cell);
              const dayEvents = eventsByDay[key] || [];
              const isCurrentMonth = cell.getMonth() === monthDate.getMonth();
              const isSelected = sameDay(cell, selectedDate);
              const isToday = sameDay(cell, new Date());

              return (
                <button
                  key={key}
                  onClick={() => setSelectedDate(cell)}
                  className="relative min-h-24 rounded-2xl p-2 text-left transition-all"
                  style={{
                    background: isSelected ? "var(--tf-green-bg)" : "var(--tf-bg)",
                    border: isSelected ? "1px solid var(--tf-green)" : "1px solid var(--tf-border)",
                    color: isCurrentMonth ? "var(--tf-text)" : "rgba(107,124,116,0.45)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black">{cell.getDate()}</span>
                    {isToday && <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--tf-green)" }} />}
                  </div>

                  {dayEvents.length > 0 && (
                    <div className="mt-3 flex flex-col gap-1">
                      {dayEvents.slice(0, 2).map((event) => (
                        <span key={event.id} className="h-1.5 rounded-full" style={{ background: event.estado === "CANCELADO" ? "#dc2626" : event.estado === "EN_TRANSITO" ? "#d97706" : "var(--tf-green)" }} />
                      ))}
                      {dayEvents.length > 2 && (
                        <span className="text-[10px] font-bold" style={{ color: "var(--tf-muted)" }}>
                          +{dayEvents.length - 2} mas
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <aside className="rounded-2xl overflow-hidden" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
        <div className="p-5" style={{ borderBottom: "1px solid var(--tf-border)" }}>
          <p className="text-[10px] uppercase font-black tracking-wider" style={{ color: "var(--tf-muted)" }}>
            {activeService ? activeService.nombre : "Vista por servicios"}
          </p>
          <h2 className="text-lg font-black capitalize mt-1" style={{ color: "var(--tf-text)" }}>
            {formatLongDate(selectedDate)}
          </h2>
          <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>
            {selectedEvents.length} reservacion{selectedEvents.length === 1 ? "" : "es"} para esta fecha
          </p>
        </div>

        <div className="p-5">
          {loading ? (
            <div className="h-40 flex items-center justify-center">
              <div className="w-8 h-8 border-2 rounded-full animate-spin" style={{ borderColor: "var(--tf-border)", borderTopColor: "var(--tf-green)" }} />
            </div>
          ) : selectedEvents.length === 0 ? (
            <div className="py-14 text-center">
              <p className="text-sm font-bold" style={{ color: "var(--tf-text)" }}>Sin reservaciones</p>
              <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>Selecciona otra fecha o cambia el servicio.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {selectedEvents.map((event) => (
                <button
                  key={event.id}
                  onClick={() => setSelectedEvent(event)}
                  className="w-full rounded-xl p-4 text-left transition-all hover:border-[var(--tf-green)]"
                  style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-black" style={{ color: "var(--tf-text)" }}>{event.servicio_nombre}</p>
                      <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>
                        {formatTime(event.start)} - {formatTime(event.end)}
                      </p>
                    </div>
                    <MiniBadge estado={event.estado} />
                  </div>
                  <p className="text-xs mt-3" style={{ color: "var(--tf-muted)" }}>
                    Cliente: {event.cliente_nombre || "Sin cliente"}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </aside>

      <ReservationModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
    </div>
  );
}