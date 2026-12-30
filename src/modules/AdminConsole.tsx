import {
  CheckCircle2,
  ClipboardCopy,
  FileText,
  LifeBuoy,
  Lock,
  LogOut,
  RotateCcw,
  Server,
  ShieldAlert,
  Trash2,
  UserCheck,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { pickCopy, pickScamLabel, tr } from '../i18n/translations';
import { AuditActionType } from '../types';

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
    queuedCount,
    resetDemoData,
    language,
    backendHealth,
    appMode,
    auditLogs,
    sessionExpiresAt,
    pushToast,
    guardianCases,
    guardians,
    updateGuardianCaseStatus,
  } = usePSL();

  const [passcode, setPasscode] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);
  const [reportTab, setReportTab] = useState<'Open' | 'All'>('Open');
  const [auditFilter, setAuditFilter] = useState<'all' | AuditActionType>('all');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingAuth) return;
    setSubmittingAuth(true);
    try {
      await loginAdmin(passcode);
      setPasscode('');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const filteredAudit = useMemo(
    () =>
      auditFilter === 'all'
        ? auditLogs
        : auditLogs.filter((entry) => entry.actionType === auditFilter),
    [auditFilter, auditLogs]
  );

  const exportAuditSummary = async () => {
    const lines = [
      `PSL V7 Audit Summary (${new Date().toISOString().slice(0, 16).replace('T', ' ')})`,
      `Mode: ${appMode.toUpperCase()} | Records: ${filteredAudit.length}`,
      '---',
      ...filteredAudit.slice(0, 40).map(
        (l) =>
          `[${l.timestamp}] [${l.actionType.toUpperCase()}] ${l.actor} — ${l.action}` +
          (l.amountPi ? ` (${l.amountPi.toFixed(2)} Pi)` : '') +
          (l.trustDelta ? ` (trust ${l.trustDelta > 0 ? '+' : ''}${l.trustDelta})` : '')
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      pushToast(
        tr(language, 'Ringkasan audit disalin', 'Audit summary copied'),
        `${filteredAudit.length} ${tr(language, 'catatan', 'entries')}`,
        'emerald'
      );
    } catch {
      // ignore
    }
  };

  const sessionMinsLeft = sessionExpiresAt
    ? Math.max(0, Math.round((sessionExpiresAt - Date.now()) / 60000))
    : null;

  if (!adminAuthenticated) {
    return (
      <div className="mx-auto max-w-md py-12">
        <form onSubmit={handleLogin} className="psl-panel-violet space-y-5 rounded-2xl p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/40 bg-violet-500/15">
            <Lock className="h-5 w-5 text-violet-300" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-wide text-slate-50">
              {tr(language, 'Konsol Steward Admin', 'Admin Steward Console')}
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              {tr(
                language,
                'Masukkan kode sandi apa pun untuk membuka demo. Produksi memvalidasi variabel lingkungan ADMIN_PASSCODE.',
                'Enter any passcode to open the demo console. Production validates ADMIN_PASSCODE env.'
              )}
            </p>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">
              {tr(language, 'Kode Sandi Steward', 'Steward Passcode')}
            </label>
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder={tr(language, 'Masukkan sandi demo...', 'Enter demo passcode...')}
              className="w-full rounded-lg border border-slate-800 bg-[#050812] px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-violet-500/60"
              required
            />
          </div>
          <button
            type="submit"
            disabled={submittingAuth}
            className="min-h-[44px] w-full rounded-lg bg-violet-600 text-sm font-medium text-white transition-colors hover:bg-violet-500 disabled:opacity-60"
          >
            {submittingAuth
              ? tr(language, 'Memverifikasi...', 'Verifying...')
              : tr(language, 'Buka Konsol', 'Unlock Console')}
          </button>
          <p className="text-[11px] font-mono-tabular text-slate-500">
            {backendHealth.env.ADMIN_PASSCODE
              ? tr(language, 'Validasi server aktif (ADMIN_PASSCODE).', 'Server validation active (ADMIN_PASSCODE).')
              : tr(language, 'Mode Demo: ADMIN_PASSCODE belum disetel.', 'Demo Mode: ADMIN_PASSCODE not configured.')}
          </p>
        </form>
      </div>
    );
  }

  const openReports = scamReports.filter((r) => r.status === 'Open');
  const displayedReports = reportTab === 'Open' ? openReports : scamReports;
  const pendingPioneers = pioneers.filter((p) => p.kycStatus !== 'Verified');

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.2em] text-violet-300">
            {tr(language, 'TATA KELOLA · MODE STEWARD', 'GOVERNANCE · STEWARD MODE')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-wide text-slate-50">
            {tr(language, 'Konsol Admin', 'Admin Console')}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={resetDemoData}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 text-xs font-medium text-amber-200 hover:bg-amber-500/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {pickCopy('resetDemo', language)}
          </button>
          <button
            onClick={logoutAdmin}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/60 px-3.5 text-xs font-medium text-slate-200 hover:border-rose-500/40 hover:text-rose-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            {tr(language, 'Kunci Sesi', 'Lock Session')}
          </button>
        </div>
      </div>

      {/* Health Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="psl-panel rounded-xl p-5">
          <p className="text-xs text-slate-400">{tr(language, 'Laporan Terbuka', 'Open Scam Reports')}</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-amber-300">{openReports.length}</p>
        </div>
        <div className="psl-panel rounded-xl p-5">
          <p className="text-xs text-slate-400">{tr(language, 'KYC Menunggu', 'Pending KYC Reviews')}</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-cyan-300">{pendingPioneers.length}</p>
        </div>
        <div className="psl-panel rounded-xl p-5">
          <p className="text-xs text-slate-400">{tr(language, 'Kebutuhan Aktif', 'Active Needs')}</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-slate-50">{needs.length}</p>
        </div>
        <div className="psl-panel rounded-xl p-5">
          <p className="text-xs text-slate-400">{tr(language, 'Koneksi / Antrian', 'Backbone / Queue')}</p>
          <p className="mt-2 font-mono-tabular text-lg font-semibold text-emerald-400">
            {meshOnline ? 'Online' : 'Offline'} · {queuedCount}
          </p>
        </div>
      </div>

      {/* Backend Readiness (/api/health booleans only, never values) */}
      <div className="psl-panel rounded-2xl p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Server className="h-4 w-4 text-cyan-400" />
            <h2 className="font-display text-lg font-medium text-slate-100">
              {tr(language, 'Kesiapan Server Pi (GET /api/health)', 'Backend Pi Readiness (GET /api/health)')}
            </h2>
          </div>
          <span className={`font-mono-tabular text-xs font-semibold ${appMode === 'real' ? 'text-emerald-400' : 'text-amber-300'}`}>
            {appMode === 'real' ? 'REAL MODE' : 'DEMO MODE'}
            {sessionMinsLeft !== null ? ` · ${sessionMinsLeft}m` : ''}
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-3 text-xs font-mono-tabular">
          {(['PI_API_KEY', 'ADMIN_PASSCODE', 'SESSION_SECRET'] as const).map((key) => {
            const configured = backendHealth.env[key];
            return (
              <div
                key={key}
                className="flex items-center justify-between rounded-lg border border-slate-800/90 bg-[#050812] px-4 py-3"
              >
                <span className="text-slate-300">{key}</span>
                <span className={configured ? 'text-emerald-400' : 'text-slate-500'}>
                  {configured ? 'true' : 'false'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Scam Report Moderation Queue */}
      <div className="psl-panel rounded-2xl p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-rose-400" />
            <h2 className="font-display text-lg font-medium text-slate-100">
              {tr(language, 'Antrian Laporan Penipuan', 'Scam Report Queue')}
            </h2>
          </div>
          <div className="flex rounded-lg bg-slate-900 p-0.5 text-xs">
            <button
              onClick={() => setReportTab('Open')}
              className={`rounded-md px-3 py-1 ${reportTab === 'Open' ? 'bg-violet-500/30 text-white' : 'text-slate-400'}`}
            >
              {tr(language, `Antrian (${openReports.length})`, `Queue (${openReports.length})`)}
            </button>
            <button
              onClick={() => setReportTab('All')}
              className={`rounded-md px-3 py-1 ${reportTab === 'All' ? 'bg-violet-500/30 text-white' : 'text-slate-400'}`}
            >
              {tr(language, 'Semua', 'All')}
            </button>
          </div>
        </div>

        {displayedReports.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">
            {tr(language, 'Tidak ada laporan terbuka. Semua akun aman!', 'No open scam reports. All clear!')}
          </p>
        ) : (
          <div className="divide-y divide-slate-800/60">
            {displayedReports.map((r) => (
              <div key={r.id} className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center">
                <div>
                  <p className="font-mono-tabular text-sm font-medium text-slate-100">
                    {r.targetHandle}{' '}
                    <span className="text-xs font-normal text-slate-400">
                      · {pickScamLabel(r.category, language)} · {r.status}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">{r.description}</p>
                </div>
                {r.status === 'Open' && (
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      onClick={() => updateScamReportStatus(r.id, 'Resolved')}
                      className="min-h-[36px] rounded-md bg-rose-600/85 px-3 text-xs text-white hover:bg-rose-500"
                    >
                      {tr(language, 'Setujui & Penalti', 'Approve Penalty')}
                    </button>
                    <button
                      onClick={() => updateScamReportStatus(r.id, 'Dismissed')}
                      className="min-h-[36px] rounded-md border border-slate-700 px-3 text-xs text-slate-300 hover:bg-slate-800"
                    >
                      {tr(language, 'Tolak & Pulihkan', 'Reject & Restore')}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Guardian Help Cases Moderation Queue */}
      <div className="psl-panel-cyan rounded-2xl p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <LifeBuoy className="h-4 w-4 text-cyan-300" />
            <h2 className="font-display text-lg font-medium text-slate-100">
              {tr(language, 'Kasus Bantuan Guardian', 'Guardian Help Cases')} ({guardianCases.length})
            </h2>
          </div>
        </div>
        {guardianCases.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">
            {tr(language, 'Belum ada kasus Guardian aktif.', 'No active Guardian cases.')}
          </p>
        ) : (
          <div className="divide-y divide-slate-800/60">
            {guardianCases.map((c) => {
              const grd = guardians.find((g) => g.id === c.assignedGuardianId);
              return (
                <div key={c.id} className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm font-medium text-slate-100">
                      {c.issueType}{' '}
                      <span className="font-mono-tabular text-xs text-cyan-300">[{c.status}]</span>
                    </p>
                    <p className="mt-0.5 text-xs text-slate-300">{c.description}</p>
                    <p className="mt-0.5 font-mono-tabular text-[11px] text-slate-500">
                      {c.requesterHandle}
                      {c.targetHandle ? ` → ${c.targetHandle}` : ''}
                      {c.txRef ? ` · Ref ${c.txRef}` : ''}
                      {grd ? ` · Guardian: ${grd.name}` : ''}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-1.5">
                    {c.status !== 'In Review' && c.status !== 'Resolved' && (
                      <button
                        type="button"
                        onClick={() => updateGuardianCaseStatus(c.id, 'In Review', 'Accepted for Guardian mediation')}
                        className="rounded-md border border-cyan-400/50 bg-cyan-500/15 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/25"
                      >
                        {tr(language, 'Tinjau', 'In Review')}
                      </button>
                    )}
                    {c.status !== 'Resolved' && (
                      <button
                        type="button"
                        onClick={() => updateGuardianCaseStatus(c.id, 'Resolved', 'Mediation completed and closed')}
                        className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
                      >
                        {tr(language, 'Selesaikan', 'Resolve')}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Pioneer Verification & Board Moderation */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="psl-panel rounded-2xl p-6">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <UserCheck className="h-4 w-4 text-cyan-400" />
            <h2 className="font-display text-lg font-medium text-slate-100">
              {tr(language, 'Verifikasi KYC Pionir', 'Pioneer Verification Queue')}
            </h2>
          </div>
          <div className="divide-y divide-slate-800/60">
            {pioneers.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-100">{p.name}</p>
                  <p className="text-xs font-mono-tabular text-slate-400">
                    {p.handle} · {p.trustScore} · {p.kycStatus}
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
                    className="min-h-[36px] rounded-md bg-cyan-600 px-3 text-xs font-medium text-white hover:bg-cyan-500"
                  >
                    {tr(language, 'Setujui KYC', 'Approve KYC')}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="psl-panel rounded-2xl p-6">
          <div className="mb-4 border-b border-slate-800/80 pb-3">
            <h2 className="font-display text-lg font-medium text-slate-100">
              {tr(language, 'Moderasi Papan Gotong Royong', 'Moderate Needs Board')}
            </h2>
          </div>
          <div className="divide-y divide-slate-800/60">
            {needs.map((n) => (
              <div key={n.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-100">
                    {language === 'id' ? n.titleId : n.title}
                  </p>
                  <p className="text-xs text-slate-400">
                    {n.location} · {n.status} · {n.rewardPi.toFixed(1)} Pi
                  </p>
                </div>
                <button
                  onClick={() => deleteNeed(n.id)}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-md border border-slate-700 px-2.5 text-xs text-rose-300 hover:border-rose-500/50 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {tr(language, 'Hapus', 'Remove')}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Audit Trail Viewer */}
      <div className="psl-panel rounded-2xl p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-violet-300" />
            <h2 className="font-display text-lg font-medium text-slate-100">
              {tr(language, 'Jejak Audit & Integritas Data', 'Audit Trail & Data Integrity')}
            </h2>
          </div>
          <button
            onClick={exportAuditSummary}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20"
          >
            <ClipboardCopy className="h-3.5 w-3.5" />
            {tr(language, 'Salin Ringkasan', 'Export Summary')}
          </button>
        </div>

        <div className="mb-4 flex flex-wrap gap-1.5">
          {(['all', 'payment', 'shop', 'stake', 'need', 'skill', 'trust', 'scam', 'auth', 'mesh', 'federation', 'governance', 'ambassador', 'guardian', 'emergency', 'admin'] as const).map(
            (type) => (
              <button
                key={type}
                onClick={() => setAuditFilter(type)}
                className={`rounded-md px-2.5 py-1 font-mono-tabular text-[11px] transition-colors ${
                  auditFilter === type
                    ? 'bg-violet-500/30 text-white'
                    : 'border border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                {type}
              </button>
            )
          )}
        </div>

        <div className="max-h-80 divide-y divide-slate-800/60 overflow-y-auto pr-1">
          {filteredAudit.map((entry) => (
            <div key={entry.id} className="flex flex-col justify-between gap-2 py-2.5 text-xs sm:flex-row sm:items-center">
              <div className="min-w-0">
                <p className="text-slate-200">
                  <span className="mr-2 font-mono-tabular text-[10px] uppercase text-violet-300">
                    [{entry.actionType}]
                  </span>
                  {entry.action}
                </p>
                <p className="mt-0.5 font-mono-tabular text-[10px] text-slate-500">
                  {entry.timestamp} · {entry.actor} · {entry.mode.toUpperCase()}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3 font-mono-tabular text-[11px]">
                {entry.amountPi !== undefined && (
                  <span className="text-amber-300">{entry.amountPi.toFixed(2)} Pi</span>
                )}
                {entry.trustDelta !== undefined && entry.trustDelta !== 0 && (
                  <span className={entry.trustDelta > 0 ? 'text-emerald-400' : 'text-rose-400'}>
                    {entry.trustDelta > 0 ? `+${entry.trustDelta}` : entry.trustDelta}
                  </span>
                )}
                <span className={entry.syncStatus === 'offline-queued' ? 'text-amber-300' : 'text-cyan-400'}>
                  {entry.syncStatus}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-slate-500">
        {tr(
          language,
          'Placeholder env di .env.example: PI_API_KEY, ADMIN_PASSCODE, SESSION_SECRET. Tidak ada kunci rahasia di kode klien.',
          'Env placeholders in .env.example: PI_API_KEY, ADMIN_PASSCODE, SESSION_SECRET. No real keys exist in client code.'
        )}
      </p>
    </div>
  );
}
