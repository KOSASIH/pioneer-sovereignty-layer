import { AnimatePresence, motion } from 'framer-motion';
import {
  Bot,
  Clock,
  Globe2,
  Landmark,
  LayoutDashboard,
  Lock,
  MapPin,
  Menu,
  RefreshCw,
  Search,
  ShieldCheck,
  Sprout,
  UserCheck,
  Wallet,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { GROUP_LABELS, NAV_ITEMS, UI_COPY, tr } from '../i18n/translations';
import { ModuleId } from '../types';

const MODULE_ICONS: Record<ModuleId, React.ComponentType<{ className?: string }>> = {
  command: LayoutDashboard,
  vault: ShieldCheck,
  'gotong-royong': MapPin,
  'shop-ai': Bot,
  treasury: Landmark,
  mesh: Wifi,
  sovereignty: Sprout,
  skills: Clock,
  passport: UserCheck,
  admin: Lock,
};

const GROUPS: Array<'overview' | 'trust' | 'economy' | 'infra' | 'governance'> = [
  'overview',
  'trust',
  'economy',
  'infra',
  'governance',
];

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    activeModule,
    setActiveModule,
    language,
    setLanguage,
    walletBalance,
    setWalletModalOpen,
    setSearchModalOpen,
    meshOnline,
    queuedCount,
    isSyncingQueue,
    syncMeshQueue,
    toggleMeshOnline,
    activityFeed,
  } = usePSL();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelectModule = (id: ModuleId) => {
    setActiveModule(id);
    setMobileMenuOpen(false);
  };

  const tickerItems = activityFeed.slice(0, 8);

  return (
    <div className="relative z-10 flex min-h-screen flex-col">
      {/* Global Offline Mode Banner — visible on ANY module */}
      <AnimatePresence>
        {(!meshOnline || isSyncingQueue) && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={`relative z-50 overflow-hidden border-b ${
              isSyncingQueue
                ? 'border-cyan-500/40 bg-cyan-950/90 text-cyan-100'
                : 'border-amber-500/40 bg-amber-950/90 text-amber-100'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6 lg:px-8">
              <div className="flex items-center gap-2.5">
                {isSyncingQueue ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-cyan-300" />
                ) : (
                  <WifiOff className="h-3.5 w-3.5 text-amber-300" />
                )}
                <span className="font-mono-tabular font-semibold tracking-wider">
                  {isSyncingQueue ? UI_COPY.syncing[language] : UI_COPY.offlineBanner[language]}
                </span>
                <span className="hidden text-amber-200/80 md:inline">
                  · {UI_COPY.offlineBannerSub[language]}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono-tabular text-amber-200">
                  {queuedCount} {tr(language, 'antri', 'queued')}
                </span>
                {!isSyncingQueue && (
                  <button
                    onClick={syncMeshQueue}
                    className="rounded-md bg-emerald-500 px-3 py-1 text-[11px] font-semibold text-slate-950 transition-colors hover:bg-emerald-400 whitespace-nowrap"
                  >
                    {UI_COPY.syncNow[language]}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#050812]/88 backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Left */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/60 text-slate-300 hover:border-violet-500/40 hover:text-white lg:hidden"
              aria-label="Toggle module menu"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <button
              onClick={() => handleSelectModule('command')}
              className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-400/40 bg-violet-500/15 shadow-[0_0_20px_-4px_rgba(139,92,246,0.75)]">
                <Globe2 className="h-4 w-4 text-violet-300" />
              </span>
              <span className="font-display text-lg font-semibold tracking-[0.22em] text-slate-100">
                PSL
              </span>
            </button>
          </div>

          {/* Center desktop quick nav */}
          <nav className="hidden xl:flex items-center gap-6 text-sm text-slate-400">
            {(['command', 'vault', 'gotong-royong', 'treasury', 'mesh'] as ModuleId[]).map((id) => {
              const item = NAV_ITEMS.find((n) => n.id === id)!;
              const isActive = activeModule === id;
              return (
                <button
                  key={id}
                  onClick={() => handleSelectModule(id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                    isActive ? 'text-slate-100 font-medium' : 'hover:text-slate-200'
                  }`}
                >
                  {language === 'id' ? item.labelId : item.labelEn}
                  {isActive && (
                    <motion.span
                      layoutId="topNavUnderline"
                      className="absolute right-0 -bottom-0.5 left-0 h-[2px] bg-gradient-to-r from-violet-400 via-cyan-400 to-amber-400"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setSearchModalOpen(true)}
              className="flex h-10 items-center gap-2 rounded-lg border border-slate-800/90 bg-slate-900/60 px-2.5 text-xs text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-white whitespace-nowrap shrink-0 sm:px-3"
              aria-label="Open command palette"
            >
              <Search className="h-3.5 w-3.5 text-cyan-400" />
              <span className="hidden md:inline">{tr(language, 'Cari', 'Search')}</span>
            </button>

            <div className="flex items-center rounded-lg border border-slate-800/90 bg-slate-900/60 p-0.5 shrink-0">
              <button
                onClick={() => setLanguage('id')}
                className={`min-h-[32px] rounded-md px-2 text-[11px] font-mono-tabular transition-colors ${
                  language === 'id'
                    ? 'bg-violet-500/30 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ID
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`min-h-[32px] rounded-md px-2 text-[11px] font-mono-tabular transition-colors ${
                  language === 'en'
                    ? 'bg-violet-500/30 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                EN
              </button>
            </div>

            <button
              onClick={() => setWalletModalOpen(true)}
              className="relative flex h-10 items-center gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 text-xs font-medium text-amber-200 transition-all hover:border-amber-400/60 hover:bg-amber-500/15 whitespace-nowrap shrink-0"
            >
              <Wallet className="h-3.5 w-3.5 text-amber-400" />
              <span className="font-mono-tabular">{walletBalance.toFixed(2)} Pi</span>
              {queuedCount > 0 && (
                <span className="font-mono-tabular text-[10px] text-amber-300">
                  ({queuedCount})
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Live transaction ticker strip */}
        <div className="overflow-hidden border-t border-slate-800/60 bg-[#040710]/90 py-1.5">
          <div className="psl-ticker-track gap-10 px-4">
            {[...tickerItems, ...tickerItems].map((evt, idx) => (
              <div
                key={`${evt.id}-${idx}`}
                className={`flex items-center gap-2 text-[11px] font-mono-tabular whitespace-nowrap ${
                  evt.isUserAction ? 'text-amber-300' : 'text-slate-400'
                }`}
              >
                <span className={evt.isUserAction ? 'text-amber-400' : 'text-cyan-400'}>
                  {evt.isUserAction ? UI_COPY.yourAction[language] : evt.location}
                </span>
                <span aria-hidden="true" className="text-slate-700">·</span>
                <span className={evt.isUserAction ? 'text-amber-100' : 'text-slate-300'}>
                  {language === 'id' ? evt.messageId : evt.message}
                </span>
                {evt.amountPi !== undefined && (
                  <>
                    <span aria-hidden="true" className="text-slate-700">·</span>
                    <span className="text-amber-300">{evt.amountPi.toFixed(2)} Pi</span>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Main layout */}
      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden w-60 shrink-0 border-r border-slate-800/70 bg-[#050812]/65 backdrop-blur-md lg:flex lg:flex-col">
          <div className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
            {GROUPS.map((group) => {
              const items = NAV_ITEMS.filter((n) => n.group === group);
              return (
                <div key={group} className="space-y-1">
                  <p className="px-3 pb-1 text-[11px] font-medium tracking-[0.14em] text-slate-500">
                    {GROUP_LABELS[group][language]}
                  </p>
                  {items.map((item) => {
                    const Icon = item.id === 'mesh' && !meshOnline ? WifiOff : MODULE_ICONS[item.id];
                    const isActive = activeModule === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleSelectModule(item.id)}
                        className={`flex min-h-[40px] w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-all whitespace-nowrap ${
                          isActive
                            ? 'border border-violet-500/35 bg-violet-500/15 text-white shadow-[0_0_20px_-10px_rgba(139,92,246,0.8)]'
                            : 'border border-transparent text-slate-400 hover:bg-slate-900/70 hover:text-slate-100'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive
                              ? 'text-violet-300'
                              : item.id === 'mesh' && !meshOnline
                              ? 'text-amber-400'
                              : 'text-slate-500'
                          }`}
                        />
                        <span className="truncate">
                          {language === 'id' ? item.labelId : item.labelEn}
                        </span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>

          <div className="border-t border-slate-800/70 p-4 text-xs text-slate-400">
            <button
              onClick={toggleMeshOnline}
              className={`flex min-h-[38px] w-full items-center justify-between rounded-lg border px-3 py-2 text-xs font-mono-tabular transition-colors ${
                meshOnline
                  ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/15'
                  : 'border-amber-500/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/20'
              }`}
            >
              <span>{meshOnline ? UI_COPY.internetOnline[language] : UI_COPY.internetOffline[language]}</span>
              {meshOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            </button>
            {queuedCount > 0 && (
              <p className="mt-2 font-mono-tabular text-[11px] text-amber-300">
                {queuedCount} {tr(language, 'transaksi antri offline', 'transactions queued offline')}
              </p>
            )}
          </div>
        </aside>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
              />
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="fixed inset-y-0 left-0 z-50 w-72 overflow-y-auto border-r border-slate-800 bg-[#060A16] p-4 lg:hidden"
              >
                <div className="mb-5 flex items-center justify-between border-b border-slate-800 pb-4">
                  <span className="font-display text-base font-semibold tracking-[0.22em] text-slate-100">
                    PSL
                  </span>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                    aria-label="Close navigation"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="space-y-5">
                  {GROUPS.map((group) => (
                    <div key={group} className="space-y-1">
                      <p className="px-2 pb-1 text-[11px] font-medium tracking-[0.14em] text-slate-500">
                        {GROUP_LABELS[group][language]}
                      </p>
                      {NAV_ITEMS.filter((n) => n.group === group).map((item) => {
                        const Icon = MODULE_ICONS[item.id];
                        const isActive = activeModule === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => handleSelectModule(item.id)}
                            className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${
                              isActive
                                ? 'bg-violet-500/20 text-white'
                                : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                            }`}
                          >
                            <Icon className="h-4 w-4 shrink-0 text-violet-300" />
                            <span>{language === 'id' ? item.labelId : item.labelEn}</span>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                  <button
                    onClick={() => {
                      toggleMeshOnline();
                      setMobileMenuOpen(false);
                    }}
                    className="flex min-h-[44px] w-full items-center justify-between rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 text-xs font-mono-tabular text-amber-200"
                  >
                    <span>{meshOnline ? UI_COPY.internetOnline[language] : UI_COPY.internetOffline[language]}</span>
                    {meshOnline ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
                  </button>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <div className="flex min-w-0 flex-1 flex-col">
          <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>

          <footer className="border-t border-slate-800/70 bg-[#040710]/70 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
              <p className="font-display text-sm tracking-[0.06em] text-slate-300">
                {UI_COPY.footerManifesto[language]}
              </p>
              <p className="text-xs text-slate-500">
                Pioneer Sovereignty Layer · MIZAN Vault · {tr(language, 'Penyimpanan Lokal Aktif', 'Local State Active')}
              </p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
