import { useState } from 'react';

export default function PasswordValidation() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  // Validación en tiempo real
  const handlePasswordChange = (e) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    validateSecurity(newPassword);
  };

  const validateSecurity = (pass) => {
    
    const isSecure = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/.test(pass);
    if (!isSecure && pass.length > 0) {
      setError('La contraseña debe tener al menos 8 caracteres, una letra y un número.');
    } else {
      setError('');
    }
  };

  const passwordsMatch = password === confirmPassword && password.length > 0;

  return (
    <div className="flex flex-col space-y-4 max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-bold text-gray-800">Seguridad de la Cuenta</h2>
      
      {/* Input Contraseña */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Contraseña*</label>
        <input
          type="password"
          value={password}
          onChange={handlePasswordChange}
          className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
            error ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Ingresa tu contraseña"
        />
        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      </div>

      {/* Input Confirmar Contraseña */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Confirmar Contraseña*</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none sm:text-sm ${
            confirmPassword.length > 0 
              ? passwordsMatch 
                ? 'border-green-500 focus:ring-green-500 focus:border-green-500' 
                : 'border-red-500 focus:ring-red-500 focus:border-red-500'
              : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
          }`}
          placeholder="Confirma tu contraseña"
        />
        {confirmPassword.length > 0 && !passwordsMatch && (
          <p className="mt-1 text-xs text-red-500">Las contraseñas no coinciden.</p>
        )}
        {passwordsMatch && (
          <p className="mt-1 text-xs text-green-600">¡Las contraseñas coinciden!</p>
        )}
      </div>
    </div>
  );
}