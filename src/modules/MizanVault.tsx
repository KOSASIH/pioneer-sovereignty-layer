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
import { usePSL } from '../context/PSLContext';
import { SCAM_CATEGORY_LABELS } from '../i18n/translations';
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
  } = usePSL();

  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'All' | 'West Java' | 'Global'>('All');
  const [targetHandle, setTargetHandle] = useState('');
  const [scamCategory, setScamCategory] = useState<ScamCategory>('janji_hasil_tetap');
  const [scamDesc, setScamDesc] = useState('');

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

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetHandle.trim() || !scamDesc.trim()) return;
    addScamReport(targetHandle.trim(), scamCategory, scamDesc.trim());
    setTargetHandle('');
    setScamDesc('');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.2em] text-cyan-300">
            PROOF OF HUMANITY · MIZAN VAULT
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-wide text-slate-50">
            {language === 'en' ? 'Trust Identity & Scam Shield' : 'Identitas Kepercayaan & Perisai Penipuan'}
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono-tabular text-slate-400">
          <span>{pioneers.filter((p) => p.kycStatus === 'Verified').length}/{pioneers.length} KYC Verified</span>
          <span aria-hidden="true">·</span>
          <span>{scamReports.filter((r) => r.status === 'Open').length} Open Reports</span>
        </div>
      </div>

      {/* Why bots cannot fake this layer */}
      <div className="psl-panel-cyan rounded-2xl p-6">
        <div className="grid gap-6 md:grid-cols-3">
          <div>
            <p className="font-mono-tabular text-xs text-cyan-300">Layer 01</p>
            <p className="mt-1 font-medium text-slate-100">Physical Vouch Graph</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Every Pioneer reputation score grows through face-to-face trade endorsements from neighbors and stewards—never empty clicks.
            </p>
          </div>
          <div>
            <p className="font-mono-tabular text-xs text-cyan-300">Layer 02</p>
            <p className="mt-1 font-medium text-slate-100">Economic Skin in Reality</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Verified histories tie directly to warung ledgers, grain warehouses, and completed craft hours that sybil scripts cannot fabricate.
            </p>
          </div>
          <div>
            <p className="font-mono-tabular text-xs text-cyan-300">Layer 03</p>
            <p className="mt-1 font-medium text-slate-100">Collective Scam Shield</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Passphrase phishers, fake merchants, and guaranteed-yield schemes are flagged instantaneously across every village hub.
            </p>
          </div>
        </div>
      </div>

      {/* Search + Pioneer Directory & Vault Profile */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Pioneer or location..."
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
                  {region}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {filtered.map((p) => {
              const selected = p.id === activePioneer.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedPioneerId(p.id)}
                  className={`w-full rounded-xl p-4 text-left transition-all ${
                    selected
                      ? 'border border-cyan-400/50 bg-cyan-500/10 shadow-[0_0_24px_-12px_rgba(6,182,212,0.7)]'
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
                    <div className="text-right shrink-0">
                      <p className="font-mono-tabular text-lg font-semibold text-cyan-300">
                        {p.trustScore}
                      </p>
                      <p className="text-[11px] text-slate-500">MIZAN</p>
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center gap-3 text-xs font-mono-tabular text-slate-400">
                    <span
                      className={
                        p.kycStatus === 'Verified' ? 'text-emerald-400' : 'text-amber-400'
                      }
                    >
                      KYC {p.kycStatus}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{p.tradesCompleted} trades</span>
                    <span aria-hidden="true">·</span>
                    <span>Shield: {p.scamShieldStatus}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Pioneer Vault Profile */}
        <div className="space-y-6 lg:col-span-7">
          <div className="psl-panel-violet rounded-2xl p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-start">
              <div>
                <p className="font-mono-tabular text-xs text-slate-400">
                  {activePioneer.handle} · Joined {activePioneer.joinedDate}
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-slate-50">
                  {activePioneer.name}
                </h2>
                <p className="mt-1 text-sm text-slate-300">{activePioneer.role}</p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs text-slate-400">MIZAN Trust Score</p>
                <p className="font-mono-tabular text-4xl font-semibold text-cyan-300">
                  {activePioneer.trustScore}
                  <span className="text-sm font-normal text-slate-500"> / 1000</span>
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-300">{activePioneer.bio}</p>

            {/* Score bar */}
            <div className="mt-5">
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 via-cyan-400 to-amber-400 transition-all duration-500"
                  style={{ width: `${activePioneer.trustScore / 10}%` }}
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-300">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  {activePioneer.kycStatus}
                </span>
                <span>{activePioneer.tradesCompleted} verified trades</span>
                <span>{activePioneer.piVolume.toFixed(1)} Pi volume</span>
                <span>{activePioneer.vouchedBy} human vouches</span>
              </div>
            </div>

            {/* Verified Badges as clean inline list */}
            <div className="mt-5 border-t border-slate-800/70 pt-4">
              <p className="text-xs text-slate-400">Earned Attestations</p>
              <p className="mt-1.5 text-sm text-amber-200">
                {activePioneer.badges.join(' · ')}
              </p>
            </div>

            {/* Actions */}
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={() => vouchPioneer(activePioneer.id)}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-cyan-500"
              >
                <UserPlus className="h-4 w-4" />
                Vouch Pioneer (+4 Score)
              </button>
              <button
                onClick={() => setActiveModule('passport')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/60 px-4 py-2 text-sm text-slate-200 transition-colors hover:border-violet-400/50"
              >
                <ShieldCheck className="h-4 w-4 text-violet-300" />
                View Reputation Passport
              </button>
            </div>

            {/* Recharts Trust History Graph */}
            <div className="mt-6 h-56 w-full border-t border-slate-800/70 pt-5">
              <p className="mb-2 text-xs text-slate-400">6-Month Reputation Trajectory</p>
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
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#22D3EE"
                    strokeWidth={2}
                    fill="url(#trustAreaGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Scam Report Form + Recent Shield Log */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleReportSubmit} className="psl-panel rounded-2xl p-6 lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <ShieldAlert className="h-4 w-4 text-rose-400" />
            <h3 className="font-display text-lg font-medium text-slate-100">
              File Scam-Shield Report
            </h3>
          </div>
          <div className="mt-4 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Suspicious Handle</label>
              <input
                value={targetHandle}
                onChange={(e) => setTargetHandle(e.target.value)}
                placeholder="@suspicious_account"
                className="w-full rounded-lg border border-slate-800 bg-[#050812] px-3 py-2 text-sm text-slate-100 outline-none focus:border-rose-500/60"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Category</label>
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
              <label className="mb-1 block text-xs text-slate-400">Evidence / Description</label>
              <textarea
                rows={3}
                value={scamDesc}
                onChange={(e) => setScamDesc(e.target.value)}
                placeholder="Describe what happened so village stewards can protect others..."
                className="w-full rounded-lg border border-slate-800 bg-[#050812] px-3 py-2 text-sm text-slate-100 outline-none focus:border-rose-500/60"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-rose-600/90 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-500"
            >
              Submit Report to MIZAN Vault
            </button>
          </div>
        </form>

        <div className="psl-panel rounded-2xl p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h3 className="font-display text-lg font-medium text-slate-100">
              Recent Scam-Shield Ledger
            </h3>
            <span className="font-mono-tabular text-xs text-slate-400">
              {scamReports.length} records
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
                        ? 'text-emerald-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {report.status} · {report.category}
                  </p>
                </div>
                <p className="mt-1 text-xs text-slate-300">{report.description}</p>
                <p className="mt-1 text-[11px] font-mono-tabular text-slate-500">
                  Reported by {report.reporterHandle} · {report.timestamp}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
