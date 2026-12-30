import { AnimatePresence, motion } from 'framer-motion';
import { Landmark, ThumbsDown, ThumbsUp, X } from 'lucide-react';
import React, { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { UI_COPY } from '../i18n/translations';
import { TreasuryProject } from '../types';

export function CommunityTreasury() {
  const { treasuryProjects, stakeProject, voteSupervision, walletBalance, language } = usePSL();
  const [stakingTarget, setStakingTarget] = useState<TreasuryProject | null>(null);
  const [stakeAmount, setStakeAmount] = useState('15');

  const totalStakedByUser = treasuryProjects.reduce((sum, p) => sum + p.userStakedPi, 0);
  const totalFunded = treasuryProjects.reduce((sum, p) => sum + p.fundedPi, 0);
  const totalTarget = treasuryProjects.reduce((sum, p) => sum + p.targetPi, 0);

  const handleConfirmStake = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stakingTarget) return;
    const numeric = Number(stakeAmount);
    if (stakeProject(stakingTarget.id, numeric)) {
      setStakingTarget(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.2em] text-amber-300">
            COMMUNITY TREASURY
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-wide text-slate-50">
            {UI_COPY.treasuryQuote[language]}
          </h1>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono-tabular text-slate-300">
          <span>Total Funded: {totalFunded.toLocaleString()} Pi</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="text-amber-300">Your Stake: {totalStakedByUser.toFixed(2)} Pi</span>
        </div>
      </div>

      {/* Portfolio Strip */}
      <div className="psl-panel-gold rounded-2xl p-6">
        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <p className="text-xs text-slate-400">Collective Capital Deployed</p>
            <p className="mt-1 font-mono-tabular text-2xl font-semibold text-amber-300">
              {totalFunded.toLocaleString()} / {totalTarget.toLocaleString()} Pi
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {Math.round((totalFunded / totalTarget) * 100)}% of current cycle funded
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Your Active Backing</p>
            <p className="mt-1 font-mono-tabular text-2xl font-semibold text-slate-50">
              {totalStakedByUser.toFixed(2)} Pi
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Across {treasuryProjects.filter((p) => p.userStakedPi > 0).length} real-economy projects
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Available Wallet Balance</p>
            <p className="mt-1 font-mono-tabular text-2xl font-semibold text-cyan-300">
              {walletBalance.toFixed(2)} Pi
            </p>
            <p className="mt-1 text-xs text-slate-400">Ready to stake directly</p>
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

          return (
            <div key={project.id} className="psl-panel psl-panel-interactive flex flex-col justify-between rounded-2xl p-6">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono-tabular text-xs text-slate-400">
                      {project.location} · {project.category} · {project.durationMonths}m cycle
                    </p>
                    <h2 className="mt-1 font-display text-xl font-semibold text-slate-50">
                      {language === 'en' ? project.title : project.titleId}
                    </h2>
                  </div>
                  <Landmark className="h-5 w-5 shrink-0 text-amber-400" />
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {project.description}
                </p>

                {/* Progress bar */}
                <div className="mt-5">
                  <div className="mb-1.5 flex items-baseline justify-between text-xs font-mono-tabular">
                    <span className="text-amber-300">
                      {project.fundedPi.toLocaleString()} Pi funded ({pct}%)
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
                  <span>{project.contributors} contributors</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-400">{project.expectedYield}</span>
                </div>
                {project.userStakedPi > 0 && (
                  <p className="mt-2 text-xs font-mono-tabular text-cyan-300">
                    Your stake: {project.userStakedPi.toFixed(2)} Pi
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span>Supervision: {approvalPct}%</span>
                  <button
                    onClick={() => voteSupervision(project.id, true)}
                    className="rounded-md border border-slate-800 p-1.5 text-emerald-400 hover:border-emerald-500/50 hover:bg-emerald-500/10"
                    aria-label={`Approve supervision for ${project.title}`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => voteSupervision(project.id, false)}
                    className="rounded-md border border-slate-800 p-1.5 text-rose-400 hover:border-rose-500/50 hover:bg-rose-500/10"
                    aria-label={`Flag supervision for ${project.title}`}
                  >
                    <ThumbsDown className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button
                  onClick={() => {
                    setStakingTarget(project);
                    setStakeAmount('15');
                  }}
                  className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400"
                >
                  Stake Pi
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stake Confirmation Modal */}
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
                  Confirm Treasury Stake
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
                <p className="text-sm font-medium text-amber-300">{stakingTarget.title}</p>
                <p className="mt-1 text-xs text-slate-400">
                  Expected outcome: {stakingTarget.expectedYield} · {stakingTarget.durationMonths} months
                </p>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Amount to stake (Available: {walletBalance.toFixed(2)} Pi)
                </label>
                <input
                  type="number"
                  step="1"
                  min="1"
                  max={Math.floor(walletBalance)}
                  value={stakeAmount}
                  onChange={(e) => setStakeAmount(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono-tabular text-base text-slate-100 outline-none focus:border-amber-500/60"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-amber-500 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400"
              >
                Confirm & Stake {stakeAmount || '0'} Pi
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
