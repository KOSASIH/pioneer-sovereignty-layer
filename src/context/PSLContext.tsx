import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_ACTIVITY_FEED,
  INITIAL_HEALTH_HISTORY,
  INITIAL_MESH_NODES,
  INITIAL_MESH_TRANSACTIONS,
  INITIAL_NEEDS,
  INITIAL_PASSPORT_TIMELINE,
  INITIAL_PIONEERS,
  INITIAL_SCAM_REPORTS,
  INITIAL_SHOP_CREDITS,
  INITIAL_SHOP_PRODUCTS,
  INITIAL_SHOP_SALES_CHART,
  INITIAL_SKILLS,
  INITIAL_TREASURY_PROJECTS,
  INITIAL_WALLET_TXS,
  SIMULATED_LIVE_EVENTS,
} from '../data/seedData';
import { tr } from '../i18n/translations';
import { syncScamReportToMizan, verifyPioneerWithMizan } from '../services/mizanService';
import {
  authenticateWithPi,
  createPiPaymentFlow,
  fetchBackendHealth,
  initPiSdk,
  isPiBrowser,
  verifyAdminPasscode,
} from '../services/piService';
import {
  MAX_SINGLE_PAYMENT_PI,
  sanitizeAmount,
  sanitizeHandle,
  sanitizeText,
} from '../services/sanitize';
import {
  ActivityEvent,
  AppMode,
  AuditActionType,
  AuditLogEntry,
  BackendHealth,
  HealthHistoryPoint,
  Language,
  MeshNode,
  MeshTransaction,
  MizanVerificationResult,
  ModuleId,
  NeedItem,
  PassportTimelineEvent,
  PiAuthUser,
  Pioneer,
  ScamCategory,
  ScamReport,
  ShopCreditEntry,
  ShopProduct,
  ShopSalePoint,
  SkillBooking,
  SkillListing,
  ToastMessage,
  TreasuryProject,
  TrustBreakdown,
  TxStatus,
  UserRole,
  WalletTransaction,
} from '../types';

const STORAGE_KEY = 'psl_mizan_v2_state';
const CURRENT_USER_ID = 'p-1';

export function calculateTrustBreakdown(pioneer: Pioneer): TrustBreakdown {
  const identityVerified = pioneer.kycStatus === 'Verified' ? 220 : pioneer.kycStatus === 'Pending' ? 60 : 90;
  const transactionsCompleted = Math.min(280, pioneer.tradesCompleted * 7);
  const needsFulfilled = Math.min(180, pioneer.needsFulfilled * 14);
  const communityVouches = Math.min(190, pioneer.vouchedBy * 4);
  const joinYear = Number(pioneer.joinedDate.slice(0, 4)) || 2026;
  const years = Math.max(0, 2026 - joinYear);
  const accountAge = Math.min(130, years * 26);
  const scamPenalty = pioneer.scamReportsAgainst * 45;

  const raw =
    identityVerified +
    transactionsCompleted +
    needsFulfilled +
    communityVouches +
    accountAge -
    scamPenalty;

  const total = Math.max(0, Math.min(1000, raw));
  const levelKey: TrustBreakdown['levelKey'] =
    total >= 880 ? 'elder' : total >= 700 ? 'guardian' : total >= 400 ? 'trusted' : 'new';

  return {
    identityVerified,
    transactionsCompleted,
    needsFulfilled,
    communityVouches,
    accountAge,
    scamPenalty,
    total,
    levelKey,
  };
}

function recalcPioneer(p: Pioneer): Pioneer {
  const b = calculateTrustBreakdown(p);
  return { ...p, trustScore: b.total };
}

interface PersistedState {
  language: Language;
  userRole: UserRole;
  onboardingDone: boolean;
  walletBalance: number;
  walletTxs: WalletTransaction[];
  pioneers: Pioneer[];
  scamReports: ScamReport[];
  needs: NeedItem[];
  shopProducts: ShopProduct[];
  shopCredits: ShopCreditEntry[];
  shopSalesChart: ShopSalePoint[];
  treasuryProjects: TreasuryProject[];
  meshOnline: boolean;
  meshNodes: MeshNode[];
  meshTransactions: MeshTransaction[];
  skills: SkillListing[];
  skillBookings: SkillBooking[];
  passportTimeline: PassportTimelineEvent[];
  piCirculating: number;
  healthHistory: HealthHistoryPoint[];
  auditLogs: AuditLogEntry[];
  mizanVerifications: Record<string, MizanVerificationResult>;
}

const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'al-seed-1',
    timestamp: '2026-12-29 08:15',
    actor: '@deden.luragung',
    actionType: 'auth',
    action: 'Initialized PSL V3 session in Demo Mode',
    mode: 'demo',
    syncStatus: 'synced',
  },
  {
    id: 'al-seed-2',
    timestamp: '2026-12-29 09:02',
    actor: '@mizan.vault',
    actionType: 'trust',
    action: 'MIZAN baseline trust score verified for @deden.luragung',
    trustDelta: 0,
    mode: 'demo',
    syncStatus: 'synced',
  },
  {
    id: 'al-seed-3',
    timestamp: '2026-12-29 10:18',
    actor: '@deden.luragung',
    actionType: 'shop',
    action: 'Purchased 2x Beras Pandan Wangi 5kg at Warung Berkah',
    amountPi: 4.8,
    trustDelta: 7,
    mode: 'demo',
    syncStatus: 'synced',
  },
];

function createInitialState(): PersistedState {
  return {
    language: 'id', // Default Indonesian per V2/V3 spec
    userRole: 'pioneer',
    onboardingDone: false,
    walletBalance: 248.75,
    walletTxs: INITIAL_WALLET_TXS,
    pioneers: INITIAL_PIONEERS.map(recalcPioneer),
    scamReports: INITIAL_SCAM_REPORTS.map((r) => ({ ...r, vaultSyncStatus: 'synced' as const })),
    needs: INITIAL_NEEDS,
    shopProducts: INITIAL_SHOP_PRODUCTS,
    shopCredits: INITIAL_SHOP_CREDITS,
    shopSalesChart: INITIAL_SHOP_SALES_CHART,
    treasuryProjects: INITIAL_TREASURY_PROJECTS,
    meshOnline: true,
    meshNodes: INITIAL_MESH_NODES,
    meshTransactions: INITIAL_MESH_TRANSACTIONS,
    skills: INITIAL_SKILLS,
    skillBookings: [],
    passportTimeline: INITIAL_PASSPORT_TIMELINE,
    piCirculating: 184620.5,
    healthHistory: INITIAL_HEALTH_HISTORY,
    auditLogs: INITIAL_AUDIT_LOGS,
    mizanVerifications: {},
  };
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const defaults = createInitialState();
    return {
      ...defaults,
      ...parsed,
      userRole: parsed.userRole ?? 'pioneer',
      onboardingDone: Boolean(parsed.onboardingDone),
      auditLogs: Array.isArray(parsed.auditLogs) && parsed.auditLogs.length > 0 ? parsed.auditLogs : defaults.auditLogs,
      mizanVerifications: parsed.mizanVerifications ?? {},
      scamReports: (parsed.scamReports ?? defaults.scamReports).map((r) => ({
        ...r,
        vaultSyncStatus: r.vaultSyncStatus ?? 'synced',
      })),
      pioneers: (parsed.pioneers ?? defaults.pioneers).map(recalcPioneer),
    };
  } catch {
    return createInitialState();
  }
}

export interface HighlightTarget {
  module: ModuleId;
  id: string;
}

interface PSLContextValue extends PersistedState {
  currentPioneer: Pioneer;
  activeModule: ModuleId;
  isModuleSwitching: boolean;
  setActiveModule: (module: ModuleId) => void;
  setLanguage: (lang: Language) => void;
  switchRole: (role: UserRole) => void;
  setOnboardingDone: (done: boolean) => void;
  helpModalOpen: boolean;
  setHelpModalOpen: (open: boolean) => void;
  activityFeed: ActivityEvent[];
  toasts: ToastMessage[];
  pushToast: (title: string, description?: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  walletModalOpen: boolean;
  setWalletModalOpen: (open: boolean) => void;
  searchModalOpen: boolean;
  setSearchModalOpen: (open: boolean) => void;
  shareModal: { open: boolean; mode: 'passport' | 'civilization' };
  openShareModal: (mode: 'passport' | 'civilization') => void;
  closeShareModal: () => void;
  highlightTarget: HighlightTarget | null;
  jumpToResult: (module: ModuleId, entityId?: string) => void;
  activeCityPulse: { cityId: string; ts: number } | null;
  isSyncingQueue: boolean;
  queuedCount: number;
  civilizationHealthIndex: number;
  // V3 Pi SDK & Backend Readiness
  backendHealth: BackendHealth;
  appMode: AppMode;
  piUser: PiAuthUser | null;
  isPiBrowserEnv: boolean;
  isAuthenticatingPi: boolean;
  sessionExpiresAt: number | null;
  inFlightPayment: boolean;
  loginWithPi: () => Promise<boolean>;
  logoutPi: () => void;
  // MIZAN Vault Bridge
  verifyWithMizan: (handle: string) => Promise<MizanVerificationResult>;
  prefillScamHandle: string;
  setPrefillScamHandle: (handle: string) => void;
  openScamReportFor: (handle: string) => void;
  // Admin Auth
  adminAuthenticated: boolean;
  loginAdmin: (passcode: string) => Promise<boolean>;
  logoutAdmin: () => void;
  // Connected actions
  sendPi: (recipientHandle: string, amount: number, memo: string) => boolean;
  receivePi: (sender: string, amount: number, memo: string) => void;
  addScamReport: (targetHandle: string, category: ScamCategory, description: string) => void;
  updateScamReportStatus: (id: string, status: ScamReport['status']) => void;
  verifyPioneer: (id: string) => void;
  vouchPioneer: (id: string) => void;
  addNeed: (need: Omit<NeedItem, 'id' | 'status' | 'createdAt' | 'coordinates'>) => void;
  offerHelpOnNeed: (needId: string) => void;
  payNeed: (needId: string) => boolean;
  deleteNeed: (needId: string) => void;
  payShopPurchase: (productId: string, qty: number, negotiatedPricePi?: number, viaPi?: boolean) => boolean;
  restockProduct: (productId: string, qty: number) => void;
  settleShopCredit: (creditId: string) => void;
  stakeProject: (projectId: string, amountPi: number) => boolean;
  voteSupervision: (projectId: string, approve: boolean) => void;
  toggleMeshOnline: () => void;
  sendMeshTransaction: (from: string, to: string, amountPi: number, memo: string) => void;
  syncMeshQueue: () => void;
  bookSkill: (skillId: string, hours: number, note: string) => boolean;
  selectedPioneerId: string;
  setSelectedPioneerId: (id: string) => void;
  resetDemoData: () => void;
}

const PSLContext = createContext<PSLContextValue | null>(null);

const DEFAULT_HEALTH: BackendHealth = {
  ok: true,
  version: 'PSL V3',
  mode: 'demo',
  env: {
    PI_API_KEY: false,
    ADMIN_PASSCODE: false,
    SESSION_SECRET: false,
  },
};

export function PSLProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [activeModule, setActiveModuleRaw] = useState<ModuleId>('command');
  const [isModuleSwitching, setIsModuleSwitching] = useState(false);
  const [activityFeed, setActivityFeed] = useState<ActivityEvent[]>(INITIAL_ACTIVITY_FEED);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [shareModal, setShareModal] = useState<{ open: boolean; mode: 'passport' | 'civilization' }>({
    open: false,
    mode: 'civilization',
  });
  const [highlightTarget, setHighlightTarget] = useState<HighlightTarget | null>(null);
  const [activeCityPulse, setActiveCityPulse] = useState<{ cityId: string; ts: number } | null>(null);
  const [isSyncingQueue, setIsSyncingQueue] = useState(false);
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [selectedPioneerId, setSelectedPioneerId] = useState(CURRENT_USER_ID);
  const [prefillScamHandle, setPrefillScamHandle] = useState('');

  // V3 Pi SDK & Session state (sessionToken kept strictly in memory, never localStorage)
  const [backendHealth, setBackendHealth] = useState<BackendHealth>(DEFAULT_HEALTH);
  const [piUser, setPiUser] = useState<PiAuthUser | null>(null);
  const [isAuthenticatingPi, setIsAuthenticatingPi] = useState(false);
  const [, setSessionToken] = useState<string | null>(null);
  const [sessionExpiresAt, setSessionExpiresAt] = useState<number | null>(null);
  const [inFlightPayment, setInFlightPayment] = useState(false);
  const inFlightRef = useRef(false);
  const syncTimerRef = useRef<number | null>(null);

  const isPiBrowserEnv = useMemo(() => isPiBrowser(), []);
  const appMode: AppMode = useMemo(() => {
    if (piUser?.source === 'pi-sdk' && backendHealth.mode === 'real') return 'real';
    return backendHealth.mode === 'real' ? 'real' : 'demo';
  }, [backendHealth.mode, piUser]);

  const langRef = useRef(state.language);
  langRef.current = state.language;
  const appModeRef = useRef<AppMode>(appMode);
  appModeRef.current = appMode;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Fetch backend readiness booleans & initialize Pi SDK if present
  useEffect(() => {
    let active = true;
    initPiSdk();
    void fetchBackendHealth().then((health) => {
      if (active) setBackendHealth(health);
    });
    return () => {
      active = false;
    };
  }, []);

  // Session timeout check (every 30s)
  useEffect(() => {
    if (!sessionExpiresAt) return;
    const timer = window.setInterval(() => {
      if (Date.now() >= sessionExpiresAt) {
        setSessionToken(null);
        setSessionExpiresAt(null);
        setAdminAuthenticated(false);
      }
    }, 30000);
    return () => window.clearInterval(timer);
  }, [sessionExpiresAt]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, description?: string, tone: ToastMessage['tone'] = 'violet') => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const triggerCityPulse = useCallback((cityId?: string) => {
    if (!cityId) return;
    setActiveCityPulse({ cityId, ts: Date.now() });
  }, []);

  const pushActivity = useCallback(
    (event: Omit<ActivityEvent, 'id' | 'timestamp'>) => {
      const now = new Date();
      const timeLabel = `${now.getHours().toString().padStart(2, '0')}:${now
        .getMinutes()
        .toString()
        .padStart(2, '0')}`;
      const newEvent: ActivityEvent = {
        ...event,
        id: `ac-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: timeLabel,
      };
      setActivityFeed((prev) => {
        const userEvents = prev.filter((e) => e.isUserAction);
        const worldEvents = prev.filter((e) => !e.isUserAction);
        if (newEvent.isUserAction) {
          return [newEvent, ...userEvents.slice(0, 5), ...worldEvents.slice(0, 10)];
        }
        return [...userEvents.slice(0, 5), newEvent, ...worldEvents.slice(0, 10)];
      });
      if (event.cityId) triggerCityPulse(event.cityId);
    },
    [triggerCityPulse]
  );

  const appendAuditLog = useCallback(
    (entry: {
      actor: string;
      actionType: AuditActionType;
      action: string;
      amountPi?: number;
      trustDelta?: number;
      syncStatus?: AuditLogEntry['syncStatus'];
    }) => {
      const log: AuditLogEntry = {
        id: `al-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        actor: sanitizeText(entry.actor, 48) || '@deden.luragung',
        actionType: entry.actionType,
        action: sanitizeText(entry.action, 200),
        amountPi: entry.amountPi,
        trustDelta: entry.trustDelta,
        mode: appModeRef.current,
        syncStatus: entry.syncStatus ?? 'synced',
      };
      setState((prev) => ({
        ...prev,
        auditLogs: [log, ...prev.auditLogs.slice(0, 149)],
      }));
    },
    []
  );

  const pushPassportEntry = useCallback(
    (entry: Omit<PassportTimelineEvent, 'id' | 'date'>) => {
      const newEntry: PassportTimelineEvent = {
        ...entry,
        id: `pt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        date: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        passportTimeline: [newEntry, ...prev.passportTimeline.slice(0, 24)],
      }));
    },
    []
  );

  const setActiveModule = useCallback((module: ModuleId) => {
    setActiveModuleRaw((curr) => {
      if (curr === module) return curr;
      setIsModuleSwitching(true);
      window.setTimeout(() => setIsModuleSwitching(false), 180);
      return module;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const jumpToResult = useCallback(
    (module: ModuleId, entityId?: string) => {
      if (entityId && module === 'vault') setSelectedPioneerId(entityId);
      if (entityId && module === 'passport') setSelectedPioneerId(entityId);
      setActiveModule(module);
      if (entityId) {
        setHighlightTarget({ module, id: entityId });
        window.setTimeout(() => {
          setHighlightTarget((curr) =>
            curr && curr.id === entityId ? null : curr
          );
        }, 2800);
      }
    },
    [setActiveModule]
  );

  // Live simulated world feed
  useEffect(() => {
    let idx = 0;
    const timer = window.setInterval(() => {
      const tpl = SIMULATED_LIVE_EVENTS[idx % SIMULATED_LIVE_EVENTS.length];
      idx += 1;
      const now = new Date();
      const timeLabel = `${now.getHours().toString().padStart(2, '0')}:${now
        .getMinutes()
        .toString()
        .padStart(2, '0')}`;
      setActivityFeed((prev) => {
        const userEvents = prev.filter((e) => e.isUserAction);
        const worldEvents = prev.filter((e) => !e.isUserAction);
        const liveEvt: ActivityEvent = {
          ...tpl,
          id: `live-${Date.now()}`,
          timestamp: timeLabel,
          isUserAction: false,
        };
        return [...userEvents.slice(0, 5), liveEvt, ...worldEvents.slice(0, 10)];
      });
      if (tpl.cityId) triggerCityPulse(tpl.cityId);
      if (tpl.amountPi) {
        setState((prev) => ({
          ...prev,
          piCirculating: Number((prev.piCirculating + (tpl.amountPi ?? 0) * 0.25).toFixed(2)),
        }));
      }
    }, 6200);
    return () => window.clearInterval(timer);
  }, [triggerCityPulse]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchModalOpen(false);
        setWalletModalOpen(false);
        setHelpModalOpen(false);
        setShareModal((prev) => ({ ...prev, open: false }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const currentPioneer = useMemo(
    () => state.pioneers.find((p) => p.id === CURRENT_USER_ID) ?? state.pioneers[0],
    [state.pioneers]
  );

  const queuedCount = useMemo(() => {
    const walletQueued = state.walletTxs.filter((t) => t.status === 'offline-queued').length;
    const meshQueued = state.meshTransactions.filter((t) => t.status === 'offline-queued').length;
    return walletQueued + meshQueued;
  }, [state.walletTxs, state.meshTransactions]);

  const civilizationHealthIndex = useMemo(() => {
    const avgTrust =
      state.pioneers.reduce((s, p) => s + p.trustScore, 0) / Math.max(1, state.pioneers.length);
    const trustFactor = (avgTrust / 1000) * 30;
    const fundedTotal = state.treasuryProjects.reduce((s, p) => s + p.fundedPi, 0);
    const targetTotal = state.treasuryProjects.reduce((s, p) => s + p.targetPi, 0);
    const treasuryFactor = (fundedTotal / Math.max(1, targetTotal)) * 25;
    const needsDone = state.needs.filter((n) => n.status === 'Completed').length;
    const needsFactor = Math.min(15, 8 + needsDone * 2.5);
    const meshFactor = state.meshOnline ? 15 : 11;
    const shopFactor = Math.min(15, 11 + state.shopProducts.reduce((s, p) => s + p.soldToday, 0) * 0.05);
    return Math.min(100, Math.round(trustFactor + treasuryFactor + needsFactor + meshFactor + shopFactor));
  }, [state.meshOnline, state.needs, state.pioneers, state.shopProducts, state.treasuryProjects]);

  const setLanguage = useCallback((language: Language) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const switchRole = useCallback(
    (role: UserRole) => {
      setState((prev) => ({ ...prev, userRole: role }));
      const label =
        role === 'shop_owner'
          ? tr(langRef.current, 'Pemilik Warung', 'Shop Owner')
          : role === 'guardian'
          ? tr(langRef.current, 'Admin / Guardian', 'Admin / Guardian')
          : 'Pioneer';
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'auth',
        action: `Switched active workspace role to ${label}`,
      });
      pushToast(
        tr(langRef.current, `Peran aktif: ${label}`, `Active role: ${label}`),
        tr(langRef.current, 'Tampilan sidebar disesuaikan.', 'Workspace sidebar adapted.'),
        'violet'
      );
    },
    [appendAuditLog, currentPioneer.handle, pushToast]
  );

  const setOnboardingDone = useCallback((done: boolean) => {
    setState((prev) => ({ ...prev, onboardingDone: done }));
  }, []);

  const openScamReportFor = useCallback(
    (handle: string) => {
      setPrefillScamHandle(sanitizeHandle(handle));
      setActiveModule('vault');
    },
    [setActiveModule]
  );

  const loginWithPi = useCallback(async () => {
    if (isAuthenticatingPi) return false;
    setIsAuthenticatingPi(true);
    try {
      const res = await authenticateWithPi();
      if (res.ok) {
        setPiUser(res.user);
        if (res.token) setSessionToken(res.token);
        setSessionExpiresAt(res.expiresAt ?? Date.now() + 2 * 60 * 60 * 1000);
        // Map Pi username into the current Pioneer profile & Passport
        const mappedHandle = sanitizeHandle(res.user.username) || currentPioneer.handle;
        setState((prev) => ({
          ...prev,
          onboardingDone: true,
          pioneers: prev.pioneers.map((p) =>
            p.id === CURRENT_USER_ID && res.user.source === 'pi-sdk'
              ? { ...p, handle: mappedHandle, name: res.user.username }
              : p
          ),
        }));
        appendAuditLog({
          actor: mappedHandle,
          actionType: 'auth',
          action: `Authenticated via ${res.user.source === 'pi-sdk' ? 'Pi Network SDK' : 'Demo Profile'}`,
        });
        pushToast(
          tr(
            langRef.current,
            res.user.source === 'pi-sdk' ? 'Terhubung ke Pi Network' : 'Masuk Mode Demo',
            res.user.source === 'pi-sdk' ? 'Connected to Pi Network' : 'Signed in (Demo Mode)'
          ),
          mappedHandle,
          res.user.source === 'pi-sdk' ? 'emerald' : 'gold'
        );
        return true;
      }
      return false;
    } finally {
      setIsAuthenticatingPi(false);
    }
  }, [appendAuditLog, currentPioneer.handle, isAuthenticatingPi, pushToast]);

  const logoutPi = useCallback(() => {
    setPiUser(null);
    setSessionToken(null);
    setSessionExpiresAt(null);
    pushToast(tr(langRef.current, 'Sesi Pi diputus', 'Pi session disconnected'), undefined, 'violet');
  }, [pushToast]);

  const verifyWithMizan = useCallback(
    async (handle: string): Promise<MizanVerificationResult> => {
      const clean = sanitizeHandle(handle);
      const res = await verifyPioneerWithMizan(clean, state.pioneers, appModeRef.current);
      setState((prev) => ({
        ...prev,
        mizanVerifications: {
          ...prev.mizanVerifications,
          [res.handle.toLowerCase()]: res,
        },
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'trust',
        action: `MIZAN Vault verification checked ${res.handle} (score ${res.trustScore})`,
      });
      return res;
    },
    [appendAuditLog, currentPioneer.handle, state.pioneers]
  );

  const openShareModal = useCallback((mode: 'passport' | 'civilization') => {
    setShareModal({ open: true, mode });
  }, []);

  const closeShareModal = useCallback(() => {
    setShareModal((prev) => ({ ...prev, open: false }));
  }, []);

  const loginAdmin = useCallback(
    async (passcode: string) => {
      const cleanPass = sanitizeText(passcode, 128);
      if (!cleanPass) {
        pushToast(
          tr(langRef.current, 'Passcode wajib diisi', 'Passcode required'),
          tr(langRef.current, 'Masukkan sandi untuk membuka konsol.', 'Enter a passcode to unlock.'),
          'rose'
        );
        return false;
      }
      const res = await verifyAdminPasscode(cleanPass);
      if (res.ok) {
        setAdminAuthenticated(true);
        if (res.token) setSessionToken(res.token);
        if (res.expiresAt) setSessionExpiresAt(res.expiresAt);
        appendAuditLog({
          actor: currentPioneer.handle,
          actionType: 'admin',
          action: `Admin console unlocked (${res.mode === 'real' ? 'verified passcode' : 'demo mode'})`,
        });
        pushToast(
          tr(langRef.current, 'Sesi Admin terbuka', 'Admin session unlocked'),
          res.mode === 'real'
            ? tr(langRef.current, 'Diverifikasi lewat server ADMIN_PASSCODE.', 'Verified against server ADMIN_PASSCODE.')
            : tr(langRef.current, 'Mode demo aktif. Produksi memakai ADMIN_PASSCODE.', 'Demo mode active. Production validates ADMIN_PASSCODE.'),
          'cyan'
        );
        return true;
      }
      pushToast(
        tr(langRef.current, 'Kode sandi ditolak', 'Passcode rejected'),
        tr(langRef.current, 'Periksa ADMIN_PASSCODE server Anda.', 'Check your configured server ADMIN_PASSCODE.'),
        'rose'
      );
      return false;
    },
    [appendAuditLog, currentPioneer.handle, pushToast]
  );

  const logoutAdmin = useCallback(() => {
    setAdminAuthenticated(false);
    appendAuditLog({
      actor: currentPioneer.handle,
      actionType: 'admin',
      action: 'Admin session locked',
    });
    pushToast(tr(langRef.current, 'Sesi Admin dikunci', 'Admin session locked'), undefined, 'violet');
  }, [appendAuditLog, currentPioneer.handle, pushToast]);

  const formatNow = () => new Date().toISOString().slice(0, 16).replace('T', ' ');

  const currentTxStatus = useCallback(
    (): TxStatus => (state.meshOnline ? 'settled' : 'offline-queued'),
    [state.meshOnline]
  );

  // Sync queued transactions sequentially with animation & toasts
  const syncMeshQueue = useCallback(() => {
    if (isSyncingQueue) return;

    const queuedWalletIds = state.walletTxs
      .filter((t) => t.status === 'offline-queued')
      .map((t) => t.id);
    const queuedMeshIds = state.meshTransactions
      .filter((t) => t.status === 'offline-queued')
      .map((t) => t.id);
    const total = queuedWalletIds.length + queuedMeshIds.length;

    setState((prev) => ({ ...prev, meshOnline: true }));

    if (total === 0) {
      pushToast(
        tr(langRef.current, 'Antrian mesh kosong', 'Mesh queue empty'),
        tr(langRef.current, 'Semua transaksi sudah terselesaikan.', 'All peer settlements are finalized.'),
        'cyan'
      );
      return;
    }

    setIsSyncingQueue(true);
    pushToast(
      tr(langRef.current, `Menyinkronkan ${total} transaksi...`, `Syncing ${total} queued transactions...`),
      tr(langRef.current, 'Menyelesaikan satu per satu di buku besar MIZAN.', 'Settling sequentially onto MIZAN ledger.'),
      'cyan'
    );

    const tasks = [
      ...queuedWalletIds.map((id) => ({ kind: 'wallet' as const, id })),
      ...queuedMeshIds.map((id) => ({ kind: 'mesh' as const, id })),
    ];

    let step = 0;
    const processNext = () => {
      if (step >= tasks.length) {
        setIsSyncingQueue(false);
        setState((prev) => ({
          ...prev,
          meshNodes: prev.meshNodes.map((n) => ({ ...n, queuedCount: 0 })),
          auditLogs: prev.auditLogs.map((al) =>
            al.syncStatus === 'offline-queued' ? { ...al, syncStatus: 'synced' } : al
          ),
        }));
        appendAuditLog({
          actor: currentPioneer.handle,
          actionType: 'mesh',
          action: `Synced & settled ${total} offline-queued transactions`,
          syncStatus: 'synced',
        });
        pushActivity({
          category: 'mesh',
          message: `Synced & settled ${total} offline queued transactions`,
          messageId: `Menyinkronkan & menyelesaikan ${total} transaksi antrian offline`,
          location: 'Luragung',
          cityId: 'luragung',
          isUserAction: true,
        });
        pushToast(
          tr(langRef.current, `${total} transaksi mesh tersinkron`, `${total} mesh transactions synced`),
          tr(langRef.current, 'Semua transaksi offline kini berstatus Selesai.', 'All offline transactions are now settled.'),
          'emerald'
        );
        return;
      }

      const current = tasks[step];
      step += 1;

      if (current.kind === 'wallet') {
        setState((prev) => ({
          ...prev,
          walletTxs: prev.walletTxs.map((t) =>
            t.id === current.id ? { ...t, status: 'settled' } : t
          ),
        }));
      } else {
        setState((prev) => ({
          ...prev,
          meshTransactions: prev.meshTransactions.map((t) =>
            t.id === current.id ? { ...t, status: 'settled' } : t
          ),
        }));
      }

      pushToast(
        tr(langRef.current, `Tersinkron (${step}/${total})`, `Synced (${step}/${total})`),
        current.kind === 'wallet'
          ? tr(langRef.current, 'Transaksi dompet diselesaikan.', 'Wallet transaction settled.')
          : tr(langRef.current, 'Transaksi relay mesh diselesaikan.', 'Mesh relay transaction settled.'),
        'emerald'
      );

      syncTimerRef.current = window.setTimeout(processNext, 520);
    };

    syncTimerRef.current = window.setTimeout(processNext, 450);
  }, [appendAuditLog, currentPioneer.handle, isSyncingQueue, pushActivity, pushToast, state.meshTransactions, state.walletTxs]);

  useEffect(() => {
    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
  }, []);

  // Auto-sync offline mesh queue when browser connectivity returns
  useEffect(() => {
    const handleOnline = () => {
      if (queuedCount > 0 || !state.meshOnline) {
        syncMeshQueue();
      }
    };
    const handleOffline = () => {
      setState((prev) => ({ ...prev, meshOnline: false }));
      pushToast(
        tr(langRef.current, 'Koneksi terputus — Mesh Aktif', 'Connection lost — Mesh Active'),
        tr(langRef.current, 'Transaksi disimpan aman di perangkat.', 'Transactions saved safely on device.'),
        'gold'
      );
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [pushToast, queuedCount, state.meshOnline, syncMeshQueue]);

  const toggleMeshOnline = useCallback(() => {
    if (state.meshOnline) {
      setState((prev) => ({ ...prev, meshOnline: false }));
      pushToast(
        tr(langRef.current, 'Internet dimatikan — Mesh Aktif', 'Internet OFF — Mesh Active'),
        tr(
          langRef.current,
          'Semua pembayaran Pi berikutnya akan masuk antrian offline.',
          'All new Pi payments will be stored as offline-queued.'
        ),
        'gold'
      );
    } else {
      syncMeshQueue();
    }
  }, [pushToast, state.meshOnline, syncMeshQueue]);

  // Helper to guard against double-submits on payment actions
  const beginPaymentLock = useCallback(() => {
    if (inFlightRef.current) return false;
    inFlightRef.current = true;
    setInFlightPayment(true);
    window.setTimeout(() => {
      inFlightRef.current = false;
      setInFlightPayment(false);
    }, 650);
    return true;
  }, []);

  // Connected Action 1: Direct Wallet Send (sanitized, capped, anti double-submit, Pi SDK ready)
  const sendPi = useCallback(
    (recipientHandle: string, amount: number, memo: string) => {
      if (!beginPaymentLock()) return false;
      const cleanRecipient = sanitizeHandle(recipientHandle);
      const cleanAmount = sanitizeAmount(amount);
      const cleanMemo = sanitizeText(memo, 120);
      if (!cleanRecipient || cleanAmount <= 0 || amount > MAX_SINGLE_PAYMENT_PI) {
        pushToast(
          tr(langRef.current, 'Input pembayaran tidak valid', 'Invalid payment input'),
          tr(langRef.current, `Maksimum ${MAX_SINGLE_PAYMENT_PI} Pi per transaksi.`, `Maximum ${MAX_SINGLE_PAYMENT_PI} Pi per transfer.`),
          'rose'
        );
        return false;
      }
      if (cleanAmount > state.walletBalance) {
        pushToast(
          tr(langRef.current, 'Saldo Pi tidak cukup', 'Insufficient Pi balance'),
          tr(
            langRef.current,
            `Tersedia ${state.walletBalance.toFixed(2)} Pi, dibutuhkan ${cleanAmount.toFixed(2)} Pi.`,
            `Available ${state.walletBalance.toFixed(2)} Pi, needed ${cleanAmount.toFixed(2)} Pi.`
          ),
          'rose'
        );
        return false;
      }
      if (state.meshOnline) {
        void createPiPaymentFlow({
          amount: cleanAmount,
          memo: cleanMemo || 'Sovereign transfer',
          recipient: cleanRecipient,
          backendMode: appModeRef.current,
        });
      }
      const status = currentTxStatus();
      const tx: WalletTransaction = {
        id: `wt-${Date.now()}`,
        direction: 'out',
        type: 'transfer',
        counterparty: cleanRecipient,
        amountPi: cleanAmount,
        memo: cleanMemo || tr(langRef.current, 'Transfer berdaulat', 'Sovereign transfer'),
        timestamp: formatNow(),
        channel: state.meshOnline ? 'Online' : 'Offline Mesh',
        status,
      };
      setState((prev) => ({
        ...prev,
        walletBalance: Number((prev.walletBalance - cleanAmount).toFixed(2)),
        walletTxs: [tx, ...prev.walletTxs],
        piCirculating: Number((prev.piCirculating + cleanAmount).toFixed(2)),
        pioneers: prev.pioneers.map((p) =>
          p.id === CURRENT_USER_ID
            ? recalcPioneer({ ...p, tradesCompleted: p.tradesCompleted + 1, piVolume: p.piVolume + cleanAmount })
            : p.handle === cleanRecipient
            ? recalcPioneer({ ...p, tradesCompleted: p.tradesCompleted + 1, piVolume: p.piVolume + cleanAmount })
            : p
        ),
        meshNodes: !prev.meshOnline
          ? prev.meshNodes.map((n) => (n.id === 'm-hub' ? { ...n, queuedCount: n.queuedCount + 1 } : n))
          : prev.meshNodes,
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'payment',
        action: `Sent ${cleanAmount.toFixed(2)} Pi to ${cleanRecipient}`,
        amountPi: cleanAmount,
        trustDelta: 7,
        syncStatus: status === 'settled' ? 'synced' : 'offline-queued',
      });
      pushPassportEntry({
        type: 'commerce',
        titleId: `Mengirim ${cleanAmount.toFixed(2)} Pi ke ${cleanRecipient}`,
        titleEn: `Sent ${cleanAmount.toFixed(2)} Pi to ${cleanRecipient}`,
        amountPi: cleanAmount,
        deltaTrust: 7,
        status,
      });
      pushActivity({
        category: 'commerce',
        message: `You sent ${cleanAmount.toFixed(2)} Pi to ${cleanRecipient} (${status})`,
        messageId: `Anda mengirim ${cleanAmount.toFixed(2)} Pi ke ${cleanRecipient} (${status === 'settled' ? 'selesai' : 'antri offline'})`,
        location: state.meshOnline ? 'Luragung' : 'Offline Mesh',
        cityId: 'luragung',
        amountPi: cleanAmount,
        isUserAction: true,
      });
      pushToast(
        tr(
          langRef.current,
          status === 'settled' ? `Terkirim ${cleanAmount.toFixed(2)} Pi` : `Antri Offline ${cleanAmount.toFixed(2)} Pi`,
          status === 'settled' ? `Sent ${cleanAmount.toFixed(2)} Pi` : `Queued Offline ${cleanAmount.toFixed(2)} Pi`
        ),
        `${cleanRecipient} · ${tx.channel}`,
        status === 'settled' ? 'emerald' : 'gold'
      );
      return true;
    },
    [appendAuditLog, beginPaymentLock, currentPioneer.handle, currentTxStatus, pushActivity, pushPassportEntry, pushToast, state.meshOnline, state.walletBalance]
  );

  const receivePi = useCallback(
    (sender: string, amount: number, memo: string) => {
      if (!Number.isFinite(amount) || amount <= 0) return;
      const status = currentTxStatus();
      const tx: WalletTransaction = {
        id: `wt-${Date.now()}`,
        direction: 'in',
        type: 'transfer',
        counterparty: sender,
        amountPi: amount,
        memo: memo || tr(langRef.current, 'Dana masuk', 'Incoming settlement'),
        timestamp: formatNow(),
        channel: state.meshOnline ? 'Online' : 'Offline Mesh',
        status,
      };
      setState((prev) => ({
        ...prev,
        walletBalance: Number((prev.walletBalance + amount).toFixed(2)),
        walletTxs: [tx, ...prev.walletTxs],
      }));
      pushActivity({
        category: 'commerce',
        message: `Received ${amount.toFixed(2)} Pi from ${sender}`,
        messageId: `Menerima ${amount.toFixed(2)} Pi dari ${sender}`,
        location: 'Luragung',
        cityId: 'luragung',
        amountPi: amount,
        isUserAction: true,
      });
      pushToast(
        tr(langRef.current, `Menerima ${amount.toFixed(2)} Pi`, `Received ${amount.toFixed(2)} Pi`),
        sender,
        'cyan'
      );
    },
    [currentTxStatus, pushActivity, pushToast, state.meshOnline]
  );

  // Connected Action 2: Paying a Shop (Reduces wallet, increases shop sales, adds tx, raises trust score, logs passport)
  const payShopPurchase = useCallback(
    (productId: string, qty: number, negotiatedPricePi?: number, viaPi = true) => {
      if (viaPi && !beginPaymentLock()) return false;
      const prod = state.shopProducts.find((p) => p.id === productId);
      if (!prod) return false;
      const safeQty = Math.max(1, Math.min(50, Math.floor(qty)));
      const unitPi = negotiatedPricePi ?? prod.pricePi;
      const totalPi = Number((unitPi * safeQty).toFixed(2));

      if (viaPi && totalPi > state.walletBalance) {
        pushToast(
          tr(langRef.current, 'Saldo Pi tidak cukup', 'Insufficient Pi balance'),
          tr(
            langRef.current,
            `Diperlukan ${totalPi.toFixed(2)} Pi, saldo ${state.walletBalance.toFixed(2)} Pi.`,
            `Need ${totalPi.toFixed(2)} Pi, balance ${state.walletBalance.toFixed(2)} Pi.`
          ),
          'rose'
        );
        return false;
      }

      if (viaPi && state.meshOnline) {
        void createPiPaymentFlow({
          amount: totalPi,
          memo: `Warung Berkah: ${safeQty}x ${prod.name}`,
          recipient: '@warung.berkah',
          backendMode: appModeRef.current,
        });
      }

      const status: TxStatus = viaPi ? currentTxStatus() : 'settled';
      const tx: WalletTransaction = {
        id: `wt-${Date.now()}`,
        direction: 'out',
        type: 'shop',
        counterparty: 'Warung Berkah',
        amountPi: totalPi,
        memo: `${qty}x ${state.language === 'id' ? prod.nameId : prod.name}${viaPi ? '' : ' (Tunai)'}`,
        timestamp: formatNow(),
        channel: state.meshOnline ? 'Online' : 'Offline Mesh',
        status,
      };

      setState((prev) => ({
        ...prev,
        walletBalance: viaPi ? Number((prev.walletBalance - totalPi).toFixed(2)) : prev.walletBalance,
        walletTxs: viaPi ? [tx, ...prev.walletTxs] : prev.walletTxs,
        piCirculating: viaPi ? Number((prev.piCirculating + totalPi).toFixed(2)) : prev.piCirculating,
        shopProducts: prev.shopProducts.map((p) =>
          p.id === productId
            ? { ...p, stock: Math.max(0, p.stock - qty), soldToday: p.soldToday + qty }
            : p
        ),
        shopSalesChart: prev.shopSalesChart.map((pt, idx) =>
          idx === prev.shopSalesChart.length - 1
            ? {
                ...pt,
                piSales: viaPi ? Number((pt.piSales + totalPi).toFixed(2)) : pt.piSales,
                cashEquivalentPi: !viaPi
                  ? Number((pt.cashEquivalentPi + totalPi).toFixed(2))
                  : pt.cashEquivalentPi,
              }
            : pt
        ),
        pioneers: prev.pioneers.map((p) =>
          p.id === CURRENT_USER_ID || p.handle === '@warung.berkah'
            ? recalcPioneer({
                ...p,
                tradesCompleted: p.tradesCompleted + 1,
                piVolume: Number((p.piVolume + totalPi).toFixed(2)),
              })
            : p
        ),
        meshNodes: !prev.meshOnline
          ? prev.meshNodes.map((n) => (n.id === 'm-berkah' ? { ...n, queuedCount: n.queuedCount + 1 } : n))
          : prev.meshNodes,
      }));

      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'shop',
        action: `Paid ${totalPi.toFixed(2)} Pi at Warung Berkah (${qty}x ${prod.name})`,
        amountPi: totalPi,
        trustDelta: 7,
        syncStatus: status === 'offline-queued' ? 'offline-queued' : 'synced',
      });

      pushPassportEntry({
        type: 'commerce',
        titleId: `Belanja ${qty}x ${prod.nameId} di Warung Berkah`,
        titleEn: `Purchased ${qty}x ${prod.name} at Warung Berkah`,
        amountPi: totalPi,
        deltaTrust: 7,
        status,
      });

      pushActivity({
        category: 'commerce',
        message: `Paid ${totalPi.toFixed(2)} Pi at Warung Berkah (${qty}x ${prod.name})`,
        messageId: `Bayar ${totalPi.toFixed(2)} Pi di Warung Berkah (${qty}x ${prod.nameId})`,
        location: 'Luragung',
        cityId: 'luragung',
        amountPi: totalPi,
        isUserAction: true,
      });

      pushToast(
        tr(
          langRef.current,
          status === 'offline-queued' ? 'Belanja masuk antrian offline' : 'Pembayaran Warung Berkah berhasil',
          status === 'offline-queued' ? 'Shop payment queued offline' : 'Warung Berkah payment settled'
        ),
        `${qty}x ${state.language === 'id' ? prod.nameId : prod.name} · ${totalPi.toFixed(2)} Pi`,
        status === 'offline-queued' ? 'gold' : 'emerald'
      );
      return true;
    },
    [appendAuditLog, beginPaymentLock, currentPioneer.handle, currentTxStatus, pushActivity, pushPassportEntry, pushToast, state.language, state.meshOnline, state.shopProducts, state.walletBalance]
  );

  const restockProduct = useCallback(
    (productId: string, qty: number) => {
      setState((prev) => ({
        ...prev,
        shopProducts: prev.shopProducts.map((p) =>
          p.id === productId ? { ...p, stock: p.stock + qty } : p
        ),
      }));
      pushToast(
        tr(langRef.current, 'Stok diperbarui', 'Inventory restocked'),
        `+${qty} unit Warung Berkah`,
        'cyan'
      );
    },
    [pushToast]
  );

  const settleShopCredit = useCallback(
    (creditId: string) => {
      const entry = state.shopCredits.find((c) => c.id === creditId);
      if (!entry) return;
      const status = currentTxStatus();
      const tx: WalletTransaction = {
        id: `wt-${Date.now()}`,
        direction: 'in',
        type: 'credit',
        counterparty: entry.customerName,
        amountPi: entry.amountPi,
        memo: tr(langRef.current, 'Pelunasan kasbon warung', 'Shop credit settled'),
        timestamp: formatNow(),
        channel: state.meshOnline ? 'Online' : 'Offline Mesh',
        status,
      };
      setState((prev) => ({
        ...prev,
        walletBalance: Number((prev.walletBalance + entry.amountPi).toFixed(2)),
        walletTxs: [tx, ...prev.walletTxs],
        shopCredits: prev.shopCredits.map((c) =>
          c.id === creditId ? { ...c, status: 'Settled' } : c
        ),
      }));
      pushToast(
        tr(langRef.current, 'Kasbon dilunasi', 'Credit tab settled'),
        `${entry.customerName} · ${entry.amountPi.toFixed(2)} Pi`,
        'emerald'
      );
    },
    [currentTxStatus, pushToast, state.meshOnline, state.shopCredits]
  );

  // Connected Action 3: Scam Report & Admin Approval/Rejection (synced to MIZAN Vault Bridge)
  const addScamReport = useCallback(
    (targetHandle: string, category: ScamCategory, description: string) => {
      const normalized = sanitizeHandle(targetHandle);
      const cleanDesc = sanitizeText(description, 400);
      if (!normalized || cleanDesc.length < 5) return;
      const report: ScamReport = {
        id: `sr-${Date.now()}`,
        targetHandle: normalized,
        reporterHandle: currentPioneer.handle,
        category,
        description: cleanDesc,
        timestamp: formatNow(),
        status: 'Open',
        penaltyApplied: 1,
        vaultSyncStatus: state.meshOnline ? 'synced' : 'queued',
      };
      setState((prev) => ({
        ...prev,
        scamReports: [report, ...prev.scamReports],
        pioneers: prev.pioneers.map((p) =>
          p.handle.toLowerCase() === normalized.toLowerCase()
            ? recalcPioneer({
                ...p,
                scamReportsAgainst: p.scamReportsAgainst + 1,
                scamShieldStatus: 'Watched',
              })
            : p
        ),
      }));
      void syncScamReportToMizan(report, state.meshOnline).then((syncRes) => {
        setState((prev) => ({
          ...prev,
          scamReports: prev.scamReports.map((r) =>
            r.id === report.id ? { ...r, vaultSyncStatus: syncRes } : r
          ),
        }));
      });
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'scam',
        action: `Filed MIZAN report (${category}) against ${normalized}`,
        trustDelta: -45,
        syncStatus: state.meshOnline ? 'synced' : 'offline-queued',
      });
      pushPassportEntry({
        type: 'scam',
        titleId: `Melaporkan akun mencurigakan ${normalized}`,
        titleEn: `Reported suspicious account ${normalized}`,
      });
      pushActivity({
        category: 'scam',
        message: `Scam-shield report filed against ${normalized}`,
        messageId: `Laporan perisai penipuan diajukan untuk ${normalized}`,
        location: 'MIZAN Vault',
        cityId: 'luragung',
        isUserAction: true,
      });
      pushToast(
        tr(langRef.current, 'Laporan penipuan dikirim', 'Scam report submitted'),
        tr(
          langRef.current,
          `${normalized} diturunkan sementara (-45) & dijadwalkan sinkron ke MIZAN Vault.`,
          `${normalized} temporarily penalized (-45) & queued for MIZAN Vault sync.`
        ),
        'gold'
      );
    },
    [appendAuditLog, currentPioneer.handle, pushActivity, pushPassportEntry, pushToast, state.meshOnline]
  );

  const updateScamReportStatus = useCallback(
    (id: string, status: ScamReport['status']) => {
      const target = state.scamReports.find((r) => r.id === id);
      if (!target) return;

      setState((prev) => ({
        ...prev,
        scamReports: prev.scamReports.map((r) => (r.id === id ? { ...r, status } : r)),
        pioneers: prev.pioneers.map((p) => {
          if (p.handle.toLowerCase() !== target.targetHandle.toLowerCase()) return p;
          if (status === 'Resolved') {
            return recalcPioneer({
              ...p,
              scamReportsAgainst: p.scamReportsAgainst + 1,
              scamShieldStatus: 'Flagged',
            });
          }
          if (status === 'Dismissed') {
            return recalcPioneer({
              ...p,
              scamReportsAgainst: Math.max(0, p.scamReportsAgainst - 1),
              scamShieldStatus: 'Clean',
            });
          }
          return p;
        }),
      }));

      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'admin',
        action: `Admin ${status === 'Resolved' ? 'approved penalty' : 'dismissed report'} for ${target.targetHandle}`,
        trustDelta: status === 'Resolved' ? -45 : 45,
      });
      pushActivity({
        category: 'trust',
        message: `Admin ${status === 'Resolved' ? 'approved' : 'dismissed'} report on ${target.targetHandle}`,
        messageId: `Admin ${status === 'Resolved' ? 'menyetujui' : 'menolak'} laporan terhadap ${target.targetHandle}`,
        location: 'MIZAN Admin',
        cityId: 'luragung',
        isUserAction: true,
      });
      pushToast(
        tr(
          langRef.current,
          status === 'Resolved' ? 'Laporan disetujui — skor diperbarui' : 'Laporan ditolak — skor dipulihkan',
          status === 'Resolved' ? 'Report approved — score penalized' : 'Report dismissed — score restored'
        ),
        target.targetHandle,
        status === 'Resolved' ? 'rose' : 'cyan'
      );
    },
    [appendAuditLog, currentPioneer.handle, pushActivity, pushToast, state.scamReports]
  );

  const verifyPioneer = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        pioneers: prev.pioneers.map((p) =>
          p.id === id ? recalcPioneer({ ...p, kycStatus: 'Verified', scamShieldStatus: 'Clean' }) : p
        ),
      }));
      pushToast(
        tr(langRef.current, 'KYC Pionir diverifikasi', 'Pioneer KYC verified'),
        tr(langRef.current, 'Skor MIZAN diperbarui otomatis.', 'MIZAN score recalculated.'),
        'emerald'
      );
    },
    [pushToast]
  );

  const vouchPioneer = useCallback(
    (id: string) => {
      const target = state.pioneers.find((p) => p.id === id);
      setState((prev) => ({
        ...prev,
        pioneers: prev.pioneers.map((p) =>
          p.id === id ? recalcPioneer({ ...p, vouchedBy: p.vouchedBy + 1 }) : p
        ),
      }));
      if (target) {
        appendAuditLog({
          actor: currentPioneer.handle,
          actionType: 'trust',
          action: `Vouched for ${target.handle}`,
          trustDelta: 4,
        });
        pushPassportEntry({
          type: 'trust',
          titleId: `Memberi dukungan vouch untuk ${target.name}`,
          titleEn: `Vouched for ${target.name}`,
          deltaTrust: 4,
        });
      }
      pushToast(
        tr(langRef.current, 'Dukungan vouch tercatat', 'Human vouch recorded'),
        '+4 MIZAN Trust Score',
        'cyan'
      );
    },
    [appendAuditLog, currentPioneer.handle, pushPassportEntry, pushToast, state.pioneers]
  );

  // Connected Action 4: Needs Map
  const addNeed = useCallback(
    (need: Omit<NeedItem, 'id' | 'status' | 'createdAt' | 'coordinates'>) => {
      const locCoords: Record<string, { x: number; y: number }> = {
        Luragung: { x: 64 + Math.random() * 10 - 5, y: 58 + Math.random() * 8 - 4 },
        Kuningan: { x: 46 + Math.random() * 8 - 4, y: 52 + Math.random() * 8 - 4 },
        Cirebon: { x: 56 + Math.random() * 8 - 4, y: 24 + Math.random() * 8 - 4 },
        Majalengka: { x: 26 + Math.random() * 8 - 4, y: 34 + Math.random() * 8 - 4 },
        Ciamis: { x: 38 + Math.random() * 8 - 4, y: 80 + Math.random() * 6 - 3 },
      };
      const item: NeedItem = {
        ...need,
        id: `n-${Date.now()}`,
        status: 'Open',
        createdAt: tr(langRef.current, 'Baru saja', 'Just now'),
        coordinates: locCoords[need.location] ?? { x: 50, y: 50 },
      };
      setState((prev) => ({ ...prev, needs: [item, ...prev.needs] }));
      pushActivity({
        category: 'needs',
        message: `Posted need in ${need.location}: ${need.title}`,
        messageId: `Kebutuhan baru di ${need.location}: ${need.titleId}`,
        location: need.location,
        cityId: need.location === 'Kuningan' ? 'kuningan' : need.location === 'Cirebon' ? 'cirebon' : 'luragung',
        amountPi: need.rewardPi,
        isUserAction: true,
      });
      pushToast(
        tr(langRef.current, 'Kebutuhan dipublikasikan', 'Need published'),
        need.location,
        'cyan'
      );
    },
    [pushActivity, pushToast]
  );

  const offerHelpOnNeed = useCallback(
    (needId: string) => {
      setState((prev) => ({
        ...prev,
        needs: prev.needs.map((n) =>
          n.id === needId
            ? { ...n, status: 'Matched', helperName: currentPioneer.name, helperHandle: currentPioneer.handle }
            : n
        ),
      }));
      pushToast(
        tr(langRef.current, 'Pencocokan berhasil', 'Matchmaking complete'),
        tr(langRef.current, 'Siap diselesaikan dengan pembayaran Pi.', 'Ready to settle with Pi.'),
        'violet'
      );
    },
    [currentPioneer.handle, currentPioneer.name, pushToast]
  );

  const payNeed = useCallback(
    (needId: string) => {
      if (!beginPaymentLock()) return false;
      const target = state.needs.find((n) => n.id === needId);
      if (!target) return false;
      if (state.walletBalance < target.rewardPi) {
        pushToast(
          tr(langRef.current, 'Saldo Pi tidak cukup', 'Insufficient Pi balance'),
          `${target.rewardPi.toFixed(2)} Pi`,
          'rose'
        );
        return false;
      }
      if (state.meshOnline) {
        void createPiPaymentFlow({
          amount: target.rewardPi,
          memo: `Gotong Royong: ${target.title}`,
          recipient: target.requesterHandle,
          backendMode: appModeRef.current,
        });
      }
      const status = currentTxStatus();
      const tx: WalletTransaction = {
        id: `wt-${Date.now()}`,
        direction: 'out',
        type: 'need',
        counterparty: target.requesterName,
        amountPi: target.rewardPi,
        memo: `Gotong Royong: ${state.language === 'id' ? target.titleId : target.title}`,
        timestamp: formatNow(),
        channel: state.meshOnline ? 'Online' : 'Offline Mesh',
        status,
      };
      setState((prev) => ({
        ...prev,
        walletBalance: Number((prev.walletBalance - target.rewardPi).toFixed(2)),
        walletTxs: [tx, ...prev.walletTxs],
        needs: prev.needs.map((n) => (n.id === needId ? { ...n, status: 'Completed' } : n)),
        // Raise BOTH Pioneers' trust scores!
        pioneers: prev.pioneers.map((p) => {
          if (p.id === CURRENT_USER_ID || p.handle === target.requesterHandle || p.handle === target.helperHandle) {
            return recalcPioneer({
              ...p,
              needsFulfilled: p.needsFulfilled + 1,
              tradesCompleted: p.tradesCompleted + 1,
            });
          }
          return p;
        }),
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'need',
        action: `Fulfilled Gotong Royong need: ${target.title}`,
        amountPi: target.rewardPi,
        trustDelta: 14,
        syncStatus: status === 'offline-queued' ? 'offline-queued' : 'synced',
      });
      pushPassportEntry({
        type: 'need',
        titleId: `Menyelesaikan kebutuhan Gotong Royong: ${target.titleId}`,
        titleEn: `Fulfilled Gotong Royong need: ${target.title}`,
        amountPi: target.rewardPi,
        deltaTrust: 14,
        status,
      });
      pushActivity({
        category: 'needs',
        message: `Fulfilled ${target.title} (${target.rewardPi.toFixed(2)} Pi) — both trust scores raised`,
        messageId: `Menyelesaikan ${target.titleId} (${target.rewardPi.toFixed(2)} Pi) — skor kedua Pionir naik`,
        location: target.location,
        cityId: target.location === 'Kuningan' ? 'kuningan' : target.location === 'Cirebon' ? 'cirebon' : 'luragung',
        amountPi: target.rewardPi,
        isUserAction: true,
      });
      pushToast(
        tr(langRef.current, 'Kebutuhan terselesaikan', 'Need fulfilled'),
        tr(
          langRef.current,
          `${target.rewardPi.toFixed(2)} Pi dibayarkan & skor kedua Pionir naik.`,
          `${target.rewardPi.toFixed(2)} Pi settled & both trust scores increased.`
        ),
        status === 'offline-queued' ? 'gold' : 'emerald'
      );
      return true;
    },
    [appendAuditLog, beginPaymentLock, currentPioneer.handle, currentTxStatus, pushActivity, pushPassportEntry, pushToast, state.language, state.meshOnline, state.needs, state.walletBalance]
  );

  const deleteNeed = useCallback(
    (needId: string) => {
      setState((prev) => ({ ...prev, needs: prev.needs.filter((n) => n.id !== needId) }));
      pushToast(tr(langRef.current, 'Kebutuhan dihapus', 'Need removed'), undefined, 'violet');
    },
    [pushToast]
  );

  // Connected Action 5: Community Treasury Stake
  const stakeProject = useCallback(
    (projectId: string, amountPi: number) => {
      if (!beginPaymentLock()) return false;
      const cleanAmt = sanitizeAmount(amountPi);
      if (cleanAmt <= 0 || cleanAmt > state.walletBalance || amountPi > MAX_SINGLE_PAYMENT_PI) {
        pushToast(
          tr(langRef.current, 'Staking gagal', 'Cannot stake Pi'),
          tr(langRef.current, 'Periksa saldo dompet Anda.', 'Check your available wallet balance.'),
          'rose'
        );
        return false;
      }
      const proj = state.treasuryProjects.find((p) => p.id === projectId);
      if (!proj) return false;
      if (state.meshOnline) {
        void createPiPaymentFlow({
          amount: cleanAmt,
          memo: `Treasury Stake: ${proj.title}`,
          recipient: '@psl.treasury',
          backendMode: appModeRef.current,
        });
      }
      const status = currentTxStatus();
      const tx: WalletTransaction = {
        id: `wt-${Date.now()}`,
        direction: 'out',
        type: 'stake',
        counterparty: state.language === 'id' ? proj.titleId : proj.title,
        amountPi,
        memo: tr(langRef.current, 'Staking Kas Komunitas', 'Community Treasury stake'),
        timestamp: formatNow(),
        channel: state.meshOnline ? 'Online' : 'Offline Mesh',
        status,
      };
      setState((prev) => ({
        ...prev,
        walletBalance: Number((prev.walletBalance - amountPi).toFixed(2)),
        walletTxs: [tx, ...prev.walletTxs],
        treasuryProjects: prev.treasuryProjects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                fundedPi: p.fundedPi + amountPi,
                contributors: p.userStakedPi === 0 ? p.contributors + 1 : p.contributors,
                userStakedPi: Number((p.userStakedPi + amountPi).toFixed(2)),
              }
            : p
        ),
        pioneers: prev.pioneers.map((p) =>
          p.id === CURRENT_USER_ID
            ? recalcPioneer({ ...p, tradesCompleted: p.tradesCompleted + 1, piVolume: p.piVolume + amountPi })
            : p
        ),
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'stake',
        action: `Staked ${amountPi.toFixed(2)} Pi into ${proj.title}`,
        amountPi,
        trustDelta: 7,
        syncStatus: status === 'offline-queued' ? 'offline-queued' : 'synced',
      });
      pushPassportEntry({
        type: 'treasury',
        titleId: `Staking ${amountPi.toFixed(2)} Pi ke ${proj.titleId}`,
        titleEn: `Staked ${amountPi.toFixed(2)} Pi into ${proj.title}`,
        amountPi,
        deltaTrust: 7,
        status,
      });
      pushActivity({
        category: 'treasury',
        message: `Staked ${amountPi.toFixed(2)} Pi into ${proj.title}`,
        messageId: `Staking ${amountPi.toFixed(2)} Pi ke ${proj.titleId}`,
        location: proj.location,
        cityId: proj.location === 'Kuningan' ? 'kuningan' : proj.location === 'Cirebon' ? 'cirebon' : 'luragung',
        amountPi,
        isUserAction: true,
      });
      pushToast(
        tr(langRef.current, 'Staking dikonfirmasi', 'Stake confirmed'),
        `${amountPi.toFixed(2)} Pi · ${state.language === 'id' ? proj.titleId : proj.title}`,
        status === 'offline-queued' ? 'gold' : 'emerald'
      );
      return true;
    },
    [appendAuditLog, beginPaymentLock, currentPioneer.handle, currentTxStatus, pushActivity, pushPassportEntry, pushToast, state.language, state.meshOnline, state.treasuryProjects, state.walletBalance]
  );

  const voteSupervision = useCallback(
    (projectId: string, approve: boolean) => {
      setState((prev) => ({
        ...prev,
        treasuryProjects: prev.treasuryProjects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                supervisionYes: approve ? p.supervisionYes + 1 : p.supervisionYes,
                supervisionTotal: p.supervisionTotal + 1,
              }
            : p
        ),
      }));
      pushToast(
        tr(
          langRef.current,
          approve ? 'Suara pengawasan: Setuju' : 'Suara pengawasan: Perlu audit',
          approve ? 'Supervision vote: Approved' : 'Supervision vote: Flagged'
        ),
        undefined,
        approve ? 'emerald' : 'gold'
      );
    },
    [pushToast]
  );

  // Connected Action 6: Mesh direct tx
  const sendMeshTransaction = useCallback(
    (from: string, to: string, amountPi: number, memo: string) => {
      const now = new Date();
      const timestamp = `${now.getHours().toString().padStart(2, '0')}:${now
        .getMinutes()
        .toString()
        .padStart(2, '0')}`;
      const status = currentTxStatus();
      const tx: MeshTransaction = {
        id: `mt-${Date.now()}`,
        from,
        to,
        amountPi,
        memo: memo || tr(langRef.current, 'Dagang lokal offline', 'Offline peer trade'),
        timestamp,
        status,
        hopPath: from === to ? [from] : [from, 'Luragung Hub', to],
      };
      setState((prev) => ({
        ...prev,
        meshTransactions: [tx, ...prev.meshTransactions],
        meshNodes: prev.meshNodes.map((n) =>
          n.label === from && !prev.meshOnline ? { ...n, queuedCount: n.queuedCount + 1 } : n
        ),
      }));
      pushActivity({
        category: 'mesh',
        message: `${from} → ${to} (${amountPi.toFixed(2)} Pi) ${status}`,
        messageId: `${from} → ${to} (${amountPi.toFixed(2)} Pi) ${status === 'settled' ? 'selesai' : 'antri offline'}`,
        location: 'Luragung',
        cityId: 'luragung',
        amountPi,
        isUserAction: true,
      });
      pushToast(
        tr(
          langRef.current,
          status === 'settled' ? 'Transaksi mesh selesai' : 'Masuk antrian lokal mesh',
          status === 'settled' ? 'Mesh transaction settled' : 'Queued on local mesh'
        ),
        `${from} → ${to} · ${amountPi.toFixed(2)} Pi`,
        status === 'settled' ? 'emerald' : 'gold'
      );
    },
    [currentTxStatus, pushActivity, pushToast]
  );

  // Connected Action 7: Skill Bank Booking
  const bookSkill = useCallback(
    (skillId: string, hours: number, note: string) => {
      if (!beginPaymentLock()) return false;
      const skill = state.skills.find((s) => s.id === skillId);
      if (!skill) return false;
      const totalPi = Number((skill.ratePiPerHour * hours).toFixed(2));
      if (totalPi > state.walletBalance) {
        pushToast(
          tr(langRef.current, 'Saldo Pi tidak cukup', 'Insufficient Pi balance'),
          `${totalPi.toFixed(2)} Pi`,
          'rose'
        );
        return false;
      }
      if (state.meshOnline) {
        void createPiPaymentFlow({
          amount: totalPi,
          memo: `Skill Bank: ${hours}h ${skill.profession}`,
          recipient: skill.handle,
          backendMode: appModeRef.current,
        });
      }
      const status = currentTxStatus();
      const booking: SkillBooking = {
        id: `bk-${Date.now()}`,
        skillId,
        providerName: skill.name,
        profession: state.language === 'id' ? skill.professionId : skill.profession,
        hours,
        totalPi,
        bookedAt: formatNow(),
        slot: skill.nextSlot,
        note: note || tr(langRef.current, 'Jadwal via Bank Waktu', 'Scheduled via Skill Bank'),
        status,
      };
      const tx: WalletTransaction = {
        id: `wt-${Date.now()}`,
        direction: 'out',
        type: 'skill',
        counterparty: skill.name,
        amountPi: totalPi,
        memo: `${hours}j ${state.language === 'id' ? skill.professionId : skill.profession}`,
        timestamp: formatNow(),
        channel: state.meshOnline ? 'Online' : 'Offline Mesh',
        status,
      };
      setState((prev) => ({
        ...prev,
        walletBalance: Number((prev.walletBalance - totalPi).toFixed(2)),
        walletTxs: [tx, ...prev.walletTxs],
        skills: prev.skills.map((s) =>
          s.id === skillId
            ? {
                ...s,
                hoursAvailable: Math.max(0, s.hoursAvailable - hours),
                completedSessions: s.completedSessions + 1,
              }
            : s
        ),
        skillBookings: [booking, ...prev.skillBookings],
        pioneers: prev.pioneers.map((p) =>
          p.id === CURRENT_USER_ID || p.handle === skill.handle
            ? recalcPioneer({ ...p, tradesCompleted: p.tradesCompleted + 1 })
            : p
        ),
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'skill',
        action: `Booked ${hours}h ${skill.profession} with ${skill.name}`,
        amountPi: totalPi,
        trustDelta: 7,
        syncStatus: status === 'offline-queued' ? 'offline-queued' : 'synced',
      });
      pushPassportEntry({
        type: 'skill',
        titleId: `Menjadwalkan ${hours} jam ${skill.professionId} bersama ${skill.name}`,
        titleEn: `Booked ${hours}h ${skill.profession} with ${skill.name}`,
        amountPi: totalPi,
        deltaTrust: 7,
        status,
      });
      pushActivity({
        category: 'skills',
        message: `Booked ${hours}h with ${skill.name}`,
        messageId: `Memesan ${hours} jam bersama ${skill.name}`,
        location: skill.location,
        cityId: 'luragung',
        amountPi: totalPi,
        isUserAction: true,
      });
      pushToast(
        tr(langRef.current, 'Sesi keahlian terjadwal', 'Session booked'),
        `${hours}j · ${skill.name} · ${totalPi.toFixed(2)} Pi`,
        status === 'offline-queued' ? 'gold' : 'emerald'
      );
      return true;
    },
    [appendAuditLog, beginPaymentLock, currentPioneer.handle, currentTxStatus, pushActivity, pushPassportEntry, pushToast, state.language, state.meshOnline, state.skills, state.walletBalance]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({ ...createInitialState(), onboardingDone: true });
    setActivityFeed(INITIAL_ACTIVITY_FEED);
    setSelectedPioneerId(CURRENT_USER_ID);
    pushToast(
      tr(langRef.current, 'Data demo direset', 'Demo data reset'),
      tr(langRef.current, 'Semua modul kembali ke kondisi awal.', 'All modules restored to initial state.'),
      'cyan'
    );
  }, [pushToast]);

  return (
    <PSLContext.Provider
      value={{
        ...state,
        currentPioneer,
        activeModule,
        isModuleSwitching,
        setActiveModule,
        setLanguage,
        switchRole,
        setOnboardingDone,
        helpModalOpen,
        setHelpModalOpen,
        activityFeed,
        toasts,
        pushToast,
        dismissToast,
        walletModalOpen,
        setWalletModalOpen,
        searchModalOpen,
        setSearchModalOpen,
        shareModal,
        openShareModal,
        closeShareModal,
        highlightTarget,
        jumpToResult,
        activeCityPulse,
        isSyncingQueue,
        queuedCount,
        civilizationHealthIndex,
        backendHealth,
        appMode,
        piUser,
        isPiBrowserEnv,
        isAuthenticatingPi,
        sessionExpiresAt,
        inFlightPayment,
        loginWithPi,
        logoutPi,
        verifyWithMizan,
        prefillScamHandle,
        setPrefillScamHandle,
        openScamReportFor,
        adminAuthenticated,
        loginAdmin,
        logoutAdmin,
        sendPi,
        receivePi,
        addScamReport,
        updateScamReportStatus,
        verifyPioneer,
        vouchPioneer,
        addNeed,
        offerHelpOnNeed,
        payNeed,
        deleteNeed,
        payShopPurchase,
        restockProduct,
        settleShopCredit,
        stakeProject,
        voteSupervision,
        toggleMeshOnline,
        sendMeshTransaction,
        syncMeshQueue,
        bookSkill,
        selectedPioneerId,
        setSelectedPioneerId,
        resetDemoData,
      }}
    >
      {children}
    </PSLContext.Provider>
  );
}

export function usePSL() {
  const ctx = useContext(PSLContext);
  if (!ctx) throw new Error('usePSL must be used inside PSLProvider');
  return ctx;
}
