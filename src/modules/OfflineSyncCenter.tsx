import {
  CheckCircle2,
  Clock,
  CloudOff,
  RefreshCw,
  ShieldCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { tr } from '../i18n/translations';

export function OfflineSyncCenter() {
  const {
    meshOnline,
    toggleMeshOnline,
    queuedCount,
    scamReports,
    walletTxs,
    lastSyncAt,
    isSyncingQueue,
    syncMeshQueue,
    language,
  } = usePSL();

  const [progressPct, setProgressPct] = useState(0);

  const pendingReports = scamReports.filter((r) => r.vaultSyncStatus === 'queued').length;
  const pendingPayments = walletTxs.filter((t) => t.status === 'offline-queued' || t.status === 'pending').length;

  const handleSyncNow = () => {
    if (!meshOnline) {
      toggleMeshOnline();
    }
    setProgressPct(25);
    syncMeshQueue();
    window.setTimeout(() => setProgressPct(65), 250);
    window.setTimeout(() => setProgressPct(100), 650);
    window.setTimeout(() => setProgressPct(0), 1600);
  };

  const worksOffline = [
    {
      labelId: 'Antrian transaksi Mesh lokal',
      labelEn: 'Local Mesh transaction queue',
      ready: true,
    },
    {
      labelId: 'Paspor Reputasi & QR identitas',
      labelEn: 'Reputation Passport & identity QR',
      ready: true,
    },
    {
      labelId: 'Aturan emas & Cek Sebelum Kirim (data lokal)',
      labelEn: 'Golden rules & local Scam Checker',
      ready: true,
    },
    {
      labelId: 'Daftar warung & produk tersimpan',
      labelEn: 'Cached shops & product directory',
      ready: true,
    },
  ];

  const needsInternet = [
    {
      labelId: 'Sinkronisasi antar hub lintas kota',
      labelEn: 'Cross-hub federation sync',
      online: meshOnline,
    },
    {
      labelId: 'Harga Oracle langsung dari warung lain',
      labelEn: 'Live Oracle price updates',
      online: meshOnline,
    },
    {
      labelId: 'Penyelesaian pembayaran Pi asli (Real Mode)',
      labelEn: 'Real Pi payment settlement',
      online: meshOnline,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="psl-panel-cyan rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-mono-tabular text-xs uppercase tracking-[0.2em] text-cyan-300">
              {tr(language, 'Kejujuran Offline & Sinkronisasi · PSL V7', 'Offline Honesty & Sync · PSL V7')}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-white">
              {tr(language, 'Status Offline & Pusat Sinkronisasi', 'Offline Status & Sync Center')}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">
              {tr(
                language,
                'Satu tempat jelas untuk melihat apa yang tetap hidup tanpa internet dan apa yang menunggu koneksi kembali.',
                'One clear place showing what keeps working offline and what waits for connectivity.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleMeshOnline}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition ${
              meshOnline
                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                : 'border-amber-400/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
            }`}
          >
            {meshOnline ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
            {meshOnline
              ? tr(language, 'Status: Terhubung (Simulasi)', 'Status: Online (Simulated)')
              : tr(language, 'Status: Offline (Simulasi)', 'Status: Offline (Simulated)')}
          </button>
        </div>

        {/* Sync Center KPIs */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-black/30 p-4">
            <p className="text-xs text-slate-400">{tr(language, 'Antrian Mesh', 'Mesh Queue')}</p>
            <p className="mt-1 font-mono-tabular text-2xl font-bold text-amber-300">{queuedCount}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/30 p-4">
            <p className="text-xs text-slate-400">{tr(language, 'Laporan Tertunda', 'Pending Reports')}</p>
            <p className="mt-1 font-mono-tabular text-2xl font-bold text-rose-300">{pendingReports}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/30 p-4">
            <p className="text-xs text-slate-400">{tr(language, 'Pembayaran Antri', 'Pending Payments')}</p>
            <p className="mt-1 font-mono-tabular text-2xl font-bold text-violet-300">{pendingPayments}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/30 p-4">
            <p className="text-xs text-slate-400">{tr(language, 'Sinkron Terakhir', 'Last Sync')}</p>
            <p className="mt-1 font-mono-tabular text-sm font-bold text-cyan-200">
              {lastSyncAt ?? tr(language, 'Belum pernah', 'Never')}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            disabled={isSyncingQueue}
            onClick={handleSyncNow}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-cyan-400 px-6 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${isSyncingQueue || progressPct > 0 ? 'animate-spin' : ''}`} />
            {isSyncingQueue
              ? tr(language, 'Sedang Menyinkronkan...', 'Syncing...')
              : tr(language, 'Sinkronkan Sekarang', 'Sync Now')}
          </button>
          {(isSyncingQueue || progressPct > 0) && (
            <div className="flex-1">
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-300"
                  style={{ width: `${Math.max(20, progressPct)}%` }}
                />
              </div>
              <p className="mt-1 font-mono-tabular text-[11px] text-cyan-200">
                {progressPct}% · {tr(language, 'Memeriksa antrian lokal & hub', 'Verifying local queue & hubs')}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* What works offline vs needs internet */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="psl-panel rounded-2xl p-6">
          <div className="mb-4 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
            <h2 className="font-display text-xl font-bold text-white">
              {tr(language, 'Tetap Berjalan Offline', 'Still Works Offline')}
            </h2>
          </div>
          <div className="space-y-2.5">
            {worksOffline.map((item) => (
              <div
                key={item.labelEn}
                className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm"
              >
                <span className="text-slate-100">{language === 'en' ? item.labelEn : item.labelId}</span>
                <span className="inline-flex shrink-0 items-center gap-1 font-mono-tabular text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {tr(language, 'Aktif', 'Ready')}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="psl-panel rounded-2xl p-6">
          <div className="mb-4 flex items-center gap-2">
            <CloudOff className="h-5 w-5 text-amber-300" />
            <h2 className="font-display text-xl font-bold text-white">
              {tr(language, 'Membutuhkan Internet', 'Needs Internet')}
            </h2>
          </div>
          <div className="space-y-2.5">
            {needsInternet.map((item) => (
              <div
                key={item.labelEn}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm"
              >
                <span className="text-slate-100">{language === 'en' ? item.labelEn : item.labelId}</span>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 font-mono-tabular text-xs font-semibold ${
                    item.online ? 'text-cyan-300' : 'text-amber-300'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  {item.online
                    ? tr(language, 'Tersedia', 'Available')
                    : tr(language, 'Menunggu', 'Waiting')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
