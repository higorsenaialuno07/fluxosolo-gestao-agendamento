import React from 'react';

export default function BrandLogo({ size = 'md', showTagline = false, darkBg = false }) {
  const sizes = {
    sm: { icon: 32, text: 'text-lg', sub: 'text-[8px]' },
    md: { icon: 40, text: 'text-xl', sub: 'text-[9px]' },
    lg: { icon: 56, text: 'text-3xl', sub: 'text-[11px]' },
  };
  const cfg = sizes[size] || sizes.md;

  return (
    <div className="inline-flex items-center gap-3 select-none">
      {/* Símbolo fiel à logo oficial FluxoSolo */}
      <svg
        width={cfg.icon}
        height={cfg.icon}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="fsEmeraldGrad" x1="15" y1="20" x2="105" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#14B88A" />
            <stop offset="100%" stopColor="#0D946E" />
          </linearGradient>
          <linearGradient id="fsNavyGrad" x1="35" y1="105" x2="90" y2="15" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={darkBg ? '#38BDF8' : '#081629'} />
            <stop offset="100%" stopColor={darkBg ? '#0EA5E9' : '#0F294A'} />
          </linearGradient>
        </defs>
        {/* Laço esquerdo esmeralda */}
        <path
          d="M54 32H36C24.9543 32 16 40.9543 16 52V74C16 86.1503 25.8497 96 38 96C47.5 96 54.5 89.5 58 79L63 64"
          stroke="url(#fsEmeraldGrad)"
          strokeWidth="13"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Laço direito esmeralda */}
        <path
          d="M62 84H82C93.0457 84 102 75.0457 102 64V44C102 31.8497 92.1503 22 80 22C70.5 22 63.5 28.5 60 39L55 54"
          stroke="url(#fsEmeraldGrad)"
          strokeWidth="13"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Barra diagonal entrelaçada azul-marinho */}
        <path
          d="M36 95C44.5 95 51.5 88.5 55.5 76.5L64.5 43.5C68.5 31.5 75.5 23 84 23"
          stroke="url(#fsNavyGrad)"
          strokeWidth="13.5"
          strokeLinecap="round"
        />
        {/* Cruzamento superior */}
        <path
          d="M20 68C23 58 31 53 43 53H75C87 53 95 48 99 38"
          stroke="url(#fsEmeraldGrad)"
          strokeWidth="11.5"
          strokeLinecap="round"
          opacity="0.92"
        />
      </svg>

      <div className="flex flex-col leading-none">
        <div className={`font-extrabold tracking-tight ${cfg.text}`}>
          <span className={darkBg ? 'text-white' : 'text-[#081629] dark:text-white'}>Fluxo</span>
          <span className="text-[#10B981]">Solo</span>
        </div>
        {showTagline && (
          <span
            className={`mt-1 font-semibold uppercase tracking-[0.2em] ${cfg.sub} ${
              darkBg ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Gestão &amp; Agendamento
          </span>
        )}
      </div>
    </div>
  );
}
