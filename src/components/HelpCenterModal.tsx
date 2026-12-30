import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, HelpCircle, ShieldAlert, ShieldCheck, WifiOff, X } from 'lucide-react';
import { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { tr } from '../i18n/translations';

export function HelpCenterModal() {
  const { helpModalOpen, setHelpModalOpen, language, openScamReportFor } = usePSL();
  const [openIdx, setOpenIdx] = useState<number>(0);

  const faqs = [
    {
      icon: ShieldAlert,
      tone: 'text-rose-400',
      q: tr(
        language,
        'Apakah PSL atau MIZAN pernah meminta passphrase dompet Pi?',
        'Will PSL or MIZAN ever ask for my Pi wallet passphrase?'
      ),
      a: tr(
        language,
        'Tidak pernah. Baik PSL, MIZAN Vault, maupun steward desa tidak akan pernah meminta 24 kata passphrase Anda. Siapa pun yang memintanya adalah penipu — segera laporkan lewat tombol Laporkan Penipuan.',
        'Never. Neither PSL, MIZAN Vault, nor any village steward will ever ask for your 24-word passphrase. Anyone requesting it is a scammer — report the handle immediately.'
      ),
    },
    {
      icon: WifiOff,
      tone: 'text-amber-300',
      q: tr(
        language,
        'Bagaimana PSL bekerja saat internet mati (Offline Mesh)?',
        'How does PSL keep working when the internet goes offline?'
      ),
      a: tr(
        language,
        'Semua pembayaran baru ditandai sebagai "Antri Offline" dan disimpan aman di perangkat Anda (bertahan meski aplikasi ditutup). Saat internet kembali menyala, PSL otomatis menyinkronkan antrian satu per satu dan menampilkan notifikasi konfirmasi.',
        'New payments are safely recorded as "offline-queued" and survive full app restarts. As soon as your connection returns, PSL automatically syncs queued transactions one by one with toast confirmations.'
      ),
    },
    {
      icon: ShieldCheck,
      tone: 'text-cyan-300',
      q: tr(
        language,
        'Bagaimana rumus Skor Kepercayaan MIZAN (0–1000)?',
        'How is the MIZAN Trust Score (0–1000) calculated?'
      ),
      a: tr(
        language,
        'Skor dihitung transparan dari: Identitas KYC (+220), Transaksi Selesai (maks +280), Kebutuhan Gotong Royong Terpenuhi (maks +180), Dukungan Komunitas / Vouch (maks +190), Usia Akun (maks +130), dikurangi Penalti Laporan Penipuan (-45 per laporan).',
        'The score is transparently summed from: KYC Identity (+220), Completed Trades (max +280), Needs Fulfilled (max +180), Community Vouches (max +190), and Account Age (max +130), minus Scam Report Penalties (-45 each).'
      ),
    },
    {
      icon: HelpCircle,
      tone: 'text-violet-300',
      q: tr(
        language,
        'Apa perbedaan Mode Demo dan Mode Pi Asli?',
        'What is the difference between Demo Mode and Pi Connected?'
      ),
      a: tr(
        language,
        'Dalam Mode Demo, seluruh transaksi, pembayaran QR, dan verifikasi MIZAN berjalan sebagai simulasi aman di browser tanpa menyentuh Pi asli. Saat server dikonfigurasi dengan PI_API_KEY dan dibuka di dalam Pi Browser, aplikasi otomatis beralih ke Mode Pi Asli.',
        'In Demo Mode, payments, QR requests, and MIZAN checks run safely as local simulations without moving real Pi. Once PI_API_KEY is set on the server and opened inside Pi Browser, PSL automatically upgrades to Real Mode.'
      ),
    },
  ];

  return (
    <AnimatePresence>
      {helpModalOpen && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setHelpModalOpen(false)}
            className="absolute inset-0 bg-black/78 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-cyan-500/30 bg-[#070B18] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <HelpCircle className="h-4 w-4 text-cyan-400" />
                <h2 className="font-display text-base font-semibold text-slate-100">
                  {tr(language, 'Pusat Bantuan & Keamanan PSL', 'PSL Help & Safety Center')}
                </h2>
              </div>
              <button
                onClick={() => setHelpModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close help center"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto px-5 py-5">
              <div className="rounded-xl border border-rose-500/35 bg-rose-950/35 px-4 py-3 text-xs leading-relaxed text-rose-200">
                {tr(
                  language,
                  'PSL dan MIZAN tidak pernah meminta passphrase. Yang meminta adalah penipu.',
                  'PSL and MIZAN never ask for your passphrase. Anyone who asks is a scammer.'
                )}
              </div>

              {faqs.map((item, idx) => {
                const Icon = item.icon;
                const expanded = openIdx === idx;
                return (
                  <div
                    key={item.q}
                    className="overflow-hidden rounded-xl border border-slate-800/80 bg-[#050812]/80"
                  >
                    <button
                      onClick={() => setOpenIdx(expanded ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
                    >
                      <span className="flex items-center gap-2.5 text-sm font-medium text-slate-100">
                        <Icon className={`h-4 w-4 shrink-0 ${item.tone}`} />
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                          expanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {expanded && (
                      <div className="border-t border-slate-800/60 px-4 py-3 text-xs leading-relaxed text-slate-300">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 bg-[#050812]/90 px-5 py-3.5">
              <span className="text-[11px] font-mono-tabular text-slate-500">
                PSL V3 · MIZAN Trust Layer
              </span>
              <button
                onClick={() => {
                  setHelpModalOpen(false);
                  openScamReportFor('');
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-rose-600/85 px-3.5 text-xs font-medium text-white hover:bg-rose-500"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                {tr(language, 'Laporkan Penipuan', 'Report Scam')}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
