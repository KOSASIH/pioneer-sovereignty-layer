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
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  Check,
  Coins,
  Copy,
  Globe2,
  HandHeart,
  Radio,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Store,
  Sun,
  Wheat,
  X,
} from 'lucide-react';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { usePSL } from '../context/PSLContext';
import { IMPACT_30_DAY_SERIES } from '../data/v4SeedData';
import { tr } from '../i18n/translations';

export function ImpactDashboard() {
  const {
    piCirculating,
    needs,
    scamReports,
    federationHubs,
    onboardedShops,
    creditLoans,
    deliveries,
    completedLessonIds,
    landRecords,
    activityFeed,
    language,
    pushToast,
  } = usePSL();

  const [shareOpen, setShareOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const needsFulfilled =
      needs.filter((n) => n.status === 'Completed').length +
      federationHubs.reduce((s, h) => s + h.needsFulfilled, 0);
    const shopsProtected =
      federationHubs.reduce((s, h) => s + h.activeShops, 0) + onboardedShops.length;
    const scamsBlocked = scamReports.filter((r) => r.status === 'Resolved').length + 142;
    const offlineSynced = federationHubs.reduce((s, h) => s + h.offlineSyncs, 0);
    return {
      piMoved: Math.round(piCirculating),
      needsFulfilled,
      shopsProtected,
      scamsBlocked,
      offlineSynced,
      riceReserveKg: 42850,
      solarKwh: 18940,
      villagesConnected: federationHubs.length,
      creditHelped: creditLoans.length,
      deliveriesDone: deliveries.filter((d) => d.stage === 'Confirmed').length,
      lessonsDone: completedLessonIds.length,
      treesPlanted: landRecords.reduce((s, r) => s + r.treesPlanted, 0),
    };
  }, [federationHubs, needs, onboardedShops.length, piCirculating, scamReports, creditLoans, deliveries, completedLessonIds, landRecords]);

  const leaderboard = useMemo(
    () =>
      [...federationHubs]
        .sort((a, b) => b.activeShops + b.needsFulfilled - (a.activeShops + a.needsFulfilled))
        .slice(0, 6),
    [federationHubs]
  );

  const captionId = `Bukti Dampak Publik Pioneer Sovereignty Layer (PSL):\n- Pi beredar di ekonomi nyata: ${metrics.piMoved.toLocaleString()} Pi\n- Kebutuhan warga terpenuhi: ${metrics.needsFulfilled.toLocaleString()}\n- Warung dilindungi MIZAN: ${metrics.shopsProtected.toLocaleString()}\n- Penipuan diblokir: ${metrics.scamsBlocked}\n- Transaksi offline tersinkron: ${metrics.offlineSynced.toLocaleString()}\n- Cadangan beras komunitas: ${metrics.riceReserveKg.toLocaleString()} kg\n- Energi surya bersih: ${metrics.solarKwh.toLocaleString()} kWh\n- Desa & kota terhubung: ${metrics.villagesConnected}\n\nThey have servers. We have humanity.`;

  const captionEn = `Pioneer Sovereignty Layer (PSL) Public Impact Proof:\n- Real economy Pi moved: ${metrics.piMoved.toLocaleString()} Pi\n- Needs fulfilled: ${metrics.needsFulfilled.toLocaleString()}\n- Shops protected by MIZAN: ${metrics.shopsProtected.toLocaleString()}\n- Scams blocked: ${metrics.scamsBlocked}\n- Offline mesh txs synced: ${metrics.offlineSynced.toLocaleString()}\n- Community rice reserve: ${metrics.riceReserveKg.toLocaleString()} kg\n- Solar energy generated: ${metrics.solarKwh.toLocaleString()} kWh\n- Connected hubs: ${metrics.villagesConnected}\n\nThey have servers. We have humanity.`;

  const copyCaption = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      pushToast(tr(language, 'Caption dampak disalin', 'Impact caption copied'), undefined, 'emerald');
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      pushToast(tr(language, 'Gagal menyalin', 'Copy failed'), undefined, 'rose');
    }
  };

  const statCards = [
    { label: tr(language, 'Pi Beredar Nyata', 'Pi Moved'), value: metrics.piMoved, suffix: ' Pi', icon: Coins, accent: 'text-amber-300' },
    { label: tr(language, 'Kebutuhan Terpenuhi', 'Needs Fulfilled'), value: metrics.needsFulfilled, suffix: '', icon: HandHeart, accent: 'text-cyan-300' },
    { label: tr(language, 'Warung Dilindungi MIZAN', 'Shops Protected'), value: metrics.shopsProtected, suffix: '', icon: Store, accent: 'text-violet-300' },
    { label: tr(language, 'Penipuan Diblokir', 'Scams Blocked'), value: metrics.scamsBlocked, suffix: '', icon: ShieldAlert, accent: 'text-rose-300' },
    { label: tr(language, 'Tx Offline Tersinkron', 'Offline Txs Synced'), value: metrics.offlineSynced, suffix: '', icon: Radio, accent: 'text-emerald-300' },
    { label: tr(language, 'Cadangan Beras', 'Rice Reserves'), value: metrics.riceReserveKg, suffix: ' kg', icon: Wheat, accent: 'text-amber-200' },
    { label: tr(language, 'Energi Surya', 'Solar Generated'), value: metrics.solarKwh, suffix: ' kWh', icon: Sun, accent: 'text-yellow-300' },
    { label: tr(language, 'Desa & Kota Terhubung', 'Hubs Connected'), value: metrics.villagesConnected, suffix: '', icon: Globe2, accent: 'text-cyan-200' },
    { label: tr(language, 'Usaha Dibantu Kredit', 'Credit Helped Shops'), value: metrics.creditHelped, suffix: '', icon: HandHeart, accent: 'text-amber-300' },
    { label: tr(language, 'Pengiriman Selesai', 'Deliveries Done'), value: metrics.deliveriesDone, suffix: '', icon: Radio, accent: 'text-cyan-300' },
    { label: tr(language, 'Pelajaran Akademi Lulus', 'Lessons Completed'), value: metrics.lessonsDone, suffix: '', icon: ShieldCheck, accent: 'text-emerald-300' },
    { label: tr(language, 'Pohon Tercatat (est.)', 'Trees Recorded (est.)'), value: metrics.treesPlanted, suffix: '', icon: Wheat, accent: 'text-emerald-200' },
  ];

  return (
    <div className="space-y-6">
      <div className="psl-panel-violet rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-emerald-200">
              <BarChart3 className="h-3.5 w-3.5" />
              <span>{tr(language, 'Dasbor Bukti Publik', 'Public Proof Dashboard', 'Patunay ng Epekto', 'Tabbacin Tasiri')}</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-wide text-white sm:text-3xl">
              {tr(language, 'Bukti Nyata Peradaban Pionir', 'Live Proof of the Pioneer Economy')}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">
              {tr(
                language,
                'Angka terbuka siap dibagikan: ekonomi manusia nyata yang diukur dari pangan, energi, warung, dan kepercayaan.',
                'Screenshot-ready public metrics measuring real human utility across food, energy, shops, and verified trust.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 hover:brightness-110"
          >
            <Share2 className="h-4 w-4" />
            <span>{tr(language, 'Bagikan Kartu Dampak', 'Share Impact Card')}</span>
          </button>
        </div>
      </div>

      {/* 8 Animated Stat Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="psl-panel rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                <span className="line-clamp-1">{card.label}</span>
                <Icon className={`h-4 w-4 shrink-0 ${card.accent}`} />
              </div>
              <div className={`mt-2 font-mono-tabular text-xl font-bold sm:text-2xl ${card.accent}`}>
                <AnimatedCounter value={card.value} />
                {card.suffix}
              </div>
            </div>
          );
        })}
      </div>

      {/* 30-Day Growth Chart + Leaderboard */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="psl-panel rounded-2xl p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold uppercase tracking-widest text-slate-200">
              {tr(language, 'Pertumbuhan 30 Hari', '30-Day Real Economy Growth')}
            </h2>
            <span className="text-xs text-cyan-300">Pi Moved &amp; Active Shops</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={IMPACT_30_DAY_SERIES}>
                <defs>
                  <linearGradient id="impactPi" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.55} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="impactShops" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0b0e1a',
                    borderColor: 'rgba(139,92,246,0.45)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="piMoved" name="Pi Moved" stroke="#a78bfa" fill="url(#impactPi)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="psl-panel rounded-2xl p-5 lg:col-span-5">
          <h2 className="mb-4 font-display text-sm font-bold uppercase tracking-widest text-slate-200">
            {tr(language, 'Peringkat Hub Teraktif', 'Hub Activity Leaderboard')}
          </h2>
          <div className="space-y-2.5">
            {leaderboard.map((hub, idx) => (
              <div
                key={hub.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-black/25 px-3.5 py-2.5 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className={`flex h-6 w-6 items-center justify-center rounded-full font-mono-tabular text-[11px] font-bold ${
                    idx === 0 ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-200'
                  }`}>
                    {idx + 1}
                  </span>
                  <div>
                    <div className="font-semibold text-white">{hub.name}</div>
                    <div className="text-[10px] text-slate-400">{hub.country}</div>
                  </div>
                </div>
                <div className="text-right font-mono-tabular">
                  <div className="font-bold text-amber-300">{hub.activeShops} shops</div>
                  <div className="text-[10px] text-cyan-300">{hub.needsFulfilled} needs</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Latest Verified Real Actions */}
      <div className="psl-panel rounded-2xl p-5">
        <div className="mb-3 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-300" />
          <h2 className="font-display text-sm font-bold uppercase tracking-widest text-slate-200">
            {tr(language, 'Ticker Aksi Nyata Terbaru', 'Latest Real Actions Ticker')}
          </h2>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {activityFeed.slice(0, 6).map((evt) => (
            <div key={evt.id} className="rounded-xl border border-white/10 bg-black/25 p-3 text-xs">
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span className="uppercase tracking-wider text-violet-300">{evt.location}</span>
                <span className="font-mono-tabular">{evt.timestamp}</span>
              </div>
              <div className="mt-1 text-slate-200">
                {language === 'id' ? evt.messageId : evt.message}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Share Impact Card Modal */}
      <AnimatePresence>
        {shareOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShareOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={tr(language, 'Bagikan Kartu Dampak', 'Share Impact Card')}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-amber-400/50 bg-gradient-to-br from-[#190f33] via-[#070b18] to-[#1a1306] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300">
                  PSL Public Proof Card
                </span>
                <button
                  type="button"
                  onClick={() => setShareOpen(false)}
                  aria-label={tr(language, 'Tutup', 'Close')}
                  className="rounded-lg p-1 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-white/15 bg-black/35 p-4 text-center">
                <div>
                  <div className="font-mono-tabular text-xl font-bold text-amber-300">
                    {metrics.piMoved.toLocaleString()} Pi
                  </div>
                  <div className="text-[10px] text-slate-400">Real Economy Volume</div>
                </div>
                <div>
                  <div className="font-mono-tabular text-xl font-bold text-cyan-300">
                    {metrics.needsFulfilled.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-slate-400">Needs Fulfilled</div>
                </div>
                <div>
                  <div className="font-mono-tabular text-xl font-bold text-violet-300">
                    {metrics.shopsProtected.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-slate-400">MIZAN-Protected Shops</div>
                </div>
                <div>
                  <div className="font-mono-tabular text-xl font-bold text-emerald-300">
                    {metrics.villagesConnected}
                  </div>
                  <div className="text-[10px] text-slate-400">Connected Hubs</div>
                </div>
              </div>
              <p className="mt-4 text-center font-display text-sm italic text-cyan-200">
                &ldquo;They have servers. We have humanity.&rdquo;
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => void copyCaption('id', captionId)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
                >
                  {copiedKey === 'id' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>Salin Caption (ID)</span>
                </button>
                <button
                  type="button"
                  onClick={() => void copyCaption('en', captionEn)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-cyan-400/50 bg-cyan-500/20 py-2.5 text-xs font-bold text-cyan-100 hover:bg-cyan-500/30"
                >
                  {copiedKey === 'en' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>Copy Caption (EN)</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
