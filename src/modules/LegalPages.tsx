import { FileText, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { tr } from '../i18n/translations';

export function LegalPages() {
  const { language } = usePSL();
  const [tab, setTab] = useState<'privacy' | 'terms'>('privacy');

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="psl-panel-cyan rounded-2xl p-6 sm:p-8">
        <div className="flex items-center gap-2 font-mono-tabular text-xs uppercase tracking-[0.2em] text-cyan-300">
          <FileText className="h-4 w-4" />
          <span>PSL V7 · {tr(language, 'Transparan & Bahasa Sederhana', 'Plain Language & Honest')}</span>
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold text-white">
          {tab === 'privacy'
            ? tr(language, 'Kebijakan Privasi (Privacy Policy)', 'Privacy Policy')
            : tr(language, 'Ketentuan Penggunaan (Terms of Use)', 'Terms of Use')}
        </h1>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('privacy')}
            className={`min-h-[40px] rounded-xl border px-4 text-sm font-semibold transition ${
              tab === 'privacy'
                ? 'border-cyan-400 bg-cyan-500/20 text-white'
                : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {tr(language, 'Kebijakan Privasi', 'Privacy Policy')}
          </button>
          <button
            type="button"
            onClick={() => setTab('terms')}
            className={`min-h-[40px] rounded-xl border px-4 text-sm font-semibold transition ${
              tab === 'terms'
                ? 'border-violet-400 bg-violet-500/20 text-white'
                : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {tr(language, 'Ketentuan Penggunaan', 'Terms of Use')}
          </button>
        </div>
      </div>

      {tab === 'privacy' ? (
        <div className="psl-panel space-y-5 rounded-2xl p-6 text-sm leading-relaxed text-slate-200 sm:p-8 sm:text-base">
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-100">
            <div className="flex items-center gap-2 font-bold">
              <ShieldCheck className="h-5 w-5 text-emerald-300" />
              <span>{tr(language, 'Ringkasan Singkat', 'Short Summary')}</span>
            </div>
            <p className="mt-1">
              {tr(
                language,
                'Pada Mode Demo, seluruh data Anda tersimpan hanya di perangkat (browser localStorage) Anda sendiri. Anda pemilik penuh data tersebut.',
                'In Demo Mode, all your data stays strictly on your own device (browser localStorage). You own it completely.'
              )}
            </p>
          </div>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-white">
              1. {tr(language, 'Data yang Tidak Pernah Kami Minta', 'What We Never Ask For')}
            </h2>
            <p>
              {tr(
                language,
                'PSL V7 dan MIZAN Vault tidak pernah meminta 24 kata passphrase dompet Pi, kata sandi bank, atau kunci privat apa pun.',
                'PSL V7 and MIZAN Vault never ask for your 24-word Pi wallet passphrase, bank password, or any private key.'
              )}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-white">
              2. {tr(language, 'Penyimpanan Lokal & Hak Membawa Data', 'Local Storage & Data Ownership')}
            </h2>
            <p>
              {tr(
                language,
                'Anda dapat mengekspor seluruh catatan ke file JSON kapan saja lewat menu Pengaturan → Data Saya, memulihkannya di perangkat lain, atau menghapusnya dengan tombol Reset Data Demo.',
                'You can export your entire local history to JSON anytime under Settings → My Data, restore it elsewhere, or wipe it completely via Reset Demo Data.'
              )}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-white">
              3. {tr(language, 'Data Demo vs Mode Pi Asli', 'Demo Data vs Real Pi Mode')}
            </h2>
            <p>
              {tr(
                language,
                'Selama server belum dikonfigurasi dengan PI_API_KEY, tidak ada transaksi uang atau Pi asli yang berpindah. Semua saldo, laporan, dan skor merupakan simulasi aman untuk edukasi dan uji coba komunitas.',
                'Until PI_API_KEY is configured on the server, no real Pi or money moves. All balances, reports, and scores are safe educational simulations.'
              )}
            </p>
          </section>
        </div>
      ) : (
        <div className="psl-panel space-y-5 rounded-2xl p-6 text-sm leading-relaxed text-slate-200 sm:p-8 sm:text-base">
          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-white">
              1. {tr(language, 'Tujuan Platform', 'Purpose of the Platform')}
            </h2>
            <p>
              {tr(
                language,
                'Pioneer Sovereignty Layer (PSL V7) adalah lapisan ekonomi gotong royong dan kepercayaan komunitas di atas ekosistem Pi Network. PSL bukan lembaga keuangan, bukan skema investasi, dan tidak menjanjikan keuntungan finansial tetap.',
                'Pioneer Sovereignty Layer (PSL V7) is a community mutual-aid and trust layer. It is not a bank, not an investment scheme, and makes no guaranteed profit promises.'
              )}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-white">
              2. {tr(language, 'Batas Tanggung Jawab Transaksi', 'Honest Transaction Limits')}
            </h2>
            <p>
              {tr(
                language,
                'Setiap pengguna bertanggung jawab memeriksa penerima sebelum mengirim Pi. MIZAN Vault membantu memberi sinyal peringatan dan menyimpan laporan, namun tidak dapat menjamin pengembalian dana atau Pi yang telah terkirim ke pihak lain.',
                'Every user is responsible for verifying the recipient before sending Pi. MIZAN Vault helps surface risk signals and document reports, but cannot guarantee recovery of funds already sent.'
              )}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-white">
              3. {tr(language, 'Peran Guardian & Moderasi', 'Guardian & Moderation Role')}
            </h2>
            <p>
              {tr(
                language,
                'Guardian lokal membantu memediasi laporan dan verifikasi berdasarkan bukti yang jelas dan niat baik. Semua keputusan tercatat dalam riwayat audit yang transparan.',
                'Local Guardians mediate reports and verifications in good faith based on available evidence. Every decision is recorded in the transparent audit log.'
              )}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-white">
              4. {tr(language, 'Penggunaan Protokol Terbuka', 'Open Protocol Usage')}
            </h2>
            <p>
              {tr(
                language,
                'Plugin dan integrasi pihak ketiga dilarang meminta akses passphrase atau memalsukan status verifikasi MIZAN.',
                'Third-party plugins and integrations are strictly prohibited from requesting passphrase access or forging MIZAN verification badges.'
              )}
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
