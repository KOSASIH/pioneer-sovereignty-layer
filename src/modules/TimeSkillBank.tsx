import { AnimatePresence, motion } from 'framer-motion';
import { CalendarClock, Clock, ShieldCheck, X } from 'lucide-react';
import React, { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { TX_STATUS_LABELS, UI_COPY, tr } from '../i18n/translations';
import { SkillListing } from '../types';

export function TimeSkillBank() {
  const { skills, skillBookings, bookSkill, walletBalance, language, highlightTarget } = usePSL();
  const [selectedSkill, setSelectedSkill] = useState<SkillListing | null>(null);
  const [hours, setHours] = useState(2);
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSkill) return;
    const total = selectedSkill.ratePiPerHour * hours;
    if (total > walletBalance) {
      setFormError(
        tr(
          language,
          `Saldo tidak cukup (dibutuhkan ${total.toFixed(2)} Pi, tersedia ${walletBalance.toFixed(2)} Pi).`,
          `Insufficient balance (need ${total.toFixed(2)} Pi, available ${walletBalance.toFixed(2)} Pi).`
        )
      );
      return;
    }
    setFormError(null);
    if (bookSkill(selectedSkill.id, hours, note)) {
      setSelectedSkill(null);
      setNote('');
      setHours(2);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.2em] text-violet-300">
            {tr(language, 'PASAR TENAGA & KEPEDULIAN', 'HUMAN LABOR & CARE MARKET')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-wide text-slate-50">
            {tr(language, 'Bank Waktu & Keahlian', 'Time & Skill Bank')}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {tr(
              language,
              'Tukar waktu, bukan sekadar barang. Setiap pesanan masuk ke linimasa Paspor Reputasi.',
              'Trade time, not just goods. Every booking is added live to your Passport timeline.'
            )}
          </p>
        </div>
        <div className="text-xs font-mono-tabular text-slate-400">
          {skills.reduce((s, sk) => s + sk.hoursAvailable, 0)} {tr(language, 'jam tersedia', 'hrs open')} ·{' '}
          {skillBookings.length} {tr(language, 'dipesan', 'booked')}
        </div>
      </div>

      {/* Skills Grid */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {skills.map((skill) => {
          const highlighted = highlightTarget?.module === 'skills' && highlightTarget.id === skill.id;
          return (
            <div
              key={skill.id}
              className={`flex flex-col justify-between rounded-2xl p-6 transition-all ${
                highlighted
                  ? 'border border-amber-400 bg-amber-500/15 shadow-[0_0_28px_-8px_rgba(251,191,36,0.85)]'
                  : 'psl-panel psl-panel-interactive'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono-tabular text-cyan-300">
                      {language === 'id' ? skill.professionId : skill.profession}
                    </p>
                    <h2 className="mt-1 font-display text-xl font-semibold text-slate-50">
                      {skill.name}
                    </h2>
                    <p className="text-xs text-slate-400">
                      {skill.handle} · {skill.location}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-mono-tabular text-lg font-semibold text-amber-300">
                      {skill.ratePiPerHour.toFixed(1)} Pi
                    </p>
                    <p className="text-[11px] text-slate-500">{tr(language, 'per jam', 'per hour')}</p>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-300">
                  {language === 'id' ? skill.summaryId : skill.summary}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-mono-tabular text-slate-400">
                  <span className="inline-flex items-center gap-1 text-cyan-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {skill.reputation}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {skill.hoursAvailable} {tr(language, 'jam', 'h')}
                  </span>
                  <span>{skill.completedSessions} {tr(language, 'sesi', 'sessions')}</span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-4">
                <span className="text-xs text-slate-400">{skill.nextSlot}</span>
                <button
                  disabled={skill.hoursAvailable === 0}
                  onClick={() => {
                    setSelectedSkill(skill);
                    setHours(Math.min(2, skill.hoursAvailable));
                    setFormError(null);
                  }}
                  className="min-h-[38px] rounded-lg bg-violet-600 px-3.5 text-xs font-medium text-white transition-colors hover:bg-violet-500 disabled:opacity-40"
                >
                  {tr(language, 'Pesan Sesi', 'Book Session')}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bookings List */}
      <div className="psl-panel rounded-2xl p-6">
        <div className="mb-4 flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-cyan-400" />
            <h3 className="font-display text-lg font-medium text-slate-100">
              {tr(language, 'Sesi Keahlian Anda', 'Your Booked Skill Sessions')}
            </h3>
          </div>
          <span className="font-mono-tabular text-xs text-slate-400">
            {skillBookings.length} {tr(language, 'terjadwal', 'scheduled')}
          </span>
        </div>

        {skillBookings.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">
            {tr(
              language,
              'Belum ada sesi dipesan. Pilih pengrajin, perawat, guru, sopir, atau mekanik di atas.',
              'No sessions booked yet. Choose a craftsman, nurse, teacher, driver, or mechanic above.'
            )}
          </p>
        ) : (
          <div className="divide-y divide-slate-800/60">
            {skillBookings.map((b) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-4 py-3 text-sm">
                <div>
                  <p className="font-medium text-slate-100">
                    {b.providerName} · {b.profession}
                  </p>
                  <p className="text-xs text-slate-400">
                    {b.hours} {tr(language, 'jam', 'h')} · {b.slot} · {b.note}
                  </p>
                </div>
                <div className="text-right font-mono-tabular">
                  <p className="font-medium text-amber-300">{b.totalPi.toFixed(2)} Pi</p>
                  <p className={`text-[11px] ${b.status === 'settled' ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {TX_STATUS_LABELS[b.status]?.[language] ?? b.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      <AnimatePresence>
        {selectedSkill && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedSkill(null)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.form
              onSubmit={handleConfirmBooking}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative z-10 w-full max-w-md space-y-4 rounded-2xl border border-violet-500/35 bg-[#080D1B] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="font-display text-lg font-medium text-slate-100">
                  {tr(language, 'Pesan', 'Book')} {selectedSkill.name}
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedSkill(null)}
                  className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs text-slate-400">
                {language === 'id' ? selectedSkill.professionId : selectedSkill.profession} ·{' '}
                {selectedSkill.ratePiPerHour} Pi/jam · {selectedSkill.nextSlot}
              </p>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  {tr(language, `Durasi jam (maks ${selectedSkill.hoursAvailable})`, `Hours needed (max ${selectedSkill.hoursAvailable})`)}
                </label>
                <input
                  type="number"
                  min={1}
                  max={selectedSkill.hoursAvailable}
                  value={hours}
                  onChange={(e) => {
                    setHours(Math.max(1, Number(e.target.value)));
                    setFormError(null);
                  }}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono-tabular text-sm text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  {tr(language, 'Catatan Tugas', 'Task Note')}
                </label>
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={tr(language, 'Lokasi & kebutuhan bantuan...', 'Where & what needs help...')}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                />
              </div>
              {formError && <p className="text-xs text-rose-400">{formError}</p>}
              <div className="flex items-center justify-between border-t border-slate-800 pt-3 text-sm">
                <span className="text-slate-400">
                  Total ({tr(language, 'Saldo', 'Bal')}: {walletBalance.toFixed(2)} Pi)
                </span>
                <span className="font-mono-tabular font-semibold text-amber-300">
                  {(selectedSkill.ratePiPerHour * hours).toFixed(2)} Pi
                </span>
              </div>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedSkill(null)}
                  className="min-h-[42px] flex-1 rounded-lg border border-slate-700 text-xs text-slate-300"
                >
                  {UI_COPY.cancel[language]}
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] flex-1 rounded-lg bg-violet-600 text-xs font-medium text-white hover:bg-violet-500"
                >
                  {UI_COPY.confirm[language]}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
