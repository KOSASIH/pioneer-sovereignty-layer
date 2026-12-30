import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Circle,
  Globe2,
  HeartHandshake,
  Landmark,
  LifeBuoy,
  MapPin,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Store,
  TrendingUp,
  Users,
  Wallet,
  Wifi,
} from 'lucide-react';
import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { SovereignGlobe } from '../components/SovereignGlobe';
import { usePSL } from '../context/PSLContext';
import { GLOBE_CITIES } from '../data/seedData';
import { FORECAST_ACCURACY_HISTORY } from '../data/v5SeedData';
import { pickCopy, tr } from '../i18n/translations';
import { GlobeCity, ModuleId } from '../types';

export function CommandCenter() {
  const {
    pioneers,
    piCirculating,
    activityFeed,
    language,
    setActiveModule,
    needs,
    treasuryProjects,
    activeCityPulse,
    civilizationHealthIndex,
    healthHistory,
    openShareModal,
    accessibility,
    federationHubs,
    forecasts,
    stockPlan,
    addForecastToStockPlan,
    readinessSteps,
    updateAccessibility,
    setWalletModalOpen,
    walletBalance,
  } = usePSL();
  const [selectedCity, setSelectedCity] = useState<GlobeCity>(GLOBE_CITIES[0]);

  // V7 Elder Mode (Mode Lansia): Simplified high-contrast home with 4 large actions
  if (accessibility.elderMode) {
    return (
      <div className="mx-auto max-w-3xl space-y-6 py-4">
        <div className="rounded-2xl border-2 border-white/60 bg-[#080c14] p-6 text-center sm:p-8">
          <p className="font-mono-tabular text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
            PSL V7 · MODE LANSIA AKTIF
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            {tr(language, 'Pilih Bantuan Utama', 'Choose a Simple Action')}
          </h1>
          <p className="mt-2 text-base text-slate-200">
            {tr(
              language,
              'Tampilan disederhanakan agar mudah dibaca dan aman dipakai.',
              'Simplified high-contrast view for calm, easy navigation.'
            )}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setActiveModule('safety')}
            className="flex min-h-[140px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-rose-400 bg-rose-950/60 p-6 text-center text-white transition hover:bg-rose-900/70"
          >
            <ShieldAlert className="h-10 w-10 text-rose-300" />
            <span className="font-display text-2xl font-bold">
              {tr(language, 'Cek Penipuan', 'Check Scam')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModule('shop-ai')}
            className="flex min-h-[140px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-amber-400 bg-amber-950/50 p-6 text-center text-white transition hover:bg-amber-900/60"
          >
            <Store className="h-10 w-10 text-amber-300" />
            <span className="font-display text-2xl font-bold">
              {tr(language, 'Warung Terdekat', 'Nearby Shop')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setWalletModalOpen(true)}
            className="flex min-h-[140px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-emerald-400 bg-emerald-950/50 p-6 text-center text-white transition hover:bg-emerald-900/60"
          >
            <Wallet className="h-10 w-10 text-emerald-300" />
            <span className="font-display text-2xl font-bold">
              {tr(language, 'Saldo Saya', 'My Balance')}
            </span>
            <span className="font-mono-tabular text-lg font-bold text-emerald-200">
              {walletBalance.toFixed(1)} Pi (Demo)
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModule('guardians')}
            className="flex min-h-[140px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-cyan-400 bg-cyan-950/50 p-6 text-center text-white transition hover:bg-cyan-900/60"
          >
            <LifeBuoy className="h-10 w-10 text-cyan-300" />
            <span className="font-display text-2xl font-bold">
              {tr(language, 'Minta Bantuan Guardian', 'Ask Guardian')}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => updateAccessibility({ elderMode: false })}
          className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl border-2 border-white/40 bg-black px-5 text-base font-bold text-white hover:bg-slate-900"
        >
          <HeartHandshake className="h-5 w-5 text-cyan-300" />
          {tr(language, 'Keluar dari Mode Lansia', 'Exit Elder Mode')}
        </button>
      </div>
    );
  }

  const checklistItems: Array<{
    key: keyof typeof readinessSteps;
    labelId: string;
    labelEn: string;
    target: ModuleId;
  }> = [
    { key: 'checkedTrust', labelId: 'Cek skor kepercayaan', labelEn: 'Check trust score', target: 'passport' },
    { key: 'triedScamChecker', labelId: 'Coba Cek Penipuan', labelEn: 'Try scam checker', target: 'safety' },
    { key: 'viewedHub', labelId: 'Lihat hub terdekat', labelEn: 'View nearest hub', target: 'federation' },
    { key: 'openedShop', labelId: 'Buka warung Pi', labelEn: 'Open a shop', target: 'shop-kit' },
    { key: 'readSafetyRules', labelId: 'Baca aturan keselamatan', labelEn: 'Read safety rules', target: 'safety' },
  ];
  const checklistDoneCount = checklistItems.filter((i) => readinessSteps[i.key]).length;

  const verifiedCount = 58420 + pioneers.filter((p) => p.kycStatus === 'Verified').length;
  const activeShops = 2631;
  const avgTrust = Math.round(
    pioneers.reduce((sum, p) => sum + p.trustScore, 0) / Math.max(1, pioneers.length)
  );
  const villagesConnected = 34 + federationHubs.length;

  const chartData = healthHistory.map((pt, idx) =>
    idx === healthHistory.length - 1 ? { ...pt, index: civilizationHealthIndex } : pt
  );

  const quickModules: { id: ModuleId; title: string; subtitle: string; icon: typeof ShieldCheck }[] = [
    {
      id: 'vault',
      title: 'MIZAN Vault',
      subtitle: tr(language, 'Bukti kemanusiaan & perisai penipuan', 'Proof of humanity & scam shield'),
      icon: ShieldCheck,
    },
    {
      id: 'gotong-royong',
      title: tr(language, 'Peta Gotong Royong', 'Needs Map'),
      subtitle: `${needs.filter((n) => n.status === 'Open').length} ${tr(language, 'permintaan aktif', 'open requests')}`,
      icon: MapPin,
    },
    {
      id: 'treasury',
      title: tr(language, 'Kas Komunitas', 'Community Treasury'),
      subtitle: `${treasuryProjects.length} ${tr(language, 'proyek ekonomi nyata', 'real-economy pools')}`,
      icon: Landmark,
    },
    {
      id: 'federation',
      title: tr(language, 'Federasi Desa', 'Village Federation', 'Pederasyon ng Nayon', 'Haɗin Gwiwar Ƙauyuka'),
      subtitle: `${federationHubs.length} ${tr(language, 'hub terhubung', 'connected hubs')}`,
      icon: Globe2,
    },
    {
      id: 'impact',
      title: tr(language, 'Bukti Dampak', 'Impact Proof', 'Patunay ng Epekto', 'Tabbacin Tasiri'),
      subtitle: tr(language, 'Statistik publik siap bagikan', 'Public shareable proof'),
      icon: Activity,
    },
    {
      id: 'kit',
      title: tr(language, 'Kit Gerakan', 'Movement Kit', 'Kit ng Kilusan', 'Kayan Tafiya'),
      subtitle: tr(language, 'Kartu & naskah 60 detik', 'Cards & 60s script'),
      icon: Share2,
    },
    {
      id: 'mesh',
      title: tr(language, 'Jaringan Mesh', 'Offline Mesh'),
      subtitle: tr(language, 'Transaksi tanpa internet', 'Trade without internet'),
      icon: Wifi,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero with interactive 3D-style canvas Globe */}
      <section className="psl-panel-violet rounded-2xl p-5 sm:p-8 lg:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <p className="font-mono-tabular text-xs tracking-[0.22em] text-cyan-300">
              PIONEER SOVEREIGNTY LAYER · MIZAN VAULT
            </p>
            <h1 className="font-display text-3xl leading-[1.12] font-semibold tracking-wide text-slate-50 sm:text-5xl [text-wrap:balance]">
              {pickCopy('manifestoHeroTitle', language)}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {pickCopy('manifestoHeroSub', language)}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => setActiveModule('vault')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-violet-600 px-5 text-sm font-medium text-white shadow-[0_0_24px_-6px_rgba(139,92,246,0.9)] transition-all hover:bg-violet-500"
              >
                {tr(language, 'Buka MIZAN Vault', 'Open MIZAN Vault')}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => openShareModal('civilization')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 text-sm font-medium text-amber-200 transition-colors hover:bg-amber-500/20"
              >
                <Share2 className="h-4 w-4" />
                {pickCopy('shareStats', language)}
              </button>
            </div>

            <div className="border-t border-slate-700/60 pt-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs text-slate-400">
                    {tr(language, 'Simpul Globe Aktif', 'Active Globe Hub')}
                  </p>
                  <p className="font-display text-lg font-medium text-amber-300">
                    {selectedCity.name}, {selectedCity.country}
                  </p>
                </div>
                <p className="font-mono-tabular text-xs text-cyan-300">
                  {selectedCity.primaryRole}
                </p>
              </div>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs font-mono-tabular text-slate-300">
                <span>{selectedCity.pioneers.toLocaleString()} {tr(language, 'Pionir', 'Pioneers')}</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span>{selectedCity.shops} {tr(language, 'Warung', 'Shops')}</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span>Trust {selectedCity.trustAvg}/1000</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            {accessibility.dataSaver ? (
              <div className="flex aspect-square max-h-[340px] w-full flex-col items-center justify-center rounded-2xl border border-cyan-500/30 bg-[#060a16] p-6 text-center mx-auto">
                <div className="flex h-36 w-36 items-center justify-center rounded-full border-2 border-violet-400/50 bg-[radial-gradient(circle_at_35%_35%,rgba(139,92,246,0.35),rgba(6,182,212,0.12)_55%,rgba(4,6,12,0.95))]">
                  <Globe2 className="h-16 w-16 text-cyan-300" />
                </div>
                <p className="mt-4 font-display text-sm font-bold tracking-wider text-white">
                  {selectedCity.name} · {selectedCity.country}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {tr(language, 'Mode Hemat Data Aktif — Visual Statis Ringan', 'Data Saver Active — Static Lightweight Visual')}
                </p>
              </div>
            ) : (
              <SovereignGlobe
                selectedCityId={selectedCity.id}
                onSelectCity={(city) => setSelectedCity(city)}
                pulseCity={activeCityPulse}
              />
            )}
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              {GLOBE_CITIES.map((city) => {
                const active = city.id === selectedCity.id;
                return (
                  <button
                    key={city.id}
                    onClick={() => setSelectedCity(city)}
                    className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-mono-tabular transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/50'
                        : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                    }`}
                  >
                    {city.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* V7 5-Step Progress Checklist */}
      <section className="psl-panel-cyan rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-cyan-300">
              PSL V7 · {tr(language, 'Langkah Pemula', 'Getting Started')}
            </p>
            <h2 className="font-display text-lg font-bold text-white sm:text-xl">
              {tr(language, 'Siap Jadi Pioneer Berdaulat', 'Ready to Be a Sovereign Pioneer')}
            </h2>
          </div>
          <span className="rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-1 font-mono-tabular text-xs font-bold text-cyan-200">
            {checklistDoneCount}/5
          </span>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {checklistItems.map((item) => {
            const done = readinessSteps[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveModule(item.target)}
                className={`flex min-h-[46px] items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition ${
                  done
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-100'
                    : 'border-white/10 bg-black/30 text-slate-300 hover:border-cyan-400/50 hover:text-white'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-slate-500" />
                )}
                <span>{language === 'en' ? item.labelEn : item.labelId}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5 Animated KPI Counters */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="psl-panel psl-panel-interactive rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{tr(language, 'Pionir Terverifikasi', 'Verified Pioneers')}</span>
            <Users className="h-4 w-4 text-violet-400" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-slate-50">
            <AnimatedCounter value={verifiedCount} />
          </p>
          <p className="mt-1 text-xs text-emerald-400">
            {tr(language, 'KYC terverifikasi manusia', 'Human-vouched KYC')}
          </p>
        </div>

        <div className="psl-panel psl-panel-interactive rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{tr(language, 'Warung Aktif', 'Active Shops')}</span>
            <Store className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-slate-50">
            <AnimatedCounter value={activeShops} />
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {tr(language, 'Menerima Pi harian', 'Accepting Pi daily')}
          </p>
        </div>

        <div className="psl-panel psl-panel-interactive rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{tr(language, 'Pi di Ekonomi Nyata', 'Pi in Real Economy')}</span>
            <Landmark className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-amber-300">
            <AnimatedCounter value={piCirculating} decimals={1} suffix=" Pi" />
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {tr(language, 'Pangan, energi & keahlian', 'Goods, farms & skills')}
          </p>
        </div>

        <div className="psl-panel psl-panel-interactive rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{tr(language, 'Rata-rata Skor MIZAN', 'Avg Trust Score')}</span>
            <ShieldCheck className="h-4 w-4 text-cyan-400" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-cyan-300">
            <AnimatedCounter value={avgTrust} suffix="/1000" />
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {tr(language, 'Mesin skor hidup', 'Live score engine')}
          </p>
        </div>

        <div className="psl-panel psl-panel-interactive rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{tr(language, 'Desa Terhubung', 'Villages Connected')}</span>
            <Globe2 className="h-4 w-4 text-violet-400" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-slate-50">
            <AnimatedCounter value={villagesConnected} />
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {tr(language, '7 simpul jangkar global', '7 global anchor hubs')}
          </p>
        </div>
      </section>

      {/* Civilization Health Index (14 days) */}
      <section className="psl-panel-cyan rounded-2xl p-6">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-2 lg:col-span-4">
            <div className="flex items-center gap-2 text-xs font-mono-tabular text-cyan-300">
              <Activity className="h-4 w-4" />
              {pickCopy('civHealth', language).toUpperCase()}
            </div>
            <p className="text-4xl font-semibold text-slate-50">
              <AnimatedCounter value={civilizationHealthIndex} />
              <span className="ml-1 text-base font-normal text-slate-400">/ 100</span>
            </p>
            <p className="text-xs leading-relaxed text-slate-300">
              {tr(
                language,
                'Gabungan aktifnya warung, kebutuhan terpenuhi, pendanaan kas komunitas, simpul mesh online, dan rata-rata skor kepercayaan.',
                'Combined measure of active shops, fulfilled needs, treasury funding, online mesh nodes, and average trust score.'
              )}
            </p>
          </div>
          <div className="h-48 w-full lg:col-span-8">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="healthGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#22D3EE" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(148,163,184,0.08)" strokeDasharray="3 3" />
                <XAxis dataKey="day" stroke="#64748B" fontSize={11} />
                <YAxis domain={[60, 100]} stroke="#64748B" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#080D1B',
                    border: '1px solid rgba(34,211,238,0.35)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="index"
                  name={pickCopy('civHealth', language)}
                  stroke="#22D3EE"
                  strokeWidth={2.2}
                  fill="url(#healthGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* V5 Predictive Needs Engine */}
      <section className="psl-panel-cyan rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono-tabular text-[11px] tracking-[0.18em] text-cyan-300">
              {tr(language, 'MESIN PREDIKSI KEBUTUHAN · 7 HARI KE DEPAN', 'PREDICTIVE NEEDS ENGINE · NEXT 7 DAYS')}
            </p>
            <h2 className="mt-1 font-display flex items-center gap-2 text-xl font-semibold text-white">
              <TrendingUp className="h-5 w-5 text-cyan-400" />
              {tr(language, 'Prediksi Kebutuhan & Rekomendasi Stok', 'Prediksi Kebutuhan & Stock Guidance')}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              {tr(
                language,
                'Berdasarkan pola hari pasaran, musim panen, cuaca, siklus gajian, dan kalender keagamaan. AI hanya memberi saran — keputusan stok tetap di tangan manusia.',
                'Based on market days, harvest cycles, weather shifts, payday patterns, and religious calendar. Advisory only — humans decide.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveModule('shop-ai')}
            className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20"
          >
            {tr(language, `Rencana Stok Warung (${stockPlan.length})`, `Shop Stock Plan (${stockPlan.length})`)}
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {forecasts.map((fc) => {
            const added = stockPlan.some((s) => s.forecastId === fc.id);
            return (
              <div key={fc.id} className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800/90 bg-slate-950/65 p-4 text-xs">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-[11px] text-cyan-300">
                      {fc.hub} · +{fc.changePct}% · {fc.confidence}
                    </span>
                    <span className="font-mono-tabular text-[11px] text-amber-300">{fc.recommendedQty}</span>
                  </div>
                  <p className="font-display text-sm font-semibold text-white">
                    {language === 'id' ? fc.headlineId : fc.headlineEn}
                  </p>
                  <p className="text-slate-400">
                    {tr(language, 'Alasan:', 'Reasoning:')} {language === 'id' ? fc.reasoningId : fc.reasoningEn}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap gap-1.5">
                    {fc.signals.map((sig) => (
                      <span key={sig} className="rounded bg-slate-900 px-2 py-0.5 text-[10px] text-slate-300">
                        {sig}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    disabled={added}
                    onClick={() => addForecastToStockPlan(fc.id)}
                    className="shrink-0 rounded-lg bg-violet-500 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-violet-400 disabled:bg-emerald-600/40 disabled:text-emerald-200"
                  >
                    {added ? tr(language, 'Di Rencana Stok', 'In Stock Plan') : tr(language, 'Siapkan Stok', 'Plan Stock')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Forecast Accuracy Tracker */}
        {!accessibility.dataSaver && (
          <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-4">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-200">
                {tr(language, 'Pelacak Akurasi Prediksi (Jujur: Prediksi vs Realita %)', 'Forecast Accuracy Tracker (Predicted vs Actual %)')}
              </span>
              <span className="font-mono-tabular text-[11px] text-emerald-300">
                {tr(language, 'Rata-rata selisih ~2%', 'Avg error ~2 pts')}
              </span>
            </div>
            <div className="h-36 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={FORECAST_ACCURACY_HISTORY}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="week" stroke="#64748B" fontSize={11} />
                  <YAxis stroke="#64748B" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#070B16', border: '1px solid #334155', fontSize: '12px' }} />
                  <Bar dataKey="predictedPct" fill="#8B5CF6" name={tr(language, 'Prediksi %', 'Predicted %')} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="actualPct" fill="#10B981" name={tr(language, 'Realita %', 'Actual %')} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </section>

      {/* Live Pulse Feed + Manifesto & Quick Modules */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="psl-panel rounded-2xl p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h2 className="font-display text-lg font-medium tracking-wide text-slate-100">
              {tr(language, 'Denyut Peradaban Langsung', 'Live Civilization Pulse')}
            </h2>
            <span className="font-mono-tabular text-xs text-amber-300">
              {tr(language, 'Aksi Anda disorot emas', 'Your actions in gold')}
            </span>
          </div>
          <div className="divide-y divide-slate-800/60">
            {activityFeed.slice(0, 8).map((evt) => (
              <div
                key={evt.id}
                className={`flex items-start justify-between gap-4 py-3 text-sm ${
                  evt.isUserAction
                    ? 'rounded-lg bg-amber-500/8 px-3 -mx-3 border border-amber-400/25'
                    : ''
                }`}
              >
                <div className="min-w-0">
                  <p className={evt.isUserAction ? 'font-medium text-amber-100' : 'text-slate-200'}>
                    {language === 'id' ? evt.messageId : evt.message}
                  </p>
                  <p className="mt-0.5 text-xs font-mono-tabular text-slate-500">
                    {evt.isUserAction ? (
                      <span className="text-amber-300">{pickCopy('yourAction', language)} · </span>
                    ) : null}
                    {evt.location} · {evt.category} · {evt.timestamp}
                  </p>
                </div>
                {evt.amountPi !== undefined && (
                  <span className="shrink-0 font-mono-tabular text-xs font-medium text-amber-300">
                    {evt.amountPi.toFixed(2)} Pi
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-5">
          <div className="psl-panel-gold rounded-2xl p-6">
            <p className="font-mono-tabular text-xs tracking-[0.18em] text-amber-300">
              {tr(language, 'MANIFESTO KEDAULATAN', 'SOVEREIGN MANIFESTO')}
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-slate-50">
              {pickCopy('manifestoHeroTitle', language)}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {tr(
                language,
                'Tim inti mengelola kode dan server. Pionir menghadirkan realitas fisik: lumbung beras di Luragung, panel surya di Majalengka, bengkel di Cirebon, serta kepercayaan antar-manusia lintas Kuala Lumpur, Manila, dan Lagos.',
                'Core infrastructure coordinates code and consensus. Pioneers bring physical reality: rice granaries in Luragung, solar roofs in Majalengka, workshops in Cirebon, and human trust across Kuala Lumpur, Manila, and Lagos.'
              )}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {quickModules.map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.id}
                  onClick={() => setActiveModule(mod.id)}
                  className="psl-panel psl-panel-interactive flex flex-col items-start rounded-xl p-4 text-left"
                >
                  <Icon className="h-4 w-4 text-cyan-400" />
                  <p className="mt-3 text-sm font-medium text-slate-100">{mod.title}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{mod.subtitle}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
