import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Check,
  Copy,
  Globe2,
  MapPin,
  Plus,
  Radio,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { computeHubLevel, usePSL } from '../context/PSLContext';
import { tr } from '../i18n/translations';
import { FederationHub, HubStatus } from '../types';

const STATUS_STYLE: Record<HubStatus, string> = {
  Genesis: 'border-amber-400/60 bg-amber-500/20 text-amber-200',
  Active: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200',
  Seeding: 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200',
  Dormant: 'border-slate-500/40 bg-slate-500/15 text-slate-300',
};

export function VillageFederation() {
  const {
    federationHubs,
    seedHub,
    language,
    pushToast,
    currentPioneer,
    emergencyMode,
    syncLogs,
    triggerFederationSync,
  } = usePSL();
  const [selectedHubId, setSelectedHubId] = useState<string>(federationHubs[0]?.id ?? 'hub-luragung');
  const [showSeedForm, setShowSeedForm] = useState(false);
  const [invitedCard, setInvitedCard] = useState<FederationHub | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [activePulse, setActivePulse] = useState<'lagos_scam' | 'cirebon_price' | 'manila_trust' | null>(null);

  const runSyncSimulation = (scenario: 'lagos_scam' | 'cirebon_price' | 'manila_trust') => {
    setActivePulse(scenario);
    triggerFederationSync(scenario);
    window.setTimeout(() => setActivePulse(null), 1600);
  };

  const [name, setName] = useState('');
  const [region, setRegion] = useState('');
  const [country, setCountry] = useState('Indonesia');
  const [guardianName, setGuardianName] = useState(currentPioneer.name);
  const [guardianHandle, setGuardianHandle] = useState(currentPioneer.handle);
  const [firstGoal, setFirstGoal] = useState('10 warung menerima Pi & 1 titik mesh aktif');

  const selectedHub = useMemo(
    () => federationHubs.find((h) => h.id === selectedHubId) ?? federationHubs[0],
    [federationHubs, selectedHubId]
  );

  const totals = useMemo(() => {
    const pioneers = federationHubs.reduce((s, h) => s + h.pioneers, 0);
    const shops = federationHubs.reduce((s, h) => s + h.activeShops, 0);
    const meshNodes = federationHubs.reduce((s, h) => s + h.meshNodes, 0);
    const avgTrust = Math.round(
      federationHubs.reduce((s, h) => s + h.avgTrust, 0) / Math.max(1, federationHubs.length)
    );
    return { pioneers, shops, meshNodes, avgTrust };
  }, [federationHubs]);

  const handleSeedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !region.trim()) {
      pushToast(
        tr(language, 'Lengkapi nama hub & wilayah', 'Enter hub name & region'),
        undefined,
        'rose'
      );
      return;
    }
    const created = seedHub({
      name,
      region,
      country: country || 'Global',
      guardianName: guardianName || currentPioneer.name,
      guardianHandle: guardianHandle || currentPioneer.handle,
      firstGoal: firstGoal || '10 shops accepting Pi',
    });
    setSelectedHubId(created.id);
    setInvitedCard(created);
    setShowSeedForm(false);
    setName('');
    setRegion('');
  };

  const buildInviteCaption = (hub: FederationHub) =>
    `PSL V7 Federation Hub Invitation — ${hub.name}, ${hub.country}\nGuardian: ${hub.guardianName} (${hub.guardianHandle})\nFirst Goal: ${hub.firstGoal}\nJoin link: psl://join?ref=${hub.guardianHandle.replace(/^@/, '')}&hub=${encodeURIComponent(hub.name)}\nThey have servers. We have humanity.`;

  const copyInvite = async (hub: FederationHub) => {
    try {
      await navigator.clipboard.writeText(buildInviteCaption(hub));
      setCopiedId(true);
      pushToast(tr(language, 'Undangan hub disalin', 'Hub invitation copied'), hub.name, 'emerald');
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      pushToast(tr(language, 'Gagal menyalin', 'Copy failed'), undefined, 'rose');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="psl-panel-violet rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-violet-400/35 bg-violet-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-violet-200">
              <Globe2 className="h-3.5 w-3.5" />
              <span>{tr(language, 'Federasi Desa & Kota', 'Village & City Federation', 'Pederasyon ng Nayon', 'Haɗin Gwiwar Ƙauyuka')}</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-wide text-white sm:text-3xl">
              {tr(
                language,
                'Jaringan Hub Berdaulat PSL',
                'PSL Sovereign Hub Network',
                'Network ng mga Hub ng PSL',
                'Hanyar Cibiyoyin PSL'
              )}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
              {tr(
                language,
                'Luragung berdiri sebagai Genesis Hub, terhubung dengan Kuningan, Cirebon, Majalengka, Jakarta, Kuala Lumpur, Manila, dan Lagos.',
                'Luragung stands as the Genesis Hub, linked with Kuningan, Cirebon, Majalengka, Jakarta, Kuala Lumpur, Manila, and Lagos.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSeedForm(true)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-gradient-to-r from-amber-500 to-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            <span>{tr(language, 'Tanam Hub Baru', 'Seed a New Hub', 'Magtanim ng Bagong Hub', 'Kafa Sabuwar Cibiya')}</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-black/25 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              {tr(language, 'Hub Terhubung', 'Connected Hubs')}
            </div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold text-white">
              {federationHubs.length}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/25 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              {tr(language, 'Total Pionir', 'Total Pioneers')}
            </div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold text-violet-300">
              {totals.pioneers.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/25 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              {tr(language, 'Warung Aktif', 'Active Shops')}
            </div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold text-amber-300">
              {totals.shops.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/25 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              {tr(language, 'Rata-rata Trust', 'Average Trust')}
            </div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold text-cyan-300">
              {totals.avgTrust}
            </div>
          </div>
        </div>
      </div>

      {/* Federation Map & Spotlight */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="psl-panel relative overflow-hidden rounded-2xl p-4 sm:p-5 lg:col-span-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold uppercase tracking-widest text-slate-200">
              {tr(language, 'Peta Node Federasi', 'Federation Node Map')}
            </h2>
            <span className="text-xs text-slate-400">
              {totals.meshNodes} {tr(language, 'node mesh aktif', 'active mesh relays')}
            </span>
          </div>
          <div
            className={`relative h-[300px] w-full overflow-hidden rounded-xl border sm:h-[340px] ${
              emergencyMode ? 'border-rose-500/50 bg-[#1a070b]' : 'border-white/10 bg-[#050914]'
            }`}
          >
            {/* Subtle latitude/longitude grid */}
            <svg viewBox="0 0 100 100" className="h-full w-full" preserveAspectRatio="none">
              <defs>
                <radialGradient id="hubGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor={emergencyMode ? '#f43f5e' : '#8b5cf6'} stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#04060c" stopOpacity="0" />
                </radialGradient>
              </defs>
              {[20, 40, 60, 80].map((v) => (
                <g key={v}>
                  <line x1="0" y1={v} x2="100" y2={v} stroke="rgba(148,163,184,0.12)" strokeWidth="0.3" />
                  <line x1={v} y1="0" x2={v} y2="100" stroke="rgba(148,163,184,0.12)" strokeWidth="0.3" />
                </g>
              ))}
              {/* Connection arcs from Luragung Genesis */}
              {federationHubs
                .filter((h) => h.id !== 'hub-luragung')
                .map((hub) => {
                  const genesis = federationHubs.find((g) => g.id === 'hub-luragung') ?? federationHubs[0];
                  return (
                    <line
                      key={hub.id}
                      x1={genesis.x}
                      y1={genesis.y}
                      x2={hub.x}
                      y2={hub.y}
                      stroke={hub.id === selectedHub?.id ? '#f59e0b' : 'rgba(139,92,246,0.45)'}
                      strokeWidth={hub.id === selectedHub?.id ? '0.65' : '0.35'}
                      strokeDasharray={hub.status === 'Seeding' ? '1.2 1' : undefined}
                    />
                  );
                })}
            </svg>

            {federationHubs.map((hub) => {
              const isSelected = hub.id === selectedHub?.id;
              const isGenesis = hub.status === 'Genesis';
              return (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => setSelectedHubId(hub.id)}
                  style={{ left: `${hub.x}%`, top: `${hub.y}%` }}
                  aria-label={`${hub.name} (${hub.status})`}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                >
                  <span
                    className={`block h-4 w-4 rounded-full border-2 transition ${
                      isGenesis
                        ? 'border-amber-200 bg-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.9)]'
                        : isSelected
                        ? 'border-cyan-100 bg-cyan-400 shadow-[0_0_16px_rgba(6,182,212,0.85)]'
                        : 'border-violet-200 bg-violet-500 shadow-[0_0_12px_rgba(139,92,246,0.7)] group-hover:scale-125'
                    }`}
                  />
                  <span
                    className={`pointer-events-none absolute left-1/2 top-5 -translate-x-1/2 whitespace-nowrap rounded-md px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${
                      isSelected || isGenesis
                        ? 'bg-slate-950/95 text-white ring-1 ring-white/20'
                        : 'bg-slate-950/75 text-slate-300'
                    }`}
                  >
                    {hub.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Hub Spotlight */}
        {selectedHub && (
          <div className="psl-panel-gold flex flex-col justify-between rounded-2xl p-5 lg:col-span-4">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-medium text-amber-300/90">
                    {selectedHub.region} · {selectedHub.country}
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white">{selectedHub.name}</h3>
                </div>
                <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_STYLE[selectedHub.status]}`}>
                  {selectedHub.status}
                </span>
              </div>

              <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-violet-400/30 bg-violet-500/15 px-2.5 py-1 text-xs font-semibold text-violet-200">
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {tr(language, 'Level Federasi', 'Federation Level')}: {computeHubLevel(selectedHub)}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-lg border border-white/10 bg-black/25 p-2.5">
                  <div className="text-slate-400">{tr(language, 'Pionir', 'Pioneers')}</div>
                  <div className="font-mono-tabular text-base font-bold text-white">{selectedHub.pioneers}</div>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/25 p-2.5">
                  <div className="text-slate-400">{tr(language, 'Warung Pi', 'Active Shops')}</div>
                  <div className="font-mono-tabular text-base font-bold text-amber-300">{selectedHub.activeShops}</div>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/25 p-2.5">
                  <div className="text-slate-400">{tr(language, 'Skor Trust', 'Avg Trust')}</div>
                  <div className="font-mono-tabular text-base font-bold text-cyan-300">{selectedHub.avgTrust}</div>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/25 p-2.5">
                  <div className="text-slate-400">{tr(language, 'Kas Didanai', 'Treasury Funded')}</div>
                  <div className="font-mono-tabular text-base font-bold text-emerald-300">
                    {selectedHub.treasuryFundedPi.toLocaleString()} Pi
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-cyan-300" />
                  <span>
                    Guardian: <strong className="text-white">{selectedHub.guardianName}</strong> ({selectedHub.guardianHandle})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Radio className="h-4 w-4 shrink-0 text-violet-300" />
                  <span>
                    {selectedHub.meshNodes} mesh nodes · {selectedHub.offlineSyncs.toLocaleString()} offline syncs
                  </span>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5 text-slate-300">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                    {tr(language, 'Target Awal Hub', 'First Hub Goal')}
                  </span>
                  <div className="mt-0.5 text-xs text-slate-200">{selectedHub.firstGoal}</div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setInvitedCard(selectedHub)}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/15 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-amber-200 transition hover:bg-amber-500/25"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{tr(language, 'Kartu Undangan Hub', 'Hub Invitation Card')}</span>
            </button>
          </div>
        )}
      </div>

      {/* Hub Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {federationHubs.map((hub) => {
          const level = computeHubLevel(hub);
          const selected = hub.id === selectedHub?.id;
          return (
            <button
              key={hub.id}
              type="button"
              onClick={() => setSelectedHubId(hub.id)}
              className={`psl-panel flex flex-col rounded-2xl p-4 text-left transition ${
                selected ? 'border-amber-400/60 ring-1 ring-amber-400/40' : 'hover:border-violet-400/40'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MapPin className={`h-4 w-4 shrink-0 ${hub.status === 'Genesis' ? 'text-amber-400' : 'text-violet-400'}`} />
                  <h3 className="font-display text-base font-bold text-white">{hub.name}</h3>
                </div>
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_STYLE[hub.status]}`}>
                  {hub.status}
                </span>
              </div>
              <div className="mt-0.5 text-xs text-slate-400">
                {hub.region}, {hub.country}
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 border-y border-white/10 py-2.5 text-center text-[11px]">
                <div>
                  <div className="flex items-center justify-center gap-1 font-mono-tabular font-bold text-white">
                    <Users className="h-3 w-3 text-violet-300" />
                    {hub.pioneers}
                  </div>
                  <div className="text-[10px] text-slate-400">Pionir</div>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1 font-mono-tabular font-bold text-amber-300">
                    <Store className="h-3 w-3" />
                    {hub.activeShops}
                  </div>
                  <div className="text-[10px] text-slate-400">Shop</div>
                </div>
                <div>
                  <div className="font-mono-tabular font-bold text-cyan-300">{hub.avgTrust}</div>
                  <div className="text-[10px] text-slate-400">Trust</div>
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between text-[11px]">
                <span className="truncate text-slate-300">{hub.guardianHandle}</span>
                <span className="rounded bg-white/5 px-1.5 py-0.5 font-semibold text-violet-200">{level}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* V6 Federation Sync Protocol */}
      <div className="psl-panel-violet rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-3 border-b border-white/10 pb-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-2 font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-cyan-300">
              <RefreshCw className={`h-3.5 w-3.5 ${activePulse ? 'animate-spin' : ''}`} />
              <span>{tr(language, 'Protokol Sinkronisasi Federasi', 'Federation Sync Protocol')}</span>
            </div>
            <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
              {tr(
                language,
                'Tidak Ada Server Pusat yang Memiliki Kebenaran',
                'No Central Server Owns the Truth'
              )}
            </h2>
            <p className="mt-1 max-w-2xl text-xs text-slate-300 sm:text-sm">
              {tr(
                language,
                'Setiap hub saling memverifikasi peringatan penipuan, harga oracle, dan delta kepercayaan secara langsung lewat relay mesh peer-to-peer.',
                'Hubs verify each other directly over peer-to-peer mesh relays for scam alerts, oracle prices, and trust deltas.'
              )}
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 font-mono-tabular text-[11px] text-emerald-200">
            <Activity className="h-3.5 w-3.5" />
            {syncLogs.length} {tr(language, 'paket tersinkron', 'verified packets')}
          </span>
        </div>

        {/* Animated Sync Lanes & Simulation Triggers */}
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <div
            className={`flex flex-col justify-between rounded-xl border p-4 transition ${
              activePulse === 'lagos_scam'
                ? 'border-rose-400/70 bg-rose-500/15 shadow-[0_0_24px_-8px_rgba(244,63,94,0.7)]'
                : 'border-white/10 bg-black/25'
            }`}
          >
            <div>
              <div className="flex items-center gap-2 font-mono-tabular text-xs font-semibold text-rose-300">
                <span>Lagos</span>
                <ArrowRight className={`h-3.5 w-3.5 ${activePulse === 'lagos_scam' ? 'animate-pulse text-amber-300' : 'text-slate-500'}`} />
                <span>Luragung</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-300">
                {tr(
                  language,
                  'Sebarkan peringatan akun penipu dari Lagos ke perisai MIZAN Luragung.',
                  'Propagate a scam alert from Lagos to Luragung MIZAN shields.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => runSyncSimulation('lagos_scam')}
              className="mt-3 inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg border border-rose-400/40 bg-rose-500/15 px-3 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              {tr(language, 'Simulasi Alert Penipuan Lagos', 'Simulate Lagos Scam Alert')}
            </button>
          </div>

          <div
            className={`flex flex-col justify-between rounded-xl border p-4 transition ${
              activePulse === 'cirebon_price'
                ? 'border-amber-400/70 bg-amber-500/15 shadow-[0_0_24px_-8px_rgba(245,158,11,0.7)]'
                : 'border-white/10 bg-black/25'
            }`}
          >
            <div>
              <div className="flex items-center gap-2 font-mono-tabular text-xs font-semibold text-amber-300">
                <span>Cirebon</span>
                <ArrowRight className={`h-3.5 w-3.5 ${activePulse === 'cirebon_price' ? 'animate-pulse text-cyan-300' : 'text-slate-500'}`} />
                <span>Luragung</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-300">
                {tr(
                  language,
                  'Kirim lonjakan harga telur dari Cirebon dan perbarui keyakinan Oracle Harga Wajar.',
                  'Relay a Cirebon egg price spike and refresh Fair Price Oracle confidence.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => runSyncSimulation('cirebon_price')}
              className="mt-3 inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
            >
              <TrendingUp className="h-3.5 w-3.5" />
              {tr(language, 'Simulasi Lonjakan Harga Cirebon', 'Simulate Cirebon Price Spike')}
            </button>
          </div>

          <div
            className={`flex flex-col justify-between rounded-xl border p-4 transition ${
              activePulse === 'manila_trust'
                ? 'border-cyan-400/70 bg-cyan-500/15 shadow-[0_0_24px_-8px_rgba(6,182,212,0.7)]'
                : 'border-white/10 bg-black/25'
            }`}
          >
            <div>
              <div className="flex items-center gap-2 font-mono-tabular text-xs font-semibold text-cyan-300">
                <span>Manila</span>
                <ArrowRight className={`h-3.5 w-3.5 ${activePulse === 'manila_trust' ? 'animate-pulse text-emerald-300' : 'text-slate-500'}`} />
                <span>Kuningan</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-300">
                {tr(
                  language,
                  'Sinkronkan delta skor kepercayaan Pionir lintas negara dari Manila ke Kuningan.',
                  'Sync cross-border Pioneer trust score deltas from Manila to Kuningan.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => runSyncSimulation('manila_trust')}
              className="mt-3 inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {tr(language, 'Simulasi Sinkron Trust Manila', 'Simulate Manila Trust Sync')}
            </button>
          </div>
        </div>

        {/* Live Sync Log */}
        <div className="mt-5 overflow-hidden rounded-xl border border-white/10 bg-[#040812]/80">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-[11px] font-mono-tabular uppercase tracking-wider text-slate-400">
            <span>{tr(language, 'Log Verifikasi Antar Hub', 'Cross-Hub Verification Log')}</span>
            <span className="text-cyan-300">{tr(language, 'Real-time (Demo Mesh)', 'Live (Demo Mesh)')}</span>
          </div>
          <div className="max-h-64 divide-y divide-slate-800/70 overflow-y-auto">
            {syncLogs.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col gap-1.5 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2 font-mono-tabular">
                    <span className="text-slate-500">{entry.timestamp}</span>
                    <span className="font-semibold text-violet-300">
                      {entry.sourceHub} → {entry.targetHub}
                    </span>
                    <span
                      className={`rounded border px-1.5 py-0.5 text-[10px] ${
                        entry.payloadType === 'scam.alert'
                          ? 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                          : entry.payloadType === 'price.update'
                          ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                          : 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300'
                      }`}
                    >
                      {entry.payloadType}
                    </span>
                  </div>
                  <p className="text-slate-200">
                    {language === 'id' ? entry.summaryId : entry.summaryEn}
                  </p>
                </div>
                <span
                  className={`shrink-0 self-start rounded-full border px-2.5 py-0.5 font-mono-tabular text-[10px] font-semibold uppercase sm:self-center ${
                    entry.status === 'verified'
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                  }`}
                >
                  {entry.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Seed a New Hub Modal */}
      <AnimatePresence>
        {showSeedForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSeedForm(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={tr(language, 'Tanam Hub Baru', 'Seed a New Hub')}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSeedSubmit}
              className="psl-panel-violet w-full max-w-lg space-y-4 rounded-2xl border border-violet-400/40 p-6"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="font-display text-lg font-bold text-white">
                  {tr(language, 'Ajukan Hub Desa / Kota Baru', 'Seed a New Village or City Hub')}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowSeedForm(false)}
                  aria-label={tr(language, 'Tutup', 'Close')}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs text-slate-300">
                  {tr(language, 'Nama Desa / Kota', 'Village / City Name')}
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Garut / Davao / Kano"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </label>
                <label className="block text-xs text-slate-300">
                  {tr(language, 'Provinsi / Wilayah', 'Region / Province')}
                  <input
                    type="text"
                    required
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    placeholder="West Java"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs text-slate-300">
                  {tr(language, 'Negara', 'Country')}
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </label>
                <label className="block text-xs text-slate-300">
                  {tr(language, 'Nama Guardian', 'Guardian Name')}
                  <input
                    type="text"
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </label>
              </div>
              <label className="block text-xs text-slate-300">
                {tr(language, 'Username Guardian', 'Guardian Handle')}
                <input
                  type="text"
                  value={guardianHandle}
                  onChange={(e) => setGuardianHandle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </label>
              <label className="block text-xs text-slate-300">
                {tr(language, 'Target Pertama Hub', 'First Hub Goal')}
                <input
                  type="text"
                  value={firstGoal}
                  onChange={(e) => setFirstGoal(e.target.value)}
                  placeholder="10 warung menerima Pi"
                  className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSeedForm(false)}
                  className="rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
                >
                  {tr(language, 'Batal', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                >
                  {tr(language, 'Buat Hub & Kartu', 'Create Hub & Card')}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shareable Hub Invitation Card Modal */}
      <AnimatePresence>
        {invitedCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInvitedCard(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={tr(language, 'Kartu Undangan Hub', 'Hub Invitation Card')}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-amber-400/50 bg-gradient-to-br from-[#170f2e] via-[#0b0d1d] to-[#1d1407] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300">
                  PSL V7 Federation Invite
                </span>
                <button
                  type="button"
                  onClick={() => setInvitedCard(null)}
                  aria-label={tr(language, 'Tutup', 'Close')}
                  className="rounded-lg p-1 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <h3 className="mt-3 font-display text-3xl font-bold text-white">{invitedCard.name}</h3>
              <p className="text-xs text-slate-300">
                {invitedCard.region} · {invitedCard.country}
              </p>
              <div className="mt-4 rounded-xl border border-white/15 bg-black/35 p-3.5 text-xs text-slate-200">
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Guardian</span>
                  <span className="font-semibold text-white">{invitedCard.guardianHandle}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Status</span>
                  <span className="font-semibold text-amber-300">{invitedCard.status}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Level</span>
                  <span className="font-semibold text-violet-200">{computeHubLevel(invitedCard)}</span>
                </div>
                <div className="mt-2 border-t border-white/10 pt-2 text-slate-300">
                  {invitedCard.firstGoal}
                </div>
              </div>
              <p className="mt-4 text-center text-xs italic text-cyan-200">
                &ldquo;They have servers. We have humanity.&rdquo;
              </p>
              <button
                type="button"
                onClick={() => void copyInvite(invitedCard)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-950 transition hover:bg-amber-300"
              >
                {copiedId ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>
                  {copiedId
                    ? tr(language, 'Tersalin!', 'Copied!')
                    : tr(language, 'Salin Teks Undangan', 'Copy Invite Text')}
                </span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
