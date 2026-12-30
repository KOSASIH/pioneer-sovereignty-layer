import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Handshake, Plus, X } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { WestJavaMap } from '../components/WestJavaMap';
import { usePSL } from '../context/PSLContext';
import { NeedItem } from '../types';

export function GotongRoyongMap() {
  const { needs, addNeed, offerHelpOnNeed, payNeed, language } = usePSL();
  const [selectedId, setSelectedId] = useState<string | null>(needs[0]?.id ?? null);
  const [categoryFilter, setCategoryFilter] = useState<'All' | NeedItem['category']>('All');
  const [postOpen, setPostOpen] = useState(false);
  const [matchingId, setMatchingId] = useState<string | null>(null);

  // Post need form state
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('Luragung');
  const [category, setCategory] = useState<NeedItem['category']>('Food');
  const [quantity, setQuantity] = useState('25 kg');
  const [rewardPi, setRewardPi] = useState('8.5');
  const [urgency, setUrgency] = useState<NeedItem['urgency']>('Normal');
  const [details, setDetails] = useState('');

  const filteredNeeds = useMemo(
    () => needs.filter((n) => categoryFilter === 'All' || n.category === categoryFilter),
    [needs, categoryFilter]
  );

  const selectedNeed = needs.find((n) => n.id === selectedId) ?? filteredNeeds[0] ?? null;

  const handleOfferHelp = (needId: string) => {
    setMatchingId(needId);
    window.setTimeout(() => {
      offerHelpOnNeed(needId);
      setMatchingId(null);
    }, 950);
  };

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addNeed({
      title: title.trim(),
      titleId: title.trim(),
      category,
      requesterName: 'You',
      requesterHandle: '@deden.luragung',
      location,
      urgency,
      rewardPi: Math.max(0.5, Number(rewardPi) || 1),
      quantity: quantity.trim() || '1 unit',
      details: details.trim() || 'Posted directly to the West Java Gotong Royong network.',
    });
    setTitle('');
    setDetails('');
    setPostOpen(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.2em] text-amber-300">
            GOTONG ROYONG ECONOMY
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-wide text-slate-50">
            {language === 'en' ? 'Live Needs Map' : 'Peta Kebutuhan Langsung'}
          </h1>
        </div>
        <button
          onClick={() => setPostOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          {language === 'en' ? 'Post a Need' : 'Kirim Kebutuhan'}
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5">
        {(['All', 'Food', 'Transport', 'Service', 'Energy', 'Medical', 'Tools'] as const).map(
          (cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-violet-500/25 text-white ring-1 ring-violet-400/40'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-100'
              }`}
            >
              {cat}
            </button>
          )
        )}
      </div>

      {/* Map + Inspector */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <WestJavaMap
            needs={filteredNeeds}
            selectedNeedId={selectedNeed?.id ?? null}
            onSelectNeed={(id) => setSelectedId(id)}
          />

          {selectedNeed && (
            <div className="psl-panel-violet rounded-2xl p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
                <div>
                  <p className="font-mono-tabular text-xs text-slate-400">
                    {selectedNeed.location} · {selectedNeed.category} · {selectedNeed.createdAt}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-semibold text-slate-50">
                    {language === 'en' ? selectedNeed.title : selectedNeed.titleId}
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Requested by {selectedNeed.requesterName} ({selectedNeed.requesterHandle})
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono-tabular text-2xl font-semibold text-amber-300">
                    {selectedNeed.rewardPi.toFixed(2)} Pi
                  </p>
                  <p className="text-xs text-slate-400">{selectedNeed.quantity}</p>
                </div>
              </div>

              <p className="mt-4 text-sm text-slate-300">{selectedNeed.details}</p>

              <AnimatePresence mode="wait">
                {matchingId === selectedNeed.id ? (
                  <motion.div
                    key="matching"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-5 flex items-center gap-3 rounded-xl bg-violet-500/15 px-4 py-3 text-sm text-violet-200"
                  >
                    <Handshake className="h-4 w-4 animate-pulse text-amber-300" />
                    <span>Verifying proximity & MIZAN reputation match...</span>
                  </motion.div>
                ) : selectedNeed.status === 'Open' ? (
                  <motion.div key="open" className="mt-5 flex flex-wrap gap-3">
                    <button
                      onClick={() => handleOfferHelp(selectedNeed.id)}
                      className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"
                    >
                      <Handshake className="h-4 w-4" />
                      Offer Help & Match
                    </button>
                  </motion.div>
                ) : selectedNeed.status === 'Matched' ? (
                  <motion.div
                    key="matched"
                    className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/70 pt-4"
                  >
                    <p className="text-sm text-violet-200">
                      Matched with <span className="font-medium text-white">{selectedNeed.helperName}</span>
                    </p>
                    <button
                      onClick={() => payNeed(selectedNeed.id)}
                      className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
                    >
                      Settle {selectedNeed.rewardPi.toFixed(2)} Pi
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="done"
                    className="mt-5 flex items-center gap-2 text-sm text-emerald-400"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Completed & settled in Pi
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Live Needs Feed */}
        <div className="psl-panel rounded-2xl p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h2 className="font-display text-lg font-medium text-slate-100">
              Today&apos;s Live Requests
            </h2>
            <span className="font-mono-tabular text-xs text-slate-400">
              {filteredNeeds.length} active
            </span>
          </div>
          <div className="space-y-3">
            {filteredNeeds.map((need) => {
              const isSelected = selectedNeed?.id === need.id;
              return (
                <button
                  key={need.id}
                  onClick={() => setSelectedId(need.id)}
                  className={`w-full rounded-xl p-4 text-left transition-all ${
                    isSelected
                      ? 'border border-amber-400/50 bg-amber-500/10'
                      : 'border border-slate-800/70 bg-slate-900/40 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-slate-100">
                      {language === 'en' ? need.title : need.titleId}
                    </p>
                    <span className="shrink-0 font-mono-tabular text-xs font-medium text-amber-300">
                      {need.rewardPi.toFixed(1)} Pi
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-mono-tabular text-slate-400">
                    <span>{need.location}</span>
                    <span aria-hidden="true">·</span>
                    <span>{need.category}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        need.status === 'Completed'
                          ? 'text-emerald-400'
                          : need.status === 'Matched'
                          ? 'text-violet-300'
                          : need.urgency === 'High'
                          ? 'text-amber-300'
                          : 'text-cyan-300'
                      }
                    >
                      {need.status}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Post a Need Modal */}
      <AnimatePresence>
        {postOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPostOpen(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.form
              onSubmit={handlePost}
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              className="relative z-10 w-full max-w-md space-y-4 rounded-2xl border border-amber-500/30 bg-[#080D1B] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="font-display text-lg font-medium text-slate-100">
                  Post a Gotong Royong Need
                </h3>
                <button
                  type="button"
                  onClick={() => setPostOpen(false)}
                  className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">What is needed?</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. 20 kg rice delivery to Cikaso"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-amber-500/60"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Location</label>
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                  >
                    <option>Luragung</option>
                    <option>Kuningan</option>
                    <option>Cirebon</option>
                    <option>Majalengka</option>
                    <option>Ciamis</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as NeedItem['category'])}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                  >
                    <option value="Food">Food</option>
                    <option value="Transport">Transport</option>
                    <option value="Service">Service</option>
                    <option value="Energy">Energy</option>
                    <option value="Medical">Medical</option>
                    <option value="Tools">Tools</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Quantity</label>
                  <input
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Offer (Pi)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={rewardPi}
                    onChange={(e) => setRewardPi(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono-tabular text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Urgency</label>
                  <select
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value as NeedItem['urgency'])}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                  >
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Details</label>
                <textarea
                  rows={2}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-amber-500 py-2.5 text-sm font-medium text-slate-950 hover:bg-amber-400"
              >
                Publish Need to Map
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
