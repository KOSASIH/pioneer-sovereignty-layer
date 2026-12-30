import { Bug, Check, Copy, HelpCircle, MessageSquarePlus, Sparkles, X } from 'lucide-react';
import React, { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { tr } from '../i18n/translations';
import { FeedbackEntry, FeedbackStatus } from '../types';

const STATUS_BADGE: Record<FeedbackStatus, string> = {
  Diterima: 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200',
  'Sedang Dikerjakan': 'border-amber-400/45 bg-amber-500/15 text-amber-200',
  Selesai: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200',
};

export function FeedbackWidget() {
  const { feedbackItems, submitFeedback, language, pushToast } = usePSL();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<FeedbackEntry['kind']>('bug');
  const [message, setMessage] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    submitFeedback(kind, message);
    setMessage('');
  };

  const copyFormatted = async (entry: FeedbackEntry) => {
    const text = `[PSL V7 Feedback · ${entry.kind.toUpperCase()}]\nStatus: ${entry.status}\nWaktu: ${entry.createdAt}\nPesan: ${entry.message}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(entry.id);
      pushToast(tr(language, 'Teks siap ditempel ke WhatsApp / GitHub', 'Copied for WhatsApp / GitHub'), undefined, 'emerald');
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      pushToast(tr(language, 'Gagal menyalin', 'Copy failed'), undefined, 'rose');
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={tr(language, 'Kirim masukan atau lapor bug', 'Send feedback or report bug')}
        className="fixed bottom-5 left-5 z-40 inline-flex min-h-[46px] items-center gap-2 rounded-full border border-cyan-400/45 bg-[#071022]/95 px-4 text-xs font-bold text-cyan-100 shadow-[0_8px_28px_-8px_rgba(6,182,212,0.6)] backdrop-blur-md transition hover:border-cyan-300 hover:bg-[#0c1a36]"
      >
        <MessageSquarePlus className="h-4 w-4 text-cyan-300" />
        <span className="hidden sm:inline">{tr(language, 'Masukan / Bug', 'Feedback')}</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[68] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={tr(language, 'Masukan & Laporan Bug Komunitas', 'Community Feedback & Bug Reporting')}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-cyan-400/35 bg-[#070c18] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <p className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-cyan-300">
                  PSL V7 · {tr(language, 'Suara Komunitas', 'Community Voice')}
                </p>
                <h2 className="font-display text-lg font-bold text-white">
                  {tr(language, 'Lapor Bug, Saran, atau Minta Bantuan', 'Report Bug, Suggest, or Ask Help')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={tr(language, 'Tutup', 'Close')}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: 'bug' as const, label: tr(language, 'Lapor Bug', 'Bug'), icon: Bug },
                    { key: 'feature' as const, label: tr(language, 'Saran Fitur', 'Feature'), icon: Sparkles },
                    { key: 'help' as const, label: tr(language, 'Bantuan', 'Help'), icon: HelpCircle },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setKind(item.key)}
                        className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition ${
                          kind === item.key
                            ? 'border-cyan-400 bg-cyan-500/20 text-white'
                            : 'border-white/10 bg-black/30 text-slate-400 hover:text-white'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {item.label}
                      </button>
                    );
                  })}
                </div>
                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={tr(
                    language,
                    'Tulis masukan Anda dengan bahasa sederhana...',
                    'Describe the bug, suggestion, or question plainly...'
                  )}
                  className="w-full rounded-xl border border-slate-700 bg-[#050914] p-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[44px] w-full rounded-xl bg-cyan-400 text-xs font-bold uppercase tracking-wider text-slate-950 hover:bg-cyan-300"
                >
                  {tr(language, 'Kirim ke Papan Masukan Lokal', 'Submit to Local Board')}
                </button>
              </form>

              <div className="space-y-2.5 border-t border-white/10 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {tr(language, 'Papan Masukan Komunitas (Simulasi)', 'Community Feedback Board (Simulated)')}
                </p>
                {feedbackItems.map((entry) => (
                  <div key={entry.id} className="rounded-xl border border-white/10 bg-black/30 p-3.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-tabular uppercase text-slate-400">
                        {entry.kind} · {entry.createdAt}
                      </span>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_BADGE[entry.status]}`}>
                        {entry.status}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-100">{entry.message}</p>
                    <button
                      type="button"
                      onClick={() => void copyFormatted(entry)}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-cyan-300 hover:text-cyan-200"
                    >
                      {copiedId === entry.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedId === entry.id
                        ? tr(language, 'Disalin!', 'Copied!')
                        : tr(language, 'Salin untuk WhatsApp / GitHub', 'Copy for WhatsApp / GitHub')}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
