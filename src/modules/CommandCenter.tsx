import { ArrowRight, Globe2, Landmark, MapPin, ShieldCheck, Store, Users, Wifi } from 'lucide-react';
import { useState } from 'react';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { SovereignGlobe } from '../components/SovereignGlobe';
import { usePSL } from '../context/PSLContext';
import { GLOBE_CITIES } from '../data/seedData';
import { UI_COPY } from '../i18n/translations';
import { GlobeCity, ModuleId } from '../types';

export function CommandCenter() {
  const { pioneers, piCirculating, activityFeed, language, setActiveModule, needs, treasuryProjects } = usePSL();
  const [selectedCity, setSelectedCity] = useState<GlobeCity>(GLOBE_CITIES[0]);

  const verifiedCount = 58420 + pioneers.filter((p) => p.kycStatus === 'Verified').length;
  const activeShops = 2631;
  const avgTrust = Math.round(
    pioneers.reduce((sum, p) => sum + p.trustScore, 0) / Math.max(1, pioneers.length)
  );
  const villagesConnected = 42;

  const quickModules: { id: ModuleId; title: string; subtitle: string; icon: typeof ShieldCheck }[] = [
    { id: 'vault', title: 'MIZAN Vault', subtitle: 'Proof of humanity & scam shield', icon: ShieldCheck },
    { id: 'gotong-royong', title: 'Needs Map', subtitle: `${needs.filter((n) => n.status === 'Open').length} active village requests`, icon: MapPin },
    { id: 'treasury', title: 'Community Treasury', subtitle: `${treasuryProjects.length} real-economy pools`, icon: Landmark },
    { id: 'mesh', title: 'Offline Mesh', subtitle: 'Trade without internet access', icon: Wifi },
  ];

  return (
    <div className="space-y-8">
      {/* Hero with interactive 3D-style canvas Globe */}
      <section className="psl-panel-violet rounded-2xl p-6 sm:p-8 lg:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <p className="font-mono-tabular text-xs tracking-[0.22em] text-cyan-300">
              PIONEER SOVEREIGNTY LAYER · MIZAN VAULT
            </p>
            <h1 className="font-display text-3xl leading-[1.12] font-semibold tracking-wide text-slate-50 sm:text-5xl [text-wrap:balance]">
              {UI_COPY.manifestoHeroTitle[language]}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {UI_COPY.manifestoHeroSub[language]}
            </p>

            {/* Primary CTA group */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => setActiveModule('vault')}
                className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_-6px_rgba(139,92,246,0.9)] transition-all hover:bg-violet-500"
              >
                {language === 'en' ? 'Open MIZAN Vault' : 'Buka MIZAN Vault'}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => setActiveModule('gotong-royong')}
                className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-5 py-2.5 text-sm font-medium text-cyan-200 transition-colors hover:border-cyan-400/60 hover:bg-cyan-500/15"
              >
                {language === 'en' ? 'Explore Needs Map' : 'Jelajahi Peta Kebutuhan'}
              </button>
            </div>

            {/* Selected Globe Hub Readout */}
            <div className="border-t border-slate-700/60 pt-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs text-slate-400">Active Globe Hub</p>
                  <p className="font-display text-lg font-medium text-amber-300">
                    {selectedCity.name}, {selectedCity.country}
                  </p>
                </div>
                <p className="font-mono-tabular text-xs text-cyan-300">
                  {selectedCity.primaryRole}
                </p>
              </div>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs font-mono-tabular text-slate-300">
                <span>{selectedCity.pioneers.toLocaleString()} Pioneers</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span>{selectedCity.shops} Active Shops</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span>Avg Trust {selectedCity.trustAvg}/1000</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <SovereignGlobe
              selectedCityId={selectedCity.id}
              onSelectCity={(city) => setSelectedCity(city)}
            />
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              {GLOBE_CITIES.map((city) => {
                const active = city.id === selectedCity.id;
                return (
                  <button
                    key={city.id}
                    onClick={() => setSelectedCity(city)}
                    className={`rounded-md px-2.5 py-1 text-xs font-mono-tabular transition-colors whitespace-nowrap ${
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

      {/* 5 Live Animated KPI Counters */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="psl-panel psl-panel-interactive rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'en' ? 'Verified Pioneers' : 'Pionir Terverifikasi'}</span>
            <Users className="h-4 w-4 text-violet-400" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-slate-50">
            <AnimatedCounter value={verifiedCount} />
          </p>
          <p className="mt-1 text-xs text-emerald-400">Human-vouched KYC</p>
        </div>

        <div className="psl-panel psl-panel-interactive rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'en' ? 'Active Shops' : 'Warung Aktif'}</span>
            <Store className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-slate-50">
            <AnimatedCounter value={activeShops} />
          </p>
          <p className="mt-1 text-xs text-slate-400">Accepting Pi daily</p>
        </div>

        <div className="psl-panel psl-panel-interactive rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'en' ? 'Pi in Real Economy' : 'Pi di Ekonomi Nyata'}</span>
            <Landmark className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-amber-300">
            <AnimatedCounter value={piCirculating} decimals={1} suffix=" Pi" />
          </p>
          <p className="mt-1 text-xs text-slate-400">Goods, farms & skills</p>
        </div>

        <div className="psl-panel psl-panel-interactive rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'en' ? 'Avg Trust Score' : 'Rata-rata Skor MIZAN'}</span>
            <ShieldCheck className="h-4 w-4 text-cyan-400" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-cyan-300">
            <AnimatedCounter value={avgTrust} suffix="/1000" />
          </p>
          <p className="mt-1 text-xs text-slate-400">MIZAN Vault index</p>
        </div>

        <div className="psl-panel psl-panel-interactive rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'en' ? 'Villages Connected' : 'Desa Terhubung'}</span>
            <Globe2 className="h-4 w-4 text-violet-400" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-slate-50">
            <AnimatedCounter value={villagesConnected} />
          </p>
          <p className="mt-1 text-xs text-slate-400">7 global anchor hubs</p>
        </div>
      </section>

      {/* Live Activity Feed + Manifesto & Module Jump */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Live stream */}
        <div className="psl-panel rounded-2xl p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h2 className="font-display text-lg font-medium tracking-wide text-slate-100">
              {language === 'en' ? 'Live Civilization Feed' : 'Aktivitas Peradaban Langsung'}
            </h2>
            <span className="font-mono-tabular text-xs text-cyan-300">Streaming</span>
          </div>
          <div className="divide-y divide-slate-800/60">
            {activityFeed.slice(0, 7).map((evt) => (
              <div key={evt.id} className="flex items-start justify-between gap-4 py-3 text-sm">
                <div className="min-w-0">
                  <p className="text-slate-200">
                    {language === 'en' ? evt.message : evt.messageId}
                  </p>
                  <p className="mt-0.5 text-xs font-mono-tabular text-slate-500">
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

        {/* Manifesto & Quick Access */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <div className="psl-panel-gold rounded-2xl p-6">
            <p className="font-mono-tabular text-xs tracking-[0.18em] text-amber-300">
              SOVEREIGN MANIFESTO
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-slate-50">
              They have servers. We have humanity.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Core infrastructure coordinates code and consensus. Pioneers bring physical reality:
              rice granaries in Luragung, solar roofs in Majalengka, workshops in Cirebon, and
              human trust verified across Kuala Lumpur, Manila, and Lagos.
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
