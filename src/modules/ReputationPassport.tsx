import { Award, CheckCircle2, Globe2 } from 'lucide-react';
import { useMemo } from 'react';
import { usePSL } from '../context/PSLContext';
import { PASSPORT_STAMPS } from '../data/seedData';
import { UI_COPY } from '../i18n/translations';

/** Deterministic CSS/SVG geometric matrix resembling a sovereign passport seal */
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
        // Finder corners
        const inTL = r < 3 && c < 3;
        const inTR = r < 3 && c >= size - 3;
        const inBL = r >= size - 3 && c < 3;
        if (inTL || inTR || inBL) {
          grid.push(true);
        } else {
          const val = Math.abs(Math.sin(hash * 0.0001 + r * 17.3 + c * 31.7));
          grid.push(val > 0.48);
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
  const { pioneers, selectedPioneerId, setSelectedPioneerId, language } = usePSL();
  const pioneer = pioneers.find((p) => p.id === selectedPioneerId) ?? pioneers[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.2em] text-cyan-300">
            PORTABLE HUMAN TRUST
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-wide text-slate-50">
            {UI_COPY.passportQuote[language]}
          </h1>
        </div>
        <select
          value={pioneer.id}
          onChange={(e) => setSelectedPioneerId(e.target.value)}
          className="rounded-lg border border-slate-800 bg-[#080D1B] px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-500/60"
        >
          {pioneers.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.handle})
            </option>
          ))}
        </select>
      </div>

      {/* Main Passport Document */}
      <div className="psl-panel-violet rounded-2xl p-6 sm:p-8 lg:p-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-8">
            <div className="flex items-center gap-2 font-mono-tabular text-xs tracking-[0.2em] text-amber-300">
              <Globe2 className="h-4 w-4" />
              SOVEREIGN REPUTATION PASSPORT
            </div>
            <h2 className="font-display text-3xl font-semibold tracking-wide text-slate-50 sm:text-4xl">
              {pioneer.name}
            </h2>
            <p className="font-mono-tabular text-sm text-cyan-300">
              {pioneer.handle} · {pioneer.location} · ID MZN-{pioneer.id.toUpperCase()}84
            </p>
            <p className="max-w-xl text-sm leading-relaxed text-slate-300">{pioneer.bio}</p>

            <div className="grid grid-cols-2 gap-4 border-t border-slate-700/60 pt-5 sm:grid-cols-4">
              <div>
                <p className="text-xs text-slate-400">Trust Score</p>
                <p className="mt-1 font-mono-tabular text-2xl font-semibold text-cyan-300">
                  {pioneer.trustScore}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">KYC Status</p>
                <p className="mt-1 inline-flex items-center gap-1 font-mono-tabular text-sm font-medium text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  {pioneer.kycStatus}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Human Vouches</p>
                <p className="mt-1 font-mono-tabular text-2xl font-semibold text-amber-300">
                  {pioneer.vouchedBy}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Member Since</p>
                <p className="mt-1 font-mono-tabular text-sm font-medium text-slate-200">
                  {pioneer.joinedDate}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-3 lg:col-span-4">
            <PassportVisualQR seed={`${pioneer.handle}-${pioneer.trustScore}`} />
            <p className="text-center font-mono-tabular text-[11px] text-slate-400">
              Visual Trust Seal (Simulated) · Not a live QR
            </p>
          </div>
        </div>
      </div>

      {/* City Recognition Stamps + Journey Timeline */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="psl-panel rounded-2xl p-6 lg:col-span-7">
          <div className="mb-5 flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <Award className="h-4 w-4 text-amber-400" />
            <h3 className="font-display text-lg font-medium text-slate-100">
              Cross-City Recognition Stamps
            </h3>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {PASSPORT_STAMPS.map((stamp) => (
              <div
                key={stamp.id}
                className="rounded-xl border border-dashed border-amber-400/35 bg-[#060B18] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-lg font-semibold tracking-wider text-amber-200">
                      {stamp.city.toUpperCase()}
                    </p>
                    <p className="text-xs text-slate-400">{stamp.country}</p>
                  </div>
                  <span className="font-mono-tabular text-[10px] text-cyan-300">
                    {stamp.code}
                  </span>
                </div>
                <p className="mt-3 text-xs text-slate-300">{stamp.event}</p>
                <p className="mt-2 font-mono-tabular text-[11px] text-slate-500">
                  {stamp.issuedBy} · {stamp.date}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="psl-panel rounded-2xl p-6 lg:col-span-5">
          <div className="mb-5 border-b border-slate-800/80 pb-3">
            <h3 className="font-display text-lg font-medium text-slate-100">
              Trust Score Journey
            </h3>
          </div>
          <div className="space-y-4">
            {pioneer.history.map((pt) => (
              <div
                key={pt.month}
                className="flex items-baseline justify-between gap-4 border-b border-slate-800/50 pb-3"
              >
                <div>
                  <p className="font-mono-tabular text-xs text-violet-300">{pt.month} 2026</p>
                  <p className="mt-0.5 text-sm text-slate-200">{pt.note}</p>
                </div>
                <span className="shrink-0 font-mono-tabular text-lg font-semibold text-cyan-300">
                  {pt.score}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
