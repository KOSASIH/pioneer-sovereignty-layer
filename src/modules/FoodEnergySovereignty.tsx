import { Sprout, Sun, Wheat } from 'lucide-react';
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
  const { language } = usePSL();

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
    </div>
  );
}
