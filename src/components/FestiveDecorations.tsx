'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, Snowflake, X } from 'lucide-react';

const SNOWFLAKES = [
  { left: '4%', size: 10, duration: 11, delay: 0 },
  { left: '10%', size: 14, duration: 14, delay: 2.5 },
  { left: '16%', size: 9, duration: 12, delay: 5 },
  { left: '22%', size: 12, duration: 15, delay: 1.2 },
  { left: '29%', size: 11, duration: 10.5, delay: 3.8 },
  { left: '35%', size: 15, duration: 16, delay: 0.7 },
  { left: '41%', size: 9, duration: 13, delay: 6.1 },
  { left: '48%', size: 13, duration: 11.5, delay: 2.1 },
  { left: '54%', size: 10, duration: 14.5, delay: 4.4 },
  { left: '61%', size: 14, duration: 12.5, delay: 1.8 },
  { left: '67%', size: 9, duration: 15.5, delay: 5.5 },
  { left: '73%', size: 12, duration: 11, delay: 3.2 },
  { left: '79%', size: 15, duration: 13.5, delay: 0.4 },
  { left: '85%', size: 10, duration: 14, delay: 4.9 },
  { left: '91%', size: 13, duration: 12, delay: 2.7 },
  { left: '96%', size: 11, duration: 15, delay: 6.4 },
];

const LIGHT_COLORS = [
  'bg-rose-500 shadow-[0_0_8px_2px_rgba(244,63,94,0.8)]',
  'bg-amber-400 shadow-[0_0_8px_2px_rgba(251,191,36,0.85)]',
  'bg-emerald-400 shadow-[0_0_8px_2px_rgba(52,211,153,0.8)]',
  'bg-sky-400 shadow-[0_0_8px_2px_rgba(56,189,248,0.85)]',
];

export function FestiveDecorations() {
  const [enabled, setEnabled] = useState(true);
  const [showBanner, setShowBanner] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem('csa_festive_enabled');
      if (saved === 'false') setEnabled(false);
    } catch {
      // ignore storage access issues
    }
  }, []);

  const toggleFestive = () => {
    const next = !enabled;
    setEnabled(next);
    try {
      localStorage.setItem('csa_festive_enabled', String(next));
    } catch {
      // ignore
    }
  };

  if (!mounted) return null;

  return (
    <>
      {enabled && (
        <>
          {/* Cordão de Luzes de Natal no topo do ecrã */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed top-0 left-0 right-0 z-40 h-5 overflow-hidden print:hidden"
          >
            <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-slate-600/60 to-transparent" />
            <div className="flex justify-around items-start px-2">
              {Array.from({ length: 24 }).map((_, i) => (
                <div key={i} className={`${i % 2 === 1 ? 'hidden sm:flex' : 'flex'} flex-col items-center`}>
                  <div className="h-1.5 w-[1px] bg-slate-600/70" />
                  <div
                    className={`h-2 w-1.5 rounded-full animate-csa-twinkle ${LIGHT_COLORS[i % LIGHT_COLORS.length]}`}
                    style={{ animationDelay: `${(i % 4) * 0.55}s` }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Flocos de Neve Suaves */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-30 overflow-hidden print:hidden"
          >
            {SNOWFLAKES.map((flake, idx) => (
              <span
                key={idx}
                className="animate-csa-snow absolute -top-6 select-none text-sky-100/60 drop-shadow-[0_0_4px_rgba(186,230,253,0.45)]"
                style={{
                  left: flake.left,
                  fontSize: `${flake.size}px`,
                  animationDuration: `${flake.duration}s`,
                  animationDelay: `${flake.delay}s`,
                }}
              >
                ❄
              </span>
            ))}
          </div>
        </>
      )}

      {/* Selo Flutuante Discreto de Boas Festas */}
      {showBanner && (
        <div className="fixed bottom-2.5 right-2.5 sm:bottom-3 sm:right-3 z-40 print:hidden flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-gradient-to-r from-[#190910]/90 via-[#0a1929]/90 to-[#081d18]/90 px-2.5 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-[11px] font-semibold text-amber-100 shadow-xl shadow-black/50 backdrop-blur-md max-w-[calc(100vw-1.25rem)]">
          <span aria-hidden="true" className="text-xs leading-none">🎄</span>
          <span className="bg-gradient-to-r from-amber-200 via-rose-200 to-emerald-200 bg-clip-text text-transparent font-bold">
            Feliz Natal &amp; Boas Festas
          </span>
          <Sparkles size={11} className="text-amber-300 shrink-0" />
          <button
            type="button"
            onClick={toggleFestive}
            title={enabled ? 'Pausar neve e luzes' : 'Ativar neve e luzes'}
            className={`ml-1 rounded-full p-1 transition ${
              enabled
                ? 'bg-sky-500/20 text-sky-300 hover:bg-sky-500/30'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Snowflake size={11} />
          </button>
          <button
            type="button"
            onClick={() => setShowBanner(false)}
            title="Ocultar aviso"
            className="rounded-full p-0.5 text-slate-400 hover:text-white transition"
          >
            <X size={11} />
          </button>
        </div>
      )}
    </>
  );
}
