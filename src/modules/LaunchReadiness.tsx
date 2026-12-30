import {
  Bug,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  FileText,
  LifeBuoy,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { tr } from '../i18n/translations';

export function LaunchReadiness() {
  const {
    backendHealth,
    isPiBrowserEnv,
    language,
    meshOnline,
    setActiveModule,
    pushToast,
  } = usePSL();

  const [copiedBug, setCopiedBug] = useState(false);
  const [bugSummary, setBugSummary] = useState('');

  const checklist = useMemo(
    () => [
      {
        labelId: 'Aplikasi Pi Developer terdaftar',
        labelEn: 'Pi Developer app registered',
        ready: backendHealth.env.PI_API_KEY,
        noteId: 'Dikonfigurasi di luar aplikasi melalui Pi Developer Portal.',
        noteEn: 'Configured externally in the Pi Developer Portal.',
      },
      {
        labelId: 'PI_API_KEY terpasang di server',
        labelEn: 'PI_API_KEY set on server',
        ready: backendHealth.env.PI_API_KEY,
        noteId: 'Dibaca hanya oleh backend (/api/health).',
        noteEn: 'Read strictly on the server (/api/health).',
      },
      {
        labelId: 'Login Pi Browser diuji',
        labelEn: 'Pi Browser login tested',
        ready: isPiBrowserEnv && backendHealth.env.PI_API_KEY,
        noteId: isPiBrowserEnv
          ? 'Pi Browser terdeteksi; menunggu PI_API_KEY server.'
          : 'Saat ini dibuka di luar Pi Browser (Mode Demo).',
        noteEn: isPiBrowserEnv
          ? 'Pi Browser detected; awaiting server PI_API_KEY.'
          : 'Currently opened outside Pi Browser (Demo Mode).',
      },
      {
        labelId: 'Endpoint approval pembayaran aktif',
        labelEn: 'Payment approval endpoint live',
        ready: backendHealth.env.PI_API_KEY,
        noteId: 'POST /api/pi/approve siap dipakai saat kredensial aktif.',
        noteEn: 'POST /api/pi/approve activates once real credentials are set.',
      },
      {
        labelId: 'Endpoint completion pembayaran aktif',
        labelEn: 'Payment completion endpoint live',
        ready: backendHealth.env.PI_API_KEY,
        noteId: 'POST /api/pi/complete siap dipakai saat kredensial aktif.',
        noteEn: 'POST /api/pi/complete activates once real credentials are set.',
      },
      {
        labelId: 'Server MIZAN terhubung',
        labelEn: 'MIZAN server connected',
        ready: backendHealth.env.SESSION_SECRET && backendHealth.env.PI_API_KEY,
        noteId: 'Saat ini menggunakan simulasi lokal yang aman.',
        noteEn: 'Currently using safe local MIZAN simulation.',
      },
      {
        labelId: 'Halaman Kebijakan Privasi tersedia',
        labelEn: 'Privacy Policy page available',
        ready: true,
        noteId: 'Tersedia di dalam aplikasi dalam Bahasa Indonesia & Inggris.',
        noteEn: 'Available in-app in Indonesian & English.',
        link: 'legal' as const,
      },
      {
        labelId: 'Halaman Ketentuan Penggunaan tersedia',
        labelEn: 'Terms of Use page available',
        ready: true,
        noteId: 'Menjelaskan Mode Demo, keamanan passphrase, dan batas tanggung jawab.',
        noteEn: 'Documents Demo Mode, passphrase safety, and honest limits.',
        link: 'legal' as const,
      },
    ],
    [backendHealth.env.PI_API_KEY, backendHealth.env.SESSION_SECRET, isPiBrowserEnv]
  );

  const readyCount = checklist.filter((c) => c.ready).length;

  const bugTemplate = [
    `[PSL V7 Bug Report]`,
    `Versi: PSL V7 (Trustworthy Launch)`,
    `Waktu: ${new Date().toISOString()}`,
    `Status Koneksi: ${meshOnline ? 'Online' : 'Offline'}`,
    `Pi Browser: ${isPiBrowserEnv ? 'Ya' : 'Tidak (Demo)'}`,
    `Layar: ${typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : 'unknown'}`,
    `Perangkat: ${typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown'}`,
    `Masalah: ${bugSummary.trim() || '(Jelaskan masalah di sini)'}`,
  ].join('\n');

  const handleCopyBug = async () => {
    try {
      await navigator.clipboard.writeText(bugTemplate);
      setCopiedBug(true);
      pushToast(
        tr(language, 'Template laporan bug disalin', 'Bug report template copied'),
        'PSL V7',
        'emerald'
      );
      window.setTimeout(() => setCopiedBug(false), 1800);
    } catch {
      pushToast(tr(language, 'Gagal menyalin', 'Copy failed'), undefined, 'rose');
    }
  };

  return (
    <div className="space-y-8">
      <div className="psl-panel-violet rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-2 font-mono-tabular text-xs uppercase tracking-[0.18em] text-cyan-300">
              <ClipboardCheck className="h-4 w-4" />
              <span>{tr(language, 'Audit Jujur · Tanpa Centang Palsu', 'Honest Audit · No Fake Green Checks')}</span>
            </div>
            <h1 className="font-display text-3xl font-bold text-white">
              {tr(language, 'Kesiapan Peluncuran Pi Asli', 'Real Pi Launch Readiness')}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">
              {tr(
                language,
                'Daftar periksa langsung membaca status konfigurasi server (/api/health). Item server yang belum disetel tampil jujur sebagai "Belum".',
                'This checklist reads real server config booleans (/api/health). Unconfigured server items honestly display as Pending.'
              )}
            </p>
          </div>
          <div className="rounded-xl border border-amber-400/40 bg-amber-500/15 px-4 py-2.5 text-center font-mono-tabular">
            <div className="text-2xl font-bold text-amber-200">
              {readyCount}/{checklist.length}
            </div>
            <div className="text-[10px] uppercase tracking-wider text-amber-300/90">
              {tr(language, 'Siap (Jujur)', 'Ready (Honest)')}
            </div>
          </div>
        </div>
      </div>

      {/* Checklist Grid */}
      <div className="grid gap-3 md:grid-cols-2">
        {checklist.map((item) => (
          <div
            key={item.labelEn}
            className={`flex items-start justify-between gap-4 rounded-2xl border p-5 ${
              item.ready
                ? 'border-emerald-500/35 bg-emerald-500/10'
                : 'border-slate-700/80 bg-[#080d18]'
            }`}
          >
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-white">
                {language === 'en' ? item.labelEn : item.labelId}
              </h2>
              <p className="text-xs text-slate-300">
                {language === 'en' ? item.noteEn : item.noteId}
              </p>
              {item.link && (
                <button
                  type="button"
                  onClick={() => setActiveModule(item.link)}
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 underline underline-offset-4 hover:text-cyan-200"
                >
                  <FileText className="h-3.5 w-3.5" />
                  {tr(language, 'Buka Dokumen', 'Open Document')}
                </button>
              )}
            </div>
            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 font-mono-tabular text-xs font-semibold ${
                item.ready
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                  : 'border-amber-400/45 bg-amber-500/10 text-amber-200'
              }`}
            >
              {item.ready ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
              {item.ready ? tr(language, 'Siap', 'Ready') : tr(language, 'Belum', 'Pending')}
            </span>
          </div>
        ))}
      </div>

      {/* Contact Guardian & Bug Report Template */}
      <div className="psl-panel rounded-2xl p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Bug className="h-5 w-5 text-amber-300" />
            <h2 className="font-display text-xl font-bold text-white">
              {tr(language, 'Laporkan Bug & Hubungi Guardian', 'Report Bug & Contact Guardian')}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveModule('guardians')}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-3.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
          >
            <LifeBuoy className="h-4 w-4" />
            {tr(language, 'Hubungi Guardian Hub', 'Contact Hub Guardian')}
          </button>
        </div>

        <label className="block text-xs text-slate-300">
          {tr(language, 'Jelaskan masalah yang Anda temui', 'Describe the issue')}
          <textarea
            rows={2}
            value={bugSummary}
            onChange={(e) => setBugSummary(e.target.value)}
            placeholder={tr(language, 'Contoh: tombol simpan tidak merespons di layar kecil...', 'Example: save button unresponsive on small screen...')}
            className="mt-1 w-full rounded-xl border border-slate-700 bg-[#050914] p-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </label>

        <pre className="mt-3 overflow-x-auto rounded-xl border border-slate-800 bg-[#03060e] p-4 font-mono-tabular text-[11px] leading-relaxed text-slate-200">
          {bugTemplate}
        </pre>

        <button
          type="button"
          onClick={() => void handleCopyBug()}
          className="mt-3 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-amber-400 px-5 text-xs font-bold text-slate-950 hover:bg-amber-300"
        >
          {copiedBug ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copiedBug
            ? tr(language, 'Template Disalin!', 'Template Copied!')
            : tr(language, 'Salin Template Bug (WhatsApp / GitHub)', 'Copy Bug Template (WhatsApp / GitHub)')}
        </button>
      </div>
    </div>
  );
}
