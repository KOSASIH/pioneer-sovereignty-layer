import {
  Award,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileJson,
  Globe2,
  Share2,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { TrustGauge } from '../components/TrustGauge';
import { calculateTrustBreakdown, usePSL } from '../context/PSLContext';
import { PASSPORT_STAMPS } from '../data/seedData';
import { TRUST_LEVEL_LABELS, pickCopy, pickTxStatusLabel, tr } from '../i18n/translations';
import {
  buildPortableCredential,
  verifyPortableCredential,
} from '../services/protocolService';
import { PortableIdentityCredential } from '../types';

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
    logIdentityAction,
    pushToast,
  } = usePSL();
  const pioneer = pioneers.find((p) => p.id === selectedPioneerId) ?? pioneers[0];
  const breakdown = calculateTrustBreakdown(pioneer);
  const levelLabel = TRUST_LEVEL_LABELS[breakdown.levelKey].en;

  const [copiedJson, setCopiedJson] = useState(false);
  const [importInput, setImportInput] = useState('');
  const [verifyResult, setVerifyResult] = useState<{
    valid: boolean;
    reasonId: string;
    reasonEn: string;
    credential?: PortableIdentityCredential;
  } | null>(null);

  const exportedCredential = useMemo(
    () => buildPortableCredential(pioneer, levelLabel),
    [pioneer, levelLabel]
  );
  const exportedJson = useMemo(
    () => JSON.stringify(exportedCredential, null, 2),
    [exportedCredential]
  );

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportedJson);
      setCopiedJson(true);
      logIdentityAction('export', `${pioneer.handle} (copied JSON)`);
      pushToast(
        tr(language, 'Kredensial identitas disalin', 'Identity credential copied'),
        pioneer.handle,
        'emerald'
      );
      window.setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      pushToast(tr(language, 'Gagal menyalin JSON', 'Copy failed'), undefined, 'rose');
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([exportedJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `psl-v6-identity-${pioneer.handle.replace(/[^a-z0-9]/gi, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    logIdentityAction('export', `${pioneer.handle} (downloaded .json)`);
    pushToast(
      tr(language, 'File identitas .json diunduh', 'Identity .json downloaded'),
      pioneer.handle,
      'cyan'
    );
  };

  const handleVerifyImport = () => {
    const raw = importInput.trim();
    if (!raw) {
      pushToast(
        tr(language, 'Tempelkan JSON identitas terlebih dahulu', 'Paste an identity JSON first'),
        undefined,
        'rose'
      );
      return;
    }
    const verdict = verifyPortableCredential(raw);
    setVerifyResult(verdict);
    logIdentityAction(
      'import',
      verdict.valid
        ? `Verified ${verdict.credential?.username ?? 'credential'}`
        : 'Invalid credential rejected'
    );
    pushToast(
      verdict.valid
        ? tr(language, 'Tanda tangan demo VALID', 'Demo signature VALID')
        : tr(language, 'Kredensial tidak valid', 'Credential invalid'),
      verdict.credential?.username,
      verdict.valid ? 'emerald' : 'rose'
    );
  };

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

      {/* V6 Portable Identity Export & Import */}
      <div className="psl-panel-violet rounded-2xl p-6">
        <div className="flex flex-col gap-2 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-cyan-300">
              <FileJson className="h-3.5 w-3.5" />
              <span>{tr(language, 'Identitas Portabel PSL V7', 'PSL V7 Portable Identity')}</span>
            </div>
            <h3 className="mt-1 font-display text-xl font-semibold text-slate-50">
              {tr(language, 'Ekspor & Verifikasi Kredensial JSON', 'Export & Verify JSON Credential')}
            </h3>
          </div>
          <span className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 font-mono-tabular text-[11px] text-amber-200">
            {tr(language, 'Tanda Tangan Demo (Edukasi)', 'Demo Signature (Educational)')}
          </span>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-300">
          {tr(
            language,
            'Kredensial ini memuat username, skor trust, lencana, hub, tanggal terbit, dan hash tanda tangan demo deterministik di browser. Pada produksi nyata, penandatanganan dilakukan di server menggunakan SESSION_SECRET.',
            'This credential contains username, trust score, badges, hub, issued date, and a deterministic browser demo signature hash. Production signing uses SESSION_SECRET on the server.'
          )}
        </p>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          {/* Export */}
          <div className="flex flex-col space-y-3 rounded-xl border border-white/10 bg-[#050914]/80 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-xs font-semibold text-violet-300">
                {tr(language, 'Ekspor Identitas', 'Export Identity')} · {pioneer.handle}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyJson()}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/20"
                >
                  {copiedJson ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedJson ? tr(language, 'Disalin', 'Copied') : tr(language, 'Salin JSON', 'Copy JSON')}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-violet-600 px-2.5 text-[11px] font-semibold text-white hover:bg-violet-500"
                >
                  <Download className="h-3.5 w-3.5" />
                  .json
                </button>
              </div>
            </div>
            <pre className="max-h-56 overflow-auto rounded-lg border border-slate-800/80 bg-[#02050d] p-3 font-mono-tabular text-[11px] leading-relaxed text-cyan-100">
              {exportedJson}
            </pre>
          </div>

          {/* Import & Verify */}
          <div className="flex flex-col space-y-3 rounded-xl border border-white/10 bg-[#050914]/80 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-xs font-semibold text-amber-300">
                {tr(language, 'Impor & Verifikasi Kredensial', 'Import & Verify Credential')}
              </span>
              <button
                type="button"
                onClick={() => setImportInput(exportedJson)}
                className="text-[11px] font-medium text-slate-400 underline decoration-slate-600 underline-offset-2 hover:text-cyan-300"
              >
                {tr(language, 'Isi dengan JSON saya', 'Load my JSON')}
              </button>
            </div>
            <textarea
              value={importInput}
              onChange={(e) => setImportInput(e.target.value)}
              rows={7}
              placeholder={tr(
                language,
                'Tempel JSON kredensial psl-v6-identity di sini...',
                'Paste psl-v6-identity credential JSON here...'
              )}
              className="w-full flex-1 rounded-lg border border-slate-800 bg-[#02050d] p-3 font-mono-tabular text-[11px] text-slate-100 placeholder-slate-600 focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleVerifyImport}
              className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
            >
              <Upload className="h-3.5 w-3.5" />
              {tr(language, 'Verifikasi Format & Tanda Tangan Demo', 'Verify Format & Demo Signature')}
            </button>

            {verifyResult && (
              <div
                className={`rounded-lg border p-3 text-xs ${
                  verifyResult.valid
                    ? 'border-emerald-500/45 bg-emerald-500/10 text-emerald-100'
                    : 'border-rose-500/45 bg-rose-500/10 text-rose-100'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold">
                  {verifyResult.valid ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 text-rose-300" />
                  )}
                  <span>
                    {verifyResult.valid
                      ? tr(language, 'VALID', 'VALID')
                      : tr(language, 'TIDAK VALID', 'INVALID')}
                  </span>
                </div>
                <p className="mt-1 opacity-90">
                  {language === 'id' ? verifyResult.reasonId : verifyResult.reasonEn}
                </p>
                {verifyResult.credential && (
                  <div className="mt-2 grid grid-cols-2 gap-1 border-t border-white/10 pt-2 font-mono-tabular text-[11px] text-slate-200">
                    <span>User: {verifyResult.credential.username}</span>
                    <span>Trust: {verifyResult.credential.trustScore}</span>
                    <span>Hub: {verifyResult.credential.hub}</span>
                    <span>Issued: {verifyResult.credential.issuedAt}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
