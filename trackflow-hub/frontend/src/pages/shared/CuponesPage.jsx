import { useEffect, useState } from "react";
import {
  crearCupon,
  eliminarCupon,
  enviarCupon,
  listarCupones,
} from "../../services/promotionServices";

const initialForm = {
  codigo: "",
  descuento: "10",
  fecha_inicio: "",
  fecha_fin: "",
  descripcion: "",
};

export default function CuponesPage() {
  const [cupones, setCupones] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [activeCouponSendId, setActiveCouponSendId] = useState(null);
  const [correoEnvio, setCorreoEnvio] = useState("");
  const [message, setMessage] = useState({ text: "", isError: false });
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Cargar cupones iniciales
  const cargar = async () => {
    setLoading(true);
    try {
      setCupones(await listarCupones());
    } catch (error) {
      setMessage({ text: error.message, isError: true });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  // Temporizador para limpiar los mensajes automáticamente después de 4 segundos
  useEffect(() => {
    if (message.text) {
      const timer = setTimeout(() => {
        setMessage({ text: "", isError: false });
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [message.text]);

  const actualizar = (event) => {
    const { name, value } = event.target;

    if (name === "descuento") {
      if (value === "") {
        setForm((current) => ({ ...current, [name]: "" }));
        return;
      }
      const soloNumeros = value.replace(/\D/g, "");
      const numero = Number(soloNumeros);

      if (numero >= 1 && numero <= 100) {
        setForm((current) => ({ ...current, [name]: soloNumeros }));
      }
      return;
    }

    setForm((current) => ({ ...current, [name]: value }));
  };

  const guardar = async (event) => {
    event.preventDefault();
    setActionLoading(true);
    try {
      setMessage({ text: "", isError: false });
      await crearCupon({ ...form, descuento: Number(form.descuento) });
      setForm(initialForm);
      await cargar();
      setMessage({ text: "Cupón creado correctamente.", isError: false });
    } catch (error) {
      setMessage({ text: error.message, isError: true });
    } finally {
      setActionLoading(false);
    }
  };

  const enviar = async (id) => {
    if (!correoEnvio.trim()) return;
    const correos = correoEnvio
      .split(",")
      .map((correo) => correo.trim())
      .filter(Boolean);

    setActionLoading(true);
    try {
      await enviarCupon(
        id,
        correos,
        "Tienes un descuento disponible para tu próximo servicio.",
      );
      setCorreoEnvio("");
      setActiveCouponSendId(null);
      setMessage({
        text: "Cupón enviado correctamente por correo.",
        isError: false,
      });
    } catch (error) {
      setMessage({ text: error.message, isError: true });
    } finally {
      setActionLoading(false);
    }
  };

  const borrar = async (id) => {
    if (!window.confirm("¿Estás seguro de que deseas eliminar este cupón?"))
      return;
    setActionLoading(true);
    try {
      await eliminarCupon(id);
      await cargar();
      setMessage({ text: "Cupón eliminado con éxito.", isError: false });
    } catch (error) {
      setMessage({ text: error.message, isError: true });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <section className="grid grid-cols-1 xl:grid-cols-[380px_1fr] gap-8 items-start p-4 max-w-[1600px] mx-auto antialiased">
      {/* Formulario Izquierdo: Crear Cupón */}
      <form
        onSubmit={guardar}
        className="p-6 rounded-2xl border backdrop-blur-sm shadow-md sticky top-6 transition-all"
        style={{
          background: "var(--tf-surface)",
          borderColor: "var(--tf-border)",
        }}
      >
        <div className="mb-6">
          <h2
            className="font-bold text-xl tracking-tight"
            style={{ color: "var(--tf-text)" }}
          >
            Crear Cupón
          </h2>
          <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>
            Genera nuevos códigos de descuento para tus clientes.
          </p>
        </div>

        <div className="grid gap-4">
          <div>
            <label
              className="block text-xs font-semibold mb-1.5 uppercase tracking-wider"
              style={{ color: "var(--tf-muted)" }}
            >
              Código del Cupón
            </label>
            <input
              name="codigo"
              value={form.codigo}
              onChange={actualizar}
              required
              placeholder="Ej: VERANO20"
              className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono tracking-wider focus:outline-none focus:ring-2 focus:ring-opacity-40 transition-all"
              style={{ borderColor: "var(--tf-border)" }}
            />
          </div>

          <div>
            <label
              className="block text-xs font-semibold mb-1.5 uppercase tracking-wider"
              style={{ color: "var(--tf-muted)" }}
            >
              Porcentaje Descuento
            </label>
            <div className="relative">
              <input
                name="descuento"
                value={form.descuento}
                onChange={actualizar}
                required
                type="text"
                inputMode="numeric"
                placeholder="10"
                className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold focus:outline-none focus:ring-2 transition-all"
                style={{ borderColor: "var(--tf-border)" }}
              />
              <span
                className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold pointer-events-none"
                style={{ color: "var(--tf-muted)" }}
              >
                %
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                className="block text-xs font-semibold mb-1.5 uppercase tracking-wider"
                style={{ color: "var(--tf-muted)" }}
              >
                Fecha Inicio
              </label>
              <input
                name="fecha_inicio"
                value={form.fecha_inicio}
                onChange={actualizar}
                required
                type="date"
                className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-all"
                style={{ borderColor: "var(--tf-border)" }}
              />
            </div>
            <div>
              <label
                className="block text-xs font-semibold mb-1.5 uppercase tracking-wider"
                style={{ color: "var(--tf-muted)" }}
              >
                Fecha Fin
              </label>
              <input
                name="fecha_fin"
                value={form.fecha_fin}
                onChange={actualizar}
                required
                type="date"
                className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-all"
                style={{ borderColor: "var(--tf-border)" }}
              />
            </div>
          </div>

          <div>
            <label
              className="block text-xs font-semibold mb-1.5 uppercase tracking-wider"
              style={{ color: "var(--tf-muted)" }}
            >
              Descripción / Condiciones
            </label>
            <textarea
              name="descripcion"
              value={form.descripcion}
              onChange={actualizar}
              placeholder="Detalla los términos o vigencia del servicio..."
              rows="3"
              className="w-full px-3.5 py-2.5 rounded-xl border text-sm resize-none focus:outline-none focus:ring-2 transition-all"
              style={{ borderColor: "var(--tf-border)" }}
            />
          </div>

          <button
            type="submit"
            disabled={actionLoading || !form.descuento}
            className="w-full mt-2 px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all duration-200 shadow-sm active:scale-[0.98] disabled:opacity-50"
            style={{ background: "var(--tf-green)", color: "white" }}
          >
            {actionLoading ? "Procesando..." : "Confirmar y Guardar"}
          </button>
        </div>
      </form>

      {/* Panel Derecho: Mensajes y Listado */}
      <div className="grid gap-6">
        {message.text && (
          <div
            className="px-4 py-3.5 rounded-xl text-sm font-medium border shadow-sm transition-all"
            style={{
              background: message.isError ? "#fee2e2" : "var(--tf-green-bg)",
              color: message.isError ? "var(--tf-danger)" : "var(--tf-green)",
              borderColor: message.isError
                ? "var(--tf-danger)"
                : "var(--tf-green)",
            }}
          >
            {message.text}
          </div>
        )}

        <div>
          <h2
            className="font-bold text-lg mb-4 flex items-center gap-2"
            style={{ color: "var(--tf-text)" }}
          >
            Cupones Activos
            {!loading && (
              <span
                className="text-xs px-2.5 py-0.5 rounded-full border font-normal"
                style={{
                  borderColor: "var(--tf-border)",
                  color: "var(--tf-muted)",
                }}
              >
                {cupones.length}
              </span>
            )}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {loading && (
              <div
                className="col-span-full py-12 text-center text-sm font-medium flex flex-col items-center gap-2"
                style={{ color: "var(--tf-muted)" }}
              >
                <span className="animate-pulse">
                  Buscando registros en la base de datos...
                </span>
              </div>
            )}

            {!loading &&
              cupones.map((cupon) => (
                <article
                  key={cupon.id}
                  className="p-5 rounded-2xl border flex flex-col justify-between shadow-sm hover:shadow-md transition-all duration-200"
                  style={{
                    background: "var(--tf-surface)",
                    borderColor: "var(--tf-border)",
                  }}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span
                          className="inline-block font-mono font-bold text-base px-3 py-1 rounded-lg border bg-neutral-50 tracking-wider shadow-inner"
                          style={{
                            color: "var(--tf-text)",
                            borderColor: "var(--tf-border)",
                          }}
                        >
                          {cupon.codigo}
                        </span>
                        <p
                          className="text-lg font-bold mt-2"
                          style={{ color: "var(--tf-green)" }}
                        >
                          {cupon.descuento}%{" "}
                          <span
                            className="text-xs font-normal uppercase tracking-wider"
                            style={{ color: "var(--tf-muted)" }}
                          >
                            de rebaja
                          </span>
                        </p>
                      </div>

                      <span
                        className="text-xs px-2.5 py-1 rounded-full font-semibold border"
                        style={{
                          background: cupon.vigente
                            ? "var(--tf-green-bg)"
                            : "#fee2e2",
                          color: cupon.vigente
                            ? "var(--tf-green)"
                            : "var(--tf-danger)",
                          borderColor: cupon.vigente
                            ? "var(--tf-green)"
                            : "transparent",
                        }}
                      >
                        {cupon.vigente ? "Disponible" : "Expirado"}
                      </span>
                    </div>

                    <div
                      className="text-xs mt-4 flex items-center gap-1 font-medium"
                      style={{ color: "var(--tf-muted)" }}
                    >
                      <span>Validez:</span>
                      <span className="font-semibold">
                        {cupon.fecha_inicio}
                      </span>
                      <span>al</span>
                      <span className="font-semibold">{cupon.fecha_fin}</span>
                    </div>

                    {cupon.descripcion && (
                      <p className="text-xs mt-3 p-2.5 rounded-xl border border-dashed text-stone-600 bg-stone-50/50 italic">
                        "{cupon.descripcion}"
                      </p>
                    )}
                  </div>

                  <div
                    className="mt-6 pt-4 border-t border-dashed"
                    style={{ borderColor: "var(--tf-border)" }}
                  >
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          if (activeCouponSendId === cupon.id) {
                            setActiveCouponSendId(null);
                          } else {
                            setActiveCouponSendId(cupon.id);
                            setCorreoEnvio("");
                          }
                        }}
                        className="flex-1 px-3 py-2 rounded-xl text-xs font-bold border text-center transition-all duration-150 active:scale-[0.98]"
                        style={{
                          background:
                            activeCouponSendId === cupon.id
                              ? "var(--tf-border)"
                              : "transparent",
                          color: "var(--tf-text)",
                          borderColor: "var(--tf-border)",
                        }}
                      >
                        {activeCouponSendId === cupon.id
                          ? "Cancelar"
                          : "Enviar por correo"}
                      </button>

                      <button
                        disabled={actionLoading}
                        onClick={() => borrar(cupon.id)}
                        className="px-3 py-2 rounded-xl text-xs font-bold transition-all duration-150 hover:opacity-90 active:scale-[0.98]"
                        style={{
                          background: "#fee2e2",
                          color: "var(--tf-danger)",
                        }}
                      >
                        Eliminar
                      </button>
                    </div>

                    {activeCouponSendId === cupon.id && (
                      <div
                        className="mt-3 p-3 rounded-xl border bg-stone-50/70 transition-all"
                        style={{ borderColor: "var(--tf-border)" }}
                      >
                        <label
                          className="block text-[11px] font-bold uppercase tracking-wider mb-1.5"
                          style={{ color: "var(--tf-muted)" }}
                        >
                          Múltiples correos separados por comas:
                        </label>
                        <div className="flex gap-2">
                          <input
                            value={correoEnvio}
                            onChange={(event) =>
                              setCorreoEnvio(event.target.value)
                            }
                            placeholder="ejemplo@correo.com, cliente@empresa.com"
                            className="flex-1 px-3 py-2 rounded-lg border text-xs bg-white focus:outline-none"
                            style={{ borderColor: "var(--tf-border)" }}
                            autoFocus
                          />
                          <button
                            disabled={actionLoading || !correoEnvio.trim()}
                            onClick={() => enviar(cupon.id)}
                            className="px-4 py-2 rounded-lg text-xs font-bold text-white transition-opacity disabled:opacity-40"
                            style={{ background: "var(--tf-green)" }}
                          >
                            {actionLoading ? "..." : "Enviar"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              ))}

            {!loading && cupones.length === 0 && (
              <div
                className="col-span-full p-12 rounded-2xl text-sm text-center border border-dashed"
                style={{
                  background: "var(--tf-surface)",
                  borderColor: "var(--tf-border)",
                  color: "var(--tf-muted)",
                }}
              >
                No hay cupones registrados todavía en el sistema.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
