import {
  AlertOctagon,
  AlertTriangle,
  BellRing,
  CheckCircle2,
  ClipboardCheck,
  Coins,
  LifeBuoy,
  Loader2,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { SAFETY_GOLDEN_RULES } from '../data/v7SeedData';
import { SCAM_CATEGORY_LABELS, tr } from '../i18n/translations';
import { PiPaymentStatusUpdate, createPiPayment } from '../lib/pi';
import { ScamCategory } from '../types';

type SafetyVerdict = 'Aman' | 'Hati-hati' | 'Berbahaya';

interface CheckResult {
  handle: string;
  verdict: SafetyVerdict;
  trustScore: number;
  accountAgeDays: number;
  scamCount: number;
  reasonsId: string[];
  reasonsEn: string[];
}

export function SafetyCenter() {
  const {
    pioneers,
    scamReports,
    addScamReport,
    submitGuardianCase,
    guardians,
    familyMembers,
    addFamilyMember,
    removeFamilyMember,
    simulateFamilyAlert,
    markReadinessStep,
    nearestHub,
    language,
    pushToast,
    piUser,
  } = usePSL();

  const isPiConnected = Boolean(piUser && piUser.source === 'pi-sdk');

  // Test-Pi User-to-App payment test state
  const [piPayRunning, setPiPayRunning] = useState(false);
  const [piPayState, setPiPayState] = useState<PiPaymentStatusUpdate>({ step: 'idle' });
  const [piPayReached, setPiPayReached] = useState({
    created: false,
    approved: false,
    completed: false,
  });

  // Check Before You Send
  const [checkInput, setCheckInput] = useState('');
  const [checkResult, setCheckResult] = useState<CheckResult | null>(null);

  // Panic Flow state
  const [panicOpen, setPanicOpen] = useState(false);
  const [panicStep, setPanicStep] = useState<1 | 2 | 3 | 4>(1);
  const [panicTarget, setPanicTarget] = useState('');
  const [panicCategory, setPanicCategory] = useState<ScamCategory>('minta_passphrase');
  const [panicNote, setPanicNote] = useState('');
  const [panicReportId, setPanicReportId] = useState<string | null>(null);
  const [panicChecklist, setPanicChecklist] = useState({
    stoppedTransfer: false,
    savedScreenshot: false,
    blockedSender: false,
    toldFamily: false,
  });

  // Family Protection form
  const [famHandle, setFamHandle] = useState('');
  const [famName, setFamName] = useState('');
  const [famHub, setFamHub] = useState(nearestHub || 'Luragung');

  const evaluateRecipient = (rawInput: string) => {
    const cleaned = rawInput.trim().toLowerCase();
    if (!cleaned) return;
    const normalized = cleaned.startsWith('@') ? cleaned : `@${cleaned}`;

    const matchedPioneer = pioneers.find(
      (p) =>
        p.handle.toLowerCase() === normalized ||
        p.name.toLowerCase().includes(cleaned)
    );
    const matchingReports = scamReports.filter((r) =>
      r.targetHandle.toLowerCase().includes(cleaned.replace(/^@/, ''))
    );

    const suspiciousKeywords = /bonus|dobel|double|gratis|free|giveaway|admin_pi|support_pi|unlock|seed|passphrase|cepat|kilat/;
    const hasRiskyKeyword = suspiciousKeywords.test(cleaned);

    let trustScore = matchedPioneer?.trustScore ?? (hasRiskyKeyword ? 140 : 410);
    const scamCount = (matchedPioneer?.scamReportsAgainst ?? 0) + matchingReports.length;
    const accountAgeDays = matchedPioneer
      ? Math.max(
          45,
          Math.floor((Date.now() - new Date(matchedPioneer.joinedDate).getTime()) / 86400000)
        )
      : hasRiskyKeyword
      ? 3
      : 28;

    let verdict: SafetyVerdict = 'Hati-hati';
    const reasonsId: string[] = [];
    const reasonsEn: string[] = [];

    if (scamCount >= 1 || hasRiskyKeyword || trustScore < 350) {
      verdict = 'Berbahaya';
      trustScore = Math.min(trustScore, 260);
      if (scamCount >= 1) {
        reasonsId.push(`Ditemukan ${scamCount} laporan penipuan terkait akun ini.`);
        reasonsEn.push(`Found ${scamCount} scam report(s) linked to this account.`);
      }
      if (hasRiskyKeyword) {
        reasonsId.push('Nama akun menyerupai pola tiruan/penipuan (bonus/admin/passphrase).');
        reasonsEn.push('Handle matches common impersonation or phishing patterns.');
      }
      reasonsId.push('Jangan kirim Pi dan jangan bagikan 24 kata passphrase.');
      reasonsEn.push('Do not transfer Pi or share your 24-word passphrase.');
    } else if (matchedPioneer && matchedPioneer.trustScore >= 650 && scamCount === 0) {
      verdict = 'Aman';
      reasonsId.push(`Akun terverifikasi di jaringan MIZAN (${matchedPioneer.location}).`);
      reasonsEn.push(`Verified account inside MIZAN network (${matchedPioneer.location}).`);
      reasonsId.push(`${matchedPioneer.tradesCompleted} transaksi selesai tanpa laporan penipuan.`);
      reasonsEn.push(`${matchedPioneer.tradesCompleted} completed trades with zero scam reports.`);
    } else {
      verdict = 'Hati-hati';
      reasonsId.push('Akun belum memiliki riwayat transaksi panjang atau belum terverifikasi penuh.');
      reasonsEn.push('Account has limited history or is not yet fully verified.');
      reasonsId.push('Mulai dari nominal kecil dan konfirmasi langsung bila ragu.');
      reasonsEn.push('Start with a small amount or confirm directly with a hub Guardian.');
    }

    setCheckResult({
      handle: matchedPioneer?.handle ?? normalized,
      verdict,
      trustScore,
      accountAgeDays,
      scamCount,
      reasonsId,
      reasonsEn,
    });
    markReadinessStep('triedScamChecker');
  };

  const handleCheckSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    evaluateRecipient(checkInput);
  };

  const openPanicFlow = () => {
    setPanicOpen(true);
    setPanicStep(1);
    setPanicReportId(null);
    setPanicTarget(checkResult?.verdict === 'Berbahaya' ? checkResult.handle : '');
    setPanicNote('');
  };

  const submitPanicReport = (e: React.FormEvent) => {
    e.preventDefault();
    const target = panicTarget.trim() || '@akun_mencurigakan';
    const desc =
      panicNote.trim() ||
      'Laporan cepat dari Alur Bantuan Tenang Pusat Keamanan PSL V7.';
    addScamReport(target, panicCategory, desc);
    const createdCase = submitGuardianCase({
      issueType: 'Scam / Fraud',
      targetHandle: target.startsWith('@') ? target : `@${target}`,
      description: desc,
      assignedGuardianId: guardians[0]?.id,
    });
    const rId = `MZN-PANIC-${createdCase.id.slice(-5).toUpperCase()}`;
    setPanicReportId(rId);
    setPanicStep(4);
  };

  const handleAddFamily = (e: React.FormEvent) => {
    e.preventDefault();
    if (!famHandle.trim()) return;
    addFamilyMember(famHandle, famName, famHub);
    setFamHandle('');
    setFamName('');
  };

  const activeAlertsCount = useMemo(
    () => familyMembers.reduce((sum, m) => sum + m.alertsCount, 0),
    [familyMembers]
  );

  const handleTestPiPayment = async () => {
    if (piPayRunning || !isPiConnected) return;
    setPiPayRunning(true);
    setPiPayState({ step: 'creating' });
    setPiPayReached({ created: false, approved: false, completed: false });

    try {
      const result = await createPiPayment(
        0.01,
        'Uji Pembayaran Pi Testnet PSL V7',
        { source: 'psl-v7-safety-center', purpose: 'testnet-smoke-test' },
        (update) => {
          setPiPayState(update);
          if (update.step === 'created') {
            setPiPayReached((prev) => ({ ...prev, created: true }));
          } else if (update.step === 'approved') {
            setPiPayReached((prev) => ({ ...prev, created: true, approved: true }));
          } else if (update.step === 'completed') {
            setPiPayReached({ created: true, approved: true, completed: true });
          }
        }
      );

      if (result.ok) {
        pushToast(
          tr(language, 'Uji pembayaran Test-Pi selesai', 'Test-Pi payment completed'),
          result.txid ? `TXID: ${result.txid.slice(0, 12)}...` : undefined,
          'emerald'
        );
      } else if (result.step === 'cancelled') {
        pushToast(
          tr(language, 'Pembayaran dibatalkan', 'Payment cancelled'),
          result.error,
          'gold'
        );
      } else if (result.error) {
        pushToast(
          tr(language, 'Uji pembayaran gagal', 'Payment test failed'),
          result.error,
          'rose'
        );
      }
    } finally {
      setPiPayRunning(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header + Panic Trigger */}
      <section className="psl-panel-cyan rounded-2xl border border-rose-500/35 p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-cyan-200">
              <Shield className="h-3.5 w-3.5" />
              <span>{tr(language, 'Pusat Keamanan · PSL V7', 'Safety Center · PSL V7')}</span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-wide text-white sm:text-4xl">
              {tr(language, 'Lindungi Diri & Keluarga Sebelum Bertransaksi', 'Protect Yourself & Family Before Every Trade')}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
              {tr(
                language,
                'Panduan tenang, jelas, dan jujur untuk Pionir, pemilik warung, dan lansia. Tidak ada yang perlu merasa malu jika hampir tertipu.',
                'Calm, plain-language safety guidance for Pioneers, shop owners, and elders. You are never alone if something feels suspicious.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={openPanicFlow}
            className="inline-flex min-h-[56px] shrink-0 items-center justify-center gap-2.5 rounded-xl border border-rose-300/60 bg-rose-600 px-6 py-3 text-sm font-bold text-white shadow-[0_0_28px_-8px_rgba(244,63,94,0.85)] transition hover:bg-rose-500 sm:text-base"
          >
            <AlertOctagon className="h-5 w-5 shrink-0" />
            <span>{tr(language, 'Saya Kena Tipu / Hampir Kena Tipu', 'I Was Scammed / Almost Scammed')}</span>
          </button>
        </div>
        <p className="mt-4 border-t border-white/10 pt-3 text-xs text-amber-200/90">
          {tr(
            language,
            'Catatan jujur: PSL & MIZAN membantu mendokumentasikan laporan dan memperingatkan komunitas, namun tidak dapat menjamin pengembalian Pi yang sudah terlanjur terkirim.',
            'Honest notice: PSL & MIZAN help document reports and warn the community, but cannot guarantee recovery of Pi already sent.'
          )}
        </p>
      </section>

      {/* Check Before You Send */}
      <section className="psl-panel-violet rounded-2xl p-6 sm:p-8">
        <div className="mb-4 flex items-center gap-2.5">
          <Search className="h-5 w-5 text-cyan-300" />
          <h2 className="font-display text-2xl font-bold text-white">
            {tr(language, 'Cek Sebelum Kirim', 'Check Before You Send')}
          </h2>
        </div>
        <p className="mb-4 text-sm text-slate-300">
          {tr(
            language,
            'Tempel username atau label dompet tujuan untuk melihat skor kepercayaan, umur akun (simulasi), dan riwayat laporan penipuan.',
            'Paste a recipient username or wallet label to check trust score, simulated account age, and scam reports.'
          )}
        </p>
        <form onSubmit={handleCheckSubmit} className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={checkInput}
            onChange={(e) => setCheckInput(e.target.value)}
            placeholder={tr(language, 'Contoh: @warung.berkah atau @pi_bonus_kilat', 'Example: @warung.berkah or @pi_bonus_kilat')}
            className="min-h-[48px] flex-1 rounded-xl border border-slate-700 bg-[#050914] px-4 text-base text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-cyan-400 px-6 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
          >
            <ShieldCheck className="h-4 w-4" />
            {tr(language, 'Periksa Sekarang', 'Check Now')}
          </button>
        </form>

        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="text-slate-400">{tr(language, 'Coba cepat:', 'Quick test:')}</span>
          {['@deden.luragung', '@warung.berkah', '@pi_bonus_kilat'].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setCheckInput(sample);
                evaluateRecipient(sample);
              }}
              className="rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1 font-mono-tabular text-slate-200 hover:border-cyan-400/60 hover:text-cyan-200"
            >
              {sample}
            </button>
          ))}
        </div>

        {checkResult && (
          <div
            className={`mt-5 rounded-2xl border p-5 ${
              checkResult.verdict === 'Aman'
                ? 'border-emerald-400/60 bg-emerald-500/10 text-emerald-50'
                : checkResult.verdict === 'Berbahaya'
                ? 'border-rose-400/70 bg-rose-500/15 text-rose-50'
                : 'border-amber-400/60 bg-amber-500/10 text-amber-50'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {checkResult.verdict === 'Aman' ? (
                  <CheckCircle2 className="h-6 w-6 text-emerald-300" />
                ) : checkResult.verdict === 'Berbahaya' ? (
                  <ShieldAlert className="h-6 w-6 text-rose-300" />
                ) : (
                  <AlertTriangle className="h-6 w-6 text-amber-300" />
                )}
                <div>
                  <p className="font-mono-tabular text-xs opacity-80">{checkResult.handle}</p>
                  <p className="font-display text-2xl font-bold">{checkResult.verdict}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center font-mono-tabular text-xs">
                <div className="rounded-lg border border-white/15 bg-black/30 px-3 py-2">
                  <div className="text-base font-bold">{checkResult.trustScore}</div>
                  <div className="opacity-75">Trust (Demo)</div>
                </div>
                <div className="rounded-lg border border-white/15 bg-black/30 px-3 py-2">
                  <div className="text-base font-bold">{checkResult.accountAgeDays}h</div>
                  <div className="opacity-75">{tr(language, 'Umur Akun', 'Age (Sim)')}</div>
                </div>
                <div className="rounded-lg border border-white/15 bg-black/30 px-3 py-2">
                  <div className="text-base font-bold">{checkResult.scamCount}</div>
                  <div className="opacity-75">{tr(language, 'Laporan', 'Reports')}</div>
                </div>
              </div>
            </div>
            <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">
              {(language === 'en' ? checkResult.reasonsEn : checkResult.reasonsId).map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
            {checkResult.verdict === 'Berbahaya' && (
              <button
                type="button"
                onClick={openPanicFlow}
                className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-rose-600 px-4 text-xs font-bold text-white hover:bg-rose-500"
              >
                <AlertOctagon className="h-4 w-4" />
                {tr(language, 'Laporkan Akun Ini ke MIZAN', 'Report This Account to MIZAN')}
              </button>
            )}
          </div>
        )}
      </section>

      {/* Golden Rules in Large Readable Text (Indonesian First) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono-tabular text-xs uppercase tracking-[0.18em] text-amber-300">
              {tr(language, 'Aturan Emas Keselamatan', 'Golden Safety Rules')}
            </p>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              {tr(language, '4 Aturan Sederhana yang Wajib Diingat', '4 Simple Rules to Remember')}
            </h2>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {SAFETY_GOLDEN_RULES.map((rule, idx) => (
            <div key={rule.id} className="psl-panel rounded-2xl border border-amber-400/30 p-6">
              <div className="mb-2 flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 font-mono-tabular text-sm font-bold text-amber-300">
                  0{idx + 1}
                </span>
                <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                  {language === 'en' ? rule.titleEn : rule.titleId}
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
                {language === 'en' ? rule.bodyEn : rule.bodyId}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Family Protection Mode */}
      <section className="psl-panel rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-violet-300" />
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                {tr(language, 'Mode Perlindungan Keluarga (Simulasi)', 'Family Protection Mode (Simulated)')}
              </h2>
              <p className="text-xs text-slate-300">
                {tr(
                  language,
                  'Tambahkan akun orang tua atau keluarga agar Anda mendapat peringatan simulasi bila ada tawaran mencurigakan.',
                  'Add family accounts to receive simulated alerts if they encounter a suspicious offer.'
                )}
              </p>
            </div>
          </div>
          <span className="rounded-lg border border-violet-400/40 bg-violet-500/15 px-3 py-1 font-mono-tabular text-xs text-violet-200">
            {activeAlertsCount} {tr(language, 'peringatan simulasi', 'simulated alerts')}
          </span>
        </div>

        <form onSubmit={handleAddFamily} className="mt-5 grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            value={famHandle}
            onChange={(e) => setFamHandle(e.target.value)}
            placeholder="@username keluarga"
            className="min-h-[42px] rounded-xl border border-slate-700 bg-[#050914] px-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            required
          />
          <input
            type="text"
            value={famName}
            onChange={(e) => setFamName(e.target.value)}
            placeholder={tr(language, 'Nama panggilan (mis. Ibu)', 'Display name (e.g. Mom)')}
            className="min-h-[42px] rounded-xl border border-slate-700 bg-[#050914] px-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          <input
            type="text"
            value={famHub}
            onChange={(e) => setFamHub(e.target.value)}
            placeholder="Hub"
            className="min-h-[42px] rounded-xl border border-slate-700 bg-[#050914] px-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 text-sm font-semibold text-white hover:bg-violet-500"
          >
            <UserPlus className="h-4 w-4" />
            {tr(language, 'Tambah Anggota', 'Add Member')}
          </button>
        </form>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {familyMembers.length === 0 ? (
            <div className="col-span-full rounded-xl border border-dashed border-slate-700 p-6 text-center text-sm text-slate-400">
              {tr(
                language,
                'Belum ada anggota keluarga terdaftar. Tambahkan username di atas untuk mulai simulasi perlindungan.',
                'No family members added yet. Add a handle above to simulate protection.'
              )}
            </div>
          ) : (
            familyMembers.map((m) => (
              <div key={m.id} className="rounded-xl border border-white/10 bg-[#050914]/80 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-base font-bold text-white">{m.name}</p>
                    <p className="font-mono-tabular text-xs text-cyan-300">
                      {m.username} · {m.hub}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFamilyMember(m.id)}
                    aria-label={tr(language, 'Hapus anggota', 'Remove member')}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {m.lastAlertId && (
                  <p className="mt-2.5 rounded-lg border border-rose-500/35 bg-rose-500/10 p-2.5 text-xs text-rose-200">
                    {language === 'en' ? m.lastAlertEn : m.lastAlertId}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => simulateFamilyAlert(m.id)}
                  className="mt-3 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
                >
                  <BellRing className="h-3.5 w-3.5" />
                  {tr(language, 'Simulasi Peringatan Tawaran Mencurigakan', 'Simulate Suspicious Offer Alert')}
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Pi Testnet User-to-App Payment Test Card */}
      <section className="psl-panel-cyan rounded-2xl border border-amber-400/35 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <Coins className="h-5 w-5 text-amber-300" />
              <h2 className="font-display text-2xl font-bold text-white">
                Uji Pembayaran Pi (Testnet)
              </h2>
            </div>
            <p className="text-sm font-medium text-amber-200/95">
              Test-Pi tidak bernilai uang. Ini uji jalur pembayaran resmi Pi.
            </p>
          </div>
          {isPiConnected && (
            <button
              type="button"
              onClick={() => void handleTestPiPayment()}
              disabled={piPayRunning}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 text-sm font-bold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {piPayRunning ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Coins className="h-4 w-4" />
              )}
              <span>{piPayRunning ? 'Memproses...' : 'Bayar 0.01 Test-Pi'}</span>
            </button>
          )}
        </div>

        {!isPiConnected && (
          <div className="mt-4 rounded-xl border border-slate-700 bg-[#050914]/80 p-4 text-sm text-slate-300">
            {tr(
              language,
              'Tombol pembayaran hanya muncul saat Anda terhubung ke Pi. Klik "Masuk dengan Pi" di menu sidebar (dalam Pi Browser) untuk menguji jalur pembayaran resmi.',
              'The payment button only appears when signed in with Pi. Click "Masuk dengan Pi" in the sidebar (inside Pi Browser) to test the official payment flow.'
            )}
          </div>
        )}

        {/* Live 3-Step Payment Tracker */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            { key: 'created', label: 'Dibuat', done: piPayReached.created, active: piPayState.step === 'creating' },
            { key: 'approved', label: 'Disetujui server', done: piPayReached.approved, active: piPayState.step === 'created' },
            { key: 'completed', label: 'Selesai di blockchain', done: piPayReached.completed, active: piPayState.step === 'approved' },
          ].map((s, idx) => (
            <div
              key={s.key}
              className={`flex items-center gap-3 rounded-xl border p-3.5 text-sm transition ${
                s.done
                  ? 'border-emerald-400/55 bg-emerald-500/15 text-emerald-100'
                  : s.active
                  ? 'border-cyan-400/55 bg-cyan-500/15 text-cyan-100'
                  : 'border-white/10 bg-[#050914]/70 text-slate-400'
              }`}
            >
              {s.done ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
              ) : s.active ? (
                <Loader2 className="h-5 w-5 shrink-0 animate-spin text-cyan-300" />
              ) : (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-slate-600 font-mono-tabular text-[11px]">
                  {idx + 1}
                </span>
              )}
              <span className="font-semibold">{s.label}</span>
            </div>
          ))}
        </div>

        {(piPayState.paymentId || piPayState.txid) && (
          <div className="mt-4 grid gap-2 rounded-xl border border-white/10 bg-[#050914]/85 p-4 font-mono-tabular text-xs sm:grid-cols-2">
            <div>
              <span className="text-slate-400">paymentId:</span>{' '}
              <span className="break-all text-cyan-200">{piPayState.paymentId ?? '-'}</span>
            </div>
            <div>
              <span className="text-slate-400">txid:</span>{' '}
              <span className="break-all text-emerald-200">{piPayState.txid ?? '-'}</span>
            </div>
          </div>
        )}

        {piPayState.step === 'completed' && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/15 p-3.5 text-sm font-medium text-emerald-100">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
            <span>Pembayaran 0.01 Test-Pi berhasil diselesaikan di blockchain Testnet.</span>
          </div>
        )}

        {(piPayState.step === 'cancelled' || piPayState.step === 'error') && piPayState.error && (
          <div
            role="alert"
            className={`mt-4 flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
              piPayState.step === 'cancelled'
                ? 'border-amber-400/50 bg-amber-500/15 text-amber-100'
                : 'border-rose-400/55 bg-rose-500/15 text-rose-100'
            }`}
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{piPayState.error}</span>
          </div>
        )}
      </section>

      {/* Calm Panic Flow Modal */}
      {panicOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={tr(language, 'Bantuan Tenang Penipuan', 'Calm Scam Help Flow')}
        >
          <div className="w-full max-w-xl rounded-2xl border border-rose-400/50 bg-[#080c16] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <p className="font-mono-tabular text-xs uppercase tracking-widest text-rose-300">
                  {tr(language, `Langkah ${panicStep} dari 4 · Tetap Tenang`, `Step ${panicStep} of 4 · Stay Calm`)}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-white">
                  {tr(language, 'Panduan Jika Anda Kena / Hampir Kena Tipu', 'Step-by-Step Help')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPanicOpen(false)}
                aria-label={tr(language, 'Tutup', 'Close')}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {panicStep === 1 && (
              <div className="mt-5 space-y-4 text-sm text-slate-200">
                <p className="text-base font-medium text-white">
                  {tr(
                    language,
                    'Tarik napas pelan. Ini bukan salah Anda. Hal pertama yang terpenting adalah menghentikan komunikasi dan transfer.',
                    'Take a slow breath. This is not your fault. First, stop any further transfer or chat right away.'
                  )}
                </p>
                <div className="space-y-2 rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-amber-100">
                  <p>1. Jangan kirim Pi tambahan dengan alasan "biaya pembukaan" atau "verifikasi".</p>
                  <p>2. Jangan pernah menuliskan 24 kata passphrase di mana pun.</p>
                  <p>3. Jika sempat membuka tautan aneh, tutup tab dan matikan koneksi sebentar.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPanicStep(2)}
                  className="min-h-[46px] w-full rounded-xl bg-cyan-400 text-sm font-bold text-slate-950 hover:bg-cyan-300"
                >
                  {tr(language, 'Saya Sudah Berhenti · Lanjut', 'I Have Stopped · Next')}
                </button>
              </div>
            )}

            {panicStep === 2 && (
              <div className="mt-5 space-y-4 text-sm text-slate-200">
                <p className="text-base font-medium text-white">
                  {tr(
                    language,
                    'Simpan bukti agar Guardian hub bisa membantu memperingatkan warga lain.',
                    'Keep evidence so your hub Guardian can warn others safely.'
                  )}
                </p>
                <div className="space-y-2.5">
                  {[
                    ['savedScreenshot', 'Ambil tangkapan layar percakapan & username pengirim'],
                    ['stoppedTransfer', 'Catat waktu kejadian & nominal (jika sempat terkirim)'],
                    ['blockedSender', 'Blokir nomor atau akun pelaku di aplikasi chat Anda'],
                    ['toldFamily', 'Beri tahu keluarga atau teman dekat agar tidak ikut tertipu'],
                  ].map(([key, label]) => (
                    <label
                      key={key}
                      className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-black/30 p-3"
                    >
                      <input
                        type="checkbox"
                        checked={panicChecklist[key as keyof typeof panicChecklist]}
                        onChange={(e) =>
                          setPanicChecklist((prev) => ({
                            ...prev,
                            [key]: e.target.checked,
                          }))
                        }
                        className="mt-1 h-4 w-4 accent-cyan-400"
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPanicStep(1)}
                    className="min-h-[46px] rounded-xl border border-slate-700 px-4 text-sm text-slate-200"
                  >
                    {tr(language, 'Kembali', 'Back')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPanicStep(3)}
                    className="min-h-[46px] flex-1 rounded-xl bg-cyan-400 text-sm font-bold text-slate-950 hover:bg-cyan-300"
                  >
                    {tr(language, 'Lanjut Laporkan ke MIZAN', 'Next: Report to MIZAN')}
                  </button>
                </div>
              </div>
            )}

            {panicStep === 3 && (
              <form onSubmit={submitPanicReport} className="mt-5 space-y-4 text-sm">
                <label className="block text-slate-200">
                  {tr(language, 'Username / Label Pelaku', 'Sender Handle / Label')}
                  <input
                    type="text"
                    required
                    value={panicTarget}
                    onChange={(e) => setPanicTarget(e.target.value)}
                    placeholder="@akun_penipu"
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-700 bg-[#050914] px-3 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </label>
                <label className="block text-slate-200">
                  {tr(language, 'Kategori Penipuan MIZAN', 'MIZAN Category')}
                  <select
                    value={panicCategory}
                    onChange={(e) => setPanicCategory(e.target.value as ScamCategory)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-700 bg-[#050914] px-3 text-white focus:border-cyan-400 focus:outline-none"
                  >
                    {(Object.keys(SCAM_CATEGORY_LABELS) as ScamCategory[]).map((cat) => (
                      <option key={cat} value={cat}>
                        {language === 'en' ? SCAM_CATEGORY_LABELS[cat].en : SCAM_CATEGORY_LABELS[cat].id}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-slate-200">
                  {tr(language, 'Kronologi Singkat', 'Short Summary')}
                  <textarea
                    rows={3}
                    value={panicNote}
                    onChange={(e) => setPanicNote(e.target.value)}
                    placeholder={tr(
                      language,
                      'Ceritakan dengan tenang apa yang terjadi...',
                      'Calmly describe what happened...'
                    )}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#050914] p-3 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPanicStep(2)}
                    className="min-h-[46px] rounded-xl border border-slate-700 px-4 text-sm text-slate-200"
                  >
                    {tr(language, 'Kembali', 'Back')}
                  </button>
                  <button
                    type="submit"
                    className="min-h-[46px] flex-1 rounded-xl bg-rose-600 text-sm font-bold text-white hover:bg-rose-500"
                  >
                    {tr(language, 'Kirim Laporan & Beri Tahu Guardian', 'Submit Report & Alert Guardian')}
                  </button>
                </div>
              </form>
            )}

            {panicStep === 4 && (
              <div className="mt-5 space-y-4 text-sm text-slate-200">
                <div className="rounded-xl border border-emerald-400/50 bg-emerald-500/15 p-4 text-emerald-100">
                  <div className="flex items-center gap-2 font-bold">
                    <ClipboardCheck className="h-5 w-5 text-emerald-300" />
                    <span>{tr(language, 'Laporan Tersimpan & Guardian Diberi Tahu', 'Report Saved & Guardian Alerted')}</span>
                  </div>
                  <p className="mt-2 font-mono-tabular text-base font-bold text-white">
                    ID Laporan: {panicReportId}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/30 p-4 text-xs leading-relaxed text-slate-300">
                  <p className="font-semibold text-white">
                    {tr(language, 'Langkah berikutnya:', 'What to do next:')}
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-4">
                    <li>Simpan ID laporan ini untuk ditunjukkan kepada Guardian hub Anda.</li>
                    <li>Jika passphrase Anda sempat dimasukkan ke tautan palsu, segera buat dompet baru resmi di Pi Browser dan jangan gunakan dompet lama lagi.</li>
                    <li>PSL tidak dapat menjamin pengembalian Pi yang sudah terlanjur terkirim.</li>
                  </ul>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(`ID Laporan MIZAN: ${panicReportId} | Target: ${panicTarget}`);
                        pushToast(tr(language, 'ID Laporan disalin', 'Report ID copied'), panicReportId ?? '', 'emerald');
                      } catch {
                        // ignore
                      }
                    }}
                    className="min-h-[44px] flex-1 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-4 font-semibold text-cyan-200"
                  >
                    {tr(language, 'Salin ID Laporan', 'Copy Report ID')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPanicOpen(false)}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 font-semibold text-white"
                  >
                    <LifeBuoy className="h-4 w-4" />
                    {tr(language, 'Selesai', 'Done')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
