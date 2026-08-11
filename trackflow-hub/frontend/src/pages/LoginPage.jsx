import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../lib/api";

const API = API_BASE_URL;

const ROLE_ROUTES = {
  ADMIN: "/admin/dashboard",
  CLIENTE: "/cliente/dashboard",
  OPERADOR: "/operador/dashboard",
  EMPRESA: "/empresa/dashboard",
};

// ── Icono de Logo Unificado ────────────────────────────────────────────────
function IconLogo() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-5 h-5 fill-none stroke-white stroke-2"
    >
      <path d="M12 2L2 7l10 5 10-5-10-5z" />
      <path d="M2 17l10 5 10-5" />
      <path d="M2 12l10 5 10-5" />
    </svg>
  );
}

// Spinner para estados de carga
function LoadingSpinner() {
  return (
    <div className="flex items-center gap-2">
      <svg
        className="animate-spin h-4 w-4 text-white"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        ></circle>
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        ></path>
      </svg>
      <span>Verificando...</span>
    </div>
  );
}

// ── Helpers de UI Adaptados ──────────────────────────────────────────────────
function InputField({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  onKeyDown,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword ? (showPassword ? "text" : "password") : type;

  return (
    <div className="w-full">
      <label className="block text-[11px] font-bold mb-1.5 uppercase tracking-wider text-[var(--tf-muted,#787774)]">
        {label}
      </label>
      <div className="relative">
        <input
          type={inputType}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          className={`w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-all duration-200 bg-[var(--tf-bg,#FFFFFF)] text-[var(--tf-text,#2F3437)] border
            ${
              error
                ? "border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                : "border-[var(--tf-border,#EAEAEA)] focus:border-[var(--tf-green,#10b981)] focus:ring-4 focus:ring-[var(--tf-green,#10b981)]/15"
            }`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[var(--tf-muted,#787774)] hover:text-[var(--tf-text,#2F3437)] transition-colors cursor-pointer px-2 py-1 rounded-md hover:bg-neutral-100"
          >
            {showPassword ? "Ocultar" : "Mostrar"}
          </button>
        )}
      </div>
      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-500">{error}</p>
      )}
    </div>
  );
}

function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div className="px-4 py-3 rounded-xl text-xs font-bold bg-red-50 text-red-700 border border-red-200 flex items-center gap-2.5 animate-fadeIn">
      <svg
        className="w-4 h-4 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
        />
      </svg>
      <span>{message}</span>
    </div>
  );
}

// ── Pantalla de credenciales ────────────────────────────────────────────────
function CredentialsStep({
  onSuccess2FA,
  onPasswordChangeRequired,
  onSuccessLogin,
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setError("");

    if (!email.trim()) {
      setError("Ingresa tu correo electrónico.");
      return;
    }
    if (!password) {
      setError("Ingresa tu contraseña.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API}/usuarios/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.motivo ? `${data.error} Motivo: ${data.motivo}` : data.error || "Credenciales incorrectas.");
        return;
      }

      if (data.requiere_2fa) {
        onSuccess2FA(email);
        return;
      }

      localStorage.setItem("access", data.tokens.access);
      localStorage.setItem("refresh", data.tokens.refresh);
      localStorage.setItem("token", data.tokens.access);
      localStorage.setItem("rol", data.rol);

      if (data.requiere_cambio_password) {
        onPasswordChangeRequired(data.rol);
        return;
      }

      onSuccessLogin(data.rol);
    } catch {
      setError("No se pudo conectar con el servidor. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSubmit();
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-black mb-1 text-[var(--tf-text,#2F3437)] tracking-tight">
          Iniciar sesión
        </h2>
        <p className="text-xs text-[var(--tf-muted,#787774)] font-medium">
          Ingresa tus credenciales para continuar al panel de control.
        </p>
      </div>

      <ErrorBanner message={error} />

      <div className="flex flex-col gap-4">
        <InputField
          label="Correo electrónico"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="tucorreo@ejemplo.com"
          onKeyDown={handleKeyDown}
        />
        <InputField
          label="Contraseña"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="••••••••"
          onKeyDown={handleKeyDown}
        />
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="w-full h-11 flex items-center justify-center rounded-xl text-sm font-bold text-white bg-[var(--tf-green,#10b981)] hover:bg-[#059669] transition-all duration-200 cursor-pointer disabled:opacity-50 active:scale-[0.98] shadow-sm shadow-[var(--tf-green)]/10"
      >
        {loading ? <LoadingSpinner /> : "Ingresar al sistema"}
      </button>
    </div>
  );
}

// ── Cambio obligatorio de contraseña temporal ───────────────────────────────
function ChangePasswordStep({ rol, onSuccessLogin }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setError("");

    if (!password) {
      setError("Ingresa tu nueva contraseña.");
      return;
    }
    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    try {
      const token =
        localStorage.getItem("access") || localStorage.getItem("token");
      const res = await fetch(`${API}/usuarios/cambiar-password-temporal/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ password, confirm_password: confirmPassword }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "No se pudo actualizar la contraseña.");
        return;
      }

      onSuccessLogin(data.rol || rol);
    } catch {
      setError("No se pudo conectar con el servidor. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSubmit();
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-black mb-1 text-[var(--tf-text,#2F3437)] tracking-tight">
          Cambiar contraseña
        </h2>
        <p className="text-xs text-[var(--tf-muted,#787774)] font-medium">
          Tu cuenta usa una contraseña temporal de seguridad. Elige una
          definitiva.
        </p>
      </div>

      <ErrorBanner message={error} />

      <div className="flex flex-col gap-4">
        <InputField
          label="Nueva contraseña"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="Mínimo 8 caracteres"
          onKeyDown={handleKeyDown}
        />
        <InputField
          label="Confirmar contraseña"
          type="password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          placeholder="Repite tu nueva contraseña"
          onKeyDown={handleKeyDown}
        />
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="w-full h-11 flex items-center justify-center rounded-xl text-sm font-bold text-white bg-[var(--tf-green,#10b981)] hover:bg-[#059669] transition-all duration-200 cursor-pointer disabled:opacity-50 active:scale-[0.98]"
      >
        {loading ? <LoadingSpinner /> : "Actualizar y Entrar"}
      </button>
    </div>
  );
}

// ── Pantalla de 2FA (solo admin) ────────────────────────────────────────────
function TwoFAStep({ email, onSuccessLogin, onBack }) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setError("");
    if (!code.trim()) {
      setError("Ingresa el código de verificación.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API}/usuarios/login/2fa/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token: code }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Código inválido o expirado.");
        return;
      }

      localStorage.setItem("access", data.tokens.access);
      localStorage.setItem("refresh", data.tokens.refresh);
      localStorage.setItem("token", data.tokens.access);
      localStorage.setItem("rol", data.rol);
      onSuccessLogin(data.rol);
    } catch {
      setError("No se pudo conectar con el servidor. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSubmit();
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-bold mb-4 cursor-pointer text-[var(--tf-muted,#787774)] hover:text-[var(--tf-text,#2F3437)] transition-colors uppercase tracking-wider"
        >
          &larr; Cancelar ingreso
        </button>

        <h2 className="text-2xl font-black mb-1.5 text-[var(--tf-text,#2F3437)] tracking-tight">
          Código de Seguridad
        </h2>
        <p className="text-xs leading-relaxed text-[var(--tf-muted,#787774)] font-medium">
          Hemos enviado un token temporal a{" "}
          <span className="font-bold text-[var(--tf-text,#2F3437)]">
            {email}
          </span>
          . Expira en 2 minutos.
        </p>
      </div>

      <ErrorBanner message={error} />

      <InputField
        label="Código de verificación (2FA)"
        value={code}
        onChange={setCode}
        placeholder="Ej. 123456"
        onKeyDown={handleKeyDown}
      />

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="w-full h-11 flex items-center justify-center rounded-xl text-sm font-bold text-white bg-[var(--tf-green,#10b981)] hover:bg-[#059669] transition-all duration-200 cursor-pointer disabled:opacity-50 active:scale-[0.98]"
      >
        {loading ? <LoadingSpinner /> : "Verificar código"}
      </button>
    </div>
  );
}

// ── Componente Principal ────────────────────────────────────────────────────
export default function LoginPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState("credentials");
  const [adminEmail, setAdminEmail] = useState("");
  const [pendingRole, setPendingRole] = useState("");

  const handleSuccess2FA = (email) => {
    setAdminEmail(email);
    setStep("2fa");
  };

  const handlePasswordChangeRequired = (rol) => {
    setPendingRole(rol);
    setStep("change-password");
  };

  const handleSuccessLogin = (rol) => {
    const route = ROLE_ROUTES[rol] ?? "/";
    navigate(route);
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-[#F7F6F3] text-[#2F3437]"
      style={{
        fontFamily:
          "'SF Pro Display', 'Geist Sans', 'Helvetica Neue', sans-serif",
      }}
    >
      {/* Navbar Minimalista Premium */}
      <nav className="flex items-center justify-between px-6 md:px-12 py-4 bg-[#0f2018] border-b border-white/5 shadow-md">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-[var(--tf-green,#10b981)] group-hover:scale-105 transition-transform duration-200">
            <IconLogo />
          </div>
          <span className="font-black text-xl tracking-tight text-white">
            TrackFlow<span className="text-[#4ade80] font-medium">HUB</span>
          </span>
        </button>

        <button
          onClick={() => navigate("/registro")}
          className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border border-white/10 text-white bg-white/5 hover:bg-white/10 active:scale-[0.97]"
        >
          Crear cuenta
        </button>
      </nav>

      {/* Formulario Centrado Limpio estilo Notion/Linear */}
      <main className="flex-1 flex items-center justify-center px-4 py-20 relative">
        <div className="w-full max-w-md p-8 rounded-2xl bg-[var(--tf-surface,#FFFFFF)] border border-[var(--tf-border,#EAEAEA)] shadow-[0_8px_30px_rgb(0,0,0,0.03)]">
          {step === "credentials" && (
            <CredentialsStep
              onSuccess2FA={handleSuccess2FA}
              onPasswordChangeRequired={handlePasswordChangeRequired}
              onSuccessLogin={handleSuccessLogin}
            />
          )}

          {step === "2fa" && (
            <TwoFAStep
              email={adminEmail}
              onSuccessLogin={handleSuccessLogin}
              onBack={() => setStep("credentials")}
            />
          )}

          {step === "change-password" && (
            <ChangePasswordStep
              rol={pendingRole}
              onSuccessLogin={handleSuccessLogin}
            />
          )}

          {step === "credentials" && (
            <div className="mt-8 pt-6 border-t border-[var(--tf-border,#EAEAEA)] text-center">
              <p className="text-xs text-[var(--tf-muted,#787774)] font-medium">
                ¿Nuevo en la plataforma logística?{" "}
                <button
                  onClick={() => navigate("/registro")}
                  className="cursor-pointer font-bold text-[var(--tf-green,#10b981)] hover:underline bg-transparent border-none p-0"
                >
                  Regístrate aquí
                </button>
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Footer Sincronizado Corporativo */}
      <footer className="px-8 py-5 text-center bg-[#0f2018] border-t border-white/5">
        <p className="text-[11px] font-semibold text-white/40 uppercase tracking-widest">
          © 2026 TrackFlow-HUB · AyD1 Escuela de Vacaciones · USAC
        </p>
      </footer>
    </div>
  );
}
