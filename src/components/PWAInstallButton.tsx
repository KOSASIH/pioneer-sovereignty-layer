import { Download, X } from 'lucide-react';
import { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { tr } from '../i18n/translations';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { language, pushToast } = usePSL();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        onClick={async () => {
          const ok = await install();
          if (ok) {
            pushToast(
              tr(language, 'PSL berhasil dipasang', 'PSL installed'),
              tr(language, 'Kini dapat dibuka offline dari layar utama.', 'Now launches offline from your home screen.'),
              'emerald'
            );
          }
        }}
        className="inline-flex min-h-[38px] w-full items-center justify-center gap-2 rounded-lg border border-violet-400/40 bg-violet-500/15 px-3 text-xs font-medium text-violet-100 transition-colors hover:bg-violet-500/25"
      >
        <Download className="h-3.5 w-3.5" />
        {tr(language, 'Pasang PSL', 'Install PSL')}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[38px] w-full items-center justify-center gap-2 rounded-lg border border-violet-400/40 bg-violet-500/15 px-3 text-xs font-medium text-violet-100 hover:bg-violet-500/25"
        >
          <Download className="h-3.5 w-3.5" />
          {tr(language, 'Pasang PSL (iOS)', 'Install PSL (iOS)')}
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm space-y-3 rounded-2xl border border-violet-500/35 bg-[#080D1B] p-6 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-slate-100">
                  {tr(language, 'Pasang di iPhone / iPad', 'Install on iPhone / iPad')}
                </h3>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="rounded p-1 text-slate-400 hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-sm leading-relaxed text-slate-300">
                {tr(
                  language,
                  '1. Ketuk tombol Bagikan (Share) di bilah Safari.\n2. Gulir ke bawah lalu pilih "Tambahkan ke Layar Utama".',
                  '1. Tap the Share button in Safari toolbar.\n2. Scroll down and tap "Add to Home Screen".'
                )}
              </p>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="min-h-[40px] w-full rounded-lg bg-violet-600 text-xs font-medium text-white"
              >
                {tr(language, 'Tutup', 'Close')}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
