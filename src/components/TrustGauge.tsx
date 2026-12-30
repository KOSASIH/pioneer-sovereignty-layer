import { calculateTrustBreakdown } from '../context/PSLContext';
import { TRUST_LEVEL_LABELS, UI_COPY, tr } from '../i18n/translations';
import { Language, Pioneer } from '../types';

interface TrustGaugeProps {
  pioneer: Pioneer;
  language: Language;
  compact?: boolean;
}

export function TrustGauge({ pioneer, language, compact = false }: TrustGaugeProps) {
  const b = calculateTrustBreakdown(pioneer);
  const radius = compact ? 42 : 58;
  const stroke = compact ? 8 : 10;
  const size = (radius + stroke) * 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(1, b.total / 1000));
  const dashOffset = circumference * (1 - progress);

  const color =
    b.levelKey === 'elder'
      ? '#FBBF24'
      : b.levelKey === 'guardian'
      ? '#22D3EE'
      : b.levelKey === 'trusted'
      ? '#A78BFA'
      : '#94A3B8';

  const rows = [
    { label: tr(language, 'Identitas terverifikasi', 'Identity verified'), value: `+${b.identityVerified}`, tone: 'text-emerald-400' },
    { label: tr(language, 'Transaksi selesai', 'Transactions completed'), value: `+${b.transactionsCompleted}`, tone: 'text-cyan-300' },
    { label: tr(language, 'Kebutuhan terpenuhi', 'Needs fulfilled'), value: `+${b.needsFulfilled}`, tone: 'text-violet-300' },
    { label: tr(language, 'Dukungan komunitas (vouch)', 'Community vouches'), value: `+${b.communityVouches}`, tone: 'text-amber-300' },
    { label: tr(language, 'Usia akun', 'Account age'), value: `+${b.accountAge}`, tone: 'text-slate-200' },
    { label: tr(language, 'Laporan penipuan', 'Scam reports against'), value: b.scamPenalty > 0 ? `-${b.scamPenalty}` : '0', tone: b.scamPenalty > 0 ? 'text-rose-400' : 'text-slate-500' },
  ];

  return (
    <div className={`grid gap-5 ${compact ? 'grid-cols-1' : 'sm:grid-cols-12 sm:items-center'}`}>
      <div className={`flex flex-col items-center ${compact ? '' : 'sm:col-span-5'}`}>
        <div className="relative" style={{ width: size, height: size }}>
          <svg width={size} height={size} className="-rotate-90">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="rgba(148,163,184,0.14)"
              strokeWidth={stroke}
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 650ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`font-mono-tabular font-semibold text-slate-50 ${compact ? 'text-2xl' : 'text-3xl'}`}>
              {b.total}
            </span>
            <span className="text-[10px] font-mono-tabular text-slate-400">/ 1000</span>
          </div>
        </div>
        <p className="mt-2 font-display text-sm font-semibold tracking-wide" style={{ color }}>
          {TRUST_LEVEL_LABELS[b.levelKey][language]}
        </p>
      </div>

      <div className={`space-y-2 ${compact ? '' : 'sm:col-span-7'}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-slate-400">{UI_COPY.trustEngine[language]}</p>
          <span className="font-mono-tabular text-[10px] text-cyan-300/90">
            Source: MIZAN Vault
          </span>
        </div>
        <div className="divide-y divide-slate-800/60">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between py-1.5 text-xs">
              <span className="text-slate-300">{row.label}</span>
              <span className={`font-mono-tabular font-medium ${row.tone}`}>{row.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
