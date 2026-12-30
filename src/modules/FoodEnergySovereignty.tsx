import { Award, Copy, Info, Sprout, Sun, TreePine, Wheat } from 'lucide-react';
import { useMemo, useState } from 'react';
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
import { FOOD_ENERGY_ASSETS, SEASONAL_HARVEST_DATA } from '../data/seedData';
import { tr } from '../i18n/translations';

export function FoodEnergySovereignty() {
  const { language, landRecords, addLandRecord, currentPioneer, pushToast } = usePSL();
  const [projectName, setProjectName] = useState('');
  const [hub, setHub] = useState('Luragung');
  const [siteType, setSiteType] = useState<'Farm' | 'Tree Planting' | 'Solar Array'>('Tree Planting');
  const [areaHa, setAreaHa] = useState('0.5');
  const [trees, setTrees] = useState('50');
  const [yieldLabel, setYieldLabel] = useState('Buah & konservasi');
  const [showMethod, setShowMethod] = useState(false);

  const hubGreenScores = useMemo(() => {
    const map = new Map<string, { hub: string; trees: number; co2: number; score: number }>();
    landRecords.forEach((r) => {
      const prev = map.get(r.hub) ?? { hub: r.hub, trees: 0, co2: 0, score: 0 };
      prev.trees += r.treesPlanted;
      prev.co2 += r.co2AbsorbedKgYear;
      prev.score = Math.min(100, Math.round(prev.co2 / 120));
      map.set(r.hub, prev);
    });
    return [...map.values()].sort((a, b) => b.co2 - a.co2);
  }, [landRecords]);

  const totalTrees = landRecords.reduce((s, r) => s + r.treesPlanted, 0);
  const totalCo2 = landRecords.reduce((s, r) => s + r.co2AbsorbedKgYear, 0);

  const handleAddLand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim()) return;
    addLandRecord({
      projectName,
      hub,
      type: siteType,
      landAreaHa: Number(areaHa) || 0.2,
      treesPlanted: Number(trees) || 0,
      harvestYieldLabel: yieldLabel,
    });
    setProjectName('');
  };

  const handleCopyCert = async () => {
    const text = `PSL V5 Green Contributor Certificate — ${currentPioneer.name} (${currentPioneer.handle}) · Community ledger: ${totalTrees} trees & ~${totalCo2.toLocaleString()} kg CO2/yr (honest estimate).`;
    try {
      await navigator.clipboard.writeText(text);
      pushToast(
        tr(language, 'Sertifikat kontributor disalin', 'Contributor certificate copied'),
        undefined,
        'emerald'
      );
    } catch {
      pushToast(tr(language, 'Salin manual', 'Copy manually'), text, 'gold');
    }
  };

  const totalRiceKg = FOOD_ENERGY_ASSETS.filter((a) => a.unit === 'kg').reduce(
    (s, a) => s + a.metricValue,
    0
  );
  const totalSolarKwh = FOOD_ENERGY_ASSETS.filter((a) => a.unit === 'kWh').reduce(
    (s, a) => s + a.metricValue,
    0
  );
  const totalBackedPi = FOOD_ENERGY_ASSETS.reduce((s, a) => s + a.backedPi, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.2em] text-emerald-400">
            {tr(language, 'PENJAMINAN DUNIA NYATA', 'REAL-WORLD BACKING')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-wide text-slate-50">
            {tr(language, 'Kedaulatan Pangan & Energi', 'Food & Energy Sovereignty')}
          </h1>
        </div>
        <p className="font-mono-tabular text-xs text-slate-400">
          {tr(language, 'Dijamin beras, listrik surya & panen nyata', 'Backed by grain, solar kWh & harvest')}
        </p>
      </div>

      {/* Backed-by-Reality Hero Meter */}
      <div className="psl-panel-gold rounded-2xl p-6 sm:p-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-3 lg:col-span-5">
            <p className="font-mono-tabular text-xs tracking-[0.16em] text-amber-300">
              {tr(language, 'METER JAMINAN REALITAS', 'BACKED-BY-REALITY METER')}
            </p>
            <p className="font-mono-tabular text-4xl font-semibold text-slate-50">
              108.4%
              <span className="ml-2 text-sm font-normal text-emerald-400">
                {tr(language, 'Terjamin penuh', 'Over-collateralized')}
              </span>
            </p>
            <p className="text-sm leading-relaxed text-slate-300">
              {tr(
                language,
                'Setiap Pi dalam cadangan lokal Jawa Barat ditopang drum beras teraudit, hasil panen bersama, dan pembangkit surya atap.',
                'Every local Pi in the West Java reserve pool is anchored by audited rice drums, shared harvest output, and rooftop solar energy.'
              )}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
            <div className="rounded-xl border border-slate-800/80 bg-[#050812]/70 p-4">
              <Wheat className="h-4 w-4 text-amber-400" />
              <p className="mt-3 font-mono-tabular text-2xl font-semibold text-slate-50">
                {totalRiceKg.toLocaleString()} kg
              </p>
              <p className="mt-1 text-xs text-slate-400">{tr(language, 'Cadangan beras & gabah', 'Rice & grain reserve')}</p>
            </div>
            <div className="rounded-xl border border-slate-800/80 bg-[#050812]/70 p-4">
              <Sun className="h-4 w-4 text-cyan-400" />
              <p className="mt-3 font-mono-tabular text-2xl font-semibold text-slate-50">
                {totalSolarKwh.toLocaleString()} kWh
              </p>
              <p className="mt-1 text-xs text-slate-400">{tr(language, 'Produksi surya / bln', 'Monthly solar output')}</p>
            </div>
            <div className="rounded-xl border border-slate-800/80 bg-[#050812]/70 p-4">
              <Sprout className="h-4 w-4 text-emerald-400" />
              <p className="mt-3 font-mono-tabular text-2xl font-semibold text-amber-300">
                {totalBackedPi.toLocaleString()} Pi
              </p>
              <p className="mt-1 text-xs text-slate-400">{tr(language, 'Nilai tertopang langsung', 'Directly backed value')}</p>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-900">
            <div className="h-full bg-amber-400" style={{ width: '52%' }} />
            <div className="h-full bg-cyan-400" style={{ width: '31%' }} />
            <div className="h-full bg-emerald-400" style={{ width: '17%' }} />
          </div>
          <div className="mt-2.5 flex flex-wrap gap-x-6 gap-y-1 text-xs font-mono-tabular text-slate-300">
            <span className="text-amber-300">52% {tr(language, 'Cadangan Beras', 'Rice Reserves')}</span>
            <span className="text-cyan-300">31% {tr(language, 'Listrik Surya Desa', 'Village Solar')}</span>
            <span className="text-emerald-400">17% {tr(language, 'Panen Kebun Bersama', 'Shared Farm Harvests')}</span>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="psl-panel rounded-2xl p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-medium text-slate-100">
            {tr(language, 'Panen Musiman (kg) & Produksi Surya (kWh)', 'Seasonal Harvest (kg) & Solar Output (kWh)')}
          </h2>
          <span className="font-mono-tabular text-xs text-slate-400">
            {tr(language, 'Siklus 12 bulan', '12-month cycle')}
          </span>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={SEASONAL_HARVEST_DATA}>
              <defs>
                <linearGradient id="riceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="solarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#22D3EE" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(148,163,184,0.08)" strokeDasharray="3 3" />
              <XAxis dataKey="month" stroke="#64748B" fontSize={12} />
              <YAxis stroke="#64748B" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#080D1B',
                  border: '1px solid rgba(148,163,184,0.25)',
                  borderRadius: '10px',
                  fontSize: '12px',
                }}
              />
              <Area type="monotone" dataKey="riceKg" name={tr(language, 'Panen Beras (kg)', 'Rice Harvest (kg)')} stroke="#F59E0B" strokeWidth={2} fill="url(#riceGrad)" />
              <Area type="monotone" dataKey="solarKwh" name={tr(language, 'Surya (kWh)', 'Solar (kWh)')} stroke="#22D3EE" strokeWidth={2} fill="url(#solarGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Asset Registry Table */}
      <div className="psl-panel rounded-2xl p-6">
        <div className="mb-4 border-b border-slate-800/80 pb-3">
          <h3 className="font-display text-lg font-medium text-slate-100">
            {tr(language, 'Daftar Lahan, Lumbung & Pembangkit Surya', 'Audited Farms, Granaries & Solar Stations')}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 text-xs text-slate-400">
              <tr>
                <th className="pb-2.5 font-medium">{tr(language, 'Aset', 'Asset')}</th>
                <th className="pb-2.5 font-medium">{tr(language, 'Lokasi', 'Location')}</th>
                <th className="pb-2.5 font-medium">{tr(language, 'Pengurus', 'Steward')}</th>
                <th className="pb-2.5 text-right font-medium">{tr(language, 'Kapasitas', 'Capacity')}</th>
                <th className="pb-2.5 text-right font-medium">{tr(language, 'Pi Terjamin', 'Backed Pi')}</th>
                <th className="pb-2.5 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {FOOD_ENERGY_ASSETS.map((asset) => (
                <tr key={asset.id} className="hover:bg-slate-900/40">
                  <td className="py-3.5 pr-4">
                    <p className="font-medium text-slate-100">{asset.name}</p>
                    <p className="text-xs text-slate-500">{asset.type}</p>
                  </td>
                  <td className="py-3.5 pr-4 text-slate-300">{asset.location}</td>
                  <td className="py-3.5 pr-4 text-slate-300">{asset.steward}</td>
                  <td className="py-3.5 pr-4 text-right font-mono-tabular text-slate-100">
                    {asset.metricValue.toLocaleString()} {asset.unit}
                  </td>
                  <td className="py-3.5 pr-4 text-right font-mono-tabular text-amber-300">
                    {asset.backedPi.toLocaleString()} Pi
                  </td>
                  <td className="py-3.5 text-right text-xs font-mono-tabular text-emerald-400">
                    {asset.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* V5 Carbon & Land Ledger */}
      <div className="psl-panel-cyan space-y-5 rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono-tabular text-[11px] tracking-[0.16em] text-emerald-300">
              {tr(language, 'BUKU BESAR KARBON & LAHAN (ESTIMASI JUJUR)', 'CARBON & LAND LEDGER (HONEST ESTIMATES)')}
            </p>
            <h2 className="mt-1 font-display flex items-center gap-2 text-xl font-semibold text-white">
              <TreePine className="h-5 w-5 text-emerald-400" />
              {tr(language, 'Ledger Pohon, Lahan & Serapan CO2', 'Trees, Land Area & CO2 Estimate Ledger')}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowMethod((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
            >
              <Info className="h-3.5 w-3.5 text-cyan-400" />
              {tr(language, 'Metodologi', 'Methodology')}
            </button>
            <button
              type="button"
              onClick={handleCopyCert}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
            >
              <Award className="h-3.5 w-3.5" />
              {tr(language, 'Salin Sertifikat', 'Copy Certificate')}
              <Copy className="h-3 w-3" />
            </button>
          </div>
        </div>

        {showMethod && (
          <div className="rounded-xl border border-cyan-500/35 bg-cyan-950/25 p-3.5 text-xs text-cyan-100">
            {tr(
              language,
              'Estimasi jujur: setiap pohon muda-menengah diperkirakan menyerap ~22 kg CO2/tahun ditambah faktor tutupan lahan ~120 kg/ha/tahun. Untuk surya atap menggunakan perkiraan substitusi emisi lokal. Angka ini adalah estimasi komunitas, bukan kredit karbon tersertifikasi.',
              'Honest estimate methodology: each tree is estimated at ~22 kg CO2/year plus ~120 kg/ha/year cover factor. Solar arrays use local grid-offset estimates. These are transparent community estimates, not audited commercial carbon credits.'
            )}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <p className="text-xs text-slate-400">{tr(language, 'Total Pohon Tercatat', 'Total Trees Recorded')}</p>
            <p className="mt-1 font-mono-tabular text-2xl font-bold text-emerald-300">{totalTrees.toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <p className="text-xs text-slate-400">{tr(language, 'Estimasi Serapan CO2 / thn', 'Est. CO2 Absorbed / yr')}</p>
            <p className="mt-1 font-mono-tabular text-2xl font-bold text-cyan-300">~{totalCo2.toLocaleString()} kg</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <p className="text-xs text-slate-400">{tr(language, 'Hub Paling Hijau', 'Top Green Hub')}</p>
            <p className="mt-1 font-display text-xl font-bold text-amber-300">
              {hubGreenScores[0]?.hub ?? 'Luragung'} ({hubGreenScores[0]?.score ?? 0})
            </p>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-2.5">
            {landRecords.map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white">{r.projectName}</p>
                    <p className="mt-0.5 text-slate-400">
                      {r.hub} · {r.type} · {r.landAreaHa} ha · {r.treesPlanted} {tr(language, 'pohon', 'trees')}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono-tabular text-emerald-300">
                    ~{r.co2AbsorbedKgYear.toLocaleString()} kg/yr*
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  {tr(language, 'Hasil:', 'Yield:')} {r.harvestYieldLabel} · {tr(language, 'Pengurus:', 'Steward:')} {r.stewardHandle}
                </p>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddLand} className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs">
            <h3 className="font-display text-sm font-semibold text-white">
              {tr(language, 'Catat Lahan / Penanaman Baru', 'Record New Green Site')}
            </h3>
            <input
              required
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder={tr(language, 'Nama kebun / penanaman...', 'Site / planting name...')}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 outline-none focus:border-emerald-400"
            />
            <div className="grid grid-cols-2 gap-2">
              <select value={hub} onChange={(e) => setHub(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100">
                <option value="Luragung">Luragung</option>
                <option value="Kuningan">Kuningan</option>
                <option value="Cirebon">Cirebon</option>
                <option value="Jakarta">Jakarta</option>
              </select>
              <select value={siteType} onChange={(e) => setSiteType(e.target.value as typeof siteType)} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100">
                <option value="Tree Planting">{tr(language, 'Tanam Pohon', 'Tree Planting')}</option>
                <option value="Farm">{tr(language, 'Lahan Pangan', 'Farm')}</option>
                <option value="Solar Array">{tr(language, 'Panel Surya', 'Solar Array')}</option>
              </select>
              <input type="number" step="0.1" min="0.1" value={areaHa} onChange={(e) => setAreaHa(e.target.value)} placeholder="Ha" className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-tabular text-slate-100" />
              <input type="number" min="0" value={trees} onChange={(e) => setTrees(e.target.value)} placeholder="Trees" className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-tabular text-slate-100" />
            </div>
            <input
              value={yieldLabel}
              onChange={(e) => setYieldLabel(e.target.value)}
              placeholder={tr(language, 'Estimasi panen / manfaat...', 'Harvest / output note...')}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
            />
            <button type="submit" className="w-full rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-slate-950 hover:bg-emerald-400">
              {tr(language, 'Simpan ke Ledger Karbon', 'Save to Carbon Ledger')}
            </button>
            <p className="text-[10px] text-slate-500">
              *{tr(language, 'Estimasi komunitas, bukan sertifikat karbon resmi.', 'Community estimate, not an audited carbon credit.')}
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
