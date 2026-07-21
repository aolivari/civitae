import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Sun, Mail, Lock, LogIn, UserPlus, AlertCircle, CheckCircle2 } from 'lucide-react';

export const Login: React.FC = () => {
  const { signInWithEmail, signUpWithEmail, signInWithGoogle, isConfigured } = useAuth();
  const navigate = useNavigate();

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
      if (isSignUp) {
        const { error } = await signUpWithEmail(email, password);
        if (error) throw error;
        setSuccessMessage('¡Cuenta creada con éxito! Revisa tu email si requiere confirmación.');
      } else {
        const { error } = await signInWithEmail(email, password);
        if (error) throw error;
        navigate('/');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al autenticar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="bg-white border border-[#c2c9b8]/40 rounded-3xl p-6 sm:p-10 max-w-md w-full shadow-lg relative animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="text-center space-y-2 mb-8">
          <div className="w-14 h-14 bg-[#93c572]/20 text-[#3d6922] rounded-full flex items-center justify-center mx-auto shadow-xs">
            <Sun className="w-8 h-8" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[#1b1c1a]">
            {isSignUp ? 'Crear Cuenta VacaVibes' : '¡Hola de nuevo!'}
          </h1>
          <p className="text-sm text-[#77574d]">
            {isSignUp
              ? 'Empieza a planificar tus viajes de forma coqueta'
              : 'Accede a tus itinerarios y presupuestos'}
          </p>
        </div>

        {!isConfigured && (
          <div className="mb-6 p-4 bg-[#ff9e7c]/20 border border-[#ff9e7c]/50 rounded-2xl text-xs text-[#842800] space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4" />
              Supabase no configurado
            </p>
            <p>
              Agrega tu `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en `.env.local` para activar Auth en vivo.
            </p>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-6 p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-700 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Email / Password Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#42493c] mb-1 uppercase tracking-wider">
              Correo Electrónico
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#77574d] absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#f5f3ef] border border-[#c2c9b8]/50 rounded-2xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-[#3d6922]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#42493c] mb-1 uppercase tracking-wider">
              Contraseña
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#77574d] absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#f5f3ef] border border-[#c2c9b8]/50 rounded-2xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-[#3d6922]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !isConfigured}
            className="w-full py-3.5 px-4 bg-[#3d6922] hover:bg-[#2f531a] text-white rounded-2xl font-bold text-sm transition-all shadow-md active:scale-95 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 mt-2"
          >
            {isSignUp ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
            <span>{loading ? 'Cargando...' : isSignUp ? 'Registrarse' : 'Iniciar Sesión'}</span>
          </button>
        </form>

        {/* Toggle Sign-Up / Login */}
        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setErrorMessage(null);
              setSuccessMessage(null);
            }}
            className="text-xs font-bold text-[#77574d] hover:text-[#3d6922] underline cursor-pointer"
          >
            {isSignUp
              ? '¿Ya tienes una cuenta? Inicia sesión aquí'
              : '¿No tienes cuenta? Regístrate aquí'}
          </button>
        </div>
      </div>
    </div>
  );
};
