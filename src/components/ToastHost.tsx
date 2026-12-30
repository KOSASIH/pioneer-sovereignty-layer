import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, ShieldAlert, X } from 'lucide-react';
import { usePSL } from '../context/PSLContext';

export function ToastHost() {
  const { toasts, dismissToast } = usePSL();

  return (
    <div
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const borderClass =
            toast.tone === 'emerald'
              ? 'border-emerald-500/40'
              : toast.tone === 'gold'
              ? 'border-amber-500/40'
              : toast.tone === 'cyan'
              ? 'border-cyan-500/40'
              : toast.tone === 'rose'
              ? 'border-rose-500/40'
              : 'border-violet-500/40';

          const Icon =
            toast.tone === 'rose'
              ? ShieldAlert
              : toast.tone === 'emerald'
              ? CheckCircle2
              : Info;

          const iconColor =
            toast.tone === 'emerald'
              ? 'text-emerald-400'
              : toast.tone === 'gold'
              ? 'text-amber-400'
              : toast.tone === 'cyan'
              ? 'text-cyan-400'
              : toast.tone === 'rose'
              ? 'text-rose-400'
              : 'text-violet-400';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border bg-[#0A0F1F]/95 px-4 py-3 backdrop-blur-xl shadow-2xl ${borderClass}`}
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-100">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-xs text-slate-400">{toast.description}</p>
                )}
              </div>
              <button
                onClick={() => dismissToast(toast.id)}
                className="rounded p-1 text-slate-500 transition-colors hover:text-slate-200"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
