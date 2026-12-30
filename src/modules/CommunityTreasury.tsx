import { AnimatePresence, motion } from 'framer-motion';
import { Landmark, ThumbsDown, ThumbsUp, X } from 'lucide-react';
import React, { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { pickCopy, tr } from '../i18n/translations';
import { TreasuryProject } from '../types';

export function CommunityTreasury() {
  const { treasuryProjects, stakeProject, voteSupervision, walletBalance, language, highlightTarget } = usePSL();
  const [stakingTarget, setStakingTarget] = useState<TreasuryProject | null>(null);
  const [stakeAmount, setStakeAmount] = useState('15');
  const [formError, setFormError] = useState<string | null>(null);

  const totalStakedByUser = treasuryProjects.reduce((sum, p) => sum + p.userStakedPi, 0);
  const totalFunded = treasuryProjects.reduce((sum, p) => sum + p.fundedPi, 0);
  const totalTarget = treasuryProjects.reduce((sum, p) => sum + p.targetPi, 0);

  const handleConfirmStake = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stakingTarget) return;
    const numeric = Number(stakeAmount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setFormError(tr(language, 'Jumlah minimal 1 Pi.', 'Minimum stake is 1 Pi.'));
      return;
    }
    if (numeric > walletBalance) {
      setFormError(tr(language, `Saldo tidak cukup (${walletBalance.toFixed(2)} Pi).`, `Insufficient balance (${walletBalance.toFixed(2)} Pi).`));
      return;
    }
    setFormError(null);
    if (stakeProject(stakingTarget.id, numeric)) {
      setStakingTarget(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.2em] text-amber-300">
            {tr(language, 'KAS KOMUNITAS', 'COMMUNITY TREASURY')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-wide text-slate-50">
            {pickCopy('treasuryQuote', language)}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono-tabular text-slate-300">
          <span>{tr(language, 'Terdanai', 'Funded')}: {totalFunded.toLocaleString()} Pi</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="text-amber-300">{tr(language, 'Staking Anda', 'Your Stake')}: {totalStakedByUser.toFixed(2)} Pi</span>
        </div>
      </div>

      {/* Portfolio Strip */}
      <div className="psl-panel-gold rounded-2xl p-6">
        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <p className="text-xs text-slate-400">{tr(language, 'Modal Kolektif Terkumpul', 'Collective Capital Deployed')}</p>
            <p className="mt-1 font-mono-tabular text-2xl font-semibold text-amber-300">
              {totalFunded.toLocaleString()} / {totalTarget.toLocaleString()} Pi
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {Math.round((totalFunded / totalTarget) * 100)}% {tr(language, 'target siklus terpenuhi', 'of current cycle funded')}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">{tr(language, 'Portofolio Aktif Anda', 'Your Active Portfolio')}</p>
            <p className="mt-1 font-mono-tabular text-2xl font-semibold text-slate-50">
              {totalStakedByUser.toFixed(2)} Pi
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {treasuryProjects.filter((p) => p.userStakedPi > 0).length} {tr(language, 'proyek nyata didukung', 'real-economy projects backed')}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">{pickCopy('balance', language)}</p>
            <p className="mt-1 font-mono-tabular text-2xl font-semibold text-cyan-300">
              {walletBalance.toFixed(2)} Pi
            </p>
            <p className="mt-1 text-xs text-slate-400">{tr(language, 'Siap digunakan untuk staking', 'Ready to stake directly')}</p>
          </div>
        </div>
      </div>

      {/* Project Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        {treasuryProjects.map((project) => {
          const pct = Math.min(100, Math.round((project.fundedPi / project.targetPi) * 100));
          const approvalPct = Math.round(
            (project.supervisionYes / Math.max(1, project.supervisionTotal)) * 100
          );
          const highlighted = highlightTarget?.module === 'treasury' && highlightTarget.id === project.id;

          return (
            <div
              key={project.id}
              className={`flex flex-col justify-between rounded-2xl p-6 transition-all ${
                highlighted
                  ? 'border border-amber-400 bg-amber-500/15 shadow-[0_0_28px_-8px_rgba(251,191,36,0.85)]'
                  : 'psl-panel psl-panel-interactive'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono-tabular text-xs text-slate-400">
                      {project.location} · {project.category} · {project.durationMonths} {tr(language, 'bln', 'mo')}
                    </p>
                    <h2 className="mt-1 font-display text-xl font-semibold text-slate-50">
                      {language === 'id' ? project.titleId : project.title}
                    </h2>
                  </div>
                  <Landmark className="h-5 w-5 shrink-0 text-amber-400" />
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {language === 'id' ? project.descriptionId : project.description}
                </p>

                <div className="mt-5">
                  <div className="mb-1.5 flex items-baseline justify-between text-xs font-mono-tabular">
                    <span className="text-amber-300">
                      {project.fundedPi.toLocaleString()} Pi ({pct}%)
                    </span>
                    <span className="text-slate-400">
                      Target {project.targetPi.toLocaleString()} Pi
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-900">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 to-violet-500 transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-mono-tabular text-slate-400">
                  <span>{project.contributors} {tr(language, 'kontributor', 'contributors')}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-400">{project.expectedYield}</span>
                </div>
                {project.userStakedPi > 0 && (
                  <p className="mt-2 text-xs font-mono-tabular text-cyan-300">
                    {tr(language, 'Staking Anda', 'Your stake')}: {project.userStakedPi.toFixed(2)} Pi
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span>{tr(language, 'Pengawasan', 'Supervision')}: {approvalPct}%</span>
                  <button
                    onClick={() => voteSupervision(project.id, true)}
                    className="rounded-md border border-slate-800 p-2 text-emerald-400 hover:border-emerald-500/50 hover:bg-emerald-500/10"
                    aria-label="Approve supervision"
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => voteSupervision(project.id, false)}
                    className="rounded-md border border-slate-800 p-2 text-rose-400 hover:border-rose-500/50 hover:bg-rose-500/10"
                    aria-label="Flag supervision"
                  >
                    <ThumbsDown className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button
                  onClick={() => {
                    setStakingTarget(project);
                    setStakeAmount('15');
                    setFormError(null);
                  }}
                  className="min-h-[40px] rounded-lg bg-amber-500 px-4 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400"
                >
                  {tr(language, 'Stake Pi', 'Stake Pi')}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Confirm Stake Modal */}
      <AnimatePresence>
        {stakingTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setStakingTarget(null)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.form
              onSubmit={handleConfirmStake}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative z-10 w-full max-w-md space-y-4 rounded-2xl border border-amber-500/35 bg-[#080D1B] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="font-display text-lg font-medium text-slate-100">
                  {tr(language, 'Konfirmasi Staking Kas Komunitas', 'Confirm Treasury Stake')}
                </h3>
                <button
                  type="button"
                  onClick={() => setStakingTarget(null)}
                  className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div>
                <p className="text-sm font-medium text-amber-300">
                  {language === 'id' ? stakingTarget.titleId : stakingTarget.title}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {stakingTarget.expectedYield} · {stakingTarget.durationMonths} {tr(language, 'bulan', 'months')}
                </p>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  {tr(language, 'Jumlah Staking', 'Stake Amount')} ({tr(language, 'Tersedia', 'Available')}: {walletBalance.toFixed(2)} Pi)
                </label>
                <input
                  type="number"
                  step="1"
                  min="1"
                  value={stakeAmount}
                  onChange={(e) => {
                    setStakeAmount(e.target.value);
                    setFormError(null);
                  }}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono-tabular text-base text-slate-100 outline-none focus:border-amber-500/60"
                />
              </div>
              {formError && <p className="text-xs text-rose-400">{formError}</p>}
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStakingTarget(null)}
                  className="min-h-[42px] flex-1 rounded-lg border border-slate-700 text-xs text-slate-300"
                >
                  {pickCopy('cancel', language)}
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] flex-1 rounded-lg bg-amber-500 text-xs font-semibold text-slate-950 hover:bg-amber-400"
                >
                  {pickCopy('confirm', language)} ({stakeAmount || '0'} Pi)
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
