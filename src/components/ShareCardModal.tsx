import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Globe2, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import { calculateTrustBreakdown, usePSL } from '../context/PSLContext';
import { TRUST_LEVEL_LABELS, pickCopy, pickTrustLabel, tr } from '../i18n/translations';

export function ShareCardModal() {
  const {
    shareModal,
    closeShareModal,
    pioneers,
    selectedPioneerId,
    civilizationHealthIndex,
    piCirculating,
    treasuryProjects,
    needs,
    language,
    pushToast,
  } = usePSL();
  const [copied, setCopied] = useState<'id' | 'en' | null>(null);

  const pioneer = pioneers.find((p) => p.id === selectedPioneerId) ?? pioneers[0];
  const breakdown = calculateTrustBreakdown(pioneer);
  const avgTrust = Math.round(
    pioneers.reduce((s, p) => s + p.trustScore, 0) / Math.max(1, pioneers.length)
  );
  const totalFunded = treasuryProjects.reduce((s, p) => s + p.fundedPi, 0);
  const completedNeeds = needs.filter((n) => n.status === 'Completed').length;

  const captionId =
    shareModal.mode === 'passport'
      ? `Paspor Reputasi MIZAN saya di PSL V7 (${pioneer.handle}): Skor ${breakdown.total}/1000 (${TRUST_LEVEL_LABELS[breakdown.levelKey].id}) dengan ${pioneer.tradesCompleted} transaksi & ${pioneer.vouchedBy} vouch manusia. Mereka punya server. Kita punya kemanusiaan.`
      : `Pioneer Sovereignty Layer (PSL V7) — Indeks Kesehatan Peradaban ${civilizationHealthIndex}/100, ${piCirculating.toLocaleString('id-ID')} Pi berputar di ekonomi nyata, rata-rata trust ${avgTrust}/1000. Mereka punya server. Kita punya kemanusiaan.`;

  const captionEn =
    shareModal.mode === 'passport'
      ? `My MIZAN Reputation Passport on PSL V7 (${pioneer.handle}): Score ${breakdown.total}/1000 (${TRUST_LEVEL_LABELS[breakdown.levelKey].en}) across ${pioneer.tradesCompleted} trades & ${pioneer.vouchedBy} human vouches. They have servers. We have humanity.`
      : `Pioneer Sovereignty Layer (PSL V7) — Civilization Health Index ${civilizationHealthIndex}/100, ${piCirculating.toLocaleString('en-US')} Pi in real economy, avg trust ${avgTrust}/1000. They have servers. We have humanity.`;

  const handleCopy = async (langKey: 'id' | 'en') => {
    try {
      await navigator.clipboard.writeText(langKey === 'id' ? captionId : captionEn);
      setCopied(langKey);
      pushToast(
        tr(language, 'Caption disalin', 'Caption copied'),
        langKey === 'id' ? 'Bahasa Indonesia' : 'English',
        'emerald'
      );
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      pushToast(tr(language, 'Gagal menyalin', 'Copy failed'), undefined, 'rose');
    }
  };

  return (
    <AnimatePresence>
      {shareModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeShareModal}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            className="relative z-10 w-full max-w-lg space-y-5 rounded-2xl border border-amber-500/35 bg-[#070B16] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <p className="font-mono-tabular text-xs tracking-[0.18em] text-amber-300">
                {shareModal.mode === 'passport' ? pickCopy('sharePassport', language) : pickCopy('shareStats', language)}
              </p>
              <button
                onClick={closeShareModal}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close share modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Graphic Share Card Preview */}
            <div className="relative overflow-hidden rounded-2xl border border-violet-500/40 bg-gradient-to-br from-[#130E2E] via-[#080E20] to-[#1D1508] p-6">
              <div className="flex items-center justify-between text-xs font-mono-tabular text-cyan-300">
                <span className="inline-flex items-center gap-1.5">
                  <Globe2 className="h-3.5 w-3.5" />
                  PSL V7 · MIZAN VAULT
                </span>
                <span>{shareModal.mode === 'passport' ? pioneer.location : '7 Global Hubs'}</span>
              </div>

              {shareModal.mode === 'passport' ? (
                <div className="mt-5 space-y-4">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-white">{pioneer.name}</h3>
                    <p className="text-xs font-mono-tabular text-slate-300">
                      {pioneer.handle} · {pickTrustLabel(breakdown.levelKey, language)}
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-3 border-t border-slate-700/60 pt-4 text-center">
                    <div>
                      <p className="font-mono-tabular text-2xl font-semibold text-cyan-300">{breakdown.total}</p>
                      <p className="text-[11px] text-slate-400">MIZAN</p>
                    </div>
                    <div>
                      <p className="font-mono-tabular text-2xl font-semibold text-amber-300">{pioneer.tradesCompleted}</p>
                      <p className="text-[11px] text-slate-400">{tr(language, 'Transaksi', 'Trades')}</p>
                    </div>
                    <div>
                      <p className="font-mono-tabular text-2xl font-semibold text-violet-300">{pioneer.vouchedBy}</p>
                      <p className="text-[11px] text-slate-400">Vouches</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <p className="text-xs text-slate-400">{pickCopy('civHealth', language)}</p>
                      <p className="font-mono-tabular text-4xl font-semibold text-amber-300">
                        {civilizationHealthIndex}
                        <span className="text-base font-normal text-slate-400">/100</span>
                      </p>
                    </div>
                    <ShieldCheck className="h-8 w-8 text-cyan-400" />
                  </div>
                  <div className="grid grid-cols-3 gap-3 border-t border-slate-700/60 pt-4 text-xs">
                    <div>
                      <p className="font-mono-tabular text-base font-semibold text-white">
                        {Math.round(piCirculating).toLocaleString()} Pi
                      </p>
                      <p className="text-slate-400">{tr(language, 'Ekonomi Nyata', 'Real Economy')}</p>
                    </div>
                    <div>
                      <p className="font-mono-tabular text-base font-semibold text-cyan-300">
                        {totalFunded.toLocaleString()} Pi
                      </p>
                      <p className="text-slate-400">{tr(language, 'Kas Terdanai', 'Treasury')}</p>
                    </div>
                    <div>
                      <p className="font-mono-tabular text-base font-semibold text-emerald-400">
                        {completedNeeds}
                      </p>
                      <p className="text-slate-400">{tr(language, 'Kebutuhan Selesai', 'Needs Done')}</p>
                    </div>
                  </div>
                </div>
              )}

              <p className="mt-5 border-t border-slate-700/50 pt-4 font-display text-sm font-medium tracking-wide text-slate-100">
                They have servers. We have humanity.
              </p>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                onClick={() => handleCopy('id')}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 text-xs font-medium text-white hover:bg-violet-500"
              >
                {copied === 'id' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {pickCopy('copyCaptionId', language)}
              </button>
              <button
                onClick={() => handleCopy('en')}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-4 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20"
              >
                {copied === 'en' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {pickCopy('copyCaptionEn', language)}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
