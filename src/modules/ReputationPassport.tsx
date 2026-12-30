import { Award, Globe2, Share2 } from 'lucide-react';
import { useMemo } from 'react';
import { TrustGauge } from '../components/TrustGauge';
import { usePSL } from '../context/PSLContext';
import { PASSPORT_STAMPS } from '../data/seedData';
import { pickCopy, pickTxStatusLabel, tr } from '../i18n/translations';

function PassportVisualQR({ seed }: { seed: string }) {
  const size = 11;
  const cells = useMemo(() => {
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const grid: boolean[] = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if ((r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3)) {
          grid.push(true);
        } else {
          grid.push(Math.abs(Math.sin(hash * 0.0001 + r * 17.3 + c * 31.7)) > 0.48);
        }
      }
    }
    return grid;
  }, [seed]);

  return (
    <div className="inline-block rounded-xl border border-cyan-500/35 bg-[#040710] p-3">
      <div
        className="grid gap-1"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`, width: 132, height: 132 }}
        aria-label="Symbolic Passport Verification Matrix"
      >
        {cells.map((filled, idx) => (
          <div
            key={idx}
            className={`rounded-[2px] ${
              filled
                ? idx % 5 === 0
                  ? 'bg-amber-400'
                  : idx % 3 === 0
                  ? 'bg-violet-400'
                  : 'bg-cyan-300'
                : 'bg-slate-900/60'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function ReputationPassport() {
  const {
    pioneers,
    selectedPioneerId,
    setSelectedPioneerId,
    passportTimeline,
    academyBadges,
    openShareModal,
    language,
  } = usePSL();
  const pioneer = pioneers.find((p) => p.id === selectedPioneerId) ?? pioneers[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.2em] text-cyan-300">
            {tr(language, 'KEPERCAYAAN MANUSIA LINTAS KOTA', 'PORTABLE HUMAN TRUST')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-wide text-slate-50">
            {pickCopy('passportQuote', language)}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={pioneer.id}
            onChange={(e) => setSelectedPioneerId(e.target.value)}
            className="min-h-[40px] rounded-lg border border-slate-800 bg-[#080D1B] px-3 text-sm text-slate-100 outline-none focus:border-cyan-500/60"
          >
            {pioneers.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.handle})
              </option>
            ))}
          </select>
          <button
            onClick={() => openShareModal('passport')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 text-xs font-medium text-amber-200 hover:bg-amber-500/20"
          >
            <Share2 className="h-3.5 w-3.5" />
            {pickCopy('sharePassport', language)}
          </button>
        </div>
      </div>

      {/* Main Passport Document */}
      <div className="psl-panel-violet rounded-2xl p-6 sm:p-8 lg:p-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-8">
            <div className="flex items-center gap-2 font-mono-tabular text-xs tracking-[0.2em] text-amber-300">
              <Globe2 className="h-4 w-4" />
              {tr(language, 'PASPOR REPUTASI BERDAULAT', 'SOVEREIGN REPUTATION PASSPORT')}
            </div>
            <h2 className="font-display text-3xl font-semibold tracking-wide text-slate-50 sm:text-4xl">
              {pioneer.name}
            </h2>
            <p className="font-mono-tabular text-sm text-cyan-300">
              {pioneer.handle} · {pioneer.location} · ID MZN-{pioneer.id.toUpperCase()}84
            </p>
            <div className="pt-2">
              <TrustGauge pioneer={pioneer} language={language} />
            </div>
          </div>

          <div className="flex flex-col items-center gap-3 lg:col-span-4">
            <PassportVisualQR seed={`${pioneer.handle}-${pioneer.trustScore}`} />
            <p className="text-center font-mono-tabular text-[11px] text-slate-400">
              {tr(language, 'Segel Trust Visual (Simulasi)', 'Visual Trust Seal (Simulated)')}
            </p>
          </div>
        </div>
      </div>

      {/* V5 Sovereign Academy Badges */}
      {academyBadges.length > 0 && (
        <div className="psl-panel rounded-2xl p-5">
          <div className="mb-3 flex items-center gap-2">
            <Award className="h-4 w-4 text-emerald-400" />
            <h3 className="font-display text-base font-medium text-slate-100">
              {tr(language, 'Lencana Akademi Berdaulat', 'Sovereign Academy Badges')}
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {academyBadges.map((b) => (
              <span
                key={b}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200"
              >
                <Award className="h-3.5 w-3.5" />
                {b}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* City Stamps + LIVE Action Timeline */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="psl-panel rounded-2xl p-6 lg:col-span-6">
          <div className="mb-5 flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <Award className="h-4 w-4 text-amber-400" />
            <h3 className="font-display text-lg font-medium text-slate-100">
              {tr(language, 'Cap Pengakuan Lintas Kota', 'Cross-City Recognition Stamps')}
            </h3>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {PASSPORT_STAMPS.map((stamp) => (
              <div key={stamp.id} className="rounded-xl border border-dashed border-amber-400/35 bg-[#060B18] p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-lg font-semibold tracking-wider text-amber-200">
                      {stamp.city.toUpperCase()}
                    </p>
                    <p className="text-xs text-slate-400">{stamp.country}</p>
                  </div>
                  <span className="font-mono-tabular text-[10px] text-cyan-300">{stamp.code}</span>
                </div>
                <p className="mt-3 text-xs text-slate-300">{stamp.event}</p>
                <p className="mt-2 font-mono-tabular text-[11px] text-slate-500">
                  {stamp.issuedBy} · {stamp.date}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="psl-panel rounded-2xl p-6 lg:col-span-6">
          <div className="mb-5 flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h3 className="font-display text-lg font-medium text-slate-100">
              {tr(language, 'Linimasa Aktivitas Langsung', 'Live Reputation Timeline')}
            </h3>
            <span className="font-mono-tabular text-xs text-cyan-300">
              {passportTimeline.length} {tr(language, 'catatan', 'entries')}
            </span>
          </div>
          <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
            {passportTimeline.map((pt) => (
              <div
                key={pt.id}
                className="flex items-start justify-between gap-4 border-b border-slate-800/50 pb-3"
              >
                <div>
                  <p className="font-mono-tabular text-[11px] text-violet-300">
                    {pt.date} · {pt.type}
                    {pt.status ? ` · ${pickTxStatusLabel(pt.status, language)}` : ''}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-200">
                    {language === 'id' ? pt.titleId : pt.titleEn}
                  </p>
                </div>
                <div className="shrink-0 text-right font-mono-tabular">
                  {pt.deltaTrust ? (
                    <p className="text-xs font-semibold text-emerald-400">+{pt.deltaTrust} trust</p>
                  ) : null}
                  {pt.amountPi !== undefined ? (
                    <p className="text-xs text-amber-300">{pt.amountPi.toFixed(2)} Pi</p>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
