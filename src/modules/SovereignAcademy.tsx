import { Award, BookOpen, CheckCircle2, Clock, Copy, Share2 } from 'lucide-react';
import { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { ACADEMY_TRACKS } from '../data/v5SeedData';
import { tr } from '../i18n/translations';

export function SovereignAcademy() {
  const { language, completedLessonIds, completeAcademyLesson, pushToast } = usePSL();
  const [selectedId, setSelectedId] = useState(ACADEMY_TRACKS[0].id);
  const [chosenOption, setChosenOption] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const track = ACADEMY_TRACKS.find((t) => t.id === selectedId) ?? ACADEMY_TRACKS[0];
  const isCompleted = completedLessonIds.includes(track.id);
  const isCorrect = submitted && chosenOption === track.quiz.correctIndex;

  const handleSelectTrack = (id: string) => {
    setSelectedId(id);
    setChosenOption(null);
    setSubmitted(false);
  };

  const handleCheckQuiz = () => {
    if (chosenOption === null) return;
    setSubmitted(true);
    if (chosenOption === track.quiz.correctIndex) {
      completeAcademyLesson(
        track.id,
        language === 'id' ? track.badgeLabelId : track.badgeLabelEn,
        track.trustBonus
      );
    }
  };

  const handleCopyWhatsApp = async () => {
    const text = language === 'id' ? track.whatsappSummaryId : track.whatsappSummaryEn;
    try {
      await navigator.clipboard.writeText(text);
      pushToast(
        tr(language, 'Ringkasan disalin untuk WhatsApp', 'Summary copied for WhatsApp'),
        tr(language, 'Bagikan ke grup kampung Anda!', 'Ready to teach your community!'),
        'emerald'
      );
    } catch {
      pushToast(tr(language, 'Gagal menyalin otomatis', 'Copy manually'), text, 'gold');
    }
  };

  const progressPct = Math.round((completedLessonIds.length / ACADEMY_TRACKS.length) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.18em] text-emerald-400">
            {tr(language, 'PENDIDIKAN KEDAULATAN WARGA', 'COMMUNITY SOVEREIGNTY EDUCATION')}
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-wide text-slate-100 sm:text-3xl">
            {tr(language, 'Akademi Berdaulat', 'Sovereign Academy')}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            {tr(
              language,
              '6 jalur belajar singkat 3–5 menit untuk menjaga keamanan Pi, mengelola warung, membangun reputasi MIZAN, dan siap dipakai mengajar di grup WhatsApp kampung.',
              '6 short 3–5 minute tracks covering Pi safety, shop management, MIZAN trust, offline mesh, cooperatives, and practical English.'
            )}
          </p>
        </div>
        <div className="psl-panel px-4 py-2.5 text-right font-mono-tabular">
          <p className="text-[11px] text-slate-400">{tr(language, 'Progres Lulus', 'Completed')}</p>
          <p className="text-lg font-bold text-emerald-300">
            {completedLessonIds.length}/{ACADEMY_TRACKS.length} ({progressPct}%)
          </p>
        </div>
      </div>

      {/* Track grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ACADEMY_TRACKS.map((item) => {
          const active = item.id === track.id;
          const done = completedLessonIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTrack(item.id)}
              className={`rounded-xl border p-4 text-left transition-all ${
                active
                  ? 'border-violet-400/60 bg-violet-500/15 shadow-[0_0_24px_-12px_rgba(139,92,246,0.9)]'
                  : 'border-slate-800/90 bg-slate-950/60 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-mono-tabular text-cyan-300">{item.category}</span>
                {done ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                    <Clock className="h-3 w-3" /> {item.readMinutes}m
                  </span>
                )}
              </div>
              <h3 className="font-display mt-2 text-sm font-semibold text-white">
                {language === 'id' ? item.titleId : item.titleEn}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                {language === 'id' ? item.summaryId : item.summaryEn}
              </p>
              <p className="mt-2 font-mono-tabular text-[11px] text-amber-300">
                +{item.trustBonus} trust · {language === 'id' ? item.badgeLabelId : item.badgeLabelEn}
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Lesson Viewer + Quiz */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="psl-panel space-y-5 p-5 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs text-emerald-300">
                <BookOpen className="h-4 w-4" />
                <span>{track.readMinutes} {tr(language, 'menit baca', 'min read')}</span>
                {isCompleted && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold">
                    <Award className="h-3 w-3" />
                    {tr(language, 'Lulus', 'Completed')}
                  </span>
                )}
              </div>
              <h2 className="font-display mt-1.5 text-xl font-bold text-white">
                {language === 'id' ? track.titleId : track.titleEn}
              </h2>
            </div>
            <button
              type="button"
              onClick={handleCopyWhatsApp}
              className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
            >
              <Share2 className="h-3.5 w-3.5" />
              {tr(language, 'Ajarkan ke Komunitas', 'Teach Community')}
              <Copy className="h-3 w-3" />
            </button>
          </div>

          <div className="space-y-4">
            {(language === 'id' ? track.sectionsId : track.sectionsEn).map((sec) => (
              <div key={sec.heading} className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-4">
                <h3 className="text-sm font-semibold text-slate-100">{sec.heading}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{sec.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Instant Quiz */}
        <div className="psl-panel-violet space-y-4 p-5">
          <h3 className="font-display text-base font-semibold text-white">
            {tr(language, 'Kuis Cepat & Lencana Paspor', 'Quick Quiz & Passport Badge')}
          </h3>
          <p className="text-sm text-slate-200">
            {language === 'id' ? track.quiz.questionId : track.quiz.questionEn}
          </p>

          <div className="space-y-2">
            {(language === 'id' ? track.quiz.optionsId : track.quiz.optionsEn).map((opt, idx) => {
              const selected = chosenOption === idx;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setChosenOption(idx);
                    setSubmitted(false);
                  }}
                  className={`w-full rounded-lg border p-3 text-left text-xs transition ${
                    selected
                      ? 'border-violet-400 bg-violet-500/25 text-white'
                      : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={chosenOption === null}
            onClick={handleCheckQuiz}
            className="w-full rounded-lg bg-violet-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-400 disabled:opacity-40"
          >
            {tr(language, 'Periksa Jawaban', 'Check Answer')}
          </button>

          {submitted && (
            <div
              className={`rounded-lg border p-3 text-xs ${
                isCorrect
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-100'
                  : 'border-rose-500/40 bg-rose-500/15 text-rose-100'
              }`}
            >
              {isCorrect
                ? language === 'id'
                  ? track.quiz.explanationId
                  : track.quiz.explanationEn
                : tr(
                    language,
                    'Belum tepat — coba baca kembali poin keamanan di samping dan pilih lagi.',
                    'Not quite — review the lesson card on the left and try again.'
                  )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
