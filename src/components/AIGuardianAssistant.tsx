import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Send,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { tr } from '../i18n/translations';
import { analyzeScamMessage, answerGuardianQuestion } from '../services/intelligenceService';
import { GuardianChatMessage, ScamAnalysisResult } from '../types';

export function AIGuardianAssistant() {
  const {
    language,
    oracleItems,
    currentPioneer,
    setActiveModule,
    openScamReportFor,
  } = usePSL();

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'chat' | 'scam'>('chat');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<GuardianChatMessage[]>([
    {
      id: 'gm-welcome',
      role: 'assistant',
      text:
        language === 'id'
          ? 'Halo! Saya Guardian AI pendamping PSL. Tanya harga wajar hari ini, cara kerja skor MIZAN, atau cek pesan mencurigakan di tab Cek Penipuan. Ingat: jangan pernah bagikan 24 kata passphrase.'
          : 'Hello! I am your PSL AI Guardian companion. Ask about fair prices, MIZAN trust, or check suspicious messages in Scam Checker. Reminder: never share your 24-word passphrase.',
      timestamp: 'Now',
      reasoning:
        language === 'id'
          ? 'AI bersifat memberi saran saja — keputusan akhir selalu oleh manusia.'
          : 'Advisory only — humans always decide.',
    },
  ]);

  const [scamText, setScamText] = useState('');
  const [analysis, setAnalysis] = useState<ScamAnalysisResult | null>(null);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: GuardianChatMessage = {
      id: `gu-${Date.now()}`,
      role: 'user',
      text: q,
      timestamp: now,
    };
    const reply = answerGuardianQuestion(q, {
      lang: language,
      oracleItems,
      userTrust: currentPioneer.trustScore,
      userHub: currentPioneer.location.split(',')[0] || 'Luragung',
    });
    const botMsg: GuardianChatMessage = {
      id: `ga-${Date.now() + 1}`,
      role: 'assistant',
      text: reply.text,
      reasoning: reply.reasoning,
      relatedModule: reply.relatedModule,
      timestamp: now,
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scamText.trim()) return;
    setAnalysis(analyzeScamMessage(scamText, language));
  };

  const handleReportToMizan = () => {
    openScamReportFor(analysis?.detectedHandle ?? '@suspicious_sender');
    setOpen(false);
  };

  return (
    <>
      {/* Floating Trigger */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={tr(language, 'Buka Asisten AI Guardian', 'Open AI Guardian Assistant')}
        className="fixed right-5 bottom-5 z-50 flex h-13 items-center gap-2 rounded-full border border-cyan-400/50 bg-gradient-to-r from-violet-600 to-cyan-600 px-4 text-xs font-semibold text-white shadow-[0_0_28px_-4px_rgba(6,182,212,0.75)] transition hover:scale-105"
      >
        <Bot className="h-5 w-5" />
        <span className="hidden sm:inline">{tr(language, 'Guardian AI', 'AI Guardian')}</span>
      </button>

      {/* Modal Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="fixed right-4 bottom-22 z-50 flex max-h-[75vh] w-[min(92vw,400px)] flex-col overflow-hidden rounded-2xl border border-cyan-500/40 bg-[#060A16]/95 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-cyan-400" />
                <span className="font-display text-sm font-semibold text-white">
                  {tr(language, 'AI Guardian · Penasihat Warga', 'AI Guardian · Advisory')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close AI Guardian"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="grid grid-cols-2 gap-1 border-b border-slate-800 bg-slate-950/60 p-1.5 text-xs">
              <button
                type="button"
                onClick={() => setTab('chat')}
                className={`rounded-lg py-1.5 font-medium transition ${
                  tab === 'chat' ? 'bg-violet-500/30 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tr(language, 'Tanya Panduan', 'Ask Guide')}
              </button>
              <button
                type="button"
                onClick={() => setTab('scam')}
                className={`rounded-lg py-1.5 font-medium transition ${
                  tab === 'scam' ? 'bg-rose-500/30 text-rose-100' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tr(language, 'Apakah ini Penipuan?', 'Scam Checker')}
              </button>
            </div>

            {tab === 'chat' ? (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`space-y-1.5 rounded-xl p-3 ${
                        m.role === 'user'
                          ? 'ml-8 bg-violet-500/20 text-violet-100'
                          : 'mr-4 border border-slate-800 bg-slate-950/80 text-slate-200'
                      }`}
                    >
                      <p className="leading-relaxed">{m.text}</p>
                      {m.reasoning && (
                        <p className="text-[10px] text-cyan-300/90">
                          {tr(language, 'Alasan:', 'Reasoning:')} {m.reasoning}
                        </p>
                      )}
                      {m.relatedModule && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveModule(m.relatedModule!);
                            setOpen(false);
                          }}
                          className="text-[10px] font-semibold text-amber-300 underline"
                        >
                          {tr(language, 'Buka modul terkait', 'Open related module')}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <form onSubmit={handleSend} className="flex gap-2 border-t border-slate-800 p-3">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={tr(language, 'Tanya harga beras, MIZAN, mesh...', 'Ask rice price, MIZAN, mesh...')}
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-400"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500 text-slate-950 hover:bg-cyan-400"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
                <p className="text-slate-400">
                  {tr(
                    language,
                    'Tempel pesan mencurigakan di bawah. Kami memeriksa pola minta passphrase, janji untung tetap, akun palsu, dan tekanan terburu-buru.',
                    'Paste any suspicious message below. We check for passphrase phishing, fixed-profit promises, impersonation, and urgency tactics.'
                  )}
                </p>
                <form onSubmit={handleAnalyze} className="space-y-2">
                  <textarea
                    rows={4}
                    required
                    value={scamText}
                    onChange={(e) => setScamText(e.target.value)}
                    placeholder={tr(
                      language,
                      'Contoh: "Kirim 24 kata passphrase sekarang agar Pi Anda dobel 2x!"',
                      'Example: "Send your 24-word passphrase now to double your Pi!"'
                    )}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-xs text-slate-100 outline-none focus:border-rose-400"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-rose-500 px-3 py-2 font-semibold text-white hover:bg-rose-400"
                  >
                    {tr(language, 'Analisis Pesan Sekarang', 'Analyze Message')}
                  </button>
                </form>

                {analysis && (
                  <div
                    className={`space-y-2.5 rounded-xl border p-3.5 ${
                      analysis.level === 'Penipuan'
                        ? 'border-rose-500/50 bg-rose-950/35 text-rose-100'
                        : analysis.level === 'Waspada'
                        ? 'border-amber-500/50 bg-amber-950/35 text-amber-100'
                        : 'border-emerald-500/50 bg-emerald-950/30 text-emerald-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold">
                        {analysis.level === 'Penipuan' ? (
                          <ShieldAlert className="h-4 w-4 text-rose-400" />
                        ) : analysis.level === 'Waspada' ? (
                          <AlertTriangle className="h-4 w-4 text-amber-400" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        )}
                        {analysis.level}
                      </span>
                      <span className="font-mono-tabular text-[11px]">Risk {analysis.score}/100</span>
                    </div>
                    <p>{language === 'id' ? analysis.summaryId : analysis.summaryEn}</p>
                    <ul className="list-disc space-y-1 pl-4 text-[11px] opacity-90">
                      {(language === 'id' ? analysis.reasonsId : analysis.reasonsEn).map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                    {analysis.level !== 'Aman' && (
                      <button
                        type="button"
                        onClick={handleReportToMizan}
                        className="w-full rounded-lg bg-slate-950/80 border border-rose-400/50 px-3 py-2 text-[11px] font-semibold text-rose-200 hover:bg-slate-900"
                      >
                        {tr(language, 'Laporkan ke MIZAN', 'Report to MIZAN')}
                      </button>
                    )}
                  </div>
                )}

                <div className="flex items-start gap-2 rounded-lg border border-cyan-500/25 bg-cyan-500/10 p-2.5 text-[11px] text-cyan-200">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    {tr(
                      language,
                      'Guardian AI tidak pernah meminta passphrase Anda.',
                      'AI Guardian never asks for your passphrase.'
                    )}
                  </span>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
