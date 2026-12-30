import { AlertTriangle, CheckCircle2, Info, ShieldAlert, TrendingUp } from 'lucide-react';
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
import { tr } from '../i18n/translations';

export function PriceOracle() {
  const {
    language,
    oracleItems,
    oracleReports,
    reportOraclePrice,
    accessibility,
    currentPioneer,
  } = usePSL();

  const [selectedItemId, setSelectedItemId] = useState(oracleItems[0]?.id ?? 'beras');
  const [selectedHub, setSelectedHub] = useState('Luragung');
  const [reportPrice, setReportPrice] = useState('');
  const [reportShop, setReportShop] = useState('');

  const selectedItem = useMemo(
    () => oracleItems.find((i) => i.id === selectedItemId) ?? oracleItems[0],
    [oracleItems, selectedItemId]
  );

  const hubPrice = useMemo(
    () => selectedItem.hubPrices.find((h) => h.hub === selectedHub) ?? selectedItem.hubPrices[0],
    [selectedItem, selectedHub]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(reportPrice);
    if (!Number.isFinite(numeric) || numeric <= 0) return;
    reportOraclePrice(selectedItem.id, selectedHub, numeric, reportShop || currentPioneer.name);
    setReportPrice('');
    setReportShop('');
  };

  const quarantinedCount = oracleReports.filter((r) => r.status === 'quarantined').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.18em] text-cyan-400">
            {tr(language, 'INTELIJEN HARGA BERDAULAT', 'SOVEREIGN PRICE INTELLIGENCE')}
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-wide text-slate-100 sm:text-3xl">
            {tr(language, 'Oracle Harga Wajar', 'Fair Price Oracle')}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            {tr(
              language,
              'Rentang harga Pi transparan berdasarkan laporan warung lokal. Harga ekstrem (>35% dari median) dikarantina MIZAN dan tidak dirata-ratakan. Manusia tetap menentukan harga jual akhir.',
              'Transparent Pi fair-price ranges reported by local shops. Extreme outliers (>35% from median) are quarantined by MIZAN and excluded from averages. Humans always decide final prices.'
            )}
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-200">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
          <span className="font-mono-tabular">
            {quarantinedCount} {tr(language, 'outlier dikarantina', 'outliers quarantined')}
          </span>
        </div>
      </div>

      {/* Item & Hub selectors */}
      <div className="psl-panel space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2">
          {oracleItems.map((item) => {
            const active = item.id === selectedItem.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedItemId(item.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-violet-400/60 bg-violet-500/20 text-white'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {language === 'id' ? item.nameId : item.nameEn}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-slate-800/70 pt-3">
          <span className="text-xs text-slate-500">{tr(language, 'Pilih Hub:', 'Hub:')}</span>
          {selectedItem.hubPrices.map((hp) => {
            const active = hp.hub === selectedHub;
            return (
              <button
                key={hp.hub}
                type="button"
                onClick={() => setSelectedHub(hp.hub)}
                className={`rounded-md px-2.5 py-1 text-xs font-mono-tabular transition-colors ${
                  active
                    ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50'
                    : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-slate-200'
                }`}
              >
                {hp.hub}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Stats + 14-day Trend */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="psl-panel-cyan space-y-5 p-5 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs text-cyan-300">
                {hubPrice.hub} · {language === 'id' ? selectedItem.nameId : selectedItem.nameEn}
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-mono-tabular text-3xl font-bold text-white">
                  {hubPrice.minPi.toFixed(2)} – {hubPrice.maxPi.toFixed(2)} Pi
                </span>
                <span className="text-sm text-slate-400">/ {selectedItem.unit}</span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {tr(
                  language,
                  `Median ${hubPrice.medianPi.toFixed(2)} Pi berdasarkan ${hubPrice.sourceCount} warung · Diperbarui ${hubPrice.updatedAt}`,
                  `Median ${hubPrice.medianPi.toFixed(2)} Pi across ${hubPrice.sourceCount} shops · Updated ${hubPrice.updatedAt}`
                )}
              </p>
            </div>
            <div className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-mono-tabular text-cyan-200">
              {tr(language, 'Kepercayaan:', 'Confidence:')} {hubPrice.confidence}
            </div>
          </div>

          {!accessibility.dataSaver ? (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={selectedItem.trend14d}>
                  <defs>
                    <linearGradient id="oracleGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="day" stroke="#64748B" fontSize={11} />
                  <YAxis stroke="#64748B" fontSize={11} domain={['auto', 'auto']} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#070B16',
                      border: '1px solid rgba(6,182,212,0.4)',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="pricePi"
                    stroke="#06B6D4"
                    strokeWidth={2}
                    fill="url(#oracleGrad)"
                    name="Pi / unit"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-400">
              <TrendingUp className="mb-1 inline h-4 w-4 text-cyan-400" />{' '}
              {tr(
                language,
                'Mode Hemat Data aktif — grafik disembunyikan. Rentang 14 hari stabil sekitar median.',
                'Data Saver active — chart hidden. 14-day range stays near the local median.'
              )}
            </div>
          )}

          <div className="flex items-start gap-2 rounded-lg border border-slate-800/80 bg-slate-950/60 p-3 text-xs text-slate-400">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
            <span>
              {tr(
                language,
                `Penjelasan AI: "${language === 'id' ? `Harga wajar ${selectedItem.nameId.toLowerCase()} di ${hubPrice.hub} hari ini ${hubPrice.minPi.toFixed(2)}–${hubPrice.maxPi.toFixed(2)} Pi/${selectedItem.unit} berdasarkan ${hubPrice.sourceCount} warung.` : `Fair ${selectedItem.nameEn.toLowerCase()} range in ${hubPrice.hub} today is ${hubPrice.minPi.toFixed(2)}–${hubPrice.maxPi.toFixed(2)} Pi/${selectedItem.unit} from ${hubPrice.sourceCount} shops.`}" Saran ini opsional dan dapat diabaikan.`,
                `AI Explanation: "Fair ${selectedItem.nameEn.toLowerCase()} range in ${hubPrice.hub} today is ${hubPrice.minPi.toFixed(2)}–${hubPrice.maxPi.toFixed(2)} Pi/${selectedItem.unit} from ${hubPrice.sourceCount} shops." Advisory only — humans decide.`
              )}
            </span>
          </div>
        </div>

        {/* 10-second Price Report Form */}
        <form onSubmit={handleSubmit} className="psl-panel-violet space-y-4 p-5">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              {tr(language, 'Lapor Harga Hari Ini (10 Detik)', 'Report Today’s Price (10s)')}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              {tr(
                language,
                'Laporan jujur menambah +2 poin kepercayaan. Harga manipulatif (>35% outlier) dikarantina MIZAN (-3 trust).',
                'Honest reports earn +2 trust points. Manipulative outliers (>35%) are quarantined by MIZAN (-3 trust).'
              )}
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <span className="text-slate-300">{tr(language, 'Nama Warung (opsional)', 'Shop Name (optional)')}</span>
              <input
                type="text"
                value={reportShop}
                onChange={(e) => setReportShop(e.target.value)}
                placeholder="Warung Berkah..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-violet-400"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-slate-300">
                {tr(language, `Harga (${selectedItem.unit}) dalam Pi`, `Price per ${selectedItem.unit} (Pi)`)}
              </span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={reportPrice}
                onChange={(e) => setReportPrice(e.target.value)}
                placeholder={hubPrice.medianPi.toFixed(2)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono-tabular text-slate-100 outline-none focus:border-violet-400"
              />
            </label>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-violet-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-400"
          >
            {tr(language, 'Kirim Laporan Harga', 'Submit Price Report')}
          </button>
          <p className="text-[11px] text-slate-500">
            {tr(
              language,
              `Tips uji anti-manipulasi: coba kirim ${(hubPrice.medianPi * 1.8).toFixed(2)} Pi untuk melihat karantina MIZAN.`,
              `Anti-manipulation test tip: try submitting ${(hubPrice.medianPi * 1.8).toFixed(2)} Pi to see MIZAN quarantine.`
            )}
          </p>
        </form>
      </div>

      {/* Report Feed & Quarantined Outliers */}
      <div className="psl-panel p-5">
        <h2 className="font-display mb-4 text-base font-semibold text-slate-100">
          {tr(language, 'Audit Laporan Harga & Karantina MIZAN', 'Price Report Audit & MIZAN Quarantine')}
        </h2>
        <div className="space-y-2.5">
          {oracleReports.slice(0, 8).map((r) => {
            const item = oracleItems.find((i) => i.id === r.itemId);
            const quarantined = r.status === 'quarantined';
            return (
              <div
                key={r.id}
                className={`flex flex-col gap-2 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between ${
                  quarantined
                    ? 'border-rose-500/40 bg-rose-950/20'
                    : 'border-slate-800/90 bg-slate-950/50'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {quarantined ? (
                      <AlertTriangle className="h-4 w-4 text-rose-400" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    )}
                    <span className="font-semibold text-slate-100">{r.shopName}</span>
                    <span className="font-mono-tabular text-slate-400">{r.reporterHandle}</span>
                    <span className="text-slate-600">·</span>
                    <span className="text-cyan-300">
                      {item ? (language === 'id' ? item.nameId : item.nameEn) : r.itemId} ({r.hub})
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {language === 'id' ? r.reasonId : r.reasonEn}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-right font-mono-tabular">
                  <div>
                    <p className={`text-sm font-bold ${quarantined ? 'text-rose-300' : 'text-emerald-300'}`}>
                      {r.pricePi.toFixed(2)} Pi
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {r.deviationPct >= 0 ? '+' : ''}
                      {r.deviationPct}% · {r.timestamp}
                    </p>
                  </div>
                  <span
                    className={`rounded-md px-2 py-1 text-[10px] font-semibold uppercase tracking-wider ${
                      quarantined
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35'
                    }`}
                  >
                    {quarantined ? tr(language, 'Dikarantina', 'Suspicious') : tr(language, 'Wajar', 'Fair')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
