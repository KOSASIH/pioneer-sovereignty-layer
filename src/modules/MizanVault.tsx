import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Search, ShieldAlert, ShieldCheck, UserPlus } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TrustGauge } from '../components/TrustGauge';
import { usePSL } from '../context/PSLContext';
import { SCAM_CATEGORY_LABELS, UI_COPY, tr } from '../i18n/translations';
import { ScamCategory } from '../types';

export function MizanVault() {
  const {
    pioneers,
    selectedPioneerId,
    setSelectedPioneerId,
    scamReports,
    addScamReport,
    vouchPioneer,
    language,
    setActiveModule,
    highlightTarget,
  } = usePSL();

  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'All' | 'West Java' | 'Global'>('All');
  const [targetHandle, setTargetHandle] = useState('');
  const [scamCategory, setScamCategory] = useState<ScamCategory>('janji_hasil_tetap');
  const [scamDesc, setScamDesc] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmReportOpen, setConfirmReportOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pioneers.filter((p) => {
      const regionOk = regionFilter === 'All' || p.region === regionFilter;
      const queryOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.handle.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q);
      return regionOk && queryOk;
    });
  }, [pioneers, query, regionFilter]);

  const activePioneer =
    pioneers.find((p) => p.id === selectedPioneerId) ?? filtered[0] ?? pioneers[0];

  const handleValidateReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetHandle.trim() || targetHandle.trim().length < 3) {
      setFormError(tr(language, 'Masukkan handle akun yang valid.', 'Enter a valid account handle.'));
      return;
    }
    if (!scamDesc.trim() || scamDesc.trim().length < 10) {
      setFormError(tr(language, 'Jelaskan kronologi minimal 10 karakter.', 'Describe the incident in at least 10 characters.'));
      return;
    }
    setFormError(null);
    setConfirmReportOpen(true);
  };

  const handleConfirmReport = () => {
    addScamReport(targetHandle.trim(), scamCategory, scamDesc.trim());
    setTargetHandle('');
    setScamDesc('');
    setConfirmReportOpen(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.2em] text-cyan-300">
            {tr(language, 'BUKTI KEMANUSIAAN · MIZAN VAULT', 'PROOF OF HUMANITY · MIZAN VAULT')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-wide text-slate-50">
            {tr(language, 'Identitas Kepercayaan & Perisai Penipuan', 'Trust Identity & Scam Shield')}
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono-tabular text-slate-400">
          <span>
            {pioneers.filter((p) => p.kycStatus === 'Verified').length}/{pioneers.length}{' '}
            {tr(language, 'Terverifikasi KYC', 'KYC Verified')}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {scamReports.filter((r) => r.status === 'Open').length}{' '}
            {tr(language, 'Laporan Terbuka', 'Open Reports')}
          </span>
        </div>
      </div>

      {/* Pioneer Directory + Vault Profile */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tr(language, 'Cari Pionir atau kota...', 'Search Pioneer or city...')}
                className="w-full rounded-lg border border-slate-800 bg-[#070B16] py-2 pr-3 pl-9 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-500/50"
              />
            </div>
            <div className="flex items-center rounded-lg bg-slate-900/80 p-1">
              {(['All', 'West Java', 'Global'] as const).map((region) => (
                <button
                  key={region}
                  onClick={() => setRegionFilter(region)}
                  className={`rounded-md px-2.5 py-1.5 text-xs whitespace-nowrap transition-colors ${
                    regionFilter === region
                      ? 'bg-violet-500/25 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {region === 'All' ? tr(language, 'Semua', 'All') : region}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {filtered.map((p) => {
              const selected = p.id === activePioneer.id;
              const highlighted = highlightTarget?.module === 'vault' && highlightTarget.id === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedPioneerId(p.id)}
                  className={`w-full rounded-xl p-4 text-left transition-all ${
                    highlighted
                      ? 'border border-amber-400 bg-amber-500/15 shadow-[0_0_28px_-8px_rgba(251,191,36,0.85)]'
                      : selected
                      ? 'border border-cyan-400/50 bg-cyan-500/10'
                      : 'psl-panel psl-panel-interactive'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-100">{p.name}</p>
                      <p className="truncate text-xs text-slate-400">
                        {p.handle} · {p.location}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-mono-tabular text-lg font-semibold text-cyan-300">
                        {p.trustScore}
                      </p>
                      <p className="text-[11px] text-slate-500">MIZAN</p>
                    </div>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-mono-tabular text-slate-400">
                    <span className={p.kycStatus === 'Verified' ? 'text-emerald-400' : 'text-amber-400'}>
                      KYC {p.kycStatus}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{p.tradesCompleted} {tr(language, 'transaksi', 'trades')}</span>
                    <span aria-hidden="true">·</span>
                    <span className={p.scamShieldStatus === 'Flagged' ? 'text-rose-400' : p.scamShieldStatus === 'Watched' ? 'text-amber-300' : 'text-slate-400'}>
                      {p.scamShieldStatus}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Pioneer Profile + Trust Engine Gauge */}
        <div className="space-y-6 lg:col-span-7">
          <div className="psl-panel-violet rounded-2xl p-6">
            <div className="border-b border-slate-800/80 pb-4">
              <p className="font-mono-tabular text-xs text-slate-400">
                {activePioneer.handle} · {tr(language, 'Bergabung', 'Joined')} {activePioneer.joinedDate}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-slate-50">
                {activePioneer.name}
              </h2>
              <p className="mt-1 text-sm text-slate-300">{activePioneer.role}</p>
            </div>

            <div className="mt-5">
              <TrustGauge pioneer={activePioneer} language={language} />
            </div>

            <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-800/70 pt-4">
              <button
                onClick={() => vouchPioneer(activePioneer.id)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-cyan-600 px-4 text-sm font-medium text-white hover:bg-cyan-500"
              >
                <UserPlus className="h-4 w-4" />
                {tr(language, 'Beri Vouch (+4 Skor)', 'Vouch Pioneer (+4 Score)')}
              </button>
              <button
                onClick={() => setActiveModule('passport')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/60 px-4 text-sm text-slate-200 hover:border-violet-400/50"
              >
                <ShieldCheck className="h-4 w-4 text-violet-300" />
                {tr(language, 'Lihat Paspor Reputasi', 'Open Reputation Passport')}
              </button>
            </div>

            <div className="mt-5 border-t border-slate-800/70 pt-4">
              <p className="text-xs text-slate-400">
                {tr(language, 'Lencana Verifikasi', 'Earned Attestations')}
              </p>
              <p className="mt-1 text-sm text-amber-200">{activePioneer.badges.join(' · ')}</p>
            </div>

            <div className="mt-6 h-52 w-full border-t border-slate-800/70 pt-5">
              <p className="mb-2 text-xs text-slate-400">
                {tr(language, 'Riwayat Reputasi 6 Bulan', '6-Month Reputation Trajectory')}
              </p>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activePioneer.history}>
                  <defs>
                    <linearGradient id="trustAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#22D3EE" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(148,163,184,0.1)" strokeDasharray="3 3" />
                  <XAxis dataKey="month" stroke="#64748B" fontSize={12} />
                  <YAxis domain={['dataMin - 40', 1000]} stroke="#64748B" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#080D1B',
                      border: '1px solid rgba(34,211,238,0.3)',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#22D3EE" strokeWidth={2} fill="url(#trustAreaGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Scam Report Form + Recent Ledger */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleValidateReport} className="psl-panel rounded-2xl p-6 lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <ShieldAlert className="h-4 w-4 text-rose-400" />
            <h3 className="font-display text-lg font-medium text-slate-100">
              {tr(language, 'Laporkan Penipuan', 'File Scam-Shield Report')}
            </h3>
          </div>
          <div className="mt-4 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {tr(language, 'Handle Akun Terlapor', 'Suspicious Handle')}
              </label>
              <input
                value={targetHandle}
                onChange={(e) => {
                  setTargetHandle(e.target.value);
                  setFormError(null);
                }}
                placeholder="@fajar.cirebon / @akun_palsu"
                className="w-full rounded-lg border border-slate-800 bg-[#050812] px-3 py-2 text-sm text-slate-100 outline-none focus:border-rose-500/60"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {tr(language, 'Kategori', 'Category')}
              </label>
              <select
                value={scamCategory}
                onChange={(e) => setScamCategory(e.target.value as ScamCategory)}
                className="w-full rounded-lg border border-slate-800 bg-[#050812] px-3 py-2 text-sm text-slate-100 outline-none focus:border-rose-500/60"
              >
                {(['janji_hasil_tetap', 'minta_passphrase', 'akun_palsu', 'penipuan_lainnya'] as ScamCategory[]).map(
                  (cat) => (
                    <option key={cat} value={cat}>
                      {SCAM_CATEGORY_LABELS[cat][language]} ({cat})
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                {tr(language, 'Kronologi / Bukti', 'Evidence / Description')}
              </label>
              <textarea
                rows={3}
                value={scamDesc}
                onChange={(e) => {
                  setScamDesc(e.target.value);
                  setFormError(null);
                }}
                placeholder={tr(
                  language,
                  'Jelaskan kejadian agar steward desa dapat meninjau...',
                  'Describe what happened for steward review...'
                )}
                className="w-full rounded-lg border border-slate-800 bg-[#050812] px-3 py-2 text-sm text-slate-100 outline-none focus:border-rose-500/60"
              />
            </div>
            {formError && <p className="text-xs text-rose-400">{formError}</p>}
            <button
              type="submit"
              className="min-h-[44px] w-full rounded-lg bg-rose-600/90 text-sm font-medium text-white transition-colors hover:bg-rose-500"
            >
              {tr(language, 'Kirim Laporan ke MIZAN', 'Submit Report to MIZAN')}
            </button>
          </div>
        </form>

        <div className="psl-panel rounded-2xl p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h3 className="font-display text-lg font-medium text-slate-100">
              {tr(language, 'Catatan Perisai Penipuan', 'Scam-Shield Ledger')}
            </h3>
            <span className="font-mono-tabular text-xs text-slate-400">
              {scamReports.length} {tr(language, 'laporan', 'records')}
            </span>
          </div>
          <div className="divide-y divide-slate-800/70">
            {scamReports.map((report) => (
              <div key={report.id} className="py-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-mono-tabular text-sm font-medium text-slate-100">
                    {report.targetHandle}
                  </p>
                  <p
                    className={`text-xs font-mono-tabular ${
                      report.status === 'Open'
                        ? 'text-amber-300'
                        : report.status === 'Resolved'
                        ? 'text-rose-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {report.status} · {SCAM_CATEGORY_LABELS[report.category]?.[language] ?? report.category}
                  </p>
                </div>
                <p className="mt-1 text-xs text-slate-300">{report.description}</p>
                <p className="mt-1 text-[11px] font-mono-tabular text-slate-500">
                  {report.reporterHandle} · {report.timestamp}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Confirmation Modal for Scam Report */}
      <AnimatePresence>
        {confirmReportOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmReportOpen(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 w-full max-w-md space-y-4 rounded-2xl border border-rose-500/35 bg-[#080D1B] p-6 shadow-2xl"
            >
              <div className="flex items-center gap-2 text-rose-400">
                <CheckCircle2 className="h-5 w-5" />
                <h3 className="font-display text-lg font-medium text-slate-100">
                  {tr(language, 'Konfirmasi Laporan', 'Confirm Scam Report')}
                </h3>
              </div>
              <p className="text-sm text-slate-300">
                {tr(
                  language,
                  `Akun ${targetHandle} akan langsung dikenai penalti skor sementara (-45) dan diteruskan ke Konsol Admin untuk verifikasi steward.`,
                  `${targetHandle} will receive an immediate provisional penalty (-45) and appear in the Admin Console review queue.`
                )}
              </p>
              <div className="flex gap-2.5">
                <button
                  onClick={() => setConfirmReportOpen(false)}
                  className="min-h-[42px] flex-1 rounded-lg border border-slate-700 text-xs text-slate-300"
                >
                  {UI_COPY.cancel[language]}
                </button>
                <button
                  onClick={handleConfirmReport}
                  className="min-h-[42px] flex-1 rounded-lg bg-rose-600 text-xs font-medium text-white hover:bg-rose-500"
                >
                  {UI_COPY.confirm[language]}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
