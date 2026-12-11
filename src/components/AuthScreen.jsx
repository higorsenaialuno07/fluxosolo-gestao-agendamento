import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  Building2,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Calendar,
  Sparkles,
  X,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useStore } from '../context/StoreContext';
import { NICHE_PRESETS } from '../data/seedData';

export default function AuthScreen() {
  const { login, switchNiche, notify } = useStore();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('');

  // Campos pré-preenchidos para facilitar teste imediato
  const [email, setEmail] = useState('lucas@fluxosolo.com.br');
  const [password, setPassword] = useState('Fluxo@2026');
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [selectedNiche, setSelectedNiche] = useState('barbearia');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === 'register') {
      switchNiche(selectedNiche);
      login({
        name: fullName || 'Lucas Mendes',
        email: email || 'contato@empresa.com.br',
        role: 'Proprietário / Admin',
        avatar: (fullName || 'LM')
          .split(' ')
          .map((n) => n[0])
          .slice(0, 2)
          .join('')
          .toUpperCase(),
      });
    } else {
      login({
        name: 'Lucas Mendes',
        email,
        role: 'Proprietário / Admin',
        avatar: 'LM',
      });
    }
  };

  const handleSocialLogin = (provider) => {
    login({
      name: provider === 'Google' ? 'Lucas Mendes (Google)' : 'Lucas Mendes (Apple)',
      email: 'lucas.mendes@fluxosolo.com.br',
      role: 'Proprietário / Admin',
      avatar: 'LM',
    });
  };

  const handleSendRecovery = (e) => {
    e.preventDefault();
    setForgotModalOpen(false);
    setRecoveryEmail('');
    notify('Link de redefinição enviado para o seu e-mail!');
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F8FAFC] dark:bg-slate-950">
      {/* LADO ESQUERDO: Formulário Enterprise */}
      <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-14 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800">
        <div>
          <BrandLogo size="md" showTagline />
        </div>

        <div className="my-auto py-8 max-w-md w-full mx-auto">
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 mb-6">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition ${
                mode === 'login'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
              }`}
            >
              Entrar na conta
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition ${
                mode === 'register'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
              }`}
            >
              Criar conta grátis
            </button>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {mode === 'login' ? 'Acesse sua central de gestão' : 'Comece sua operação inteligente'}
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {mode === 'login'
              ? 'Controle agenda, frente de caixa, clientes e financeiro em tempo real.'
              : 'Configure seu segmento em segundos com serviços e produtos prontos.'}
          </p>

          {/* Login Social */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleSocialLogin('Google')}
              className="flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
                />
                <path
                  fill="#4285F4"
                  d="M23.5 12.3c0-.8-.1-1.7-.2-2.5H12v4.8h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 8.9 0 11.1 0 13.3s.6 4.4 1.6 6.3l3.7-2.8z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 21.1 7.4 24 12 24z"
                />
              </svg>
              Google
            </button>

            <button
              type="button"
              onClick={() => handleSocialLogin('Apple')}
              className="flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            >
              <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.53 4.08zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
              </svg>
              Apple
            </button>
          </div>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-800" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white dark:bg-slate-900 px-3 text-slate-400 font-medium">ou continue com e-mail</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Seu Nome Completo
                  </label>
                  <div className="relative">
                    <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="Ex: Lucas Mendes"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-10 pr-4 py-2.5 text-sm focus:border-blue-600 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Segmento do Negócio (Pré-configura serviços e estoque)
                  </label>
                  <div className="relative">
                    <Building2 className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                    <select
                      value={selectedNiche}
                      onChange={(e) => setSelectedNiche(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-10 pr-4 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                    >
                      {Object.values(NICHE_PRESETS).map((n) => (
                        <option key={n.id} value={n.id}>
                          {n.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                E-mail Corporativo
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@suaempresa.com.br"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-10 pr-4 py-2.5 text-sm focus:border-blue-600 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Senha</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setForgotModalOpen(true)}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-500"
                  >
                    Esqueci minha senha
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-10 pr-10 py-2.5 text-sm focus:border-blue-600 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                Lembrar de mim por 30 dias
              </label>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                SSL 256-bit • Banco Local Ativo
              </span>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#081629] hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-semibold py-3 px-4 text-sm shadow-lg shadow-slate-900/10 transition"
            >
              {mode === 'login' ? 'Acessar Painel FluxoSolo' : 'Criar Conta e Configurar Negócio'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} FluxoSolo Tecnologia Ltda. • Padrão Stripe &amp; Linear UI.
        </p>
      </div>

      {/* LADO DIREITO: Painel Institucional & Métricas ao Vivo */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-[#081629] text-white p-12 xl:p-16 flex-col justify-between">
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />

        <div className="relative z-10 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" /> Plataforma All-in-One para Negócios Locais
          </span>
          <span className="text-xs text-slate-400">+14.200 empresas ativas no Brasil</span>
        </div>

        <div className="relative z-10 my-auto max-w-xl">
          <h2 className="text-3xl xl:text-4xl font-extrabold leading-tight tracking-tight">
            Sua agenda lotada, caixa conciliado e clientes voltando no piloto automático.
          </h2>
          <p className="mt-4 text-slate-300 text-base leading-relaxed">
            Do link de agendamento online direto para o PDV com baixa de estoque, comissão por profissional e cartão fidelidade digital.
          </p>

          {/* Cards de Métricas Ilustradas */}
          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 backdrop-blur-md">
              <div className="flex items-center justify-between text-emerald-400">
                <span className="text-xs font-semibold uppercase tracking-wider">Faturamento Mensal</span>
                <TrendingUp className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-extrabold">R$ 38.490,00</p>
              <p className="mt-1 text-xs text-emerald-300">+24,8% vs. mês anterior</p>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 backdrop-blur-md">
              <div className="flex items-center justify-between text-sky-400">
                <span className="text-xs font-semibold uppercase tracking-wider">Ocupação da Agenda</span>
                <Calendar className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-extrabold">91,4%</p>
              <p className="mt-1 text-xs text-slate-300">Zero conflitos de horário</p>
            </div>
          </div>

          <div className="mt-6 space-y-2.5 text-sm text-slate-300">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>Link exclusivo para clientes agendarem 24h pelo celular</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>Frente de Caixa (PDV) com múltiplos pagamentos e recibo digital</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>Radar de clientes inativos e cartão fidelidade integrado</span>
            </div>
          </div>
        </div>

        {/* Depoimento */}
        <div className="relative z-10 rounded-2xl bg-white/5 border border-white/10 p-5 backdrop-blur-md max-w-xl">
          <p className="text-sm text-slate-200 italic">
            “Reduzimos as faltas em 68% na primeira semana usando o link de agendamento e o lembrete no WhatsApp. Fechar o caixa virou coisa de 10 segundos.”
          </p>
          <div className="mt-3 flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-xs flex items-center justify-center">
              RM
            </div>
            <div>
              <p className="text-xs font-bold text-white">Rodrigo Martins</p>
              <p className="text-[11px] text-slate-400">Fundador • Barbearia Old School SP</p>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Recuperação de Senha */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Recuperar senha</h3>
              <button onClick={() => setForgotModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              Informe seu e-mail cadastrado e enviaremos um link seguro para redefinir sua senha.
            </p>
            <form onSubmit={handleSendRecovery} className="space-y-4">
              <input
                type="email"
                required
                value={recoveryEmail}
                onChange={(e) => setRecoveryEmail(e.target.value)}
                placeholder="seuemail@empresa.com.br"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-sm font-semibold"
                >
                  Enviar link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
