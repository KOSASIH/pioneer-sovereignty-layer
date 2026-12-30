import { Check, Copy, Globe2, LockOpen, ShieldCheck, Users } from 'lucide-react';
import { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { tr } from '../i18n/translations';

export function InteroperabilityManifesto() {
  const { language, pushToast, federationHubs, pioneers } = usePSL();
  const [copied, setCopied] = useState<'id' | 'en' | null>(null);

  const captionId = `PSL V7 — The Open Protocol Manifesto:\n• Siapa pun dapat membaca skor kepercayaan MIZAN.\n• Siapa pun dapat membangun aplikasi di atasnya.\n• Tidak seorang pun dapat memalsukan reputasi manusia.\n• Pionir memiliki identitasnya sendiri.\n\n${federationHubs.length} hub terhubung · ${pioneers.length} profil aktif terverifikasi.\nThey have servers. We have humanity.`;
  const captionEn = `PSL V7 — The Open Protocol Manifesto:\n• Anyone can read MIZAN trust.\n• Anyone can build apps on top.\n• No one can fake human reputation.\n• Pioneers own their identity.\n\n${federationHubs.length} connected hubs · ${pioneers.length} verified active profiles.\nThey have servers. We have humanity.`;

  const copyCaption = async (langKey: 'id' | 'en') => {
    try {
      await navigator.clipboard.writeText(langKey === 'id' ? captionId : captionEn);
      setCopied(langKey);
      pushToast(tr(language, 'Caption manifesto disalin', 'Manifesto caption copied'), langKey.toUpperCase(), 'emerald');
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      pushToast(tr(language, 'Salin manual', 'Copy manually'), undefined, 'gold');
    }
  };

  const rows = [
    {
      topic: tr(language, 'Kepemilikan Identitas', 'Identity Ownership'),
      walled: tr(language, 'Terkunci di server satu perusahaan', 'Locked inside one company server'),
      psl: tr(language, 'Portabel — JSON credential milik Pionir', 'Portable JSON credential owned by the Pioneer'),
    },
    {
      topic: tr(language, 'Akses Developer', 'Developer Access'),
      walled: tr(language, 'API tertutup, butuh izin & biaya tinggi', 'Gated APIs requiring permission and fees'),
      psl: tr(language, 'API baca publik & plugin komunitas terbuka', 'Public read APIs & open community plugins'),
    },
    {
      topic: tr(language, 'Kepercayaan & Reputasi', 'Trust & Reputation'),
      walled: tr(language, 'Bisa dihapus atau dimanipulasi sepihak', 'Can be revoked or altered unilaterally'),
      psl: tr(language, 'Tercatat dari aksi nyata, diverifikasi antar hub', 'Earned by real actions, verified across hubs'),
    },
    {
      topic: tr(language, 'Saat Internet Mati', 'When Internet Drops'),
      walled: tr(language, 'Seluruh aplikasi berhenti total', 'Everything goes completely offline'),
      psl: tr(language, 'Antrian mesh lokal menjaga ekonomi hidup', 'Offline mesh queue keeps village commerce alive'),
    },
    {
      topic: tr(language, 'Keamanan Passphrase', 'Passphrase Safety'),
      walled: tr(language, 'Sering disalahgunakan pihak ketiga', 'Frequently targeted by opaque third parties'),
      psl: tr(language, 'Aturan mutlak: tidak pernah diminta/diberikan ke plugin', 'Hard rule: never requested or granted to plugins'),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="psl-panel-violet rounded-2xl p-6 sm:p-8">
        <p className="font-mono-tabular text-xs tracking-[0.2em] text-cyan-300">
          PSL V7 · THE OPEN PROTOCOL MANIFESTO
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-wide text-white sm:text-4xl">
          {tr(
            language,
            'Standar Terbuka, Bukan Taman Tertutup.',
            'An Open Standard, Not a Walled Garden.'
          )}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
          {tr(
            language,
            'Server dapat disalin atau dimatikan. Protokol terbuka yang menghubungkan warung, petani, Guardian, dan aplikasi komunitas di atas kepercayaan manusia tidak dapat dimonopoli.',
            'A server can be copied or shut down. An open protocol connecting shops, farmers, Guardians, and community-built apps on verified human trust cannot be monopolized.'
          )}
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: LockOpen, title: tr(language, 'Siapa pun bisa membaca', 'Anyone can read trust'), desc: tr(language, 'Endpoint publik tanpa biaya.', 'Open public read endpoints.') },
            { icon: Globe2, title: tr(language, 'Siapa pun bisa membangun', 'Anyone can build'), desc: tr(language, 'Plugin komunitas & webhook.', 'Community plugins & webhooks.') },
            { icon: ShieldCheck, title: tr(language, 'Tidak bisa dipalsukan', 'No fake reputation'), desc: tr(language, 'Audit lintas hub & MIZAN.', 'Cross-hub verification & MIZAN.') },
            { icon: Users, title: tr(language, 'Milik Pionir sendiri', 'Pioneers own identity'), desc: tr(language, 'Ekspor & impor kredensial.', 'Exportable JSON credentials.') },
          ].map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="rounded-xl border border-white/10 bg-black/30 p-4">
                <Icon className="h-5 w-5 text-cyan-300" />
                <p className="mt-2 font-display text-sm font-semibold text-white">{p.title}</p>
                <p className="mt-1 text-xs text-slate-400">{p.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Comparison Table */}
      <div className="psl-panel overflow-hidden rounded-2xl p-6">
        <h2 className="font-display mb-4 text-lg font-semibold text-white">
          {tr(language, 'Walled Garden vs Pioneer Sovereignty Layer', 'Walled Garden vs Pioneer Sovereignty Layer')}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-slate-800 text-slate-400">
              <tr>
                <th className="pb-3 pr-4 font-medium">{tr(language, 'Aspek', 'Principle')}</th>
                <th className="pb-3 pr-4 font-medium text-rose-300">Walled Garden</th>
                <th className="pb-3 font-medium text-emerald-300">PSL V7 Open Protocol</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {rows.map((r) => (
                <tr key={r.topic}>
                  <td className="py-3.5 pr-4 font-semibold text-slate-100">{r.topic}</td>
                  <td className="py-3.5 pr-4 text-slate-400">{r.walled}</td>
                  <td className="py-3.5 text-cyan-100">{r.psl}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Shareable Summary Card */}
      <div className="psl-panel-gold rounded-2xl p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-mono-tabular text-[11px] tracking-[0.18em] text-amber-300">
              PSL V7 · SHAREABLE MANIFESTO CARD
            </p>
            <h3 className="mt-1 font-display text-xl font-bold text-white">
              &ldquo;They have servers. We have humanity.&rdquo;
            </h3>
            <p className="mt-1 text-xs text-slate-300">
              {federationHubs.length} hubs · Open API v1 · Portable Identity · Community Plugins
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void copyCaption('id')}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
            >
              {copied === 'id' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {tr(language, 'Salin Caption (ID)', 'Copy Caption (ID)')}
            </button>
            <button
              type="button"
              onClick={() => void copyCaption('en')}
              className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-4 py-2 text-xs font-bold text-cyan-100 hover:bg-cyan-500/25"
            >
              {copied === 'en' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {tr(language, 'Copy Caption (EN)', 'Copy Caption (EN)')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
