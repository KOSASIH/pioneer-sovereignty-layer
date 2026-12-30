import { AnimatePresence, motion } from 'framer-motion';
import { CalendarClock, Clock, ShieldCheck, X } from 'lucide-react';
import React, { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { SkillListing } from '../types';

export function TimeSkillBank() {
  const { skills, skillBookings, bookSkill, walletBalance, language } = usePSL();
  const [selectedSkill, setSelectedSkill] = useState<SkillListing | null>(null);
  const [hours, setHours] = useState(2);
  const [note, setNote] = useState('');

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSkill) return;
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
            HUMAN LABOR & CARE MARKET
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-wide text-slate-50">
            {language === 'en' ? 'Time & Skill Bank' : 'Bank Waktu & Keahlian'}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Trade time, not just goods. Every booking is backed by MIZAN reputation.
          </p>
        </div>
        <div className="text-xs font-mono-tabular text-slate-400">
          {skills.reduce((s, sk) => s + sk.hoursAvailable, 0)} hrs available · {skillBookings.length} booked
        </div>
      </div>

      {/* Skills Grid */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {skills.map((skill) => (
          <div
            key={skill.id}
            className="psl-panel psl-panel-interactive flex flex-col justify-between rounded-2xl p-6"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-mono-tabular text-cyan-300">
                    {language === 'en' ? skill.profession : skill.professionId}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-semibold text-slate-50">
                    {skill.name}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {skill.handle} · {skill.location}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono-tabular text-lg font-semibold text-amber-300">
                    {skill.ratePiPerHour.toFixed(1)} Pi
                  </p>
                  <p className="text-[11px] text-slate-500">per hour</p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-300">{skill.summary}</p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-mono-tabular text-slate-400">
                <span className="inline-flex items-center gap-1 text-cyan-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {skill.reputation}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {skill.hoursAvailable}h open
                </span>
                <span>{skill.completedSessions} sessions</span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-4">
              <span className="text-xs text-slate-400">{skill.nextSlot}</span>
              <button
                disabled={skill.hoursAvailable === 0}
                onClick={() => {
                  setSelectedSkill(skill);
                  setHours(Math.min(2, skill.hoursAvailable));
                }}
                className="rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-violet-500 disabled:opacity-40"
              >
                Book Session
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Your Booked Sessions */}
      <div className="psl-panel rounded-2xl p-6">
        <div className="mb-4 flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-cyan-400" />
            <h3 className="font-display text-lg font-medium text-slate-100">
              Your Booked Skill Sessions
            </h3>
          </div>
          <span className="font-mono-tabular text-xs text-slate-400">
            {skillBookings.length} scheduled
          </span>
        </div>

        {skillBookings.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">
            No sessions booked yet. Select a craftsman, nurse, teacher, driver, or mechanic above.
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
                    {b.hours}h · {b.slot} · {b.note}
                  </p>
                </div>
                <span className="font-mono-tabular font-medium text-amber-300">
                  {b.totalPi.toFixed(2)} Pi
                </span>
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
                  Book {selectedSkill.name}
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
                {selectedSkill.profession} · {selectedSkill.ratePiPerHour} Pi/hr · Next slot:{' '}
                {selectedSkill.nextSlot}
              </p>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Hours needed (max {selectedSkill.hoursAvailable})
                </label>
                <input
                  type="number"
                  min={1}
                  max={selectedSkill.hoursAvailable}
                  value={hours}
                  onChange={(e) => setHours(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono-tabular text-sm text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Task Note</label>
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Describe where & what needs help..."
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                />
              </div>
              <div className="flex items-center justify-between border-t border-slate-800 pt-3 text-sm">
                <span className="text-slate-400">Total (Bal: {walletBalance.toFixed(2)} Pi)</span>
                <span className="font-mono-tabular font-semibold text-amber-300">
                  {(selectedSkill.ratePiPerHour * hours).toFixed(2)} Pi
                </span>
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-violet-600 py-2.5 text-sm font-medium text-white hover:bg-violet-500"
              >
                Confirm & Reserve Session
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
