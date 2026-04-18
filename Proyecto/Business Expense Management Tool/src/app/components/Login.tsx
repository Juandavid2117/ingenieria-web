import { useState } from 'react';
import { Shield, Lock, Mail, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react';

interface LoginProps {
  onLogin: (email: string, password: string) => Promise<string | null>;
}

const DEMO_ACCOUNTS = [
  { email: 'admin@iso27001.com', password: 'admin123', role: 'Administrador', color: 'bg-[#334155]' },
  { email: 'auditor@iso27001.com', password: 'auditor123', role: 'Auditor', color: 'bg-[#0369A1]' },
  { email: 'contacto@techcorp.com', password: 'techcorp123', role: 'Empresa', color: 'bg-[#6D28D9]' },
];

export function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Por favor complete todos los campos.');
      return;
    }
    setError(null);
    setIsLoading(true);
    const err = await onLogin(email, password);
    if (err) {
      setError(err);
      setIsLoading(false);
    }
  };

  const fillDemo = (acc: (typeof DEMO_ACCOUNTS)[0]) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#334155]/5 rounded-full" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-[#334155]/5 rounded-full" />
        <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-[#22C55E]/5 rounded-full" />
      </div>

      <div className="relative w-full max-w-4xl flex flex-col lg:flex-row gap-8 items-center">

        {/* Left side – Branding */}
        <div className="flex-1 text-center lg:text-left">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#334155] rounded-2xl mb-5 shadow-lg">
            <Shield className="w-9 h-9 text-[#22C55E]" />
          </div>
          <h1 className="text-3xl text-[#0F172A] mb-3">
            AuditISO <span className="text-[#334155]">27001</span>
          </h1>
          <p className="text-[#64748B] text-base mb-6 max-w-sm lg:max-w-none">
            Plataforma profesional de auditoría y gestión de riesgos de seguridad de la información.
          </p>

          <div className="space-y-2">
            <p className="text-xs uppercase tracking-wider text-[#94A3B8] mb-3">Accesos de demostración</p>
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => fillDemo(acc)}
                className="w-full lg:w-auto flex items-center gap-3 px-4 py-2.5 bg-white border border-[#E2E8F0] rounded-xl hover:border-[#334155] hover:shadow-md transition-all group text-left"
              >
                <span className={`w-8 h-8 rounded-lg ${acc.color} flex items-center justify-center flex-shrink-0`}>
                  <span className="text-white text-xs font-bold">{acc.role[0]}</span>
                </span>
                <div>
                  <p className="text-sm text-[#0F172A]">{acc.role}</p>
                  <p className="text-xs text-[#94A3B8]">{acc.email}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right side – Login form */}
        <div className="w-full lg:w-[420px] bg-white rounded-2xl shadow-xl border border-[#E2E8F0] p-8">
          <div className="mb-7">
            <h2 className="text-xl text-[#0F172A] mb-1">Iniciar sesión</h2>
            <p className="text-sm text-[#64748B]">Ingrese sus credenciales para acceder</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Error alert */}
            {error && (
              <div className="flex items-start gap-3 bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] rounded-xl p-3.5">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm text-[#374151] mb-1.5">
                Correo Electrónico
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#94A3B8]" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(null); }}
                  className={`w-full pl-10 pr-4 py-3 border rounded-xl text-sm text-[#0F172A] placeholder-[#CBD5E1] focus:outline-none focus:ring-2 transition-all ${
                    error ? 'border-[#EF4444] focus:ring-[#EF4444]/20' : 'border-[#E2E8F0] focus:ring-[#334155]/20 focus:border-[#334155]'
                  }`}
                  placeholder="correo@empresa.com"
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm text-[#374151] mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#94A3B8]" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(null); }}
                  className={`w-full pl-10 pr-12 py-3 border rounded-xl text-sm text-[#0F172A] placeholder-[#CBD5E1] focus:outline-none focus:ring-2 transition-all ${
                    error ? 'border-[#EF4444] focus:ring-[#EF4444]/20' : 'border-[#E2E8F0] focus:ring-[#334155]/20 focus:border-[#334155]'
                  }`}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#64748B] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-[#334155] hover:bg-[#1E293B] disabled:bg-[#94A3B8] text-white py-3 rounded-xl transition-all text-sm shadow-md hover:shadow-lg disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Verificando credenciales...
                </>
              ) : (
                'Iniciar Sesión'
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#F1F5F9]">
            <div className="flex items-center justify-center gap-2 text-xs text-[#94A3B8]">
              <Shield className="w-3.5 h-3.5" />
              <span>Conexión segura SSL/TLS • ISO/IEC 27001</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
