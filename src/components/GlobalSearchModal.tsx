import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Globe2,
  Landmark,
  LifeBuoy,
  MapPin,
  Scale,
  Search,
  ShieldCheck,
  Store,
  TrendingUp,
  Truck,
  X,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { ACADEMY_TRACKS } from '../data/v5SeedData';
import { pickCopy, tr } from '../i18n/translations';
import { ModuleId } from '../types';

interface PaletteItem {
  id: string;
  entityId: string;
  module: ModuleId;
  category: 'pioneer' | 'need' | 'skill' | 'shop' | 'project' | 'hub' | 'proposal' | 'guardian' | 'oracle' | 'logistics' | 'academy';
  title: string;
  subtitle: string;
}

export function GlobalSearchModal() {
  const {
    searchModalOpen,
    setSearchModalOpen,
    pioneers,
    shopProducts,
    needs,
    skills,
    treasuryProjects,
    federationHubs,
    onboardedShops,
    proposals,
    guardians,
    oracleItems,
    logisticsRoutes,
    jumpToResult,
    language,
  } = usePSL();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();
    const list: PaletteItem[] = [];

    pioneers
      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.handle.toLowerCase().includes(q) || p.location.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((p) =>
        list.push({
          id: `pi-${p.id}`,
          entityId: p.id,
          module: 'vault',
          category: 'pioneer',
          title: p.name,
          subtitle: `${p.handle} · ${p.location} · MIZAN ${p.trustScore}`,
        })
      );

    needs
      .filter((n) => !q || n.title.toLowerCase().includes(q) || n.titleId.toLowerCase().includes(q) || n.location.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((n) =>
        list.push({
          id: `nd-${n.id}`,
          entityId: n.id,
          module: 'gotong-royong',
          category: 'need',
          title: language === 'id' ? n.titleId : n.title,
          subtitle: `${n.location} · ${n.rewardPi.toFixed(1)} Pi · ${n.status}`,
        })
      );

    treasuryProjects
      .filter((t) => !q || t.title.toLowerCase().includes(q) || t.titleId.toLowerCase().includes(q) || t.location.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((t) =>
        list.push({
          id: `tr-${t.id}`,
          entityId: t.id,
          module: 'treasury',
          category: 'project',
          title: language === 'id' ? t.titleId : t.title,
          subtitle: `${t.location} · ${t.fundedPi}/${t.targetPi} Pi`,
        })
      );

    skills
      .filter((s) => !q || s.name.toLowerCase().includes(q) || s.profession.toLowerCase().includes(q) || s.professionId.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((s) =>
        list.push({
          id: `sk-${s.id}`,
          entityId: s.id,
          module: 'skills',
          category: 'skill',
          title: `${s.name} — ${language === 'id' ? s.professionId : s.profession}`,
          subtitle: `${s.location} · ${s.ratePiPerHour} Pi/hr`,
        })
      );

    shopProducts
      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.nameId.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((p) =>
        list.push({
          id: `sp-${p.id}`,
          entityId: p.id,
          module: 'shop-ai',
          category: 'shop',
          title: language === 'id' ? p.nameId : p.name,
          subtitle: `Warung Berkah · ${p.stock} ${p.unit} · ${p.pricePi} Pi`,
        })
      );

    federationHubs
      .filter((h) => !q || h.name.toLowerCase().includes(q) || h.country.toLowerCase().includes(q) || h.region.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((h) =>
        list.push({
          id: `hb-${h.id}`,
          entityId: h.id,
          module: 'federation',
          category: 'hub',
          title: `${h.name} (${h.status})`,
          subtitle: `${h.country} · ${h.pioneers} pioneers · ${h.activeShops} shops`,
        })
      );

    onboardedShops
      .filter((s) => !q || s.name.toLowerCase().includes(q) || s.location.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((s) =>
        list.push({
          id: `os-${s.id}`,
          entityId: s.id,
          module: 'shop-kit',
          category: 'shop',
          title: s.name,
          subtitle: `${s.location} · ${s.verificationBadge}`,
        })
      );

    proposals
      .filter((p) => !q || p.title.toLowerCase().includes(q) || p.titleId.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((p) =>
        list.push({
          id: `gp-${p.id}`,
          entityId: p.id,
          module: 'governance',
          category: 'proposal',
          title: language === 'id' ? p.titleId : p.title,
          subtitle: `${p.category} · ${p.status}`,
        })
      );

    guardians
      .filter((g) => !q || g.name.toLowerCase().includes(q) || g.hub.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((g) =>
        list.push({
          id: `gd-${g.id}`,
          entityId: g.id,
          module: 'guardians',
          category: 'guardian',
          title: g.name,
          subtitle: `${g.hub} Guardian · MIZAN ${g.trustScore}`,
        })
      );

    oracleItems
      .filter((o) => !q || o.nameId.toLowerCase().includes(q) || o.nameEn.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((o) =>
        list.push({
          id: `or-${o.id}`,
          entityId: o.id,
          module: 'oracle',
          category: 'oracle',
          title: language === 'id' ? o.nameId : o.nameEn,
          subtitle: `Price Oracle · ${o.hubPrices[0]?.minPi.toFixed(2)}–${o.hubPrices[0]?.maxPi.toFixed(2)} Pi/${o.unit}`,
        })
      );

    logisticsRoutes
      .filter((r) => !q || r.origin.toLowerCase().includes(q) || r.destination.toLowerCase().includes(q) || r.courierName.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((r) =>
        list.push({
          id: `lg-${r.id}`,
          entityId: r.id,
          module: 'logistics',
          category: 'logistics',
          title: `${r.origin} → ${r.destination}`,
          subtitle: `${r.courierName} · ${r.availableKg} kg · ${r.rewardPiPerKg} Pi/kg`,
        })
      );

    ACADEMY_TRACKS
      .filter((t) => !q || t.titleId.toLowerCase().includes(q) || t.titleEn.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((t) =>
        list.push({
          id: `ac-${t.id}`,
          entityId: t.id,
          module: 'academy',
          category: 'academy',
          title: language === 'id' ? t.titleId : t.titleEn,
          subtitle: `Academy · ${t.readMinutes} min · +${t.trustBonus} trust`,
        })
      );

    return list;
  }, [query, pioneers, needs, treasuryProjects, skills, shopProducts, federationHubs, onboardedShops, proposals, guardians, oracleItems, logisticsRoutes, language]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, searchModalOpen]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(items.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && items[activeIndex]) {
      e.preventDefault();
      const target = items[activeIndex];
      jumpToResult(target.module, target.entityId);
      setSearchModalOpen(false);
    }
  };

  const iconFor = (cat: PaletteItem['category']) => {
    if (cat === 'pioneer') return { Icon: ShieldCheck, color: 'text-cyan-400' };
    if (cat === 'need') return { Icon: MapPin, color: 'text-amber-400' };
    if (cat === 'project') return { Icon: Landmark, color: 'text-amber-300' };
    if (cat === 'skill') return { Icon: Clock, color: 'text-violet-400' };
    if (cat === 'hub') return { Icon: Globe2, color: 'text-violet-300' };
    if (cat === 'proposal') return { Icon: Scale, color: 'text-cyan-300' };
    if (cat === 'guardian') return { Icon: LifeBuoy, color: 'text-emerald-300' };
    if (cat === 'oracle') return { Icon: TrendingUp, color: 'text-cyan-400' };
    if (cat === 'logistics') return { Icon: Truck, color: 'text-violet-300' };
    if (cat === 'academy') return { Icon: BookOpen, color: 'text-emerald-300' };
    return { Icon: Store, color: 'text-emerald-400' };
  };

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
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-cyan-500/35 bg-[#080D1B] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3.5">
              <Search className="h-4 w-4 text-cyan-400" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={pickCopy('searchPlaceholder', language)}
                className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 outline-none"
              />
              <button
                onClick={() => setSearchModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close command palette"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[58vh] space-y-1 overflow-y-auto p-3">
              {items.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-400">
                  {tr(language, `Tidak ada hasil untuk "${query}".`, `No results for "${query}".`)}
                </p>
              ) : (
                items.map((item, idx) => {
                  const { Icon, color } = iconFor(item.category);
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        jumpToResult(item.module, item.entityId);
                        setSearchModalOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                        active ? 'bg-violet-500/20 text-white' : 'text-slate-300 hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Icon className={`h-4 w-4 shrink-0 ${color}`} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{item.title}</p>
                          <p className="truncate text-xs text-slate-400">{item.subtitle}</p>
                        </div>
                      </div>
                      <ArrowRight className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-cyan-300' : 'text-slate-600'}`} />
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-800/80 px-4 py-2 text-[11px] font-mono-tabular text-slate-500">
              <span>↑↓ {tr(language, 'Navigasi', 'Navigate')} · Enter {tr(language, 'Buka', 'Open')}</span>
              <span>Esc {tr(language, 'Tutup', 'Close')}</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
