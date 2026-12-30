import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  Bot,
  ClipboardCheck,
  Clock,
  Code2,
  Eye,
  FileText,
  Globe2,
  HandHeart,
  HeartPulse,
  HelpCircle,
  Landmark,
  LayoutDashboard,
  LifeBuoy,
  LineChart,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  Puzzle,
  RefreshCw,
  Scale,
  ScrollText,
  Search,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Sprout,
  Store,
  TrendingUp,
  Truck,
  UserCheck,
  Wallet,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import {
  LANGUAGE_META,
  NAV_ITEMS,
  pickCopy,
  pickGroupLabel,
  pickNavLabel,
  tr,
} from '../i18n/translations';
import { Language, ModuleId, UserRole } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

const MODULE_ICONS: Record<ModuleId, React.ComponentType<{ className?: string }>> = {
  command: LayoutDashboard,
  impact: BarChart3,
  vault: ShieldCheck,
  passport: UserCheck,
  guardians: LifeBuoy,
  federation: Globe2,
  ambassador: Award,
  kit: Megaphone,
  'gotong-royong': MapPin,
  'shop-ai': Bot,
  'shop-kit': Store,
  skills: Clock,
  treasury: Landmark,
  sovereignty: Sprout,
  mesh: Wifi,
  governance: Scale,
  oracle: TrendingUp,
  credit: HandHeart,
  logistics: Truck,
  academy: BookOpen,
  health: HeartPulse,
  analytics: LineChart,
  protocol: Code2,
  plugins: Puzzle,
  manifesto: ScrollText,
  safety: Shield,
  sync: RefreshCw,
  readiness: ClipboardCheck,
  legal: FileText,
  admin: Lock,
};

const GROUPS: Array<'overview' | 'trust' | 'movement' | 'economy' | 'infra' | 'governance'> = [
  'overview',
  'trust',
  'movement',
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
    appMode,
    piUser,
    isPiBrowserEnv,
    isAuthenticatingPi,
    loginWithPi,
    logoutPi,
    userRole,
    switchRole,
    setHelpModalOpen,
    currentPioneer,
    emergencyMode,
    toggleEmergencyMode,
    triggerEmergencyTreasuryProposal,
    setSettingsModalOpen,
    guestMode,
    exitGuestMode,
  } = usePSL();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isPiConnected = Boolean(piUser && piUser.source === 'pi-sdk');
  const displayPiHandle = piUser ? `@${piUser.username.replace(/^@/, '')}` : '';
  const roleLabel = (r: UserRole) =>
    r === 'shop_owner'
      ? tr(language, 'Pemilik Warung', 'Shop Owner')
      : r === 'guardian'
      ? tr(language, 'Admin / Guardian', 'Admin / Guardian')
      : 'Pioneer';

  const handleSelectModule = (id: ModuleId) => {
    setActiveModule(id);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const tickerItems = activityFeed.slice(0, 8);

  return (
    <div className="relative z-10 flex min-h-screen flex-col">
      {/* V7 Guest Mode Read-Only Banner */}
      {guestMode && (
        <div className="relative z-50 border-b border-amber-400/50 bg-amber-950/90 text-amber-100">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6 lg:px-8">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 shrink-0 text-amber-300" />
              <span className="font-semibold">
                {tr(language, 'Mode Tamu, belum terhubung', 'Guest Mode, not connected')}
              </span>
              <span className="hidden text-amber-200/80 sm:inline">
                · {tr(language, 'Jelajahi semua fitur secara aman (baca saja).', 'Explore everything safely (read only).')}
              </span>
            </div>
            <button
              type="button"
              onClick={exitGuestMode}
              className="rounded-md bg-amber-400 px-3 py-1 text-[11px] font-bold text-slate-950 hover:bg-amber-300 whitespace-nowrap"
            >
              {tr(language, 'Hubungkan Sekarang', 'Connect Now')}
            </button>
          </div>
        </div>
      )}

      {/* Global Emergency & Resilience Banner */}
      <AnimatePresence>
        {emergencyMode && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="relative z-50 overflow-hidden border-b border-rose-500/60 bg-gradient-to-r from-rose-950 via-red-900 to-amber-950 text-rose-100"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs sm:px-6 lg:px-8">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
                <span className="font-display font-bold tracking-wide text-amber-100">
                  {pickCopy('emergencyBanner', language)}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={triggerEmergencyTreasuryProposal}
                  className="rounded-md bg-amber-400 px-3 py-1 text-[11px] font-bold text-slate-950 transition hover:bg-amber-300 whitespace-nowrap"
                >
                  {tr(language, 'Ajukan Dana Darurat', 'Emergency Fund Proposal')}
                </button>
                <button
                  type="button"
                  onClick={() => toggleEmergencyMode()}
                  className="rounded-md border border-rose-300/60 bg-black/30 px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-black/50 whitespace-nowrap"
                >
                  {tr(language, 'Keluar Mode Darurat', 'Exit Emergency Mode')}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
                  {isSyncingQueue ? pickCopy('syncing', language) : pickCopy('offlineBanner', language)}
                </span>
                <span className="hidden text-amber-200/80 md:inline">
                  · {pickCopy('offlineBannerSub', language)}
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
                    {pickCopy('syncNow', language)}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#050812]/88 backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          {/* Left */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/60 text-slate-300 hover:border-violet-500/40 hover:text-white lg:hidden"
              aria-label="Toggle module menu"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <button
              onClick={() => handleSelectModule('command')}
              className="flex items-center gap-2 text-left whitespace-nowrap shrink-0"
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
          <nav className="hidden xl:flex items-center gap-5 text-sm text-slate-400">
            {(['command', 'federation', 'gotong-royong', 'governance', 'impact'] as ModuleId[]).map((id) => {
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
                  {pickNavLabel(item, language)}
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
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Mode Badge */}
            <button
              onClick={() => {
                if (!isPiConnected) void loginWithPi();
              }}
              className={`hidden md:inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-mono-tabular font-semibold tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                isPiConnected
                  ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:border-amber-400/60 hover:bg-amber-500/15'
              }`}
              title={
                isPiConnected
                  ? piUser?.username
                  : isPiBrowserEnv
                  ? tr(language, 'Klik untuk masuk dengan Pi', 'Click to login with Pi')
                  : tr(language, 'Mode Demo aktif — klik untuk menghubungkan profil', 'Demo Mode active — click to connect profile')
              }
            >
              <span className={`h-1.5 w-1.5 rounded-full ${isPiConnected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
              {isPiConnected
                ? `PI · ${piUser?.username}`
                : isAuthenticatingPi
                ? '...'
                : isPiBrowserEnv
                ? tr(language, 'MASUK PI', 'LOGIN PI')
                : 'DEMO MODE'}
            </button>

            {/* V7 One-tap Safety Center Shield Button */}
            <button
              type="button"
              onClick={() => handleSelectModule('safety')}
              aria-label={tr(language, 'Buka Pusat Keamanan', 'Open Safety Center')}
              title={tr(language, 'Pusat Keamanan & Bantuan Penipuan', 'Safety Center & Scam Help')}
              className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors shrink-0 ${
                activeModule === 'safety'
                  ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200'
                  : 'border-cyan-500/35 bg-cyan-500/10 text-cyan-300 hover:border-cyan-400 hover:bg-cyan-500/20'
              }`}
            >
              <Shield className="h-4 w-4" />
            </button>

            {/* Emergency Mode toggle */}
            <button
              type="button"
              onClick={() => toggleEmergencyMode('Luragung')}
              aria-pressed={emergencyMode}
              aria-label={tr(language, 'Toggle Mode Darurat', 'Toggle Emergency Mode')}
              title={tr(language, 'Mode Darurat', 'Emergency Mode')}
              className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors shrink-0 ${
                emergencyMode
                  ? 'border-rose-400 bg-rose-600/35 text-amber-200 shadow-[0_0_16px_-4px_rgba(244,63,94,0.9)]'
                  : 'border-slate-800/90 bg-slate-900/60 text-slate-300 hover:border-rose-500/50 hover:text-rose-200'
              }`}
            >
              <AlertTriangle className="h-4 w-4" />
            </button>

            {/* Accessibility & Data Saver Settings */}
            <button
              type="button"
              onClick={() => setSettingsModalOpen(true)}
              aria-label={tr(language, 'Pengaturan aksesibilitas & bahasa', 'Accessibility & language settings')}
              title={tr(language, 'Aksesibilitas & Hemat Data', 'Accessibility & Data Saver')}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800/90 bg-slate-900/60 text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-200 shrink-0"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>

            <button
              onClick={() => setHelpModalOpen(true)}
              className="hidden sm:flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800/90 bg-slate-900/60 text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-200 shrink-0"
              aria-label="Open help center"
            >
              <HelpCircle className="h-4 w-4" />
            </button>

            <button
              onClick={() => setSearchModalOpen(true)}
              className="flex h-10 items-center gap-2 rounded-lg border border-slate-800/90 bg-slate-900/60 px-2.5 text-xs text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-white whitespace-nowrap shrink-0"
              aria-label="Open command palette"
            >
              <Search className="h-3.5 w-3.5 text-cyan-400" />
            </button>

            {/* 4-language selector */}
            <div className="hidden sm:flex items-center rounded-lg border border-slate-800/90 bg-slate-900/60 p-0.5 shrink-0">
              {(['id', 'en', 'tl', 'ha'] as Language[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLanguage(code)}
                  title={LANGUAGE_META[code].label}
                  aria-label={`Switch language to ${LANGUAGE_META[code].label}`}
                  className={`min-h-[32px] rounded-md px-1.5 text-[11px] font-mono-tabular transition-colors ${
                    language === code
                      ? 'bg-violet-500/35 text-white font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {LANGUAGE_META[code].code}
                </button>
              ))}
            </div>

            <button
              onClick={() => setWalletModalOpen(true)}
              aria-label="Open wallet"
              className="relative flex h-10 items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 sm:px-3 text-xs font-medium text-amber-200 transition-all hover:border-amber-400/60 hover:bg-amber-500/15 whitespace-nowrap shrink-0"
            >
              <Wallet className="h-3.5 w-3.5 text-amber-400" />
              <span className="font-mono-tabular">{walletBalance.toFixed(1)} Pi</span>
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
                  {evt.isUserAction ? pickCopy('yourAction', language) : evt.location}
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
          <div className="flex items-center justify-between border-b border-slate-800/70 px-4 py-3">
            <span className="font-display text-xs font-semibold tracking-[0.2em] text-violet-300">
              PSL V7
            </span>
            <span className="font-mono-tabular text-[10px] text-slate-500">
              {isPiConnected ? 'PI LIVE' : 'DEMO'}
            </span>
          </div>

          {/* Pi Authentication Control — Top of Sidebar */}
          <div className="border-b border-slate-800/70 p-3">
            {isPiConnected ? (
              <div className="space-y-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Terhubung ke Pi
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono-tabular text-xs font-semibold text-white">
                    {displayPiHandle}
                  </span>
                  <button
                    type="button"
                    onClick={logoutPi}
                    title={tr(language, 'Keluar dari akun Pi', 'Sign out of Pi')}
                    aria-label={tr(language, 'Keluar', 'Logout')}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-700 bg-slate-900/70 px-2 py-1 text-[10px] font-medium text-slate-300 transition-colors hover:border-rose-500/50 hover:text-rose-200"
                  >
                    <LogOut className="h-3 w-3" />
                    {tr(language, 'Keluar', 'Logout')}
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void loginWithPi()}
                disabled={isAuthenticatingPi}
                className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-amber-400/45 bg-gradient-to-r from-violet-600/85 to-amber-500/75 px-3 text-xs font-semibold text-white shadow-[0_0_20px_-8px_rgba(251,191,36,0.65)] transition hover:brightness-110 disabled:opacity-60"
              >
                <LogIn className="h-3.5 w-3.5" />
                {isAuthenticatingPi
                  ? tr(language, 'Menghubungkan...', 'Connecting...')
                  : 'Masuk dengan Pi'}
              </button>
            )}
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
            {GROUPS.map((group) => {
              const items = NAV_ITEMS.filter((n) => n.group === group);
              return (
                <div key={group} className="space-y-1">
                  <p className="px-3 pb-1 text-[11px] font-medium tracking-[0.14em] text-slate-500">
                    {pickGroupLabel(group, language)}
                  </p>
                  {items.map((item) => {
                    const Icon = item.id === 'mesh' && !meshOnline ? WifiOff : MODULE_ICONS[item.id];
                    const isActive = activeModule === item.id;
                    const isRoleFocus =
                      (userRole === 'shop_owner' && (item.id === 'shop-ai' || item.id === 'shop-kit')) ||
                      (userRole === 'guardian' && (item.id === 'admin' || item.id === 'guardians'));
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleSelectModule(item.id)}
                        className={`flex min-h-[38px] w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-all whitespace-nowrap ${
                          isActive
                            ? 'border border-violet-500/35 bg-violet-500/15 text-white shadow-[0_0_20px_-10px_rgba(139,92,246,0.8)]'
                            : isRoleFocus
                            ? 'border border-amber-500/25 bg-amber-500/8 text-amber-100 hover:bg-amber-500/15'
                            : 'border border-transparent text-slate-400 hover:bg-slate-900/70 hover:text-slate-100'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              isActive
                                ? 'text-violet-300'
                                : isRoleFocus
                                ? 'text-amber-300'
                                : item.id === 'mesh' && !meshOnline
                                ? 'text-amber-400'
                                : 'text-slate-500'
                            }`}
                          />
                          <span className="truncate">{pickNavLabel(item, language)}</span>
                        </span>
                        {isRoleFocus && !isActive && (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>

          <div className="space-y-3 border-t border-slate-800/70 p-4 text-xs text-slate-400">
            {/* Active Profile & Role Switcher */}
            <div className="space-y-1.5 rounded-lg border border-slate-800/80 bg-slate-950/60 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-mono-tabular text-[11px] text-slate-200">
                  {currentPioneer.handle}
                </span>
                <span className="font-mono-tabular text-[10px] text-cyan-300">
                  {currentPioneer.trustScore}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {(['pioneer', 'shop_owner', 'guardian'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => switchRole(r)}
                    className={`rounded px-1.5 py-1 text-[10px] font-medium transition-colors truncate ${
                      userRole === r
                        ? 'bg-violet-500/30 text-white'
                        : 'text-slate-500 hover:bg-slate-900 hover:text-slate-200'
                    }`}
                    title={roleLabel(r)}
                  >
                    {r === 'pioneer' ? 'Pionir' : r === 'shop_owner' ? 'Warung' : 'Guard'}
                  </button>
                ))}
              </div>
            </div>

            <PWAInstallButton />

            <button
              onClick={toggleMeshOnline}
              className={`flex min-h-[38px] w-full items-center justify-between rounded-lg border px-3 py-2 text-xs font-mono-tabular transition-colors ${
                meshOnline
                  ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/15'
                  : 'border-amber-500/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/20'
              }`}
            >
              <span>{meshOnline ? pickCopy('internetOnline', language) : pickCopy('internetOffline', language)}</span>
              {meshOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            </button>
            {queuedCount > 0 && (
              <p className="font-mono-tabular text-[11px] text-amber-300">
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
                    PSL V7
                  </span>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                    aria-label="Close navigation"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Pi Authentication Control — Top of Mobile Drawer */}
                <div className="mb-4">
                  {isPiConnected ? (
                    <div className="space-y-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Terhubung ke Pi
                      </span>
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-mono-tabular text-xs font-semibold text-white">
                          {displayPiHandle}
                        </span>
                        <button
                          type="button"
                          onClick={logoutPi}
                          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-700 bg-slate-900/70 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-rose-500/50 hover:text-rose-200"
                        >
                          <LogOut className="h-3 w-3" />
                          {tr(language, 'Keluar', 'Logout')}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        void loginWithPi();
                      }}
                      disabled={isAuthenticatingPi}
                      className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-amber-400/45 bg-gradient-to-r from-violet-600/85 to-amber-500/75 px-3 text-xs font-semibold text-white disabled:opacity-60"
                    >
                      <LogIn className="h-4 w-4" />
                      {isAuthenticatingPi
                        ? tr(language, 'Menghubungkan...', 'Connecting...')
                        : 'Masuk dengan Pi'}
                    </button>
                  )}
                </div>

                {/* Mobile 4-language switcher */}
                <div className="mb-4 grid grid-cols-4 gap-1 rounded-lg border border-slate-800 bg-slate-900/70 p-1">
                  {(['id', 'en', 'tl', 'ha'] as Language[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLanguage(code)}
                      className={`rounded py-1.5 text-[11px] font-mono-tabular ${
                        language === code ? 'bg-violet-500/35 text-white font-semibold' : 'text-slate-400'
                      }`}
                    >
                      {LANGUAGE_META[code].code}
                    </button>
                  ))}
                </div>

                <div className="space-y-5">
                  {GROUPS.map((group) => (
                    <div key={group} className="space-y-1">
                      <p className="px-2 pb-1 text-[11px] font-medium tracking-[0.14em] text-slate-500">
                        {pickGroupLabel(group, language)}
                      </p>
                      {NAV_ITEMS.filter((n) => n.group === group).map((item) => {
                        const Icon = MODULE_ICONS[item.id];
                        const isActive = activeModule === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => handleSelectModule(item.id)}
                            className={`flex min-h-[42px] w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm ${
                              isActive
                                ? 'bg-violet-500/20 text-white'
                                : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                            }`}
                          >
                            <Icon className="h-4 w-4 shrink-0 text-violet-300" />
                            <span>{pickNavLabel(item, language)}</span>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                  <div className="space-y-2 border-t border-slate-800 pt-4">
                    <div className="grid grid-cols-3 gap-1">
                      {(['pioneer', 'shop_owner', 'guardian'] as UserRole[]).map((r) => (
                        <button
                          key={r}
                          onClick={() => switchRole(r)}
                          className={`rounded-md py-1.5 text-[11px] font-medium ${
                            userRole === r ? 'bg-violet-500/30 text-white' : 'bg-slate-900 text-slate-400'
                          }`}
                        >
                          {r === 'pioneer' ? 'Pionir' : r === 'shop_owner' ? 'Warung' : 'Guard'}
                        </button>
                      ))}
                    </div>
                    <PWAInstallButton />
                    <button
                      onClick={() => {
                        setHelpModalOpen(true);
                        setMobileMenuOpen(false);
                      }}
                      className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-slate-700 text-xs text-slate-200"
                    >
                      <HelpCircle className="h-4 w-4 text-cyan-400" />
                      {tr(language, 'Pusat Bantuan & FAQ', 'Help & FAQ')}
                    </button>
                    <button
                      onClick={() => {
                        toggleMeshOnline();
                        setMobileMenuOpen(false);
                      }}
                      className="flex min-h-[44px] w-full items-center justify-between rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 text-xs font-mono-tabular text-amber-200"
                    >
                      <span>{meshOnline ? pickCopy('internetOnline', language) : pickCopy('internetOffline', language)}</span>
                      {meshOnline ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
                    </button>
                  </div>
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
                {pickCopy('footerManifesto', language)}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-mono-tabular">
                <span className="text-violet-300">PSL V7</span>
                <span aria-hidden="true">·</span>
                <span className={appMode === 'real' ? 'text-emerald-400' : 'text-amber-300'}>
                  {appMode === 'real' ? 'PI CONNECTED' : 'DEMO MODE'}
                </span>
                <span aria-hidden="true">·</span>
                <a
                  href="https://github.com/KOSASIH/pioneer-sovereignty-layer"
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-400 underline decoration-slate-700 underline-offset-4 transition-colors hover:text-cyan-300"
                >
                  KOSASIH/pioneer-sovereignty-layer
                </a>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
