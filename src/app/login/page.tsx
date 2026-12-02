'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Zap,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  TrendingUp,
  BarChart3,
  FileText,
  CheckCircle2,
} from 'lucide-react';
import { HeaderInstallButton } from '@/components/InstallPwaButton';
import { BrandLogo } from '@/components/BrandLogo';

const FEATURES = [
  { icon: TrendingUp, label: 'Controlo diário de caixa em tempo real' },
  { icon: BarChart3, label: 'Relatórios semanais e mensais automáticos' },
  { icon: FileText, label: 'Substituição total dos cadernos em papel' },
  { icon: CheckCircle2, label: 'Fecho de relatórios com auditoria digital' },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState<'email' | 'password' | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Falha na autenticação. Verifique os dados.');
        setLoading(false);
        return;
      }

      // Redirecionamento completo para garantir atualização dos cookies no browser
      window.location.href = '/';
    } catch {
      setError('Erro de rede ao conectar com o servidor.');
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen overflow-hidden bg-[#060911]">
      {/* Botão de Instalar App no canto superior */}
      <div className="absolute top-4 right-4 z-30">
        <HeaderInstallButton />
      </div>

      {/* ── LEFT PANEL (Hero / Branding) — hidden on mobile ── */}
      <div className="relative hidden lg:flex lg:w-[52%] flex-col justify-between bg-gradient-to-br from-[#021024] via-[#051329] to-[#060911] border-r border-sky-900/30 p-12 overflow-hidden">

        {/* Ambient glow orbs */}
        <div className="pointer-events-none absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full bg-sky-600/15 blur-[140px]" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-blue-500/10 blur-[120px]" />
        <div className="pointer-events-none absolute top-1/2 left-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-500/8 blur-[100px]" />

        {/* Top brand mark */}
        <div className="relative flex items-center">
          <BrandLogo size="lg" />
        </div>

        {/* Central hero content */}
        <div className="relative space-y-8">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-950/50 px-4 py-1.5 text-[11px] font-bold text-sky-400 uppercase tracking-wider">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-400 animate-pulse" />
                Plataforma Profissional CSA
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-gradient-to-r from-rose-950/60 via-amber-950/40 to-emerald-950/60 px-3.5 py-1.5 text-[11px] font-bold text-amber-200 shadow-sm">
                <span aria-hidden="true">🎄</span>
                <span>Feliz Natal &amp; Boas Festas</span>
                <span aria-hidden="true">✨</span>
              </div>
            </div>
            <h1 className="text-4xl xl:text-5xl font-extrabold leading-tight tracking-tight text-white">
              Controlo total<br />
              <span className="bg-gradient-to-r from-sky-400 via-sky-300 to-blue-400 bg-clip-text text-transparent">
                do seu caixa e vendas
              </span>
            </h1>
            <p className="mt-5 text-sm text-slate-300 leading-relaxed max-w-sm">
              Substitua os cadernos em papel pelo sistema digital de fecho de caixa, atacado e relatórios da CSA - Rápido e Seguro.
            </p>
          </div>

          {/* Feature list */}
          <div className="space-y-3.5">
            {FEATURES.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 border border-sky-500/25 text-sky-400">
                  <Icon size={16} />
                </div>
                <span className="text-xs font-medium text-slate-300">{label}</span>
              </div>
            ))}
          </div>

          {/* Stats strip */}
          <div className="grid grid-cols-3 gap-4 pt-2 border-t border-slate-800/80">
            {[
              { value: '100%', label: 'Sem papel' },
              { value: '6+', label: 'Canais de venda' },
              { value: '24/7', label: 'Disponível' },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="text-xl font-extrabold text-sky-400">{value}</div>
                <div className="text-[10px] text-slate-500 font-medium mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom caption — From EMANUS */}
        <div className="relative space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-px flex-1 bg-slate-800/80" />
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400">From</span>
            <div className="h-px flex-1 bg-slate-800/80" />
          </div>
          <div className="flex justify-center pt-1">
            <img
              src="/images/emanus-logo.png"
              alt="Emanus"
              className="h-7 w-auto object-contain drop-shadow-[0_0_6px_rgba(255,255,255,0.45)]"
            />
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL (Login Form) ── */}
      <div className="relative flex flex-1 flex-col items-center justify-center p-6 sm:p-10">

        {/* Mobile-only ambient glow */}
        <div className="pointer-events-none absolute inset-0 lg:hidden">
          <div className="absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-sky-600/10 blur-[120px]" />
          <div className="absolute bottom-0 right-0 h-60 w-60 rounded-full bg-blue-600/5 blur-[100px]" />
        </div>

        <div className="relative w-full max-w-sm space-y-8">

          {/* Mobile brand mark */}
          <div className="flex lg:hidden flex-col items-center text-center gap-2">
            <BrandLogo size="lg" />
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-gradient-to-r from-rose-950/50 via-amber-950/35 to-emerald-950/50 px-3 py-1 text-[10px] font-bold text-amber-200">
              <span aria-hidden="true">🎄</span>
              <span>Feliz Natal &amp; Boas Festas</span>
              <span aria-hidden="true">✨</span>
            </div>
          </div>

          {/* Form Card */}
          <div className="rounded-2xl border border-slate-800/80 bg-[#0c1120]/80 p-7 shadow-2xl backdrop-blur-xl ring-1 ring-white/5">

            {/* Form heading */}
            <div className="mb-7">
              <h2 className="text-xl font-extrabold text-white tracking-tight">
                Entrar na plataforma
              </h2>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Aceda ao sistema de fecho de caixa e relatórios diários.
              </p>
            </div>

            {/* Error alert */}
            {error && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-800/50 bg-rose-950/40 p-3.5 text-xs text-rose-300">
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Email field */}
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Email do Utilizador
                </label>
                <div className={`relative rounded-xl border transition-all duration-200 ${
                  focused === 'email'
                    ? 'border-sky-500 shadow-[0_0_0_3px_rgba(14,165,233,0.15)]'
                    : 'border-slate-800 hover:border-slate-700'
                } bg-[#070b14]`}>
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                    <Mail size={15} />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => setFocused('email')}
                    onBlur={() => setFocused(null)}
                    placeholder="vendedor@rapidoeseguro.ao"
                    autoComplete="email"
                    className="w-full bg-transparent py-3 pl-10 pr-4 text-sm text-white placeholder-slate-600 outline-none"
                  />
                </div>
              </div>

              {/* Password field */}
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Palavra-passe
                </label>
                <div className={`relative rounded-xl border transition-all duration-200 ${
                  focused === 'password'
                    ? 'border-sky-500 shadow-[0_0_0_3px_rgba(14,165,233,0.15)]'
                    : 'border-slate-800 hover:border-slate-700'
                } bg-[#070b14]`}>
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                    <Lock size={15} />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocused('password')}
                    onBlur={() => setFocused(null)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="w-full bg-transparent py-3 pl-10 pr-11 text-sm text-white placeholder-slate-600 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-500 hover:text-slate-300 transition"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-sky-600 via-sky-500 to-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-950/60 transition-all duration-200 hover:from-sky-500 hover:to-blue-500 hover:shadow-sky-900/60 hover:shadow-xl disabled:opacity-60 active:scale-[0.98]"
              >
                <span className="relative flex items-center justify-center gap-2">
                  {loading ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      <span>A autenticar...</span>
                    </>
                  ) : (
                    <>
                      <span>Entrar no Sistema</span>
                      <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                    </>
                  )}
                </span>
              </button>
            </form>
          </div>

          {/* EMANUS Signature (mobile/right panel) */}
          <div className="flex flex-col items-center gap-2 pt-1">
            <div className="flex items-center gap-2 w-full">
              <div className="h-px flex-1 bg-slate-800/60" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">From</span>
              <div className="h-px flex-1 bg-slate-800/60" />
            </div>
            <img
              src="/images/emanus-logo.png"
              alt="Emanus"
              className="h-6 w-auto object-contain drop-shadow-[0_0_6px_rgba(255,255,255,0.45)]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
