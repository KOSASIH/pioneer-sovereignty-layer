import { BarChart3, Copy, ShieldCheck, TrendingUp } from 'lucide-react';
import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePSL } from '../context/PSLContext';
import { ACADEMY_TRACKS } from '../data/v5SeedData';
import { tr } from '../i18n/translations';

export function CivilizationAnalytics() {
  const {
    language,
    federationHubs,
    pioneers,
    creditLoans,
    creditPoolPi,
    deliveries,
    logisticsRoutes,
    completedLessonIds,
    scamReports,
    landRecords,
    accessibility,
    pushToast,
  } = usePSL();

  const trustHistogram = useMemo(() => {
    const buckets = [
      { range: '0-399', count: 0 },
      { range: '400-699', count: 0 },
      { range: '700-879', count: 0 },
      { range: '880+', count: 0 },
    ];
    pioneers.forEach((p) => {
      if (p.trustScore < 400) buckets[0].count += 1;
      else if (p.trustScore < 700) buckets[1].count += 1;
      else if (p.trustScore < 880) buckets[2].count += 1;
      else buckets[3].count += 1;
    });
    return buckets;
  }, [pioneers]);

  const hubChart = useMemo(
    () =>
      federationHubs.slice(0, 6).map((h) => ({
        name: h.name,
        shops: h.activeShops,
        trust: Math.round(h.avgTrust / 10),
      })),
    [federationHubs]
  );

  const repaidCount = creditLoans.filter((l) => l.status === 'Repaid').length;
  const repaymentRate = creditLoans.length > 0 ? Math.round((repaidCount / creditLoans.length) * 100) : 0;
  const totalTrees = landRecords.reduce((s, r) => s + r.treesPlanted, 0);
  const confirmedDeliveries = deliveries.filter((d) => d.stage === 'Confirmed').length;
  const academyPct = Math.round((completedLessonIds.length / ACADEMY_TRACKS.length) * 100);

  const handleExportSummary = async () => {
    const summary = [
      `PSL V7 Civilization Analytics Summary`,
      `Hubs: ${federationHubs.length}`,
      `Credit Pool: ${creditPoolPi.toFixed(1)} Pi | Repaid Rate: ${repaymentRate}%`,
      `Deliveries Confirmed: ${confirmedDeliveries}/${deliveries.length}`,
      `Academy Progress: ${completedLessonIds.length}/${ACADEMY_TRACKS.length} (${academyPct}%)`,
      `Scam Reports Open: ${scamReports.filter((s) => s.status === 'Open').length}`,
      `Trees Recorded: ${totalTrees}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      pushToast(
        tr(language, 'Ringkasan analitik disalin', 'Analytics summary copied'),
        tr(language, 'Siap dibagikan ke rapat Guardian.', 'Ready to share with hub Guardians.'),
        'emerald'
      );
    } catch {
      pushToast(tr(language, 'Salin manual', 'Copy manually'), summary, 'gold');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.18em] text-cyan-400">
            {tr(language, 'ANALITIK KESEHATAN PERADABAN', 'CIVILIZATION HEALTH ANALYTICS')}
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-wide text-slate-100 sm:text-3xl">
            {tr(language, 'Analitik Peradaban (Guardian)', 'Civilization Analytics')}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            {tr(
              language,
              'Dihitung langsung dari state lokal PSL: pertumbuhan hub, distribusi skor kepercayaan, kesehatan pool kredit, rute logistik, akademi, dan laporan anti-scam.',
              'Computed directly from live PSL state: hub growth, trust distribution, credit pool health, logistics routes, academy completion, and scam trends.'
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportSummary}
          className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-4 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
        >
          <Copy className="h-3.5 w-3.5" />
          {tr(language, 'Salin Ringkasan Laporan', 'Copy Report Summary')}
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="psl-panel-gold p-4">
          <p className="text-xs text-slate-400">{tr(language, 'Pool Kredit Tersedia', 'Credit Pool')}</p>
          <p className="font-mono-tabular mt-1 text-2xl font-bold text-amber-300">{creditPoolPi.toFixed(0)} Pi</p>
          <p className="mt-1 text-[11px] text-slate-400">
            {tr(language, 'Rasio lunas:', 'Repayment rate:')} {repaymentRate}%
          </p>
        </div>
        <div className="psl-panel-cyan p-4">
          <p className="text-xs text-slate-400">{tr(language, 'Pengiriman Selesai', 'Deliveries Confirmed')}</p>
          <p className="font-mono-tabular mt-1 text-2xl font-bold text-cyan-300">{confirmedDeliveries}</p>
          <p className="mt-1 text-[11px] text-slate-400">{logisticsRoutes.length} {tr(language, 'rute aktif', 'active routes')}</p>
        </div>
        <div className="psl-panel-violet p-4">
          <p className="text-xs text-slate-400">{tr(language, 'Kelulusan Akademi', 'Academy Completion')}</p>
          <p className="font-mono-tabular mt-1 text-2xl font-bold text-violet-300">{academyPct}%</p>
          <p className="mt-1 text-[11px] text-slate-400">
            {completedLessonIds.length}/{ACADEMY_TRACKS.length} {tr(language, 'jalur selesai', 'tracks done')}
          </p>
        </div>
        <div className="psl-panel p-4">
          <p className="text-xs text-slate-400">{tr(language, 'Laporan Anti-Scam', 'Scam Reports')}</p>
          <p className="font-mono-tabular mt-1 text-2xl font-bold text-emerald-300">{scamReports.length}</p>
          <p className="mt-1 text-[11px] text-slate-400">
            {scamReports.filter((s) => s.status === 'Open').length} {tr(language, 'sedang ditinjau', 'open review')}
          </p>
        </div>
      </div>

      {/* Charts */}
      {!accessibility.dataSaver ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="psl-panel space-y-3 p-5">
            <h2 className="font-display flex items-center gap-2 text-base font-semibold text-white">
              <TrendingUp className="h-4 w-4 text-violet-400" />
              {tr(language, 'Perbandingan Pertumbuhan Hub', 'Hub Growth Comparison')}
            </h2>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hubChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                  <YAxis stroke="#64748B" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#070B16', border: '1px solid #334155', fontSize: '12px' }} />
                  <Bar dataKey="shops" fill="#8B5CF6" name={tr(language, 'Warung Aktif', 'Active Shops')} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="trust" fill="#06B6D4" name={tr(language, 'Trust / 10', 'Trust / 10')} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="psl-panel space-y-3 p-5">
            <h2 className="font-display flex items-center gap-2 text-base font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-cyan-400" />
              {tr(language, 'Distribusi Skor Kepercayaan MIZAN', 'MIZAN Trust Distribution')}
            </h2>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trustHistogram}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="range" stroke="#64748B" fontSize={11} />
                  <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#070B16', border: '1px solid #334155', fontSize: '12px' }} />
                  <Bar dataKey="count" fill="#F59E0B" name={tr(language, 'Pionir', 'Pioneers')} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : (
        <div className="psl-panel p-4 text-xs text-slate-400">
          <BarChart3 className="mb-1 inline h-4 w-4 text-cyan-400" />{' '}
          {tr(language, 'Mode Hemat Data aktif — grafik disembunyikan.', 'Data Saver active — charts hidden.')}
        </div>
      )}

      {/* Logistics Heat List */}
      <div className="psl-panel p-5">
        <h2 className="font-display mb-3 text-base font-semibold text-white">
          {tr(language, 'Rute Logistik Paling Aktif', 'Logistics Routes Heat List')}
        </h2>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {logisticsRoutes.map((r) => {
            const usedPct = Math.round(((r.capacityKg - r.availableKg) / r.capacityKg) * 100);
            return (
              <div key={r.id} className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs">
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-100">
                    {r.origin} → {r.destination}
                  </span>
                  <span className="font-mono-tabular text-cyan-300">{usedPct}% {tr(language, 'terisi', 'filled')}</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full bg-gradient-to-r from-violet-400 to-cyan-400" style={{ width: `${usedPct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
