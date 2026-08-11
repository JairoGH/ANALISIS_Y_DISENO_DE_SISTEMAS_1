import { useEffect, useMemo, useState } from "react";
import ClientLayout from "../../components/ClientLayout";
import {
  listarMetodosPago,
  registrarMetodoAlternativo,
  registrarTarjeta,
} from "../../services/paymentServices";

const CARD_INITIAL = {
  numero: "",
  titular: "",
  vencimiento: "",
  cvv: "",
};

function luhn(numero) {
  const digits = numero.replace(/\D/g, "").split("").map(Number);
  if (digits.length < 12) return false;
  let sum = 0;
  const parity = digits.length % 2;
  digits.forEach((digit, index) => {
    let value = digit;
    if (index % 2 === parity) {
      value *= 2;
      if (value > 9) value -= 9;
    }
    sum += value;
  });
  return sum % 10 === 0;
}

export default function MetodosPagoPage() {
  const [metodos, setMetodos] = useState([]);
  const [card, setCard] = useState(CARD_INITIAL);
  const [alternateType, setAlternateType] = useState("WALLET");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const tarjetaValida = useMemo(() => luhn(card.numero), [card.numero]);

  const cargar = async () => {
    setLoading(true);
    setError("");
    try {
      setMetodos(await listarMetodosPago());
    } catch (err) {
      setError(err.message || "No se pudieron cargar los metodos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const submitCard = async (event) => {
    event.preventDefault();
    if (!tarjetaValida) {
      setError("La tarjeta no cumple el algoritmo de Luhn.");
      return;
    }
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await registrarTarjeta(card);
      setCard(CARD_INITIAL);
      setMessage("Tarjeta registrada con saldo inicial de Q1,000.");
      await cargar();
    } catch (err) {
      setError(err.message || "No se pudo registrar la tarjeta.");
    } finally {
      setSaving(false);
    }
  };

  const submitAlternate = async () => {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await registrarMetodoAlternativo({ tipo: alternateType });
      setMessage("Metodo alternativo registrado con saldo inicial de Q1,000.");
      await cargar();
    } catch (err) {
      setError(err.message || "No se pudo registrar el metodo.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ClientLayout title="Metodos de pago">
      <div className="max-w-7xl mx-auto grid xl:grid-cols-[1fr_1.1fr] gap-6">
        <section className="rounded-2xl p-6" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
          <h1 className="text-xl font-bold" style={{ color: "var(--tf-text)" }}>Registrar tarjeta</h1>
          <p className="text-sm mt-1" style={{ color: "var(--tf-muted)" }}>Las tarjetas simuladas validas reciben Q1,000 de saldo.</p>

          {error && <Alert tone="error">{error}</Alert>}
          {message && <Alert>{message}</Alert>}

          <form onSubmit={submitCard} className="grid gap-4 mt-5">
            <Field label="Numero de tarjeta">
              <input
                value={card.numero}
                onChange={(e) => setCard((prev) => ({ ...prev, numero: e.target.value }))}
                placeholder="4111 1111 1111 1111"
                className="input-like"
              />
              {card.numero && (
                <span className="text-xs font-semibold" style={{ color: tarjetaValida ? "#15803d" : "#a82216" }}>
                  {tarjetaValida ? "Tarjeta valida" : "Tarjeta invalida"}
                </span>
              )}
            </Field>
            <Field label="Titular">
              <input value={card.titular} onChange={(e) => setCard((prev) => ({ ...prev, titular: e.target.value }))} className="input-like" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Vencimiento">
                <input value={card.vencimiento} onChange={(e) => setCard((prev) => ({ ...prev, vencimiento: e.target.value }))} placeholder="12/29" className="input-like" />
              </Field>
              <Field label="CVV">
                <input value={card.cvv} onChange={(e) => setCard((prev) => ({ ...prev, cvv: e.target.value }))} placeholder="123" className="input-like" />
              </Field>
            </div>
            <button disabled={saving} className="px-5 py-3 rounded-xl text-xs font-bold text-white disabled:opacity-60" style={{ background: "var(--tf-green)", border: "none" }}>
              {saving ? "Guardando..." : "Registrar tarjeta"}
            </button>
          </form>

          <div className="mt-6 pt-6" style={{ borderTop: "1px solid var(--tf-border)" }}>
            <h2 className="text-sm font-bold" style={{ color: "var(--tf-text)" }}>Segundo metodo simulado</h2>
            <div className="flex gap-3 mt-3">
              <select value={alternateType} onChange={(e) => setAlternateType(e.target.value)} className="input-like">
                <option value="WALLET">Wallet</option>
                <option value="TRANSFERENCIA">Transferencia</option>
              </select>
              <button type="button" onClick={submitAlternate} disabled={saving} className="px-4 py-2 rounded-xl text-xs font-bold" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)", color: "var(--tf-text)" }}>
                Crear
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-2xl p-6" style={{ background: "var(--tf-surface)", border: "1px solid var(--tf-border)" }}>
          <h2 className="text-xl font-bold" style={{ color: "var(--tf-text)" }}>Metodos registrados</h2>
          {loading ? (
            <p className="text-sm mt-4" style={{ color: "var(--tf-muted)" }}>Cargando...</p>
          ) : metodos.length === 0 ? (
            <p className="text-sm mt-4" style={{ color: "var(--tf-muted)" }}>Aun no tienes metodos de pago.</p>
          ) : (
            <div className="grid gap-3 mt-5">
              {metodos.map((metodo) => (
                <article key={metodo.id} className="rounded-xl p-4" style={{ background: "var(--tf-bg)", border: "1px solid var(--tf-border)" }}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold" style={{ color: "var(--tf-text)" }}>{metodo.nombre}</h3>
                      <p className="text-xs mt-1" style={{ color: "var(--tf-muted)" }}>{metodo.tipo} {metodo.numero_enmascarado ? `- ${metodo.numero_enmascarado}` : ""}</p>
                    </div>
                    <span className="text-sm font-bold" style={{ color: "var(--tf-green)" }}>Q{metodo.saldo}</span>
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

function Field({ label, children }) {
  return <label className="flex flex-col gap-2"><span className="text-[10px] uppercase tracking-wider font-bold" style={{ color: "var(--tf-muted)" }}>{label}</span>{children}</label>;
}

function Alert({ children, tone = "success" }) {
  const colors = tone === "error" ? ["#fce8e6", "#a82216", "#fad4d0"] : ["#dcfce7", "#15803d", "#bbf7d0"];
  return <div className="rounded-xl px-4 py-3 text-sm mt-4" style={{ background: colors[0], color: colors[1], border: `1px solid ${colors[2]}` }}>{children}</div>;
}
