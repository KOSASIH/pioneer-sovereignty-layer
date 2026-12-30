import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageSquare,
  Plus,
  Scale,
  Send,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { computeVoteWeight, usePSL } from '../context/PSLContext';
import { tr } from '../i18n/translations';
import { ProposalCategory, ProposalStatus } from '../types';

const STATUS_STYLE: Record<ProposalStatus, string> = {
  Draft: 'border-slate-400/40 bg-slate-500/15 text-slate-300',
  Voting: 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200',
  Passed: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200',
  Rejected: 'border-rose-400/50 bg-rose-500/15 text-rose-200',
  Executed: 'border-amber-400/50 bg-amber-500/15 text-amber-200',
};

const CATEGORIES: ProposalCategory[] = ['Treasury', 'Trust Rules', 'Hub', 'Safety'];

function daysUntil(dateStr: string): string {
  const diff = Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (!Number.isFinite(diff) || diff <= 0) return 'Ended';
  return `${diff}d left`;
}

export function GovernanceHub() {
  const {
    proposals,
    currentPioneer,
    createProposal,
    voteOnProposal,
    addProposalComment,
    language,
    pushToast,
  } = usePSL();

  const [filterCat, setFilterCat] = useState<'All' | ProposalCategory>('All');
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ProposalCategory>('Treasury');
  const [description, setDescription] = useState('');
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  const weight = computeVoteWeight(currentPioneer.trustScore);

  const visibleProposals = proposals.filter((p) =>
    filterCat === 'All' ? true : p.category === filterCat
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      pushToast(tr(language, 'Isi judul dan deskripsi proposal', 'Enter title and description'), undefined, 'rose');
      return;
    }
    createProposal({ title, category, description });
    setTitle('');
    setDescription('');
    setShowCreate(false);
  };

  const handleComment = (proposalId: string) => {
    const draft = (commentDrafts[proposalId] ?? '').trim();
    if (!draft) return;
    addProposalComment(proposalId, draft);
    setCommentDrafts((prev) => ({ ...prev, [proposalId]: '' }));
  };

  return (
    <div className="space-y-6">
      <div className="psl-panel-cyan rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-cyan-200">
              <Scale className="h-3.5 w-3.5" />
              <span>{tr(language, 'Tata Kelola Komunitas', 'Community Governance', 'Pamamahala ng Komunidad', 'Shugabancin Al’umma')}</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-wide text-white sm:text-3xl">
              {tr(language, 'Suara Berbasis Kepercayaan, Bukan Paus', 'Trust-Weighted Voting, Anti-Whale')}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">
              {tr(
                language,
                'Setiap Pionir mendapat 1 suara dasar + bonus reputasi MIZAN (maksimal 3, total maks 4 suara) agar tidak ada satu pihak pun yang mendominasi.',
                'Every Pioneer receives 1 base vote plus up to 3 MIZAN trust bonus votes (max 4 total) so whales can never dominate community decisions.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
          >
            <Plus className="h-4 w-4" />
            <span>{tr(language, 'Buat Proposal', 'New Proposal')}</span>
          </button>
        </div>

        {/* Transparent Vote Weight Breakdown */}
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-black/30 p-3.5 text-xs">
          <ShieldCheck className="h-4 w-4 shrink-0 text-cyan-300" />
          <span className="text-slate-300">
            {tr(language, 'Kekuatan Suara Anda', 'Your Voting Power')}:
          </span>
          <span className="rounded bg-white/10 px-2 py-0.5 font-mono-tabular font-semibold text-white">
            Base {weight.base}
          </span>
          <span className="text-slate-500">+</span>
          <span className="rounded bg-cyan-500/20 px-2 py-0.5 font-mono-tabular font-semibold text-cyan-200">
            Trust Bonus {weight.trustBonus} (score {currentPioneer.trustScore})
          </span>
          <span className="text-slate-500">=</span>
          <span className="rounded bg-amber-500/20 px-2.5 py-0.5 font-mono-tabular font-bold text-amber-200">
            {weight.total} / 4 max
          </span>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {(['All', ...CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCat(cat)}
            className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
              filterCat === cat
                ? 'border-cyan-400 bg-cyan-500/20 text-white'
                : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Proposal Cards */}
      <div className="space-y-4">
        {visibleProposals.map((prop) => {
          const totalVotes = Math.max(1, prop.votesForWeight + prop.votesAgainstWeight);
          const forPct = Math.round((prop.votesForWeight / totalVotes) * 100);
          const againstPct = 100 - forPct;
          const isOpen = prop.status === 'Voting';
          return (
            <article key={prop.id} className="psl-panel rounded-2xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="rounded-md border border-violet-400/35 bg-violet-500/15 px-2 py-0.5 font-semibold text-violet-200">
                      {prop.category}
                    </span>
                    <span className={`rounded-full border px-2.5 py-0.5 font-semibold ${STATUS_STYLE[prop.status]}`}>
                      {prop.status}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Clock className="h-3 w-3" />
                      {isOpen ? daysUntil(prop.endsAt) : prop.endsAt}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-white">
                    {language === 'id' ? prop.titleId : prop.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-300">
                    {language === 'id' ? prop.descriptionId : prop.description}
                  </p>
                  <div className="mt-2 text-[11px] text-slate-400">
                    {tr(language, 'Pengusul', 'Proposer')}: <span className="text-slate-200">{prop.proposerHandle}</span> · {prop.voterHandles.length} {tr(language, 'pemilih unik', 'unique voters')}
                  </div>
                </div>
              </div>

              {/* Result Bar */}
              <div className="mt-4 space-y-1.5">
                <div className="flex justify-between text-xs font-mono-tabular">
                  <span className="text-emerald-300">
                    {tr(language, 'Setuju', 'Support')}: {prop.votesForWeight} ({forPct}%)
                  </span>
                  <span className="text-rose-300">
                    {tr(language, 'Tolak', 'Against')}: {prop.votesAgainstWeight} ({againstPct}%)
                  </span>
                </div>
                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all"
                    style={{ width: `${forPct}%` }}
                  />
                  <div
                    className="h-full bg-rose-500 transition-all"
                    style={{ width: `${againstPct}%` }}
                  />
                </div>
              </div>

              {/* Voting Buttons */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {isOpen && !prop.userVote && (
                  <>
                    <button
                      type="button"
                      onClick={() => voteOnProposal(prop.id, 'for')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/25"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      <span>{tr(language, `Setuju (+${weight.total})`, `Vote For (+${weight.total})`)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => voteOnProposal(prop.id, 'against')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/50 bg-rose-500/15 px-3.5 py-2 text-xs font-bold text-rose-200 transition hover:bg-rose-500/25"
                    >
                      <ThumbsDown className="h-3.5 w-3.5" />
                      <span>{tr(language, `Tolak (+${weight.total})`, `Vote Against (+${weight.total})`)}</span>
                    </button>
                  </>
                )}
                {prop.userVote && (
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {tr(
                      language,
                      `Suara Anda tercatat: ${prop.userVote === 'for' ? 'Setuju' : 'Tolak'}`,
                      `Your vote recorded: ${prop.userVote === 'for' ? 'For' : 'Against'}`
                    )}
                  </span>
                )}
              </div>

              {/* Discussion */}
              <div className="mt-5 border-t border-white/10 pt-4">
                <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                  <MessageSquare className="h-3.5 w-3.5 text-violet-300" />
                  <span>{tr(language, 'Diskusi', 'Discussion')} ({prop.comments.length})</span>
                </div>
                <div className="space-y-2">
                  {prop.comments.map((cm) => (
                    <div key={cm.id} className="rounded-xl border border-white/5 bg-black/25 px-3 py-2 text-xs">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span className="font-semibold text-violet-200">
                          {cm.authorName} ({cm.authorHandle})
                        </span>
                        <span>{cm.createdAt}</span>
                      </div>
                      <p className="mt-1 text-slate-200">{cm.text}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={commentDrafts[prop.id] ?? ''}
                    onChange={(e) => setCommentDrafts((prev) => ({ ...prev, [prop.id]: e.target.value }))}
                    onKeyDown={(e) => e.key === 'Enter' && handleComment(prop.id)}
                    placeholder={tr(language, 'Tulis masukan untuk komunitas...', 'Share your feedback...')}
                    className="flex-1 rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleComment(prop.id)}
                    aria-label={tr(language, 'Kirim komentar', 'Post comment')}
                    className="inline-flex items-center gap-1 rounded-xl border border-cyan-400/40 bg-cyan-500/20 px-3 py-2 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/30"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Create Proposal Modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCreate(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={tr(language, 'Buat Proposal Baru', 'Create New Proposal')}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleCreate}
              className="psl-panel-cyan w-full max-w-lg space-y-4 rounded-2xl border border-cyan-400/40 p-6"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="font-display text-lg font-bold text-white">
                  {tr(language, 'Ajukan Proposal Komunitas', 'Submit Community Proposal')}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  aria-label={tr(language, 'Tutup', 'Close')}
                  className="rounded-lg p-1 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <label className="block text-xs text-slate-300">
                {tr(language, 'Judul Proposal', 'Proposal Title')}
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </label>
              <label className="block text-xs text-slate-300">
                {tr(language, 'Kategori', 'Category')}
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProposalCategory)}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs text-slate-300">
                {tr(language, 'Deskripsi & Dampak', 'Description & Impact')}
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </label>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300"
                >
                  {tr(language, 'Batal', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300"
                >
                  {tr(language, 'Terbitkan Voting', 'Publish for Voting')}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
