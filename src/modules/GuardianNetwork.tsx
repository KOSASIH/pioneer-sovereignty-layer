import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  HelpCircle,
  LifeBuoy,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { usePSL } from '../context/PSLContext';
import { MODERATION_REASONS } from '../data/v7SeedData';
import { tr } from '../i18n/translations';
import { GuardianCase, GuardianCaseStatus, ModerationItemType } from '../types';

const STATUS_STYLE: Record<GuardianCaseStatus, string> = {
  Open: 'border-amber-400/50 bg-amber-500/15 text-amber-200',
  'In Review': 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200',
  Resolved: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200',
};

export function GuardianNetwork() {
  const {
    guardians,
    guardianCases,
    submitGuardianCase,
    guardianPrefill,
    setGuardianPrefill,
    language,
    pushToast,
    scamReports,
    communityPlugins,
    onboardedShops,
    ambassadorInvites,
    pioneers,
    moderationHistory,
    resolveModerationItem,
    userRole,
  } = usePSL();

  const [issueType, setIssueType] = useState<GuardianCase['issueType']>('Payment Dispute');
  const [targetHandle, setTargetHandle] = useState('');
  const [txRef, setTxRef] = useState('');
  const [assignedGuardianId, setAssignedGuardianId] = useState(guardians[0]?.id ?? 'grd-1');
  const [description, setDescription] = useState('');
  const [selectedReason, setSelectedReason] = useState(MODERATION_REASONS.Approved[0]);
  const [activeQueueFilter, setActiveQueueFilter] = useState<'all' | ModerationItemType>('all');

  const pendingQueue = useMemo(() => {
    const items: Array<{
      id: string;
      type: ModerationItemType;
      title: string;
      category: string;
      summary: string;
      reporterTrust: number;
      targetHandle?: string;
    }> = [];

    scamReports
      .filter((r) => r.status === 'Open')
      .forEach((r) => {
        const rep = pioneers.find((p) => p.handle.toLowerCase() === r.reporterHandle.toLowerCase());
        items.push({
          id: r.id,
          type: 'scam_report',
          title: `Laporan ${r.targetHandle}`,
          category: r.category,
          summary: r.description,
          reporterTrust: rep?.trustScore ?? 650,
          targetHandle: r.targetHandle,
        });
      });

    communityPlugins
      .filter((p) => p.reviewStatus !== 'Approved')
      .forEach((p) => {
        items.push({
          id: p.id,
          type: 'plugin',
          title: `Plugin: ${p.name}`,
          category: p.category,
          summary: language === 'en' ? p.descriptionEn : p.descriptionId,
          reporterTrust: 710,
        });
      });

    onboardedShops
      .filter((s) => s.verificationBadge === 'Registered')
      .forEach((s) => {
        items.push({
          id: s.id,
          type: 'shop',
          title: `Verifikasi Warung: ${s.name}`,
          category: s.category,
          summary: `${s.location} · Pemilik ${s.ownerUsername}`,
          reporterTrust: 680,
        });
      });

    ambassadorInvites
      .filter((i) => i.status === 'pending_first_action')
      .forEach((i) => {
        items.push({
          id: i.id,
          type: 'ambassador',
          title: `Nominasi Duta: ${i.inviteeName}`,
          category: i.hub,
          summary: `Undangan ${i.inviteeHandle} menunggu verifikasi aktivitas pertama.`,
          reporterTrust: 720,
        });
      });

    return items;
  }, [ambassadorInvites, communityPlugins, language, onboardedShops, pioneers, scamReports]);

  const filteredQueue =
    activeQueueFilter === 'all'
      ? pendingQueue
      : pendingQueue.filter((item) => item.type === activeQueueFilter);

  useEffect(() => {
    if (guardianPrefill) {
      if (guardianPrefill.targetHandle) setTargetHandle(guardianPrefill.targetHandle);
      if (guardianPrefill.txRef) setTxRef(guardianPrefill.txRef);
      setIssueType(guardianPrefill.txRef ? 'Payment Dispute' : 'Trust Review');
      setGuardianPrefill(null);
    }
  }, [guardianPrefill, setGuardianPrefill]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      pushToast(tr(language, 'Jelaskan masalah Anda', 'Please describe the issue'), undefined, 'rose');
      return;
    }
    submitGuardianCase({
      issueType,
      description,
      targetHandle: targetHandle || undefined,
      txRef: txRef || undefined,
      assignedGuardianId,
    });
    setDescription('');
    setTargetHandle('');
    setTxRef('');
  };

  return (
    <div className="space-y-6">
      <div className="psl-panel-cyan rounded-2xl p-5 sm:p-6">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-cyan-200">
          <LifeBuoy className="h-3.5 w-3.5" />
          <span>{tr(language, 'Jaringan Guardian MIZAN', 'MIZAN Guardian Network')}</span>
        </div>
        <h1 className="font-display text-2xl font-bold tracking-wide text-white sm:text-3xl">
          {tr(language, 'Bantuan Manusia Nyata di Setiap Hub', 'Real Human Mediation in Every Hub')}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-300">
          {tr(
            language,
            'Jika ada sengketa pembayaran, dugaan penipuan, atau butuh verifikasi warung, hubungi Guardian lokal Anda secara langsung.',
            'For payment disputes, scam reviews, or shop verification, open a tracked case directly with a local hub Guardian.'
          )}
        </p>
      </div>

      {/* Guardian Directory */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {guardians.map((g) => (
          <div key={g.id} className="psl-panel rounded-2xl p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-white">{g.name}</h2>
                <div className="text-xs text-cyan-300">{g.handle}</div>
              </div>
              <span
                className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                  g.online ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]' : 'bg-slate-600'
                }`}
                title={g.online ? 'Online' : 'Away'}
              />
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
              <MapPin className="h-3 w-3 text-violet-300" />
              <span>{g.hub}</span>
            </div>
            <p className="mt-2 text-xs text-slate-300">{g.specialty}</p>
            <div className="mt-3 grid grid-cols-3 gap-1.5 border-y border-white/10 py-2 text-center text-[10px]">
              <div>
                <div className="font-mono-tabular font-bold text-cyan-300">{g.trustScore}</div>
                <div className="text-slate-400">Trust</div>
              </div>
              <div>
                <div className="font-mono-tabular font-bold text-white">{g.casesHandled}</div>
                <div className="text-slate-400">Cases</div>
              </div>
              <div>
                <div className="font-mono-tabular font-bold text-amber-300">{g.avgResponseMins}m</div>
                <div className="text-slate-400">Resp</div>
              </div>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1">
              {g.languages.map((lang) => (
                <span key={lang} className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-300">
                  {lang}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setAssignedGuardianId(g.id)}
              className={`mt-3 w-full rounded-lg border py-1.5 text-[11px] font-semibold transition ${
                assignedGuardianId === g.id
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                  : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {assignedGuardianId === g.id
                ? tr(language, 'Dipilih untuk Kasus', 'Selected for Case')
                : tr(language, 'Pilih Guardian', 'Select Guardian')}
            </button>
          </div>
        ))}
      </div>

      {/* Request Help Form & Case Tracking */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="psl-panel space-y-4 rounded-2xl p-5 lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <UserCheck className="h-4 w-4 text-cyan-300" />
            <h2 className="font-display text-base font-bold text-white">
              {tr(language, 'Minta Bantuan Guardian', 'Request Guardian Help')}
            </h2>
          </div>

          <label className="block text-xs text-slate-300">
            {tr(language, 'Jenis Masalah', 'Issue Type')}
            <select
              value={issueType}
              onChange={(e) => setIssueType(e.target.value as GuardianCase['issueType'])}
              className="mt-1 w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="Payment Dispute">Payment Dispute</option>
              <option value="Scam / Fraud">Scam / Fraud</option>
              <option value="Trust Review">Trust Review</option>
              <option value="Shop Verification">Shop Verification</option>
              <option value="Emergency Aid">Emergency Aid</option>
            </select>
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs text-slate-300">
              {tr(language, 'Akun Terkait (opsional)', 'Target Handle (optional)')}
              <input
                type="text"
                value={targetHandle}
                onChange={(e) => setTargetHandle(e.target.value)}
                placeholder="@username"
                className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </label>
            <label className="block text-xs text-slate-300">
              {tr(language, 'Ref Transaksi (opsional)', 'Tx Reference (optional)')}
              <input
                type="text"
                value={txRef}
                onChange={(e) => setTxRef(e.target.value)}
                placeholder="wt-1092"
                className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </label>
          </div>

          <label className="block text-xs text-slate-300">
            {tr(language, 'Guardian Tujuan', 'Assigned Guardian')}
            <select
              value={assignedGuardianId}
              onChange={(e) => setAssignedGuardianId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
            >
              {guardians.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.hub})
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs text-slate-300">
            {tr(language, 'Kronologi Singkat', 'Description')}
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={tr(language, 'Jelaskan apa yang terjadi dan bukti yang Anda miliki...', 'Describe the issue clearly...')}
              className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
          </label>

          <button
            type="submit"
            className="w-full rounded-xl bg-cyan-400 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-950 transition hover:bg-cyan-300"
          >
            {tr(language, 'Kirim Kasus ke Guardian', 'Open Tracked Case')}
          </button>
        </form>

        <div className="psl-panel space-y-3 rounded-2xl p-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="font-display text-base font-bold text-white">
              {tr(language, 'Pelacakan Kasus', 'Active Case Tracking')} ({guardianCases.length})
            </h2>
            <span className="text-[11px] text-slate-400">
              {tr(language, 'Dikelola juga di Konsol Admin', 'Also managed in Admin Console')}
            </span>
          </div>

          <div className="space-y-3">
            {guardianCases.map((c) => {
              const grd = guardians.find((g) => g.id === c.assignedGuardianId);
              return (
                <div key={c.id} className="rounded-xl border border-white/10 bg-black/25 p-4 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-white">{c.issueType}</span>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_STYLE[c.status]}`}>
                          {c.status}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-slate-400">
                        ID: {c.id} · {tr(language, 'Guardian', 'Guardian')}: <span className="text-cyan-200">{grd?.name ?? 'Hub Guardian'}</span>
                        {c.targetHandle ? ` · Target: ${c.targetHandle}` : ''}
                        {c.txRef ? ` · Ref: ${c.txRef}` : ''}
                      </div>
                    </div>
                    <span className="font-mono-tabular text-[10px] text-slate-400">{c.createdAt}</span>
                  </div>
                  <p className="mt-2 text-slate-200">{c.description}</p>
                  <div className="mt-3 space-y-1.5 border-t border-white/10 pt-2.5">
                    {c.timeline.map((step, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-[11px]">
                        {c.status === 'Resolved' && idx === c.timeline.length - 1 ? (
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        ) : idx === 0 ? (
                          <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                        ) : (
                          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
                        )}
                        <div>
                          <span className="font-mono-tabular text-slate-400">{step.time}</span> —{' '}
                          <span className="text-slate-200">{step.note}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* V7 Unified Guardian Moderation Queue */}
      <div className="psl-panel-violet space-y-5 rounded-2xl p-6">
        <div className="flex flex-col gap-3 border-b border-white/10 pb-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-amber-300">
              <ClipboardList className="h-3.5 w-3.5" />
              <span>
                PSL V7 · {tr(language, 'Antrian Moderasi Guardian', 'Guardian Moderation Queue')}
                {userRole === 'guardian' ? ' (Aktif)' : ''}
              </span>
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-white">
              {tr(language, 'Keputusan Komunitas Transparan', 'Transparent Community Moderation')}
            </h2>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center font-mono-tabular text-xs">
            <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-2">
              <div className="text-lg font-bold text-amber-200">{pendingQueue.length}</div>
              <div className="text-[10px] text-amber-300/80">{tr(language, 'Menunggu', 'Pending')}</div>
            </div>
            <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-3 py-2">
              <div className="text-lg font-bold text-emerald-200">{moderationHistory.length}</div>
              <div className="text-[10px] text-emerald-300/80">{tr(language, 'Selesai', 'Resolved')}</div>
            </div>
            <div className="rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-3 py-2">
              <div className="text-lg font-bold text-cyan-200">14m</div>
              <div className="text-[10px] text-cyan-300/80">{tr(language, 'Respon (Sim)', 'Avg Resp')}</div>
            </div>
          </div>
        </div>

        {/* Filter & Reason Picker */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5 text-xs">
            {(
              [
                ['all', tr(language, 'Semua', 'All')],
                ['scam_report', tr(language, 'Penipuan', 'Scam')],
                ['plugin', 'Plugin'],
                ['shop', tr(language, 'Warung', 'Shops')],
                ['ambassador', tr(language, 'Duta', 'Ambassador')],
              ] as Array<[typeof activeQueueFilter, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveQueueFilter(key)}
                className={`min-h-[36px] rounded-lg border px-3 font-semibold transition ${
                  activeQueueFilter === key
                    ? 'border-violet-400 bg-violet-500/25 text-white'
                    : 'border-white/10 bg-black/25 text-slate-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-300">
            <span className="shrink-0">{tr(language, 'Alasan keputusan:', 'Decision reason:')}</span>
            <select
              value={selectedReason}
              onChange={(e) => setSelectedReason(e.target.value)}
              className="min-h-[36px] rounded-lg border border-white/15 bg-[#050914] px-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
            >
              {[
                ...MODERATION_REASONS.Approved,
                ...MODERATION_REASONS.Rejected,
                ...MODERATION_REASONS['Needs Info'],
              ].map((reason) => (
                <option key={reason} value={reason}>
                  {reason}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Pending Queue List */}
        {filteredQueue.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-sm text-slate-300">
            {tr(
              language,
              'Antrian kategori ini sedang bersih. Semua laporan sudah ditinjau Guardian.',
              'This moderation queue is clear. All items have been reviewed.'
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredQueue.map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#050914]/85 p-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-full border border-violet-400/40 bg-violet-500/15 px-2 py-0.5 font-mono-tabular text-[10px] font-semibold uppercase text-violet-200">
                      <ShieldAlert className="h-3 w-3" />
                      {item.type}
                    </span>
                    <span className="font-mono-tabular text-slate-400">{item.category}</span>
                    <span className="font-mono-tabular text-cyan-300">
                      Trust pelapor: {item.reporterTrust}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-white">{item.title}</h3>
                  <p className="text-xs text-slate-300">{item.summary}</p>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      resolveModerationItem({
                        itemId: item.id,
                        itemType: item.type,
                        title: item.title,
                        targetHandle: item.targetHandle,
                        decision: 'Approved',
                        reason: selectedReason,
                      })
                    }
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-500 px-3 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {tr(language, 'Setujui', 'Approve')}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      resolveModerationItem({
                        itemId: item.id,
                        itemType: item.type,
                        title: item.title,
                        targetHandle: item.targetHandle,
                        decision: 'Needs Info',
                        reason: selectedReason,
                      })
                    }
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-500/15 px-3 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    {tr(language, 'Minta Info', 'Ask Info')}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      resolveModerationItem({
                        itemId: item.id,
                        itemType: item.type,
                        title: item.title,
                        targetHandle: item.targetHandle,
                        decision: 'Rejected',
                        reason: selectedReason,
                      })
                    }
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-rose-400/50 bg-rose-500/15 px-3 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    {tr(language, 'Tolak', 'Reject')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Resolved History */}
        <div className="border-t border-white/10 pt-4">
          <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-slate-300">
            {tr(language, 'Riwayat Keputusan Terselesaikan', 'Resolved Decision History')}
          </h3>
          <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
            {moderationHistory.map((h) => (
              <div
                key={h.id}
                className="flex flex-col gap-1 rounded-xl border border-white/10 bg-black/30 px-4 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <span className="font-semibold text-white">{h.title}</span>
                  <span className="ml-2 text-slate-400">— {h.reason}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2 font-mono-tabular">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                      h.decision === 'Approved'
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : h.decision === 'Rejected'
                        ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                        : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {h.decision}
                  </span>
                  <span className="text-[10px] text-slate-500">{h.decidedAt}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
