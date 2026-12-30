import { useMemo, useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ShieldAlert,
  Store,
  UserPlus,
  Users,
} from 'lucide-react';
import { QrMatrix } from '../components/QrMatrix';
import { computeAmbassadorLevel, usePSL } from '../context/PSLContext';
import { tr } from '../i18n/translations';
import { AmbassadorLevel } from '../types';

const LEVEL_STYLES: Record<AmbassadorLevel, string> = {
  Spark: 'border-slate-400/40 bg-slate-500/15 text-slate-200',
  Torch: 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200',
  Lighthouse: 'border-violet-400/50 bg-violet-500/15 text-violet-200',
  'Sovereign Ambassador': 'border-amber-400/60 bg-amber-500/20 text-amber-200',
};

export function AmbassadorHub() {
  const {
    currentPioneer,
    ambassadorInvites,
    onboardedShops,
    federationHubs,
    createAmbassadorInvite,
    verifyAmbassadorInvite,
    language,
    pushToast,
  } = usePSL();

  const [inviteName, setInviteName] = useState('');
  const [inviteHandle, setInviteHandle] = useState('');
  const [inviteHub, setInviteHub] = useState('Luragung');
  const [copied, setCopied] = useState(false);

  const refUsername = currentPioneer.handle.replace(/^@/, '');
  const inviteLink = `psl://join?ref=${refUsername}`;

  const stats = useMemo(() => {
    const invited = ambassadorInvites.length;
    const verified = ambassadorInvites.filter((i) => i.status !== 'pending_first_action').length;
    const needsByInvitees = ambassadorInvites.filter((i) => i.status === 'verified_need').length;
    const shops = ambassadorInvites.filter((i) => i.onboardedShop).length + Math.max(0, onboardedShops.length - 1);
    const level = computeAmbassadorLevel(verified, shops);
    return { invited, verified, needsByInvitees, shops, level };
  }, [ambassadorInvites, onboardedShops.length]);

  const handleCreateInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim() || !inviteHandle.trim()) {
      pushToast(tr(language, 'Isi nama dan handle Pionir', 'Enter name and Pioneer handle'), undefined, 'rose');
      return;
    }
    createAmbassadorInvite(inviteName, inviteHandle, inviteHub);
    setInviteName('');
    setInviteHandle('');
  };

  const copyInvite = async () => {
    const text = `Join Pioneer Sovereignty Layer via ${currentPioneer.name} (${currentPioneer.handle}, MIZAN Trust ${currentPioneer.trustScore}).\nHub: Luragung Genesis Network\nInvite link: ${inviteLink}\nNote: Reputation-based community recognition only. They have servers. We have humanity.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      pushToast(tr(language, 'Tautan duta disalin', 'Ambassador invite copied'), inviteLink, 'emerald');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      pushToast(tr(language, 'Gagal menyalin', 'Copy failed'), undefined, 'rose');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="psl-panel-violet rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-violet-400/40 bg-violet-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-violet-200">
              <Award className="h-3.5 w-3.5" />
              <span>{tr(language, 'Sistem Duta Pionir', 'Pioneer Ambassador System')}</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-wide text-white sm:text-3xl">
              {tr(language, 'Tumbuhkan Gerakan, Bukan Spekulasi', 'Grow the Movement, Not Speculation')}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">
              {tr(
                language,
                'Ajak tetangga, warung, dan petani bergabung ke PSL. Penghargaan bersifat reputasi saja — tanpa janji keuntungan Pi.',
                'Invite neighbors, local shops, and farmers into PSL. Rewards are reputation-based only — never promised Pi profit.'
              )}
            </p>
          </div>
          <span className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold ${LEVEL_STYLES[stats.level]}`}>
            <Award className="h-4 w-4" />
            <span>{stats.level}</span>
          </span>
        </div>

        {/* Anti-spam rule banner */}
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-400/35 bg-amber-500/10 p-3 text-xs text-amber-100">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <div>
            <strong>{tr(language, 'Aturan Anti-Spam:', 'Anti-Spam Rule:')}</strong>{' '}
            {tr(
              language,
              'Kredit undangan hanya dihitung setelah Pionir yang diundang menyelesaikan transaksi nyata pertama atau memenuhi satu kebutuhan di Peta Gotong Royong. Penghargaan hanya berupa reputasi & lencana.',
              'Invite credit only counts after the invitee completes their first real transaction or fulfills a Live Need. Rewards are reputation-based only.'
            )}
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="psl-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{tr(language, 'Pionir Diundang', 'Pioneers Invited')}</span>
            <Users className="h-4 w-4 text-violet-300" />
          </div>
          <div className="mt-1 font-mono-tabular text-2xl font-bold text-white">{stats.invited}</div>
          <div className="text-[11px] text-emerald-300">
            {stats.verified} {tr(language, 'terverifikasi aksi nyata', 'verified real action')}
          </div>
        </div>
        <div className="psl-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{tr(language, 'Warung Di-onboard', 'Shops Onboarded')}</span>
            <Store className="h-4 w-4 text-amber-300" />
          </div>
          <div className="mt-1 font-mono-tabular text-2xl font-bold text-amber-300">{stats.shops}</div>
          <div className="text-[11px] text-slate-400">psl://pay active</div>
        </div>
        <div className="psl-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{tr(language, 'Kebutuhan Terpenuhi', 'Needs Fulfilled')}</span>
            <CheckCircle2 className="h-4 w-4 text-cyan-300" />
          </div>
          <div className="mt-1 font-mono-tabular text-2xl font-bold text-cyan-300">{stats.needsByInvitees}</div>
          <div className="text-[11px] text-slate-400">{tr(language, 'oleh undangan Anda', 'by your invitees')}</div>
        </div>
        <div className="psl-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{tr(language, 'Tingkatan', 'Tier Ladder')}</span>
            <Award className="h-4 w-4 text-amber-300" />
          </div>
          <div className="mt-1 font-display text-lg font-bold text-white">{stats.level}</div>
          <div className="text-[11px] text-slate-400">Spark → Torch → Lighthouse → Sovereign</div>
        </div>
      </div>

      {/* Share Card + Invite Creator */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-violet-400/40 bg-gradient-to-br from-[#1b103a] via-[#090d1f] to-[#081f29] p-6 shadow-xl">
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">
              PSL Ambassador Identity
            </div>
            <div className="mt-3 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">{currentPioneer.name}</h2>
                <div className="text-xs text-violet-200">{currentPioneer.handle}</div>
                <div className="mt-2 text-xs text-slate-300">
                  Hub: <strong className="text-white">{currentPioneer.location}</strong>
                </div>
                <div className="mt-1 text-xs text-cyan-300">
                  MIZAN Trust: <span className="font-mono-tabular font-bold">{currentPioneer.trustScore}/1000</span>
                </div>
              </div>
              <QrMatrix
                value={inviteLink}
                size={96}
                darkColor="#170d33"
                lightColor="#f8fafc"
                label={`Invite QR for ${currentPioneer.handle}`}
              />
            </div>

            <div className="mt-4 rounded-xl border border-white/15 bg-black/40 px-3 py-2 font-mono-tabular text-xs text-cyan-200 break-all">
              {inviteLink}
            </div>

            <button
              type="button"
              onClick={() => void copyInvite()}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-500 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:brightness-110"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>
                {copied ? tr(language, 'Tersalin!', 'Copied!') : tr(language, 'Salin Undangan Pribadi', 'Copy Personal Invite')}
              </span>
            </button>
          </div>
        </div>

        <form onSubmit={handleCreateInvite} className="psl-panel space-y-4 rounded-2xl p-5 lg:col-span-7">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <UserPlus className="h-4 w-4 text-cyan-300" />
            <h2 className="font-display text-base font-bold text-white">
              {tr(language, 'Catat Undangan Pionir Baru', 'Log a New Pioneer Invite')}
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              placeholder={tr(language, 'Nama lengkap', 'Full name')}
              className="rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
            <input
              type="text"
              required
              value={inviteHandle}
              onChange={(e) => setInviteHandle(e.target.value)}
              placeholder="@username"
              className="rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
            <select
              value={inviteHub}
              onChange={(e) => setInviteHub(e.target.value)}
              className="rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
            >
              {federationHubs.map((h) => (
                <option key={h.id} value={h.name}>
                  {h.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-950 transition hover:bg-cyan-400"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>{tr(language, 'Tambah Undangan (Menunggu Aksi)', 'Add Invite (Pending Action)')}</span>
          </button>

          {/* Invites table */}
          <div className="space-y-2 pt-2">
            {ambassadorInvites.map((inv) => {
              const isPending = inv.status === 'pending_first_action';
              return (
                <div
                  key={inv.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/25 p-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-white">
                      {inv.inviteeName} <span className="text-slate-400">({inv.inviteeHandle})</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {inv.hub} · {inv.invitedAt}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {isPending ? (
                      <>
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200">
                          <Clock className="h-3 w-3" />
                          {tr(language, 'Menunggu aksi pertama', 'Awaiting first action')}
                        </span>
                        <button
                          type="button"
                          onClick={() => verifyAmbassadorInvite(inv.id, 'verified_trade')}
                          className="rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-[10px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
                        >
                          {tr(language, 'Verifikasi Transaksi', 'Verify Trade')}
                        </button>
                      </>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-200">
                        <CheckCircle2 className="h-3 w-3" />
                        {inv.status === 'verified_trade'
                          ? tr(language, 'Terverifikasi: Transaksi', 'Verified: Trade')
                          : tr(language, 'Terverifikasi: Gotong Royong', 'Verified: Need Fulfilled')}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </form>
      </div>
    </div>
  );
}
