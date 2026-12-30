import { CheckCircle2, Lock, LogOut, ShieldAlert, Trash2, UserCheck } from 'lucide-react';
import React, { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { SCAM_CATEGORY_LABELS } from '../i18n/translations';

export function AdminConsole() {
  const {
    adminAuthenticated,
    loginAdmin,
    logoutAdmin,
    scamReports,
    updateScamReportStatus,
    pioneers,
    verifyPioneer,
    needs,
    deleteNeed,
    meshOnline,
    meshTransactions,
    language,
  } = usePSL();

  const [passcode, setPasscode] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginAdmin(passcode);
    setPasscode('');
  };

  if (!adminAuthenticated) {
    return (
      <div className="mx-auto max-w-md py-12">
        <form onSubmit={handleLogin} className="psl-panel-violet space-y-5 rounded-2xl p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/40 bg-violet-500/15">
            <Lock className="h-5 w-5 text-violet-300" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-wide text-slate-50">
              Admin Steward Console
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              Enter any passcode to open the demo console. Production deployments validate against{' '}
              <span className="font-mono-tabular text-cyan-300">ADMIN_PASSCODE</span> environment variable.
            </p>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Steward Passcode</label>
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter demo passcode..."
              className="w-full rounded-lg border border-slate-800 bg-[#050812] px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-violet-500/60"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-violet-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-500"
          >
            Unlock Console
          </button>
        </form>
      </div>
    );
  }

  const openReports = scamReports.filter((r) => r.status === 'Open').length;
  const pendingPioneers = pioneers.filter((p) => p.kycStatus !== 'Verified');
  const queuedMesh = meshTransactions.filter((t) => t.status === 'Queued Offline').length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.2em] text-violet-300">
            GOVERNANCE · STEWARD MODE
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-wide text-slate-50">
            {language === 'en' ? 'Admin Console' : 'Konsol Admin'}
          </h1>
        </div>
        <button
          onClick={logoutAdmin}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/60 px-4 py-2 text-xs font-medium text-slate-200 hover:border-rose-500/40 hover:text-rose-200"
        >
          <LogOut className="h-3.5 w-3.5" />
          Lock Session
        </button>
      </div>

      {/* System Health Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="psl-panel rounded-xl p-5">
          <p className="text-xs text-slate-400">Open Scam Reports</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-amber-300">
            {openReports}
          </p>
        </div>
        <div className="psl-panel rounded-xl p-5">
          <p className="text-xs text-slate-400">Pending KYC Reviews</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-cyan-300">
            {pendingPioneers.length}
          </p>
        </div>
        <div className="psl-panel rounded-xl p-5">
          <p className="text-xs text-slate-400">Active Needs Board</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-slate-50">
            {needs.length}
          </p>
        </div>
        <div className="psl-panel rounded-xl p-5">
          <p className="text-xs text-slate-400">Backbone / Mesh Queue</p>
          <p className="mt-2 font-mono-tabular text-lg font-semibold text-emerald-400">
            {meshOnline ? 'Online' : 'Offline'} · {queuedMesh} queued
          </p>
        </div>
      </div>

      {/* Scam Report Moderation */}
      <div className="psl-panel rounded-2xl p-6">
        <div className="mb-4 flex items-center gap-2 border-b border-slate-800/80 pb-3">
          <ShieldAlert className="h-4 w-4 text-rose-400" />
          <h2 className="font-display text-lg font-medium text-slate-100">
            Manage Scam Reports
          </h2>
        </div>
        <div className="divide-y divide-slate-800/60">
          {scamReports.map((r) => (
            <div
              key={r.id}
              className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-mono-tabular text-sm font-medium text-slate-100">
                  {r.targetHandle}{' '}
                  <span className="text-xs font-normal text-slate-400">
                    · {SCAM_CATEGORY_LABELS[r.category]?.[language] ?? r.category}
                  </span>
                </p>
                <p className="mt-0.5 text-xs text-slate-400">{r.description}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  onClick={() => updateScamReportStatus(r.id, 'Resolved')}
                  className="rounded-md bg-emerald-600/80 px-3 py-1.5 text-xs text-white hover:bg-emerald-500"
                >
                  Resolve
                </button>
                <button
                  onClick={() => updateScamReportStatus(r.id, 'Dismissed')}
                  className="rounded-md border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Verify Pioneers & Moderate Needs */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="psl-panel rounded-2xl p-6">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <UserCheck className="h-4 w-4 text-cyan-400" />
            <h2 className="font-display text-lg font-medium text-slate-100">
              Pioneer Verification Queue
            </h2>
          </div>
          <div className="divide-y divide-slate-800/60">
            {pioneers.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-100">{p.name}</p>
                  <p className="text-xs text-slate-400">
                    {p.handle} · Score {p.trustScore} · {p.kycStatus}
                  </p>
                </div>
                {p.kycStatus === 'Verified' ? (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verified
                  </span>
                ) : (
                  <button
                    onClick={() => verifyPioneer(p.id)}
                    className="rounded-md bg-cyan-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-cyan-500"
                  >
                    Approve KYC
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="psl-panel rounded-2xl p-6">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <h2 className="font-display text-lg font-medium text-slate-100">
              Moderate Gotong Royong Board
            </h2>
          </div>
          <div className="divide-y divide-slate-800/60">
            {needs.map((n) => (
              <div key={n.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-100">{n.title}</p>
                  <p className="text-xs text-slate-400">
                    {n.location} · {n.status} · {n.rewardPi.toFixed(1)} Pi
                  </p>
                </div>
                <button
                  onClick={() => deleteNeed(n.id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-700 px-2.5 py-1.5 text-xs text-rose-300 hover:border-rose-500/50 hover:bg-rose-500/10"
                  aria-label={`Remove ${n.title}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-500">
        Environment placeholders configured in .env.example: PI_API_KEY, ADMIN_PASSCODE, SESSION_SECRET. No real keys exist in client code.
      </p>
    </div>
  );
}
