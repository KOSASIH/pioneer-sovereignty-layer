import { useState } from 'react';
import {
  Check,
  Copy,
  Megaphone,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { QrMatrix } from '../components/QrMatrix';
import { computeHubLevel, usePSL } from '../context/PSLContext';
import { tr } from '../i18n/translations';

const PITCH_60S_ID = `Dalam 60 detik, ini adalah Pioneer Sovereignty Layer (PSL):

Pi bukan hanya koin. Pi adalah lapisan kepercayaan untuk kehidupan manusia nyata di era AI.
Di PSL, Pionir terverifikasi, warung lokal, petani, dan komunitas saling terhubung lewat MIZAN Vault sebagai penjaga kepercayaan.
Saat internet mati, jaringan mesh offline kami menyimpan antrian transaksi agar desa tetap bergerak.
Tidak ada janji keuntungan cepat. Yang kami bangun adalah pangan, energi, keterampilan, warung yang menerima Pi, dan gotong royong yang transparan.

They have servers. We have humanity.
Gabung lewat tautan undangan lokal Anda.`;

const PITCH_60S_EN = `In 60 seconds, this is the Pioneer Sovereignty Layer (PSL):

Pi is more than a coin. It is a trust layer for real human life in the AI era.
Inside PSL, verified Pioneers, local shops, farmers, and communities trade and help each other through MIZAN Vault — our community trust layer.
When the internet goes down, our offline mesh queues transactions so local trade keeps running.
There are no promises of guaranteed profit. We build real food reserves, solar energy, skills, Pi-accepting shops, and transparent mutual aid.

They have servers. We have humanity.
Join through your local hub invite link.`;

export function MovementKit() {
  const {
    federationHubs,
    onboardedShops,
    currentPioneer,
    piCirculating,
    needs,
    language,
    pushToast,
  } = usePSL();

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const genesisHub = federationHubs[0];
  const featuredShop = onboardedShops[0];
  const inviteLink = `psl://join?ref=${currentPioneer.handle.replace(/^@/, '')}`;
  const totalShops = federationHubs.reduce((s, h) => s + h.activeShops, 0) + onboardedShops.length;
  const totalNeeds =
    needs.filter((n) => n.status === 'Completed').length +
    federationHubs.reduce((s, h) => s + h.needsFulfilled, 0);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      pushToast(tr(language, 'Teks berhasil disalin', 'Text copied to clipboard'), undefined, 'emerald');
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      pushToast(tr(language, 'Gagal menyalin', 'Copy failed'), undefined, 'rose');
    }
  };

  return (
    <div className="space-y-6">
      <div className="psl-panel-gold rounded-2xl p-5 sm:p-6">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-amber-200">
          <Megaphone className="h-3.5 w-3.5" />
          <span>{tr(language, 'Kit Gerakan PSL', 'PSL Movement Kit', 'Kit ng Kilusan', 'Kayan Tafiya')}</span>
        </div>
        <h1 className="font-display text-2xl font-bold tracking-wide text-white sm:text-3xl">
          {tr(language, 'Siap Dibagikan ke Desa & Kota Anda', 'Ready-to-Share Cards & 60-Second Script')}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-300">
          {tr(
            language,
            'Semua kartu memakai data langsung aplikasi tanpa gambar eksternal. Salin teks langsung untuk WhatsApp atau pertemuan komunitas.',
            'Every card renders live app state with zero external images. Copy scripts directly for WhatsApp or village meetings.'
          )}
        </p>
      </div>

      {/* 4 Live-Data Shareable Cards */}
      <div className="grid gap-5 md:grid-cols-2">
        {/* 1. Hub Invitation Card */}
        {genesisHub && (
          <div className="flex flex-col justify-between rounded-2xl border border-violet-400/40 bg-gradient-to-br from-[#190f35] via-[#090d1e] to-[#0a1c2e] p-5">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300">
                1. Hub Invitation Card
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold text-white">{genesisHub.name}</h2>
              <p className="text-xs text-slate-300">
                {genesisHub.region}, {genesisHub.country} · Level {computeHubLevel(genesisHub)}
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-black/30 p-3 text-center text-xs">
                <div>
                  <div className="font-mono-tabular font-bold text-white">{genesisHub.pioneers}</div>
                  <div className="text-[10px] text-slate-400">Pioneers</div>
                </div>
                <div>
                  <div className="font-mono-tabular font-bold text-amber-300">{genesisHub.activeShops}</div>
                  <div className="text-[10px] text-slate-400">Shops</div>
                </div>
                <div>
                  <div className="font-mono-tabular font-bold text-cyan-300">{genesisHub.avgTrust}</div>
                  <div className="text-[10px] text-slate-400">Trust</div>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                void copyText(
                  'hub',
                  `Hub Invitation — ${genesisHub.name} (${genesisHub.country})\nPioneers: ${genesisHub.pioneers} | Shops: ${genesisHub.activeShops} | Trust: ${genesisHub.avgTrust}\nGoal: ${genesisHub.firstGoal}\nThey have servers. We have humanity.`
                )
              }
              className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-violet-400/40 bg-violet-500/20 py-2 text-xs font-bold text-violet-100 hover:bg-violet-500/30"
            >
              {copiedId === 'hub' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{tr(language, 'Salin Kartu Hub', 'Copy Hub Invite')}</span>
            </button>
          </div>
        )}

        {/* 2. Shop QR Poster Preview */}
        {featuredShop && (
          <div className="flex flex-col justify-between rounded-2xl border border-amber-400/50 bg-gradient-to-br from-[#201142] via-[#120b24] to-[#231607] p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300">
                  2. Shop QR Poster
                </div>
                <h2 className="mt-2 font-display text-xl font-bold text-white">{featuredShop.name}</h2>
                <p className="text-xs text-violet-200">{featuredShop.location}</p>
                <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Kami Menerima Pi — Dilindungi MIZAN</span>
                </div>
                <div className="mt-2 font-mono-tabular text-[10px] text-slate-300 break-all">
                  {featuredShop.qrUri}
                </div>
              </div>
              <QrMatrix
                value={featuredShop.qrUri}
                size={96}
                darkColor="#170a32"
                lightColor="#fefce8"
                label={`Shop QR ${featuredShop.name}`}
              />
            </div>
            <button
              type="button"
              onClick={() =>
                void copyText(
                  'shop',
                  `Kami Menerima Pi — Dilindungi MIZAN\n${featuredShop.name} (${featuredShop.location})\nPay URI: ${featuredShop.qrUri}`
                )
              }
              className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-amber-400 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
            >
              {copiedId === 'shop' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{tr(language, 'Salin Poster Warung', 'Copy Shop Poster')}</span>
            </button>
          </div>
        )}

        {/* 3. Ambassador Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-cyan-400/40 bg-gradient-to-br from-[#071c2b] via-[#090d1f] to-[#170e33] p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">
                3. Ambassador Card
              </div>
              <h2 className="mt-2 font-display text-xl font-bold text-white">{currentPioneer.name}</h2>
              <p className="text-xs text-cyan-200">{currentPioneer.handle}</p>
              <p className="mt-2 text-xs text-slate-300">
                MIZAN Trust <span className="font-mono-tabular font-bold text-white">{currentPioneer.trustScore}</span> · {currentPioneer.location}
              </p>
              <div className="mt-2 font-mono-tabular text-[10px] text-cyan-200 break-all">{inviteLink}</div>
            </div>
            <QrMatrix
              value={inviteLink}
              size={96}
              darkColor="#082032"
              lightColor="#f0f9ff"
              label={`Ambassador invite QR for ${currentPioneer.handle}`}
            />
          </div>
          <button
            type="button"
            onClick={() =>
              void copyText(
                'ambassador',
                `Join PSL via ${currentPioneer.name} (${currentPioneer.handle}, MIZAN Trust ${currentPioneer.trustScore})\nInvite: ${inviteLink}\nReputation-based recognition only — no promised Pi profit.`
              )
            }
            className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/20 py-2 text-xs font-bold text-cyan-100 hover:bg-cyan-500/30"
          >
            {copiedId === 'ambassador' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{tr(language, 'Salin Kartu Duta', 'Copy Ambassador Card')}</span>
          </button>
        </div>

        {/* 4. Impact Snapshot Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-emerald-400/40 bg-gradient-to-br from-[#07211d] via-[#070c18] to-[#1a1130] p-5">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>4. Live Impact Card</span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-white/10 bg-black/30 p-2.5">
                <div className="font-mono-tabular text-base font-bold text-amber-300">
                  {Math.round(piCirculating).toLocaleString()}
                </div>
                <div className="text-[10px] text-slate-400">Pi Moved</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/30 p-2.5">
                <div className="font-mono-tabular text-base font-bold text-cyan-300">{totalNeeds}</div>
                <div className="text-[10px] text-slate-400">Needs</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/30 p-2.5">
                <div className="font-mono-tabular text-base font-bold text-violet-300">{totalShops}</div>
                <div className="text-[10px] text-slate-400">Shops</div>
              </div>
            </div>
            <p className="mt-3 text-center text-xs italic text-emerald-200">
              &ldquo;They have servers. We have humanity.&rdquo;
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              void copyText(
                'impact',
                `PSL Live Impact: ${Math.round(piCirculating).toLocaleString()} Pi moved | ${totalNeeds} needs fulfilled | ${totalShops} shops protected | ${federationHubs.length} connected hubs.\nThey have servers. We have humanity.`
              )
            }
            className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/20 py-2 text-xs font-bold text-emerald-100 hover:bg-emerald-500/30"
          >
            {copiedId === 'impact' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{tr(language, 'Salin Kartu Dampak', 'Copy Impact Card')}</span>
          </button>
        </div>
      </div>

      {/* 60-Second Explanation Scripts */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="psl-panel flex flex-col justify-between rounded-2xl p-5">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-300">
              <MessageSquareText className="h-4 w-4" />
              <span>Naskah 60 Detik — Bahasa Indonesia</span>
            </div>
            <pre className="whitespace-pre-wrap rounded-xl border border-white/10 bg-black/35 p-4 font-sans text-xs leading-relaxed text-slate-200">
              {PITCH_60S_ID}
            </pre>
          </div>
          <button
            type="button"
            onClick={() => void copyText('script-id', PITCH_60S_ID)}
            className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-amber-400 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
          >
            {copiedId === 'script-id' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>Salin untuk WhatsApp (ID)</span>
          </button>
        </div>

        <div className="psl-panel flex flex-col justify-between rounded-2xl p-5">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-300">
              <MessageSquareText className="h-4 w-4" />
              <span>60-Second Script — English</span>
            </div>
            <pre className="whitespace-pre-wrap rounded-xl border border-white/10 bg-black/35 p-4 font-sans text-xs leading-relaxed text-slate-200">
              {PITCH_60S_EN}
            </pre>
          </div>
          <button
            type="button"
            onClick={() => void copyText('script-en', PITCH_60S_EN)}
            className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-cyan-400/50 bg-cyan-500/20 py-2 text-xs font-bold text-cyan-100 hover:bg-cyan-500/30"
          >
            {copiedId === 'script-en' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>Copy for WhatsApp (EN)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
