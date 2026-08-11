import { useEffect, useState } from "react";
import OperatorCalendar from "../../components/OperatorCalendar";
import OperatorLayout from "../../components/OperatorLayout";
import {
  listarCalendarioReservaciones,
  listarServicios,
} from "../../services/operatorServices";

export default function CalendarioPage() {
  const [servicios, setServicios] = useState([]);
  const [eventos, setEventos] = useState([]);
  const [servicioId, setServicioId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    listarServicios()
      .then((data) => setServicios(Array.isArray(data) ? data : []))
      .catch(() => setServicios([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError("");
    listarCalendarioReservaciones({ servicioId })
      .then((data) => setEventos(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [servicioId]);

  return (
    <OperatorLayout title="Calendario">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        <header className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: "var(--tf-text)" }}>
              Reservaciones programadas
            </h1>
            <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>
              Consulta la agenda general o filtra por un servicio especifico.
            </p>
          </div>
        </header>

        {error && (
          <div className="rounded-xl px-4 py-3 text-xs font-medium" style={{ background: "#fce8e6", color: "#a82216" }}>
            {error}
          </div>
        )}

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl p-5" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
            <p className="text-3xl font-black" style={{ color: "var(--tf-text)" }}>{eventos.length}</p>
            <p className="text-xs font-bold uppercase mt-1" style={{ color: "var(--tf-muted)" }}>Reservaciones</p>
          </div>
          <div className="rounded-2xl p-5" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
            <p className="text-3xl font-black" style={{ color: "var(--tf-green)" }}>
              {new Set(eventos.map((evento) => String(evento.start || "").slice(0, 10))).size}
            </p>
            <p className="text-xs font-bold uppercase mt-1" style={{ color: "var(--tf-muted)" }}>Dias con actividad</p>
          </div>
          <div className="rounded-2xl p-5" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
            <p className="text-3xl font-black" style={{ color: "#d97706" }}>
              {servicioId ? "Servicio" : "General"}
            </p>
            <p className="text-xs font-bold uppercase mt-1" style={{ color: "var(--tf-muted)" }}>Vista actual</p>
          </div>
        </section>

        <OperatorCalendar
          eventos={eventos}
          servicios={servicios}
          servicioId={servicioId}
          onServicioChange={setServicioId}
          loading={loading}
        />
      </div>
    </OperatorLayout>
  );
}
