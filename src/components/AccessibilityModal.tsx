import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Contrast,
  Database,
  Download,
  Globe2,
  HeartHandshake,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Type,
  Upload,
  WifiOff,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { LANGUAGE_META, tr } from '../i18n/translations';
import { Language } from '../types';

export function AccessibilityModal() {
  const {
    settingsModalOpen,
    setSettingsModalOpen,
    accessibility,
    updateAccessibility,
    language,
    setLanguage,
    emergencyMode,
    toggleEmergencyMode,
    buildFullBackupJson,
    markBackupExported,
    restoreFullBackupJson,
    lastBackupAt,
    resetDemoData,
    pushToast,
  } = usePSL();

  const [tab, setTab] = useState<'access' | 'data'>('access');
  const [restoreText, setRestoreText] = useState('');
  const [restorePreview, setRestorePreview] = useState<{
    ok: boolean;
    pioneersCount: number;
    walletPi: number;
    exportedAt: string;
    error?: string;
  } | null>(null);
  const [confirmResetStep, setConfirmResetStep] = useState<0 | 1 | 2>(0);

  const storageBytes = useMemo(() => {
    try {
      let total = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          total += key.length + (localStorage.getItem(key)?.length ?? 0);
        }
      }
      return total;
    } catch {
      return 0;
    }
  }, [settingsModalOpen, lastBackupAt]);

  const toggleItems = [
    {
      key: 'elderMode' as const,
      icon: HeartHandshake,
      title: tr(language, 'Mode Lansia (Tampilan Sederhana)', 'Elder Mode (Simple Large UI)'),
      desc: tr(
        language,
        'Teks besar, tombol lebar, kontras tinggi, dan beranda sederhana dengan 4 aksi utama saja.',
        'Larger text, bigger buttons, high contrast, and a simplified 4-action home screen.'
      ),
      active: Boolean(accessibility.elderMode),
    },
    {
      key: 'largeText' as const,
      icon: Type,
      title: tr(language, 'Teks Besar', 'Large Text', 'Malaking Teksto', 'Babban Rubutu'),
      desc: tr(
        language,
        'Memperbesar ukuran tulisan agar nyaman dibaca di layar HP.',
        'Increases base font size for easier reading on small screens.'
      ),
      active: accessibility.largeText,
    },
    {
      key: 'highContrast' as const,
      icon: Contrast,
      title: tr(language, 'Kontras Tinggi', 'High Contrast', 'Mataas na Contrast', 'Ƙarfin Haske'),
      desc: tr(
        language,
        'Menegaskan batas panel dan teks di bawah cahaya terang.',
        'Sharpens panel borders and text contrast for outdoor readability.'
      ),
      active: accessibility.highContrast,
    },
    {
      key: 'reduceMotion' as const,
      icon: Sparkles,
      title: tr(language, 'Kurangi Gerakan', 'Reduce Motion', 'Bawasan ang Galaw', 'Rage Motsi'),
      desc: tr(
        language,
        'Mematikan transisi dan animasi berulang demi kenyamanan mata.',
        'Disables non-essential animations and transitions.'
      ),
      active: accessibility.reduceMotion,
    },
    {
      key: 'dataSaver' as const,
      icon: WifiOff,
      title: tr(language, 'Mode Hemat Data / HP Ringan', 'Data Saver / Low-End Phone', 'Tipid Data Mode', 'Ajiye Data'),
      desc: tr(
        language,
        'Mengganti bintang & bola 3D dengan visual statis ringan tanpa blur berat.',
        'Replaces live starfield and rotating 3D globe with crisp static visuals.'
      ),
      active: accessibility.dataSaver,
    },
  ];

  const langKeys: Language[] = ['id', 'en', 'tl', 'ha'];

  const handleDownloadBackup = () => {
    const json = buildFullBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `psl-v7-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    markBackupExported();
    pushToast(
      tr(language, 'Cadangan JSON berhasil diunduh', 'Backup JSON downloaded'),
      'PSL V7',
      'emerald'
    );
  };

  const handlePreviewRestore = () => {
    try {
      const parsed = JSON.parse(restoreText) as {
        exportedAt?: string;
        data?: { pioneers?: unknown[]; walletBalance?: number };
        pioneers?: unknown[];
        walletBalance?: number;
      };
      const candidate = parsed.data ?? parsed;
      if (!Array.isArray(candidate.pioneers) || typeof candidate.walletBalance !== 'number') {
        setRestorePreview({
          ok: false,
          pioneersCount: 0,
          walletPi: 0,
          exportedAt: '',
          error: tr(language, 'Struktur JSON bukan cadangan PSL yang sah.', 'JSON structure is not a valid PSL backup.'),
        });
        return;
      }
      setRestorePreview({
        ok: true,
        pioneersCount: candidate.pioneers.length,
        walletPi: candidate.walletBalance,
        exportedAt: parsed.exportedAt ?? 'Lokal',
      });
    } catch {
      setRestorePreview({
        ok: false,
        pioneersCount: 0,
        walletPi: 0,
        exportedAt: '',
        error: tr(language, 'Teks JSON tidak valid.', 'Invalid JSON text.'),
      });
    }
  };

  const handleConfirmRestore = () => {
    const res = restoreFullBackupJson(restoreText);
    if (res.ok) {
      setRestoreText('');
      setRestorePreview(null);
    } else {
      pushToast(tr(language, 'Pemulihan gagal', 'Restore failed'), res.error, 'rose');
    }
  };

  return (
    <AnimatePresence>
      {settingsModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSettingsModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={tr(language, 'Pengaturan & Data Saya', 'Settings & My Data')}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="psl-panel-cyan flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-cyan-400/30 p-5 sm:p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/15 text-cyan-300">
                  {tab === 'data' ? <Database className="h-5 w-5" /> : <SlidersHorizontal className="h-5 w-5" />}
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold tracking-wide text-white">
                    {tr(language, 'Pengaturan, Mode Lansia & Data Saya', 'Settings, Elder Mode & My Data')}
                  </h2>
                  <p className="text-xs text-slate-400">
                    PSL V7 · {tr(language, 'Anda pemilik penuh data Anda.', 'You own your local data.')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSettingsModalOpen(false)}
                aria-label={tr(language, 'Tutup pengaturan', 'Close settings')}
                className="rounded-lg border border-white/10 p-2 text-slate-300 transition hover:border-white/30 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTab('access')}
                className={`min-h-[42px] rounded-xl border text-xs font-bold uppercase tracking-wider transition ${
                  tab === 'access'
                    ? 'border-cyan-400 bg-cyan-500/20 text-white'
                    : 'border-white/10 bg-black/25 text-slate-400 hover:text-white'
                }`}
              >
                {tr(language, 'Aksesibilitas & Lansia', 'Accessibility & Elder')}
              </button>
              <button
                type="button"
                onClick={() => setTab('data')}
                className={`min-h-[42px] rounded-xl border text-xs font-bold uppercase tracking-wider transition ${
                  tab === 'data'
                    ? 'border-amber-400 bg-amber-500/20 text-white'
                    : 'border-white/10 bg-black/25 text-slate-400 hover:text-white'
                }`}
              >
                {tr(language, 'Data Saya (Backup)', 'My Data (Backup)')}
              </button>
            </div>

            <div className="mt-5 flex-1 space-y-5 overflow-y-auto pr-1">
              {tab === 'access' ? (
                <>
                  <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-slate-400">
                      <Globe2 className="h-3.5 w-3.5 text-cyan-300" />
                      <span>{tr(language, 'Bahasa Komunitas', 'Community Language')}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {langKeys.map((code) => {
                        const meta = LANGUAGE_META[code];
                        const selected = language === code;
                        return (
                          <button
                            key={code}
                            type="button"
                            onClick={() => setLanguage(code)}
                            className={`rounded-xl border px-3 py-2.5 text-left transition ${
                              selected
                                ? 'border-cyan-400 bg-cyan-500/20 text-white'
                                : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25 hover:bg-white/10'
                            }`}
                          >
                            <div className="text-xs font-bold tracking-wider">{meta.code}</div>
                            <div className="truncate text-[11px] text-slate-300">{meta.label}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {toggleItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => updateAccessibility({ [item.key]: !item.active })}
                          aria-pressed={item.active}
                          className={`flex w-full items-center justify-between gap-4 rounded-xl border p-3.5 text-left transition ${
                            item.active
                              ? 'border-cyan-400/60 bg-cyan-500/15'
                              : 'border-white/10 bg-white/[0.03] hover:border-white/20'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                                item.active
                                  ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                                  : 'border-white/10 bg-white/5 text-slate-400'
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </div>
                            <div>
                              <div className="text-sm font-semibold text-white">{item.title}</div>
                              <div className="text-xs text-slate-400">{item.desc}</div>
                            </div>
                          </div>
                          <span
                            className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                              item.active ? 'bg-cyan-400' : 'bg-slate-700'
                            }`}
                          >
                            <span
                              className={`absolute top-1 h-4 w-4 rounded-full bg-slate-950 transition ${
                                item.active ? 'left-6' : 'left-1'
                              }`}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
                        <div>
                          <div className="text-sm font-semibold text-rose-100">
                            {tr(language, 'Simulasi Mode Darurat', 'Emergency Mode Simulation')}
                          </div>
                          <div className="text-xs text-rose-200/80">
                            {tr(
                              language,
                              'Memprioritaskan pangan, air, medis, dan node mesh darurat.',
                              'Prioritizes food, water, medical needs, and emergency mesh relays.'
                            )}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleEmergencyMode('Luragung')}
                        className={`rounded-lg border px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                          emergencyMode
                            ? 'border-amber-300 bg-amber-500 text-slate-950 hover:bg-amber-400'
                            : 'border-rose-400/60 bg-rose-500/20 text-rose-100 hover:bg-rose-500/35'
                        }`}
                      >
                        {emergencyMode
                          ? tr(language, 'Keluar Darurat', 'Exit Emergency')
                          : tr(language, 'Aktifkan Darurat', 'Activate Mode')}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-xl border border-cyan-500/35 bg-cyan-500/10 p-4 text-xs leading-relaxed text-slate-100 sm:text-sm">
                    {tr(
                      language,
                      'Dalam Mode Demo, seluruh data Anda tersimpan langsung di perangkat Anda sendiri. Anda memilikinya sepenuhnya dan bisa keluar kapan saja sambil membawa salinan JSON ini.',
                      'In Demo Mode, your data lives on your own device. You own it completely and can leave anytime with a full JSON backup.'
                    )}
                  </div>

                  {!lastBackupAt && (
                    <div className="rounded-xl border border-amber-400/50 bg-amber-500/15 p-3.5 text-xs text-amber-100">
                      <strong className="font-bold">
                        {tr(language, 'Pengingat:', 'Reminder:')}
                      </strong>{' '}
                      {tr(
                        language,
                        'Anda belum pernah membuat cadangan data lokal. Unduh salinan JSON agar riwayat Anda aman.',
                        'You have not backed up yet. Download a JSON copy to keep your local history safe.'
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl border border-white/10 bg-black/30 p-3.5">
                      <p className="text-slate-400">{tr(language, 'Perkiraan Penyimpanan', 'Storage Estimate')}</p>
                      <p className="mt-1 font-mono-tabular text-lg font-bold text-white">
                        {(storageBytes / 1024).toFixed(1)} KB
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-black/30 p-3.5">
                      <p className="text-slate-400">{tr(language, 'Cadangan Terakhir', 'Last Backup')}</p>
                      <p className="mt-1 font-mono-tabular text-sm font-bold text-cyan-200">
                        {lastBackupAt ?? tr(language, 'Belum pernah', 'Never')}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadBackup}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 text-xs font-bold uppercase tracking-wider text-slate-950 hover:bg-cyan-300"
                  >
                    <Download className="h-4 w-4" />
                    {tr(language, 'Ekspor Semua Data Saya (.json)', 'Export All My Data (.json)')}
                  </button>

                  {/* Import Restore */}
                  <div className="space-y-2.5 rounded-xl border border-white/10 bg-black/30 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      {tr(language, 'Impor & Pulihkan Cadangan', 'Import & Restore Backup')}
                    </p>
                    <textarea
                      rows={4}
                      value={restoreText}
                      onChange={(e) => {
                        setRestoreText(e.target.value);
                        setRestorePreview(null);
                      }}
                      placeholder={tr(language, 'Tempel isi file cadangan JSON di sini...', 'Paste backup JSON content here...')}
                      className="w-full rounded-lg border border-slate-700 bg-[#040812] p-2.5 font-mono-tabular text-[11px] text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handlePreviewRestore}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-500/15 px-3 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        {tr(language, 'Pratinjau Cadangan', 'Preview Backup')}
                      </button>
                      {restorePreview?.ok && (
                        <button
                          type="button"
                          onClick={handleConfirmRestore}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-500 px-3 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                        >
                          {tr(language, 'Konfirmasi Pulihkan Data', 'Confirm Restore')}
                        </button>
                      )}
                    </div>
                    {restorePreview && (
                      <div
                        className={`rounded-lg border p-3 text-xs ${
                          restorePreview.ok
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                            : 'border-rose-500/40 bg-rose-500/10 text-rose-100'
                        }`}
                      >
                        {restorePreview.ok ? (
                          <p>
                            {tr(language, 'Valid:', 'Valid:')} {restorePreview.pioneersCount} Pionir · Saldo {restorePreview.walletPi.toFixed(2)} Pi · ({restorePreview.exportedAt})
                          </p>
                        ) : (
                          <p>{restorePreview.error}</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Double-confirm Reset Demo Data */}
                  <div className="rounded-xl border border-rose-500/35 bg-rose-950/30 p-4">
                    <p className="text-xs font-bold text-rose-200">
                      {tr(language, 'Reset Data Demo (Konfirmasi Ganda)', 'Reset Demo Data (Double Confirmation)')}
                    </p>
                    <p className="mt-1 text-xs text-rose-200/80">
                      {tr(
                        language,
                        'Menghapus seluruh perubahan lokal dan mengembalikan aplikasi ke data awal.',
                        'Deletes all local changes and restores initial demo data.'
                      )}
                    </p>
                    {confirmResetStep === 0 && (
                      <button
                        type="button"
                        onClick={() => setConfirmResetStep(1)}
                        className="mt-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-rose-400/50 bg-rose-500/15 px-3 text-xs font-semibold text-rose-100 hover:bg-rose-500/25"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        {tr(language, 'Reset Data Demo', 'Reset Demo Data')}
                      </button>
                    )}
                    {confirmResetStep === 1 && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="text-xs text-amber-200">
                          {tr(language, 'Yakin ingin menghapus semua data lokal?', 'Are you sure?')}
                        </span>
                        <button
                          type="button"
                          onClick={() => setConfirmResetStep(2)}
                          className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950"
                        >
                          {tr(language, 'Ya, Lanjutkan', 'Yes, Continue')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmResetStep(0)}
                          className="rounded-lg border border-slate-600 px-3 py-1.5 text-xs text-slate-200"
                        >
                          {tr(language, 'Batal', 'Cancel')}
                        </button>
                      </div>
                    )}
                    {confirmResetStep === 2 && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-rose-200">
                          {tr(language, 'Konfirmasi terakhir — tindakan ini tidak bisa dibatalkan.', 'Final confirmation — cannot be undone.')}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            resetDemoData();
                            setConfirmResetStep(0);
                          }}
                          className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-500"
                        >
                          {tr(language, 'Hapus & Reset Sekarang', 'Wipe & Reset Now')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmResetStep(0)}
                          className="rounded-lg border border-slate-600 px-3 py-1.5 text-xs text-slate-200"
                        >
                          {tr(language, 'Batal', 'Cancel')}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
