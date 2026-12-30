import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Contrast,
  Globe2,
  SlidersHorizontal,
  Sparkles,
  Type,
  WifiOff,
  X,
} from 'lucide-react';
import { usePSL } from '../context/PSLContext';
import { LANGUAGE_META, tr } from '../i18n/translations';
import { Language } from '../types';

export function AccessibilityModal() {
  const {
    settingsModalOpen,
    setSettingsModalOpen,
    accessibility,
    updateAccessibility,
    language,
    setLanguage,
    emergencyMode,
    toggleEmergencyMode,
  } = usePSL();

  const toggleItems = [
    {
      key: 'largeText' as const,
      icon: Type,
      title: tr(language, 'Teks Besar', 'Large Text', 'Malaking Teksto', 'Babban Rubutu'),
      desc: tr(
        language,
        'Memperbesar ukuran tulisan agar nyaman dibaca di layar HP.',
        'Increases base font size for easier reading on small screens.'
      ),
      active: accessibility.largeText,
    },
    {
      key: 'highContrast' as const,
      icon: Contrast,
      title: tr(language, 'Kontras Tinggi', 'High Contrast', 'Mataas na Contrast', 'Ƙarfin Haske'),
      desc: tr(
        language,
        'Menegaskan batas panel dan teks di bawah cahaya terang.',
        'Sharpens panel borders and text contrast for outdoor readability.'
      ),
      active: accessibility.highContrast,
    },
    {
      key: 'reduceMotion' as const,
      icon: Sparkles,
      title: tr(language, 'Kurangi Gerakan', 'Reduce Motion', 'Bawasan ang Galaw', 'Rage Motsi'),
      desc: tr(
        language,
        'Mematikan transisi dan animasi berulang demi kenyamanan mata.',
        'Disables non-essential animations and transitions.'
      ),
      active: accessibility.reduceMotion,
    },
    {
      key: 'dataSaver' as const,
      icon: WifiOff,
      title: tr(language, 'Mode Hemat Data / HP Ringan', 'Data Saver / Low-End Phone', 'Tipid Data Mode', 'Ajiye Data'),
      desc: tr(
        language,
        'Mengganti bintang & bola 3D dengan visual statis ringan tanpa blur berat.',
        'Replaces live starfield and rotating 3D globe with crisp static visuals.'
      ),
      active: accessibility.dataSaver,
    },
  ];

  const langKeys: Language[] = ['id', 'en', 'tl', 'ha'];

  return (
    <AnimatePresence>
      {settingsModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSettingsModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={tr(language, 'Pengaturan & Aksesibilitas', 'Settings & Accessibility')}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="psl-panel-cyan w-full max-w-xl overflow-hidden rounded-2xl border border-cyan-400/30 p-5 sm:p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/15 text-cyan-300">
                  <SlidersHorizontal className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold tracking-wide text-white">
                    {tr(language, 'Aksesibilitas & Bahasa', 'Accessibility & Language', 'Aksesibilidad at Wika', 'Saituna da Harshe')}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {tr(
                      language,
                      'Optimalkan tampilan untuk kenyamanan dan perangkat Android ringan.',
                      'Tune readability, motion, data usage, and language across PSL.'
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSettingsModalOpen(false)}
                aria-label={tr(language, 'Tutup pengaturan', 'Close settings')}
                className="rounded-lg border border-white/10 p-2 text-slate-300 transition hover:border-white/30 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-slate-400">
                  <Globe2 className="h-3.5 w-3.5 text-cyan-300" />
                  <span>{tr(language, 'Bahasa Komunitas', 'Community Language', 'Wika ng Komunidad', 'Harshen Al’umma')}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {langKeys.map((code) => {
                    const meta = LANGUAGE_META[code];
                    const selected = language === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setLanguage(code)}
                        className={`rounded-xl border px-3 py-2.5 text-left transition ${
                          selected
                            ? 'border-cyan-400 bg-cyan-500/20 text-white'
                            : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25 hover:bg-white/10'
                        }`}
                      >
                        <div className="text-xs font-bold tracking-wider">{meta.code}</div>
                        <div className="truncate text-[11px] text-slate-300">{meta.label}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                {toggleItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => updateAccessibility({ [item.key]: !item.active })}
                      aria-pressed={item.active}
                      className={`flex w-full items-center justify-between gap-4 rounded-xl border p-3.5 text-left transition ${
                        item.active
                          ? 'border-cyan-400/60 bg-cyan-500/15'
                          : 'border-white/10 bg-white/[0.03] hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                            item.active
                              ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                              : 'border-white/10 bg-white/5 text-slate-400'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-white">{item.title}</div>
                          <div className="text-xs text-slate-400">{item.desc}</div>
                        </div>
                      </div>
                      <span
                        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                          item.active ? 'bg-cyan-400' : 'bg-slate-700'
                        }`}
                      >
                        <span
                          className={`absolute top-1 h-4 w-4 rounded-full bg-slate-950 transition ${
                            item.active ? 'left-6' : 'left-1'
                          }`}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
                    <div>
                      <div className="text-sm font-semibold text-rose-100">
                        {tr(language, 'Simulasi Mode Darurat', 'Emergency Mode Simulation', 'Simulasyon ng Emerhensiya', 'Gwajin Yanayin Gaggawa')}
                      </div>
                      <div className="text-xs text-rose-200/80">
                        {tr(
                          language,
                          'Memprioritaskan pangan, air, medis, dan node mesh darurat.',
                          'Prioritizes food, water, medical needs, and emergency mesh relays.'
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleEmergencyMode('Luragung')}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                      emergencyMode
                        ? 'border-amber-300 bg-amber-500 text-slate-950 hover:bg-amber-400'
                        : 'border-rose-400/60 bg-rose-500/20 text-rose-100 hover:bg-rose-500/35'
                    }`}
                  >
                    {emergencyMode
                      ? tr(language, 'Keluar Darurat', 'Exit Emergency')
                      : tr(language, 'Aktifkan Darurat', 'Activate Mode')}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
