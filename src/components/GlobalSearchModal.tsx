import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Clock, MapPin, Search, ShieldCheck, Store, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { UI_COPY } from '../i18n/translations';

export function GlobalSearchModal() {
  const {
    searchModalOpen,
    setSearchModalOpen,
    pioneers,
    shopProducts,
    needs,
    skills,
    setActiveModule,
    setSelectedPioneerId,
    language,
  } = usePSL();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedPioneers = pioneers
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.handle.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q)
      )
      .slice(0, 4);

    const matchedNeeds = needs
      .filter(
        (n) =>
          !q ||
          n.title.toLowerCase().includes(q) ||
          n.titleId.toLowerCase().includes(q) ||
          n.location.toLowerCase().includes(q)
      )
      .slice(0, 3);

    const matchedSkills = skills
      .filter(
        (s) =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.profession.toLowerCase().includes(q) ||
          s.location.toLowerCase().includes(q)
      )
      .slice(0, 3);

    const matchedProducts = shopProducts
      .filter(
        (p) =>
          !q || p.name.toLowerCase().includes(q) || p.nameId.toLowerCase().includes(q)
      )
      .slice(0, 3);

    return { matchedPioneers, matchedNeeds, matchedSkills, matchedProducts };
  }, [query, pioneers, needs, skills, shopProducts]);

  const totalCount =
    results.matchedPioneers.length +
    results.matchedNeeds.length +
    results.matchedSkills.length +
    results.matchedProducts.length;

  return (
    <AnimatePresence>
      {searchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-24">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchModalOpen(false)}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-cyan-500/30 bg-[#080D1B] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3.5">
              <Search className="h-4 w-4 text-cyan-400" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={UI_COPY.searchPlaceholder[language]}
                className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 outline-none"
              />
              <button
                onClick={() => setSearchModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] space-y-5 overflow-y-auto p-4">
              {totalCount === 0 && (
                <p className="py-8 text-center text-sm text-slate-400">
                  No matches found for &ldquo;{query}&rdquo;.
                </p>
              )}

              {results.matchedPioneers.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-400">
                    <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
                    Pioneers
                  </p>
                  <div className="space-y-1">
                    {results.matchedPioneers.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setSelectedPioneerId(p.id);
                          setActiveModule('vault');
                          setSearchModalOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-slate-800/70"
                      >
                        <div>
                          <p className="font-medium text-slate-100">{p.name}</p>
                          <p className="text-xs text-slate-400">
                            {p.handle} · {p.location} · Score {p.trustScore}
                          </p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.matchedNeeds.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-400">
                    <MapPin className="h-3.5 w-3.5 text-amber-400" />
                    Gotong Royong Needs
                  </p>
                  <div className="space-y-1">
                    {results.matchedNeeds.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => {
                          setActiveModule('gotong-royong');
                          setSearchModalOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-slate-800/70"
                      >
                        <div>
                          <p className="font-medium text-slate-100">
                            {language === 'en' ? n.title : n.titleId}
                          </p>
                          <p className="text-xs text-slate-400">
                            {n.location} · {n.rewardPi.toFixed(1)} Pi
                          </p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.matchedSkills.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-400">
                    <Clock className="h-3.5 w-3.5 text-violet-400" />
                    Time & Skill Bank
                  </p>
                  <div className="space-y-1">
                    {results.matchedSkills.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => {
                          setActiveModule('skills');
                          setSearchModalOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-slate-800/70"
                      >
                        <div>
                          <p className="font-medium text-slate-100">
                            {s.name} — {language === 'en' ? s.profession : s.professionId}
                          </p>
                          <p className="text-xs text-slate-400">
                            {s.location} · {s.ratePiPerHour} Pi/hr
                          </p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.matchedProducts.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-400">
                    <Store className="h-3.5 w-3.5 text-emerald-400" />
                    Warung Berkah Stock
                  </p>
                  <div className="space-y-1">
                    {results.matchedProducts.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setActiveModule('shop-ai');
                          setSearchModalOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-slate-800/70"
                      >
                        <div>
                          <p className="font-medium text-slate-100">
                            {language === 'en' ? p.name : p.nameId}
                          </p>
                          <p className="text-xs text-slate-400">
                            {p.stock} {p.unit} · {p.pricePi} Pi
                          </p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
