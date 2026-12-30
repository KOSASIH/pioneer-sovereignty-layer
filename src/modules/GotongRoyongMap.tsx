import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Handshake, Plus, X } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { WestJavaMap } from '../components/WestJavaMap';
import { usePSL } from '../context/PSLContext';
import { tr } from '../i18n/translations';
import { NeedItem } from '../types';

const EMERGENCY_CATS = new Set<NeedItem['category']>(['Food', 'Water', 'Medical', 'Transport']);

export function GotongRoyongMap() {
  const {
    needs,
    addNeed,
    offerHelpOnNeed,
    payNeed,
    language,
    highlightTarget,
    emergencyMode,
    triggerEmergencyTreasuryProposal,
  } = usePSL();
  const [selectedId, setSelectedId] = useState<string | null>(needs[0]?.id ?? null);
  const [categoryFilter, setCategoryFilter] = useState<'All' | NeedItem['category']>('All');
  const [postOpen, setPostOpen] = useState(false);
  const [matchingId, setMatchingId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('Luragung');
  const [category, setCategory] = useState<NeedItem['category']>('Food');
  const [quantity, setQuantity] = useState('25 kg');
  const [rewardPi, setRewardPi] = useState('8.5');
  const [urgency, setUrgency] = useState<NeedItem['urgency']>('Normal');
  const [details, setDetails] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const filteredNeeds = useMemo(() => {
    const base = needs.filter((n) => categoryFilter === 'All' || n.category === categoryFilter);
    if (!emergencyMode) return base;
    return [...base].sort((a, b) => {
      const aUrg = EMERGENCY_CATS.has(a.category) ? 1 : 0;
      const bUrg = EMERGENCY_CATS.has(b.category) ? 1 : 0;
      if (aUrg !== bUrg) return bUrg - aUrg;
      if (a.urgency !== b.urgency) return a.urgency === 'High' ? -1 : 1;
      return 0;
    });
  }, [needs, categoryFilter, emergencyMode]);

  const activeHighlight =
    highlightTarget?.module === 'gotong-royong' ? highlightTarget.id : null;
  const selectedNeed =
    needs.find((n) => n.id === (activeHighlight ?? selectedId)) ?? filteredNeeds[0] ?? null;

  const handleOfferHelp = (needId: string) => {
    setMatchingId(needId);
    window.setTimeout(() => {
      offerHelpOnNeed(needId);
      setMatchingId(null);
    }, 750);
  };

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || title.trim().length < 5) {
      setFormError(tr(language, 'Judul kebutuhan minimal 5 karakter.', 'Need title must be at least 5 characters.'));
      return;
    }
    const reward = Number(rewardPi);
    if (!Number.isFinite(reward) || reward < 0.5) {
      setFormError(tr(language, 'Imbalan minimal 0.5 Pi.', 'Minimum offer is 0.5 Pi.'));
      return;
    }
    setFormError(null);
    addNeed({
      title: title.trim(),
      titleId: title.trim(),
      category,
      requesterName: 'H. Deden Kartawijaya',
      requesterHandle: '@deden.luragung',
      location,
      urgency,
      rewardPi: reward,
      quantity: quantity.trim() || '1 unit',
      details: details.trim() || tr(language, 'Dipublikasikan langsung ke peta Gotong Royong.', 'Posted to the Gotong Royong map.'),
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
            {tr(language, 'EKONOMI GOTONG ROYONG', 'GOTONG ROYONG ECONOMY')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-wide text-slate-50">
            {tr(language, 'Peta Kebutuhan Langsung', 'Live Needs Map')}
          </h1>
        </div>
        <button
          onClick={() => setPostOpen(true)}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-amber-500 px-4 text-sm font-medium text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          {tr(language, 'Kirim Kebutuhan', 'Post a Need')}
        </button>
      </div>

      {emergencyMode && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/60 bg-rose-950/60 p-4 text-xs text-rose-100">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <div>
              <strong className="uppercase tracking-wider text-amber-200">
                {tr(language, 'Prioritas Darurat Aktif:', 'Emergency Priority Active:')}
              </strong>{' '}
              {tr(
                language,
                'Kebutuhan Pangan, Air, Medis, dan Transportasi dinaikkan ke paling atas.',
                'Food, Water, Medical, and Transport requests are pinned to the top.'
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={triggerEmergencyTreasuryProposal}
            className="shrink-0 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
          >
            {tr(language, 'Ajukan Proposal Dana Darurat', 'Release Emergency Treasury Proposal')}
          </button>
        </div>
      )}

      {/* Category filter */}
      <div className="flex flex-wrap gap-1.5">
        {(['All', 'Food', 'Water', 'Transport', 'Service', 'Energy', 'Medical', 'Tools'] as const).map(
          (cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-[36px] rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-violet-500/25 text-white ring-1 ring-violet-400/40'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-100'
              }`}
            >
              {cat === 'All' ? tr(language, 'Semua', 'All') : cat}
            </button>
          )
        )}
      </div>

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
                    {selectedNeed.privacyHubOnly && (
                      <span className="ml-2 rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-200">
                        {tr(language, 'MEDIS · PRIVAT HUB', 'HEALTH · HUB ONLY')}
                      </span>
                    )}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-semibold text-slate-50">
                    {language === 'id' ? selectedNeed.titleId : selectedNeed.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    {tr(language, 'Pemohon', 'Requester')}: {selectedNeed.requesterName} ({selectedNeed.requesterHandle})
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
                    <span>{tr(language, 'Memverifikasi kedekatan & reputasi MIZAN...', 'Verifying proximity & MIZAN reputation...')}</span>
                  </motion.div>
                ) : selectedNeed.status === 'Open' ? (
                  <motion.div key="open" className="mt-5 flex flex-wrap gap-3">
                    <button
                      onClick={() => handleOfferHelp(selectedNeed.id)}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-violet-600 px-4 text-sm font-medium text-white hover:bg-violet-500"
                    >
                      <Handshake className="h-4 w-4" />
                      {tr(language, 'Tawarkan Bantuan & Cocokkan', 'Offer Help & Match')}
                    </button>
                  </motion.div>
                ) : selectedNeed.status === 'Matched' ? (
                  <motion.div
                    key="matched"
                    className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/70 pt-4"
                  >
                    <p className="text-sm text-violet-200">
                      {tr(language, 'Cocok dengan', 'Matched with')}{' '}
                      <span className="font-medium text-white">{selectedNeed.helperName}</span>
                    </p>
                    <button
                      onClick={() => payNeed(selectedNeed.id)}
                      className="min-h-[42px] rounded-lg bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-500"
                    >
                      {tr(language, 'Selesaikan & Bayar', 'Fulfill & Pay')} {selectedNeed.rewardPi.toFixed(2)} Pi
                    </button>
                  </motion.div>
                ) : (
                  <motion.div key="done" className="mt-5 flex items-center gap-2 text-sm text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    {tr(language, 'Selesai dibayar — skor kedua Pionir naik!', 'Settled in Pi — both Pioneers gained trust score!')}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Feed */}
        <div className="psl-panel rounded-2xl p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h2 className="font-display text-lg font-medium text-slate-100">
              {tr(language, 'Daftar Kebutuhan Hari Ini', 'Today\'s Live Requests')}
            </h2>
            <span className="font-mono-tabular text-xs text-slate-400">
              {filteredNeeds.length} {tr(language, 'item', 'items')}
            </span>
          </div>
          {filteredNeeds.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              <p>{tr(language, 'Belum ada kebutuhan pada kategori ini.', 'No requests in this category yet.')}</p>
              <button
                onClick={() => setCategoryFilter('All')}
                className="mt-3 text-xs text-cyan-300 underline"
              >
                {tr(language, 'Tampilkan semua kategori', 'Show all categories')}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredNeeds.map((need) => {
                const isSelected = selectedNeed?.id === need.id;
                const isHighlighted = activeHighlight === need.id;
                const isEmergencyItem = emergencyMode && EMERGENCY_CATS.has(need.category);
                return (
                  <button
                    key={need.id}
                    onClick={() => setSelectedId(need.id)}
                    className={`w-full rounded-xl p-4 text-left transition-all ${
                      isHighlighted
                        ? 'border border-amber-400 bg-amber-500/15 shadow-[0_0_24px_-8px_rgba(251,191,36,0.8)]'
                        : isEmergencyItem
                        ? 'border border-rose-400/70 bg-rose-950/45 shadow-[0_0_20px_-10px_rgba(244,63,94,0.85)]'
                        : isSelected
                        ? 'border border-amber-400/50 bg-amber-500/10'
                        : 'border border-slate-800/70 bg-slate-900/40 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-slate-100">
                        {language === 'id' ? need.titleId : need.title}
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
          )}
        </div>
      </div>

      {/* Post Need Modal */}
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
                  {tr(language, 'Kirim Kebutuhan Gotong Royong', 'Post a Gotong Royong Need')}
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
                <label className="mb-1 block text-xs text-slate-400">
                  {tr(language, 'Apa yang dibutuhkan?', 'What is needed?')}
                </label>
                <input
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setFormError(null);
                  }}
                  placeholder={tr(language, 'cth. Antar 20 kg beras ke Cikaso', 'e.g. 20 kg rice delivery to Cikaso')}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-amber-500/60"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">{tr(language, 'Lokasi', 'Location')}</label>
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
                  <label className="mb-1 block text-xs text-slate-400">{tr(language, 'Kategori', 'Category')}</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as NeedItem['category'])}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                  >
                    <option value="Food">Food</option>
                    <option value="Water">Water</option>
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
                  <label className="mb-1 block text-xs text-slate-400">{tr(language, 'Jumlah', 'Quantity')}</label>
                  <input
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">{tr(language, 'Imbalan (Pi)', 'Offer (Pi)')}</label>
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
                  <label className="mb-1 block text-xs text-slate-400">{tr(language, 'Urgensi', 'Urgency')}</label>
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
                <label className="mb-1 block text-xs text-slate-400">{tr(language, 'Keterangan', 'Details')}</label>
                <textarea
                  rows={2}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                />
              </div>
              {formError && <p className="text-xs text-rose-400">{formError}</p>}
              <button
                type="submit"
                className="min-h-[44px] w-full rounded-lg bg-amber-500 text-sm font-medium text-slate-950 hover:bg-amber-400"
              >
                {tr(language, 'Publikasikan ke Peta', 'Publish Need to Map')}
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
