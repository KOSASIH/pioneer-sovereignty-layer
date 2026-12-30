import { Clock, Home, RefreshCw, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { tr } from '../i18n/translations';
import { Language } from '../types';

interface LazyModuleFallbackProps {
  moduleName: string;
  language: Language;
  timeoutMs?: number;
  onRetry: () => void;
  onGoHome: () => void;
  onResetDemoData: () => void;
}

export function LazyModuleFallback({
  moduleName,
  language,
  timeoutMs = 6000,
  onRetry,
  onGoHome,
  onResetDemoData,
}: LazyModuleFallbackProps) {
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    setTimedOut(false);
    const timer = window.setTimeout(() => setTimedOut(true), timeoutMs);
    return () => window.clearTimeout(timer);
  }, [moduleName, timeoutMs]);

  if (!timedOut) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label={tr(language, 'Memuat modul...', 'Loading module...')}>
        <div className="h-10 w-2/3 rounded-xl psl-shimmer" />
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="h-28 rounded-xl psl-shimmer" />
          <div className="h-28 rounded-xl psl-shimmer" />
          <div className="h-28 rounded-xl psl-shimmer" />
        </div>
        <div className="h-64 rounded-2xl psl-shimmer" />
      </div>
    );
  }

  return (
    <div
      role="alert"
      className="mx-auto max-w-xl rounded-2xl border border-amber-500/40 bg-[#080D1B]/95 p-6 sm:p-8"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-500/15 text-amber-300">
          <Clock className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            {tr(
              language,
              `Modul "${moduleName}" terlalu lama dimuat`,
              `Module "${moduleName}" is taking too long to load`
            )}
          </h2>
          <p className="mt-1.5 text-sm text-slate-300">
            {tr(
              language,
              'Koneksi mungkin lambat atau file modul lama masih tersimpan di cache browser.',
              'Your connection may be slow or a cached module file may be out of date.'
            )}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-amber-400 px-4 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {tr(language, 'Coba Lagi', 'Retry')}
        </button>
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-4 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/25"
        >
          <Home className="h-3.5 w-3.5" />
          {tr(language, 'Pusat Komando', 'Command Center')}
        </button>
        <button
          type="button"
          onClick={onResetDemoData}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 text-xs font-semibold text-rose-200 hover:bg-rose-500/20"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {tr(language, 'Reset Data Demo', 'Reset Demo Data')}
        </button>
      </div>
    </div>
  );
}
