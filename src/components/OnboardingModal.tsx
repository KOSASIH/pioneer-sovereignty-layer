import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Globe2,
  ShieldCheck,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { LANGUAGE_META, tr } from '../i18n/translations';
import { Language } from '../types';

export function OnboardingModal() {
  const {
    onboardingDone,
    setOnboardingDone,
    language,
    setLanguage,
    isPiBrowserEnv,
    loginWithPi,
    isAuthenticatingPi,
  } = usePSL();

  const [step, setStep] = useState(0);

  if (onboardingDone) return null;

  const slides = [
    {
      icon: Globe2,
      accent: 'text-violet-300 border-violet-500/40 bg-violet-500/15',
      kicker: tr(language, 'SLIDE 01 / 04 · VISI', 'SLIDE 01 / 04 · VISION'),
      title: tr(language, 'Apa itu Pioneer Sovereignty Layer?', 'What is Pioneer Sovereignty Layer?'),
      body: tr(
        language,
        'PSL adalah ekonomi paralel berbasis komunitas di atas Pi Network: warung nyata, lahan pangan, energi surya, dan gotong royong antar manusia yang saling percaya. Server bisa disalin, peradaban manusia tidak.',
        'PSL is a community-first parallel economy built on Pi Network: real shops, local farms, solar energy, and mutual aid between verified humans. A server can be copied; a civilization cannot.'
      ),
      note: tr(
        language,
        'Seluruh transaksi demo berjalan aman di perangkat Anda hingga PI_API_KEY diaktifkan.',
        'All demo transactions run safely on your device until PI_API_KEY is configured.'
      ),
    },
    {
      icon: ShieldCheck,
      accent: 'text-cyan-300 border-cyan-500/40 bg-cyan-500/15',
      kicker: tr(language, 'SLIDE 02 / 04 · KEPERCAYAAN', 'SLIDE 02 / 04 · TRUST LAYER'),
      title: tr(language, 'Apa itu MIZAN Trust?', 'What is MIZAN Trust?'),
      body: tr(
        language,
        'MIZAN Vault menghitung skor kepercayaan 0–1000 dari verifikasi KYC manusia, riwayat transaksi, aksi gotong royong, dan dukungan komunitas. Penipu langsung ditandai dan tidak bisa meniru reputasi.',
        'MIZAN Vault computes a 0–1000 trust score from human KYC verification, settled trades, fulfilled community needs, and peer vouches. Scammers are flagged swiftly and cannot fake history.'
      ),
      note: tr(
        language,
        'PSL dan MIZAN tidak pernah meminta passphrase. Yang meminta adalah penipu.',
        'PSL and MIZAN never ask for your passphrase. Anyone who asks is a scammer.'
      ),
    },
    {
      icon: WifiOff,
      accent: 'text-amber-300 border-amber-500/40 bg-amber-500/15',
      kicker: tr(language, 'SLIDE 03 / 04 · KETAHANAN', 'SLIDE 03 / 04 · RESILIENCE'),
      title: tr(language, 'Mesh Offline Melindungi Anda', 'How Offline Mesh Protects You'),
      body: tr(
        language,
        'Saat internet mati, perdagangan desa tetap hidup. Pembayaran masuk antrian lokal offline secara aman dan otomatis tersinkron satu per satu ketika koneksi internet kembali aktif.',
        'When the internet drops, village commerce keeps moving. Payments are safely queued offline on your device and auto-sync one by one as soon as connectivity returns.'
      ),
      note: tr(
        language,
        'Anda dapat memasang PSL sebagai aplikasi PWA agar terbuka bahkan tanpa internet.',
        'Install PSL as a PWA so it opens immediately even with zero internet access.'
      ),
    },
    {
      icon: Award,
      accent: 'text-emerald-300 border-emerald-500/40 bg-emerald-500/15',
      kicker: tr(language, 'SLIDE 04 / 04 · KEDAULATAN', 'SLIDE 04 / 04 · SOVEREIGNTY'),
      title: tr(language, 'Reputasi Anda Milik Anda', 'Your Reputation Is Yours'),
      body: tr(
        language,
        'Setiap belanja di warung, bantuan gotong royong, dan sesi keahlian tercatat di Paspor Reputasi Anda. Bawa reputasi itu ke mana saja di jaringan Pionir lintas kota — atau hubungkan langsung lewat Protokol Terbuka dan ekspor identitas portabel PSL V7.',
        'Every shop payment, mutual-aid delivery, and skill session builds your portable Reputation Passport across connected Pioneer cities — interoperable with any app via the PSL V7 Open Protocol.'
      ),
      note: isPiBrowserEnv
        ? tr(language, 'Pi Browser terdeteksi. Siap terhubung dengan akun Pi asli.', 'Pi Browser detected. Ready to sign in with your Pi account.')
        : tr(language, 'Di luar Pi Browser, Anda bisa langsung menjelajahi Mode Demo penuh.', 'Outside Pi Browser, you can explore the full experience in Demo Mode.'),
    },
  ];

  const current = slides[step];
  const Icon = current.icon;
  const isLast = step === slides.length - 1;

  const handleEnterDemo = () => {
    setOnboardingDone(true);
  };

  const handleEnterPi = async () => {
    await loginWithPi();
    setOnboardingDone(true);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-[#02040A]/88 backdrop-blur-md"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-violet-500/35 bg-[#070B18] shadow-[0_24px_80px_-20px_rgba(139,92,246,0.45)]"
        >
          {/* Top bar */}
          <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span className="font-display text-sm font-semibold tracking-[0.18em] text-slate-100">
                PSL V7
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-md border border-slate-800 bg-slate-900/70 p-0.5">
                {(['id', 'en', 'tl', 'ha'] as Language[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLanguage(code)}
                    className={`rounded px-2 py-1 text-[11px] font-mono-tabular ${
                      language === code ? 'bg-violet-500/35 text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                    title={LANGUAGE_META[code].label}
                  >
                    {LANGUAGE_META[code].code}
                  </button>
                ))}
              </div>
              <button
                onClick={handleEnterDemo}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Skip onboarding"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Slide body */}
          <div className="px-6 py-7 sm:px-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border ${current.accent}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <p className="font-mono-tabular text-[11px] tracking-[0.2em] text-slate-400">
                  {current.kicker}
                </p>
                <h2 className="font-display text-2xl font-semibold leading-tight text-slate-50">
                  {current.title}
                </h2>
                <p className="text-sm leading-relaxed text-slate-300">{current.body}</p>
                <p className="border-l-2 border-amber-500/50 pl-3 text-xs leading-relaxed text-amber-200/90">
                  {current.note}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Progress dots */}
            <div className="mt-7 flex items-center gap-2">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setStep(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === step ? 'w-8 bg-violet-400' : 'w-2 bg-slate-700 hover:bg-slate-600'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Footer controls */}
          <div className="flex items-center justify-between gap-3 border-t border-slate-800/80 bg-[#050812]/80 px-6 py-4">
            <button
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-800 px-3 text-xs text-slate-300 transition-colors hover:bg-slate-800 disabled:opacity-35"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {tr(language, 'Kembali', 'Back')}
            </button>

            {isLast ? (
              <div className="flex items-center gap-2">
                {isPiBrowserEnv ? (
                  <>
                    <button
                      onClick={handleEnterDemo}
                      className="min-h-[40px] rounded-lg border border-slate-700 px-3.5 text-xs text-slate-300 hover:bg-slate-800"
                    >
                      {tr(language, 'Jelajahi Demo', 'Explore Demo')}
                    </button>
                    <button
                      onClick={handleEnterPi}
                      disabled={isAuthenticatingPi}
                      className="min-h-[40px] rounded-lg bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
                    >
                      {tr(language, 'Masuk dengan Pi', 'Login with Pi')}
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handleEnterDemo}
                    className="min-h-[40px] rounded-lg bg-violet-600 px-5 text-xs font-semibold text-white hover:bg-violet-500"
                  >
                    {tr(language, 'Jelajahi Demo', 'Explore Demo')}
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={() => setStep((s) => Math.min(slides.length - 1, s + 1))}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-violet-600 px-4 text-xs font-semibold text-white hover:bg-violet-500"
              >
                {tr(language, 'Lanjut', 'Next')}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
