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
import { NAV_ITEMS, tr } from '../i18n/translations';
import {
  INITIAL_AMBASSADOR_INVITES,
  INITIAL_FEDERATION_HUBS,
  INITIAL_GOVERNANCE_PROPOSALS,
  INITIAL_GUARDIAN_CASES,
  INITIAL_GUARDIANS,
  INITIAL_ONBOARDED_SHOPS,
} from '../data/v4SeedData';
import {
  INITIAL_CREDIT_LOANS,
  INITIAL_HEALTH_DISBURSEMENTS,
  INITIAL_HEALTH_VOLUNTEERS,
  INITIAL_LAND_RECORDS,
  INITIAL_LOGISTICS_DELIVERIES,
  INITIAL_LOGISTICS_ROUTES,
  INITIAL_NEED_FORECASTS,
  INITIAL_ORACLE_ITEMS,
  INITIAL_ORACLE_REPORTS,
} from '../data/v5SeedData';
import {
  INITIAL_COMMUNITY_PLUGINS,
  INITIAL_SYNC_LOGS,
  INITIAL_WEBHOOK_LOGS,
  PROTOCOL_EVENT_TYPES,
} from '../data/v6SeedData';
import {
  INITIAL_FAMILY_MEMBERS,
  INITIAL_FEEDBACK_ITEMS,
  INITIAL_MODERATION_HISTORY,
} from '../data/v7SeedData';
import { computeCreditLimit, evaluateOraclePrice } from '../services/intelligenceService';
import { generateDemoApiKeyString } from '../services/protocolService';
import { syncScamReportToMizan, verifyPioneerWithMizan } from '../services/mizanService';
import {
  PI_BROWSER_REQUIRED_MESSAGE,
  authenticatePi,
  clearStoredPiIdentity,
  loadStoredPiIdentity,
  saveStoredPiIdentity,
  verifyPiAccessToken,
} from '../lib/pi';
import {
  createPiPaymentFlow,
  fetchBackendHealth,
  initPiSdk,
  isPiBrowser,
  verifyAdminPasscode,
} from '../services/piService';
import {
  MAX_SINGLE_PAYMENT_PI,
  buildPaymentUri,
  sanitizeAmount,
  sanitizeHandle,
  sanitizeText,
} from '../services/sanitize';
import {
  AccessibilitySettings,
  ActivityEvent,
  AmbassadorInvite,
  AmbassadorLevel,
  AppMode,
  AuditActionType,
  AuditLogEntry,
  BackendHealth,
  FederationHub,
  FederationLevel,
  GovernanceProposal,
  GuardianCase,
  GuardianCaseStatus,
  GuardianProfile,
  HealthHistoryPoint,
  Language,
  MeshNode,
  MeshTransaction,
  MizanVerificationResult,
  ModuleId,
  NeedItem,
  OnboardedShop,
  PassportTimelineEvent,
  PiAuthUser,
  Pioneer,
  ProposalCategory,
  ScamCategory,
  ScamReport,
  ShopCreditEntry,
  ShopProduct,
  ShopProductDraft,
  ShopSalePoint,
  SkillBooking,
  SkillListing,
  ToastMessage,
  TreasuryProject,
  TrustBreakdown,
  TxStatus,
  UserRole,
  WalletTransaction,
  CreditLoan,
  DeliveryStage,
  HealthDisbursement,
  HealthVolunteer,
  LandCarbonRecord,
  LogisticsDelivery,
  LogisticsRoute,
  NeedForecast,
  OracleItem,
  OracleReport,
  StockPlanItem,
  CommunityPlugin,
  DemoApiKey,
  FederationSyncEntry,
  ProtocolEventType,
  WebhookDeliveryLog,
  FamilyMember,
  FeedbackEntry,
  ModerationDecision,
  ModerationItemType,
  ReadinessProgress,
} from '../types';

const STORAGE_KEY = 'psl_mizan_v2_state';
const CURRENT_USER_ID = 'p-1';

const VALID_MODULE_IDS = new Set<ModuleId>(NAV_ITEMS.map((item) => item.id));
const VALID_LANGUAGES = new Set<Language>(['id', 'en', 'tl', 'ha']);
const VALID_ROLES = new Set<UserRole>(['pioneer', 'shop_owner', 'guardian']);

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function safeArray<T>(val: unknown, fallback: T[], requireNonEmpty = false): T[] {
  if (!Array.isArray(val)) return fallback;
  if (requireNonEmpty && val.length === 0) return fallback;
  return val as T[];
}

function safeNumber(val: unknown, fallback: number): number {
  return typeof val === 'number' && Number.isFinite(val) ? val : fallback;
}

export function calculateTrustBreakdown(pioneer: Pioneer): TrustBreakdown {
  const identityVerified = pioneer.kycStatus === 'Verified' ? 220 : pioneer.kycStatus === 'Pending' ? 60 : 90;
  const transactionsCompleted = Math.min(280, Math.max(0, Number(pioneer.tradesCompleted) || 0) * 7);
  const needsFulfilled = Math.min(180, Math.max(0, Number(pioneer.needsFulfilled) || 0) * 14);
  const communityVouches = Math.min(190, Math.max(0, Number(pioneer.vouchedBy) || 0) * 4);
  const joinYear = Number(String(pioneer.joinedDate ?? '2026').slice(0, 4)) || 2026;
  const years = Math.max(0, 2026 - joinYear);
  const accountAge = Math.min(130, years * 26);
  const scamPenalty = Math.max(0, Number(pioneer.scamReportsAgainst) || 0) * 45;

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
  const base = INITIAL_PIONEERS[0];
  const safe: Pioneer = {
    ...base,
    ...p,
    id: typeof p.id === 'string' && p.id ? p.id : base.id,
    name: typeof p.name === 'string' && p.name ? p.name : base.name,
    handle: typeof p.handle === 'string' && p.handle ? p.handle : base.handle,
    role: typeof p.role === 'string' && p.role ? p.role : base.role,
    location: typeof p.location === 'string' && p.location ? p.location : base.location,
    joinedDate: typeof p.joinedDate === 'string' && p.joinedDate ? p.joinedDate : '2026-01-01',
    tradesCompleted: safeNumber(p.tradesCompleted, 0),
    needsFulfilled: safeNumber(p.needsFulfilled, 0),
    piVolume: safeNumber(p.piVolume, 0),
    scamReportsAgainst: safeNumber(p.scamReportsAgainst, 0),
    vouchedBy: safeNumber(p.vouchedBy, 0),
    badges: Array.isArray(p.badges) ? p.badges : [],
    history: Array.isArray(p.history) ? p.history : base.history,
  };
  const b = calculateTrustBreakdown(safe);
  return { ...safe, trustScore: b.total };
}

export function computeHubLevel(hub: FederationHub): FederationLevel {
  if (hub.status === 'Genesis') return 'Genesis';
  const score =
    hub.activeShops * 2 +
    hub.needsFulfilled * 1.2 +
    (hub.avgTrust / 1000) * 60 +
    hub.offlineSyncs * 0.15;
  if (score >= 420) return 'Citadel';
  if (score >= 220) return 'Cluster';
  if (score >= 80) return 'Village';
  return 'Seed';
}

export function computeAmbassadorLevel(
  verifiedInvites: number,
  shopsOnboarded: number
): AmbassadorLevel {
  const points = verifiedInvites + shopsOnboarded * 2;
  if (points >= 12) return 'Sovereign Ambassador';
  if (points >= 7) return 'Lighthouse';
  if (points >= 3) return 'Torch';
  return 'Spark';
}

/**
 * Transparent trust-weighted voting power:
 * base 1 vote + up to 3 bonus votes from MIZAN Trust Score (capped at 4 to prevent whale dominance).
 */
export function computeVoteWeight(trustScore: number): { base: number; trustBonus: number; total: number } {
  const base = 1;
  const trustBonus = Math.min(3, Math.floor(Math.max(0, trustScore) / 250));
  return { base, trustBonus, total: base + trustBonus };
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
  // V4 Movement state
  federationHubs: FederationHub[];
  onboardedShops: OnboardedShop[];
  ambassadorInvites: AmbassadorInvite[];
  proposals: GovernanceProposal[];
  guardians: GuardianProfile[];
  guardianCases: GuardianCase[];
  emergencyMode: boolean;
  emergencyHubName: string;
  accessibility: AccessibilitySettings;
  // V5 Sovereign Intelligence state
  oracleItems: OracleItem[];
  oracleReports: OracleReport[];
  forecasts: NeedForecast[];
  stockPlan: StockPlanItem[];
  creditLoans: CreditLoan[];
  creditPoolPi: number;
  logisticsRoutes: LogisticsRoute[];
  deliveries: LogisticsDelivery[];
  completedLessonIds: string[];
  academyBadges: string[];
  healthVolunteers: HealthVolunteer[];
  healthFundPi: number;
  healthDisbursements: HealthDisbursement[];
  landRecords: LandCarbonRecord[];
  // V6 Open Protocol state
  demoApiKeys: DemoApiKey[];
  apiRequestsToday: number;
  subscribedEvents: ProtocolEventType[];
  webhookLogs: WebhookDeliveryLog[];
  syncLogs: FederationSyncEntry[];
  communityPlugins: CommunityPlugin[];
  installedPluginIds: string[];
  // V7 Trustworthy Launch state
  firstRunDone: boolean;
  guestMode: boolean;
  nearestHub: string;
  readinessSteps: ReadinessProgress;
  familyMembers: FamilyMember[];
  moderationHistory: ModerationDecision[];
  feedbackItems: FeedbackEntry[];
  lastBackupAt: string | null;
  lastSyncAt: string | null;
}

const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
  largeText: false,
  highContrast: false,
  reduceMotion: false,
  dataSaver: false,
  elderMode: false,
};

const DEFAULT_READINESS_STEPS: ReadinessProgress = {
  checkedTrust: false,
  triedScamChecker: false,
  viewedHub: false,
  openedShop: false,
  readSafetyRules: false,
};

const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'al-seed-1',
    timestamp: '2026-12-29 08:15',
    actor: '@deden.luragung',
    actionType: 'auth',
    action: 'Initialized PSL V7 session in Demo Mode',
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
    language: 'id',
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
    federationHubs: INITIAL_FEDERATION_HUBS,
    onboardedShops: INITIAL_ONBOARDED_SHOPS,
    ambassadorInvites: INITIAL_AMBASSADOR_INVITES,
    proposals: INITIAL_GOVERNANCE_PROPOSALS,
    guardians: INITIAL_GUARDIANS,
    guardianCases: INITIAL_GUARDIAN_CASES,
    emergencyMode: false,
    emergencyHubName: 'Luragung',
    accessibility: DEFAULT_ACCESSIBILITY,
    // V5 defaults
    oracleItems: INITIAL_ORACLE_ITEMS,
    oracleReports: INITIAL_ORACLE_REPORTS,
    forecasts: INITIAL_NEED_FORECASTS,
    stockPlan: [],
    creditLoans: INITIAL_CREDIT_LOANS,
    creditPoolPi: 1240,
    logisticsRoutes: INITIAL_LOGISTICS_ROUTES,
    deliveries: INITIAL_LOGISTICS_DELIVERIES,
    completedLessonIds: [],
    academyBadges: [],
    healthVolunteers: INITIAL_HEALTH_VOLUNTEERS,
    healthFundPi: 385.5,
    healthDisbursements: INITIAL_HEALTH_DISBURSEMENTS,
    landRecords: INITIAL_LAND_RECORDS,
    // V6 defaults
    demoApiKeys: [],
    apiRequestsToday: 148,
    subscribedEvents: ['trust.updated', 'payment.settled', 'scam.reported'],
    webhookLogs: INITIAL_WEBHOOK_LOGS,
    syncLogs: INITIAL_SYNC_LOGS,
    communityPlugins: INITIAL_COMMUNITY_PLUGINS,
    installedPluginIds: ['plg-warung-pos'],
    // V7 defaults
    firstRunDone: false,
    guestMode: false,
    nearestHub: 'Luragung',
    readinessSteps: DEFAULT_READINESS_STEPS,
    familyMembers: INITIAL_FAMILY_MEMBERS,
    moderationHistory: INITIAL_MODERATION_HISTORY,
    feedbackItems: INITIAL_FEEDBACK_ITEMS,
    lastBackupAt: null,
    lastSyncAt: '2026-12-30 09:45',
  };
}

function loadInitialState(): PersistedState {
  const defaults = createInitialState();
  try {
    if (typeof localStorage === 'undefined') return defaults;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const rawParsed: unknown = JSON.parse(raw);
    if (!isPlainObject(rawParsed)) {
      console.warn('[PSL] Invalid localStorage root shape — falling back to fresh demo seed.');
      return defaults;
    }
    const parsed = rawParsed as Partial<PersistedState>;

    const rawPioneers = safeArray<unknown>(parsed.pioneers, defaults.pioneers, true)
      .filter(isPlainObject)
      .map((p) => recalcPioneer(p as unknown as Pioneer));
    const safePioneers = rawPioneers.length > 0 ? rawPioneers : defaults.pioneers;

    const rawScamReports = safeArray<unknown>(parsed.scamReports, defaults.scamReports)
      .filter(isPlainObject)
      .map((r) => ({
        ...(r as unknown as ScamReport),
        vaultSyncStatus: (r as unknown as ScamReport).vaultSyncStatus ?? 'synced',
      }));

    return {
      ...defaults,
      language: VALID_LANGUAGES.has(parsed.language as Language)
        ? (parsed.language as Language)
        : defaults.language,
      userRole: VALID_ROLES.has(parsed.userRole as UserRole)
        ? (parsed.userRole as UserRole)
        : 'pioneer',
      onboardingDone: Boolean(parsed.onboardingDone),
      walletBalance: safeNumber(parsed.walletBalance, defaults.walletBalance),
      walletTxs: safeArray(parsed.walletTxs, defaults.walletTxs).filter(isPlainObject) as unknown as WalletTransaction[],
      pioneers: safePioneers,
      scamReports: rawScamReports,
      needs: safeArray(parsed.needs, defaults.needs).filter(isPlainObject) as unknown as NeedItem[],
      shopProducts: safeArray(parsed.shopProducts, defaults.shopProducts).filter(isPlainObject) as unknown as ShopProduct[],
      shopCredits: safeArray(parsed.shopCredits, defaults.shopCredits).filter(isPlainObject) as unknown as ShopCreditEntry[],
      shopSalesChart: safeArray(parsed.shopSalesChart, defaults.shopSalesChart, true),
      treasuryProjects: safeArray(parsed.treasuryProjects, defaults.treasuryProjects).filter(isPlainObject) as unknown as TreasuryProject[],
      meshOnline: typeof parsed.meshOnline === 'boolean' ? parsed.meshOnline : defaults.meshOnline,
      meshNodes: safeArray(parsed.meshNodes, defaults.meshNodes, true),
      meshTransactions: safeArray(parsed.meshTransactions, defaults.meshTransactions).filter(isPlainObject) as unknown as MeshTransaction[],
      skills: safeArray(parsed.skills, defaults.skills, true),
      skillBookings: safeArray(parsed.skillBookings, defaults.skillBookings).filter(isPlainObject) as unknown as SkillBooking[],
      passportTimeline: safeArray(parsed.passportTimeline, defaults.passportTimeline).filter(isPlainObject) as unknown as PassportTimelineEvent[],
      piCirculating: safeNumber(parsed.piCirculating, defaults.piCirculating),
      healthHistory: safeArray(parsed.healthHistory, defaults.healthHistory, true),
      auditLogs: safeArray(parsed.auditLogs, defaults.auditLogs, true),
      mizanVerifications: isPlainObject(parsed.mizanVerifications)
        ? (parsed.mizanVerifications as Record<string, MizanVerificationResult>)
        : {},
      federationHubs: safeArray(parsed.federationHubs, defaults.federationHubs, true),
      onboardedShops: safeArray(parsed.onboardedShops, defaults.onboardedShops, true),
      ambassadorInvites: safeArray(parsed.ambassadorInvites, defaults.ambassadorInvites),
      proposals: safeArray(parsed.proposals, defaults.proposals, true),
      guardians: safeArray(parsed.guardians, defaults.guardians, true),
      guardianCases: safeArray(parsed.guardianCases, defaults.guardianCases),
      emergencyMode: Boolean(parsed.emergencyMode),
      emergencyHubName:
        typeof parsed.emergencyHubName === 'string' && parsed.emergencyHubName
          ? parsed.emergencyHubName
          : 'Luragung',
      accessibility: {
        ...DEFAULT_ACCESSIBILITY,
        ...(isPlainObject(parsed.accessibility) ? parsed.accessibility : {}),
      },
      // V4 -> V5 safe migration guards (preserves existing V1-V4 progress)
      oracleItems: safeArray(parsed.oracleItems, defaults.oracleItems, true),
      oracleReports: safeArray(parsed.oracleReports, defaults.oracleReports),
      forecasts: safeArray(parsed.forecasts, defaults.forecasts, true),
      stockPlan: safeArray(parsed.stockPlan, defaults.stockPlan),
      creditLoans: safeArray(parsed.creditLoans, defaults.creditLoans),
      creditPoolPi: safeNumber(parsed.creditPoolPi, defaults.creditPoolPi),
      logisticsRoutes: safeArray(parsed.logisticsRoutes, defaults.logisticsRoutes, true),
      deliveries: safeArray(parsed.deliveries, defaults.deliveries),
      completedLessonIds: safeArray(parsed.completedLessonIds, defaults.completedLessonIds),
      academyBadges: safeArray(parsed.academyBadges, defaults.academyBadges),
      healthVolunteers: safeArray(parsed.healthVolunteers, defaults.healthVolunteers, true),
      healthFundPi: safeNumber(parsed.healthFundPi, defaults.healthFundPi),
      healthDisbursements: safeArray(parsed.healthDisbursements, defaults.healthDisbursements),
      landRecords: safeArray(parsed.landRecords, defaults.landRecords, true),
      // V5 -> V6 safe migration guards (preserves existing V1-V5 progress)
      demoApiKeys: safeArray(parsed.demoApiKeys, defaults.demoApiKeys),
      apiRequestsToday: safeNumber(parsed.apiRequestsToday, defaults.apiRequestsToday),
      subscribedEvents: safeArray(parsed.subscribedEvents, defaults.subscribedEvents),
      webhookLogs: safeArray(parsed.webhookLogs, defaults.webhookLogs),
      syncLogs: safeArray(parsed.syncLogs, defaults.syncLogs, true),
      communityPlugins: safeArray(parsed.communityPlugins, defaults.communityPlugins, true),
      installedPluginIds: safeArray(parsed.installedPluginIds, defaults.installedPluginIds),
      // V6 -> V7 safe migration guards (preserves existing V1-V6 progress)
      firstRunDone: Boolean(parsed.firstRunDone),
      guestMode: Boolean(parsed.guestMode),
      nearestHub:
        typeof parsed.nearestHub === 'string' && parsed.nearestHub
          ? parsed.nearestHub
          : 'Luragung',
      readinessSteps: {
        ...DEFAULT_READINESS_STEPS,
        ...(isPlainObject(parsed.readinessSteps) ? parsed.readinessSteps : {}),
      },
      familyMembers: safeArray(parsed.familyMembers, defaults.familyMembers),
      moderationHistory: safeArray(parsed.moderationHistory, defaults.moderationHistory),
      feedbackItems: safeArray(parsed.feedbackItems, defaults.feedbackItems),
      lastBackupAt: typeof parsed.lastBackupAt === 'string' ? parsed.lastBackupAt : null,
      lastSyncAt: typeof parsed.lastSyncAt === 'string' ? parsed.lastSyncAt : defaults.lastSyncAt,
    };
  } catch (err) {
    console.warn('[PSL] Failed to load localStorage state — recovering to fresh seed.', err);
    return defaults;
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
  // V4 Movement actions & modals
  settingsModalOpen: boolean;
  setSettingsModalOpen: (open: boolean) => void;
  updateAccessibility: (patch: Partial<AccessibilitySettings>) => void;
  toggleEmergencyMode: (hubName?: string) => void;
  triggerEmergencyTreasuryProposal: () => void;
  seedHub: (input: {
    name: string;
    region: string;
    country: string;
    guardianName: string;
    guardianHandle: string;
    firstGoal: string;
  }) => FederationHub;
  onboardShop: (input: {
    name: string;
    category: string;
    location: string;
    ownerUsername: string;
    openingHours: string;
    acceptsPi: boolean;
    products: ShopProductDraft[];
  }) => OnboardedShop;
  createAmbassadorInvite: (name: string, handle: string, hub: string) => AmbassadorInvite;
  verifyAmbassadorInvite: (inviteId: string, kind: 'verified_trade' | 'verified_need') => void;
  createProposal: (input: {
    title: string;
    category: ProposalCategory;
    description: string;
  }) => GovernanceProposal;
  voteOnProposal: (proposalId: string, support: 'for' | 'against') => void;
  addProposalComment: (proposalId: string, text: string) => void;
  guardianPrefill: { targetHandle?: string; txRef?: string } | null;
  setGuardianPrefill: (val: { targetHandle?: string; txRef?: string } | null) => void;
  openGuardianHelpFor: (targetHandle?: string, txRef?: string) => void;
  submitGuardianCase: (input: {
    issueType: GuardianCase['issueType'];
    description: string;
    targetHandle?: string;
    txRef?: string;
    assignedGuardianId?: string;
  }) => GuardianCase;
  updateGuardianCaseStatus: (caseId: string, status: GuardianCaseStatus, note?: string) => void;
  // V5 Sovereign Intelligence actions
  reportOraclePrice: (itemId: string, hub: string, pricePi: number, shopName: string) => OracleReport | null;
  addForecastToStockPlan: (forecastId: string) => void;
  toggleStockPlanStatus: (id: string) => void;
  removeStockPlanItem: (id: string) => void;
  requestCreditLoan: (amountPi: number, purpose: string, months: number) => boolean;
  approveCreditLoan: (loanId: string) => void;
  repayCreditInstallment: (loanId: string, markMediation?: boolean) => boolean;
  addLogisticsRoute: (input: {
    origin: string;
    destination: string;
    departureTime: string;
    capacityKg: number;
    rewardPiPerKg: number;
    vehicle: string;
  }) => LogisticsRoute;
  requestDelivery: (routeId: string, itemDesc: string, weightKg: number) => boolean;
  advanceDeliveryStage: (deliveryId: string) => void;
  completeAcademyLesson: (lessonId: string, badgeLabel: string, trustBonus: number) => void;
  postHealthNeed: (input: {
    title: string;
    hub: string;
    healthType: 'Transport' | 'Medicine' | 'Blood Donor' | 'Cadre';
    bloodType?: string;
    rewardPi: number;
    details: string;
  }) => void;
  addHealthDisbursement: (title: string, hub: string, amountPi: number, category: HealthDisbursement['category']) => boolean;
  addLandRecord: (input: {
    projectName: string;
    hub: string;
    type: LandCarbonRecord['type'];
    landAreaHa: number;
    treesPlanted: number;
    harvestYieldLabel: string;
  }) => void;
  // V6 Open Protocol actions
  generateDemoApiKey: (label: string) => DemoApiKey;
  revokeDemoApiKey: (id: string) => void;
  recordApiCall: (activeKeyId?: string) => void;
  toggleWebhookEvent: (eventType: ProtocolEventType) => void;
  simulateWebhookDelivery: (eventType: ProtocolEventType, targetUrl?: string) => void;
  triggerFederationSync: (scenario: 'lagos_scam' | 'cirebon_price' | 'manila_trust') => void;
  installPlugin: (pluginId: string) => void;
  uninstallPlugin: (pluginId: string) => void;
  submitCommunityPlugin: (input: {
    name: string;
    category: CommunityPlugin['category'];
    description: string;
    permissions: string[];
  }) => void;
  logIdentityAction: (kind: 'export' | 'import', detail: string) => void;
  // V7 Trustworthy Launch actions
  completeFirstRun: (input: {
    role: UserRole;
    guest: boolean;
    language: Language;
    hub: string;
    dataSaver: boolean;
  }) => void;
  exitGuestMode: () => void;
  markReadinessStep: (step: keyof ReadinessProgress) => void;
  addFamilyMember: (username: string, name: string, hub: string) => void;
  removeFamilyMember: (id: string) => void;
  simulateFamilyAlert: (id: string) => void;
  resolveModerationItem: (input: {
    itemId: string;
    itemType: ModerationItemType;
    title: string;
    targetHandle?: string;
    decision: 'Approved' | 'Rejected' | 'Needs Info';
    reason: string;
  }) => void;
  buildFullBackupJson: () => string;
  markBackupExported: () => void;
  restoreFullBackupJson: (rawJson: string) => { ok: boolean; error?: string };
  submitFeedback: (kind: FeedbackEntry['kind'], message: string) => FeedbackEntry;
  requireConnectedForAction: (actionLabelId: string, actionLabelEn: string) => boolean;
}

const PSLContext = createContext<PSLContextValue | null>(null);

const DEFAULT_HEALTH: BackendHealth = {
  ok: true,
  version: 'PSL V7',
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
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [guardianPrefill, setGuardianPrefill] = useState<{ targetHandle?: string; txRef?: string } | null>(null);

  // V3 Pi SDK & Session state (sessionToken kept strictly in memory, never localStorage)
  const [backendHealth, setBackendHealth] = useState<BackendHealth>(DEFAULT_HEALTH);
  const [piUser, setPiUser] = useState<PiAuthUser | null>(() => {
    const stored = loadStoredPiIdentity();
    return stored ? { uid: stored.uid, username: stored.username, source: 'pi-sdk' } : null;
  });
  const [isAuthenticatingPi, setIsAuthenticatingPi] = useState(false);
  const [, setSessionToken] = useState<string | null>(null);
  const [sessionExpiresAt, setSessionExpiresAt] = useState<number | null>(null);
  const [inFlightPayment, setInFlightPayment] = useState(false);
  const inFlightRef = useRef(false);
  const syncTimerRef = useRef<number | null>(null);
  const moduleSwitchTimerRef = useRef<number | null>(null);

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
    const safeModule: ModuleId = VALID_MODULE_IDS.has(module) ? module : 'command';
    if (!VALID_MODULE_IDS.has(module)) {
      console.warn(`[PSL] Unknown module route "${String(module)}" — falling back to Command Center.`);
      pushToast(
        tr(langRef.current, 'Halaman tidak ditemukan', 'Page not found'),
        tr(langRef.current, 'Mengalihkan kembali ke Pusat Komando.', 'Returning to Command Center.'),
        'gold'
      );
    }
    setActiveModuleRaw((curr) => {
      if (curr === safeModule) return curr;
      setIsModuleSwitching(true);
      if (moduleSwitchTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(moduleSwitchTimerRef.current);
      }
      if (typeof window !== 'undefined') {
        moduleSwitchTimerRef.current = window.setTimeout(() => {
          setIsModuleSwitching(false);
          moduleSwitchTimerRef.current = null;
        }, 120);
      } else {
        setIsModuleSwitching(false);
      }
      return safeModule;
    });
    // Track V7 onboarding readiness checklist steps naturally
    setState((prev) => {
      const nextSteps = { ...prev.readinessSteps };
      let changed = false;
      if ((safeModule === 'passport' || safeModule === 'vault') && !nextSteps.checkedTrust) {
        nextSteps.checkedTrust = true;
        changed = true;
      }
      if (safeModule === 'federation' && !nextSteps.viewedHub) {
        nextSteps.viewedHub = true;
        changed = true;
      }
      if ((safeModule === 'shop-kit' || safeModule === 'shop-ai') && !nextSteps.openedShop) {
        nextSteps.openedShop = true;
        changed = true;
      }
      if (safeModule === 'safety' && !nextSteps.readSafetyRules) {
        nextSteps.readSafetyRules = true;
        changed = true;
      }
      return changed ? { ...prev, readinessSteps: nextSteps } : prev;
    });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pushToast]);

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
    () =>
      state.pioneers.find((p) => p.id === CURRENT_USER_ID) ??
      state.pioneers[0] ??
      recalcPioneer(INITIAL_PIONEERS[0]),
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
      const auth = await authenticatePi();
      const verified = await verifyPiAccessToken(auth.accessToken);
      // Persist strictly uid & username — never accessToken
      saveStoredPiIdentity({ uid: verified.uid, username: verified.username });
      setPiUser({ uid: verified.uid, username: verified.username, source: 'pi-sdk' });
      const mappedHandle = sanitizeHandle(verified.username) || currentPioneer.handle;
      setState((prev) => ({
        ...prev,
        onboardingDone: true,
        guestMode: false,
        pioneers: prev.pioneers.map((p) =>
          p.id === CURRENT_USER_ID
            ? { ...p, handle: mappedHandle, name: verified.username }
            : p
        ),
      }));
      appendAuditLog({
        actor: mappedHandle,
        actionType: 'auth',
        action: 'Authenticated via Pi Network SDK (verified by /api/pi-auth)',
      });
      pushToast(
        tr(langRef.current, 'Terhubung ke Pi', 'Connected to Pi'),
        `@${verified.username.replace(/^@/, '')}`,
        'emerald'
      );
      return true;
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : PI_BROWSER_REQUIRED_MESSAGE;
      const isMissingPi = message === PI_BROWSER_REQUIRED_MESSAGE;
      pushToast(
        isMissingPi
          ? PI_BROWSER_REQUIRED_MESSAGE
          : tr(langRef.current, 'Gagal masuk dengan Pi', 'Pi sign-in failed'),
        isMissingPi
          ? tr(
              langRef.current,
              'Mode Demo lokal tetap aktif dan dapat digunakan penuh.',
              'Local Demo Mode remains active with all features available.'
            )
          : message,
        isMissingPi ? 'gold' : 'rose'
      );
      return false;
    } finally {
      setIsAuthenticatingPi(false);
    }
  }, [appendAuditLog, currentPioneer.handle, isAuthenticatingPi, pushToast]);

  const logoutPi = useCallback(() => {
    clearStoredPiIdentity();
    setPiUser(null);
    setSessionToken(null);
    setSessionExpiresAt(null);
    appendAuditLog({
      actor: currentPioneer.handle,
      actionType: 'auth',
      action: 'Logged out of Pi Network identity',
    });
    pushToast(tr(langRef.current, 'Keluar dari akun Pi', 'Signed out of Pi account'), undefined, 'violet');
  }, [appendAuditLog, currentPioneer.handle, pushToast]);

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
        const ts = new Date().toISOString().slice(0, 16).replace('T', ' ');
        setState((prev) => ({ ...prev, lastSyncAt: ts }));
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

  // Apply accessibility & emergency mode classes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('psl-large-text', state.accessibility.largeText);
    root.classList.toggle('psl-high-contrast', state.accessibility.highContrast);
    root.classList.toggle('psl-reduce-motion', state.accessibility.reduceMotion);
    root.classList.toggle('psl-data-saver', state.accessibility.dataSaver);
    root.classList.toggle('psl-elder-mode', Boolean(state.accessibility.elderMode));
    root.classList.toggle('psl-emergency', state.emergencyMode);
  }, [state.accessibility, state.emergencyMode]);

  // ---------- V4 ACTIONS ----------

  const updateAccessibility = useCallback((patch: Partial<AccessibilitySettings>) => {
    setState((prev) => ({
      ...prev,
      accessibility: { ...prev.accessibility, ...patch },
    }));
  }, []);

  const toggleEmergencyMode = useCallback(
    (hubName?: string) => {
      setState((prev) => {
        const nextOn = !prev.emergencyMode;
        const targetHub = hubName ? sanitizeText(hubName, 40) : prev.emergencyHubName;
        // Inject emergency water/food/medicine aid request on activation if none flagged urgent medical
        const hasEmergencyBannerNeed = prev.needs.some((n) => n.id.startsWith('n-emerg-'));
        const emergencyNeeds: NeedItem[] =
          nextOn && !hasEmergencyBannerNeed
            ? [
                {
                  id: `n-emerg-${Date.now()}`,
                  title: `Emergency clean water & medical kit dispatch (${targetHub})`,
                  titleId: `Distribusi darurat air bersih & obat (${targetHub})`,
                  category: 'Water',
                  requesterName: `Posko ${targetHub}`,
                  requesterHandle: '@posko.darurat',
                  location: targetHub,
                  coordinates: { x: 64, y: 56 },
                  urgency: 'High',
                  rewardPi: 12,
                  quantity: '20 paket',
                  status: 'Open',
                  createdAt: 'Darurat',
                  details: 'Prioritas darurat saat jaringan bank & internet terputus.',
                },
              ]
            : [];
        return {
          ...prev,
          emergencyMode: nextOn,
          emergencyHubName: targetHub,
          meshOnline: nextOn ? false : true,
          needs: [...emergencyNeeds, ...prev.needs],
        };
      });
      const willEnable = !state.emergencyMode;
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'emergency',
        action: willEnable
          ? `Activated Emergency Resilience Mode for ${hubName ?? state.emergencyHubName}`
          : 'Exited Emergency Resilience Mode — returned to normal operations',
      });
      pushToast(
        willEnable
          ? tr(langRef.current, 'Mode Darurat Aktif', 'Emergency Mode Activated')
          : tr(langRef.current, 'Kembali ke Mode Normal', 'Returned to Normal Mode'),
        willEnable
          ? tr(
              langRef.current,
              'Saat sistem lain mati, gotong royong tetap hidup.',
              'When other systems fail, mutual aid stays alive.'
            )
          : tr(langRef.current, 'Semua tampilan kembali normal.', 'All displays restored to normal.'),
        willEnable ? 'rose' : 'emerald'
      );
    },
    [appendAuditLog, currentPioneer.handle, pushToast, state.emergencyHubName, state.emergencyMode]
  );

  const seedHub = useCallback(
    (input: {
      name: string;
      region: string;
      country: string;
      guardianName: string;
      guardianHandle: string;
      firstGoal: string;
    }): FederationHub => {
      const cleanName = sanitizeText(input.name, 40) || 'New Village Hub';
      const cleanRegion = sanitizeText(input.region, 40) || 'Local Region';
      const cleanCountry = sanitizeText(input.country, 40) || 'Indonesia';
      const cleanGName = sanitizeText(input.guardianName, 48) || currentPioneer.name;
      const cleanGHandle = sanitizeHandle(input.guardianHandle) || currentPioneer.handle;
      const cleanGoal = sanitizeText(input.firstGoal, 140) || '10 shops accepting Pi';

      const newHub: FederationHub = {
        id: `hub-${Date.now()}`,
        name: cleanName,
        region: cleanRegion,
        country: cleanCountry,
        x: Math.round(18 + Math.random() * 64),
        y: Math.round(24 + Math.random() * 52),
        pioneers: 1,
        activeShops: 0,
        avgTrust: currentPioneer.trustScore,
        treasuryFundedPi: 0,
        meshNodes: 1,
        guardianName: cleanGName,
        guardianHandle: cleanGHandle,
        status: 'Seeding',
        needsFulfilled: 0,
        offlineSyncs: 0,
        firstGoal: cleanGoal,
        languages: [state.language.toUpperCase()],
      };

      setState((prev) => ({
        ...prev,
        federationHubs: [newHub, ...prev.federationHubs],
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'federation',
        action: `Seeded new Federation Hub: ${cleanName}, ${cleanCountry} (Guardian ${cleanGHandle})`,
      });
      pushPassportEntry({
        type: 'trust',
        titleId: `Menginisiasi hub desa baru: ${cleanName}`,
        titleEn: `Seeded new village hub: ${cleanName}`,
      });
      pushActivity({
        category: 'trust',
        message: `New Federation hub seeded: ${cleanName}, ${cleanCountry}`,
        messageId: `Hub Federasi baru diinisiasi: ${cleanName}, ${cleanCountry}`,
        location: cleanName,
        isUserAction: true,
      });
      pushToast(
        tr(langRef.current, `Hub ${cleanName} berhasil diinisiasi`, `Hub ${cleanName} seeded`),
        cleanGoal,
        'emerald'
      );
      return newHub;
    },
    [appendAuditLog, currentPioneer.handle, currentPioneer.name, currentPioneer.trustScore, pushActivity, pushPassportEntry, pushToast, state.language]
  );

  const onboardShop = useCallback(
    (input: {
      name: string;
      category: string;
      location: string;
      ownerUsername: string;
      openingHours: string;
      acceptsPi: boolean;
      products: ShopProductDraft[];
    }): OnboardedShop => {
      const cleanName = sanitizeText(input.name, 60) || 'Warung Pionir';
      const handleBase = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '');
      const handle = sanitizeHandle(handleBase || `warung.${Date.now().toString().slice(-4)}`);
      const cleanOwner = sanitizeHandle(input.ownerUsername) || currentPioneer.handle;
      const cleanLoc = sanitizeText(input.location, 40) || 'Luragung';
      const cleanProducts = input.products
        .filter((p) => p.name.trim())
        .slice(0, 5)
        .map((p) => ({
          name: sanitizeText(p.name, 50),
          pricePi: Math.max(0.1, Number(sanitizeAmount(p.pricePi) || 1)),
          unit: sanitizeText(p.unit, 20) || 'unit',
        }));
      const firstPrice = cleanProducts[0]?.pricePi ?? 2;
      const firstNote = cleanProducts[0]?.name ?? 'belanja';
      const qrUri = buildPaymentUri(handle, firstPrice, firstNote);

      const newShop: OnboardedShop = {
        id: `shop-${Date.now()}`,
        name: cleanName,
        handle,
        category: sanitizeText(input.category, 40) || 'Grocery',
        location: cleanLoc,
        ownerUsername: cleanOwner,
        openingHours: sanitizeText(input.openingHours, 40) || '07:00 - 20:00',
        acceptsPi: input.acceptsPi,
        products: cleanProducts,
        verificationBadge: input.acceptsPi ? 'Registered' : 'Registered',
        createdAt: new Date().toISOString().slice(0, 10),
        qrUri,
      };

      // Also show new shop on Live Needs Map and bump hub shop counter
      const mapItem: NeedItem = {
        id: `n-shop-${Date.now()}`,
        title: `New Pi-accepting shop: ${cleanName} (${cleanLoc})`,
        titleId: `Warung baru terima Pi: ${cleanName} (${cleanLoc})`,
        category: 'Service',
        requesterName: cleanName,
        requesterHandle: handle,
        location: cleanLoc,
        coordinates: { x: 45 + Math.random() * 25, y: 36 + Math.random() * 34 },
        urgency: 'Normal',
        rewardPi: firstPrice,
        quantity: `${cleanProducts.length} produk`,
        status: 'Open',
        createdAt: tr(langRef.current, 'Baru terdaftar', 'Just onboarded'),
        details: `${cleanName} (${newShop.openingHours}) · ${qrUri}`,
      };

      setState((prev) => ({
        ...prev,
        onboardedShops: [newShop, ...prev.onboardedShops],
        needs: [mapItem, ...prev.needs],
        federationHubs: prev.federationHubs.map((h) =>
          h.name.toLowerCase() === cleanLoc.toLowerCase()
            ? { ...h, activeShops: h.activeShops + 1 }
            : h
        ),
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'shop',
        action: `Onboarded shop ${cleanName} (${handle}) in ${cleanLoc} with ${cleanProducts.length} products`,
      });
      pushPassportEntry({
        type: 'commerce',
        titleId: `Mendaftarkan warung ${cleanName} (${cleanLoc})`,
        titleEn: `Onboarded shop ${cleanName} (${cleanLoc})`,
      });
      pushToast(
        tr(langRef.current, `${cleanName} resmi terdaftar`, `${cleanName} onboarded`),
        tr(langRef.current, 'Poster QR & pin peta sudah siap.', 'QR poster & map pin are ready.'),
        'emerald'
      );
      return newShop;
    },
    [appendAuditLog, currentPioneer.handle, pushPassportEntry, pushToast]
  );

  const createAmbassadorInvite = useCallback(
    (name: string, handle: string, hub: string): AmbassadorInvite => {
      const cleanName = sanitizeText(name, 48) || 'New Pioneer';
      const cleanHandle = sanitizeHandle(handle) || `@pionir.${Date.now().toString().slice(-3)}`;
      const cleanHub = sanitizeText(hub, 40) || 'Luragung';
      const invite: AmbassadorInvite = {
        id: `inv-${Date.now()}`,
        inviteeHandle: cleanHandle,
        inviteeName: cleanName,
        hub: cleanHub,
        invitedAt: new Date().toISOString().slice(0, 10),
        status: 'pending_first_action',
      };
      setState((prev) => ({
        ...prev,
        ambassadorInvites: [invite, ...prev.ambassadorInvites],
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'ambassador',
        action: `Invited ${cleanHandle} (${cleanHub}) — awaiting first real transaction/need`,
      });
      pushToast(
        tr(langRef.current, 'Undangan tercatat (menunggu aksi nyata)', 'Invite logged (awaiting real action)'),
        tr(
          langRef.current,
          'Kredit reputasi aktif setelah undangan menyelesaikan 1 transaksi atau kebutuhan.',
          'Reputation credit counts after the invitee completes 1 real trade or need.'
        ),
        'gold'
      );
      return invite;
    },
    [appendAuditLog, currentPioneer.handle, pushToast]
  );

  const verifyAmbassadorInvite = useCallback(
    (inviteId: string, kind: 'verified_trade' | 'verified_need') => {
      setState((prev) => ({
        ...prev,
        ambassadorInvites: prev.ambassadorInvites.map((inv) =>
          inv.id === inviteId ? { ...inv, status: kind } : inv
        ),
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'ambassador',
        action: `Verified invite ${inviteId} via ${kind === 'verified_trade' ? 'first trade' : 'fulfilled need'} (reputation credit only)`,
        trustDelta: 4,
      });
      pushToast(
        tr(langRef.current, 'Kredit Duta terverifikasi', 'Ambassador credit verified'),
        tr(langRef.current, 'Berbasis reputasi saja, bukan janji profit.', 'Reputation-only credit, never promised profit.'),
        'emerald'
      );
    },
    [appendAuditLog, currentPioneer.handle, pushToast]
  );

  const createProposal = useCallback(
    (input: { title: string; category: ProposalCategory; description: string }): GovernanceProposal => {
      const cleanTitle = sanitizeText(input.title, 90) || 'Community Proposal';
      const cleanDesc = sanitizeText(input.description, 420) || 'Submitted for trust-weighted community vote.';
      const ends = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      const prop: GovernanceProposal = {
        id: `prop-${Date.now()}`,
        title: cleanTitle,
        titleId: cleanTitle,
        category: input.category,
        description: cleanDesc,
        descriptionId: cleanDesc,
        proposerHandle: currentPioneer.handle,
        status: 'Voting',
        createdAt: new Date().toISOString().slice(0, 10),
        endsAt: ends,
        votesForWeight: 0,
        votesAgainstWeight: 0,
        voterHandles: [],
        comments: [],
      };
      setState((prev) => ({
        ...prev,
        proposals: [prop, ...prev.proposals],
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'governance',
        action: `Created governance proposal (${input.category}): ${cleanTitle}`,
      });
      pushPassportEntry({
        type: 'trust',
        titleId: `Mengajukan proposal tata kelola: ${cleanTitle}`,
        titleEn: `Created governance proposal: ${cleanTitle}`,
      });
      pushToast(
        tr(langRef.current, 'Proposal dipublikasikan', 'Proposal published'),
        cleanTitle,
        'cyan'
      );
      return prop;
    },
    [appendAuditLog, currentPioneer.handle, pushPassportEntry, pushToast]
  );

  const triggerEmergencyTreasuryProposal = useCallback(() => {
    const hub = state.emergencyHubName;
    createProposal({
      title: `Emergency Treasury Release — ${hub} Aid`,
      category: 'Safety',
      description: `Release 2,500 Pi from Community Treasury for emergency clean water, medicine, rice packs, and solar charging in ${hub} while conventional banking and internet remain disrupted.`,
    });
    setActiveModule('governance');
  }, [createProposal, setActiveModule, state.emergencyHubName]);

  const voteOnProposal = useCallback(
    (proposalId: string, support: 'for' | 'against') => {
      const target = state.proposals.find((p) => p.id === proposalId);
      if (!target || target.status !== 'Voting') return;
      if (target.voterHandles.includes(currentPioneer.handle)) {
        pushToast(
          tr(langRef.current, 'Anda sudah memberi suara', 'Already voted'),
          tr(langRef.current, 'Satu Pionir hanya satu suara per proposal.', 'One vote per Pioneer per proposal.'),
          'gold'
        );
        return;
      }
      const weight = computeVoteWeight(currentPioneer.trustScore).total;
      setState((prev) => ({
        ...prev,
        proposals: prev.proposals.map((p) =>
          p.id === proposalId
            ? {
                ...p,
                votesForWeight: support === 'for' ? p.votesForWeight + weight : p.votesForWeight,
                votesAgainstWeight:
                  support === 'against' ? p.votesAgainstWeight + weight : p.votesAgainstWeight,
                voterHandles: [...p.voterHandles, currentPioneer.handle],
                userVote: support,
              }
            : p
        ),
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'governance',
        action: `Voted ${support.toUpperCase()} (weight ${weight}) on "${target.title}"`,
      });
      pushPassportEntry({
        type: 'trust',
        titleId: `Memilih ${support === 'for' ? 'SETUJU' : 'TOLAK'} (${weight} bobot) pada "${target.titleId}"`,
        titleEn: `Voted ${support.toUpperCase()} (weight ${weight}) on "${target.title}"`,
      });
      pushToast(
        tr(langRef.current, `Suara tercatat (+${weight} bobot)`, `Vote recorded (+${weight} weight)`),
        target.title,
        support === 'for' ? 'emerald' : 'gold'
      );
    },
    [appendAuditLog, currentPioneer.handle, currentPioneer.trustScore, pushPassportEntry, pushToast, state.proposals]
  );

  const addProposalComment = useCallback(
    (proposalId: string, text: string) => {
      const clean = sanitizeText(text, 280);
      if (!clean) return;
      setState((prev) => ({
        ...prev,
        proposals: prev.proposals.map((p) =>
          p.id === proposalId
            ? {
                ...p,
                comments: [
                  ...p.comments,
                  {
                    id: `cm-${Date.now()}`,
                    authorHandle: currentPioneer.handle,
                    authorName: currentPioneer.name,
                    text: clean,
                    createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                  },
                ],
              }
            : p
        ),
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'governance',
        action: `Commented on proposal ${proposalId}`,
      });
    },
    [appendAuditLog, currentPioneer.handle, currentPioneer.name]
  );

  const openGuardianHelpFor = useCallback(
    (targetHandle?: string, txRef?: string) => {
      setGuardianPrefill({
        targetHandle: targetHandle ? sanitizeHandle(targetHandle) : undefined,
        txRef: txRef ? sanitizeText(txRef, 48) : undefined,
      });
      setActiveModule('guardians');
    },
    [setActiveModule]
  );

  const submitGuardianCase = useCallback(
    (input: {
      issueType: GuardianCase['issueType'];
      description: string;
      targetHandle?: string;
      txRef?: string;
      assignedGuardianId?: string;
    }): GuardianCase => {
      const guardian =
        state.guardians.find((g) => g.id === input.assignedGuardianId) ?? state.guardians[0];
      const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
      const newCase: GuardianCase = {
        id: `case-${Date.now()}`,
        requesterHandle: currentPioneer.handle,
        targetHandle: input.targetHandle ? sanitizeHandle(input.targetHandle) : undefined,
        txRef: input.txRef ? sanitizeText(input.txRef, 48) : undefined,
        issueType: input.issueType,
        description: sanitizeText(input.description, 420),
        assignedGuardianId: guardian.id,
        status: 'Open',
        createdAt: now,
        timeline: [{ time: now, note: `Case opened & assigned to ${guardian.name}` }],
      };
      setState((prev) => ({
        ...prev,
        guardianCases: [newCase, ...prev.guardianCases],
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'guardian',
        action: `Opened Guardian Help case (${input.issueType}) assigned to ${guardian.handle}`,
      });
      pushToast(
        tr(langRef.current, 'Permintaan bantuan Guardian terkirim', 'Guardian help request submitted'),
        `${guardian.name} · ${input.issueType}`,
        'cyan'
      );
      return newCase;
    },
    [appendAuditLog, currentPioneer.handle, pushToast, state.guardians]
  );

  const updateGuardianCaseStatus = useCallback(
    (caseId: string, status: GuardianCaseStatus, note?: string) => {
      const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
      const cleanNote =
        sanitizeText(note ?? '', 180) ||
        tr(
          langRef.current,
          `Status diperbarui menjadi ${status} oleh Guardian.`,
          `Status updated to ${status} by Guardian.`
        );
      setState((prev) => ({
        ...prev,
        guardianCases: prev.guardianCases.map((c) =>
          c.id === caseId
            ? {
                ...c,
                status,
                timeline: [...c.timeline, { time: now, note: cleanNote }],
              }
            : c
        ),
        guardians: prev.guardians.map((g) => {
          const target = prev.guardianCases.find((c) => c.id === caseId);
          if (status === 'Resolved' && target && target.assignedGuardianId === g.id) {
            return { ...g, casesHandled: g.casesHandled + 1 };
          }
          return g;
        }),
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'guardian',
        action: `Guardian case ${caseId} updated to ${status}`,
      });
      pushToast(
        tr(langRef.current, `Kasus Guardian: ${status}`, `Guardian case: ${status}`),
        cleanNote,
        status === 'Resolved' ? 'emerald' : 'cyan'
      );
    },
    [appendAuditLog, currentPioneer.handle, pushToast]
  );

  // ---------- V5 SOVEREIGN INTELLIGENCE ACTIONS ----------

  const reportOraclePrice = useCallback(
    (itemId: string, hub: string, pricePi: number, shopName: string): OracleReport | null => {
      const cleanPrice = Math.min(100, sanitizeAmount(pricePi));
      if (cleanPrice <= 0) {
        pushToast(
          tr(langRef.current, 'Harga tidak valid', 'Invalid price'),
          tr(langRef.current, 'Masukkan angka Pi lebih dari 0.', 'Enter a Pi price greater than 0.'),
          'rose'
        );
        return null;
      }
      const item = state.oracleItems.find((i) => i.id === itemId);
      if (!item) return null;
      const evalRes = evaluateOraclePrice(item, hub, cleanPrice);
      const cleanShop = sanitizeText(shopName, 60) || currentPioneer.name;
      const report: OracleReport = {
        id: `or-${Date.now()}`,
        itemId,
        hub,
        shopName: cleanShop,
        reporterHandle: currentPioneer.handle,
        pricePi: cleanPrice,
        medianAtReport: evalRes.median,
        deviationPct: evalRes.deviationPct,
        status: evalRes.status,
        reasonId: evalRes.reasonId,
        reasonEn: evalRes.reasonEn,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setState((prev) => {
        const nextItems = prev.oracleItems.map((it) => {
          if (it.id !== itemId || evalRes.status === 'quarantined') return it;
          const nextHubs = it.hubPrices.map((hp) => {
            if (hp.hub !== hub) return hp;
            const newCount = hp.sourceCount + 1;
            const nextMedian = Number(((hp.medianPi * hp.sourceCount + cleanPrice) / newCount).toFixed(2));
            return {
              ...hp,
              medianPi: nextMedian,
              minPi: Number(Math.min(hp.minPi, cleanPrice).toFixed(2)),
              maxPi: Number(Math.max(hp.maxPi, cleanPrice).toFixed(2)),
              sourceCount: newCount,
              confidence: (newCount >= 18 ? 'High' : newCount >= 10 ? 'Medium' : 'Low') as 'High' | 'Medium' | 'Low',
              updatedAt: 'Just now',
            };
          });
          return { ...it, hubPrices: nextHubs };
        });

        const nextPioneers = prev.pioneers.map((p) => {
          if (p.id !== CURRENT_USER_ID) return p;
          if (evalRes.status === 'quarantined') {
            return { ...p, trustScore: Math.max(0, p.trustScore - 3) };
          }
          return { ...p, trustScore: Math.min(1000, p.trustScore + 2) };
        });

        return {
          ...prev,
          oracleItems: nextItems,
          oracleReports: [report, ...prev.oracleReports],
          pioneers: nextPioneers,
        };
      });

      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'oracle',
        action:
          evalRes.status === 'quarantined'
            ? `Oracle quarantined outlier price (${cleanPrice} Pi) for ${item.nameEn} in ${hub}`
            : `Reported fair price (${cleanPrice} Pi) for ${item.nameEn} in ${hub}`,
        trustDelta: evalRes.status === 'quarantined' ? -3 : 2,
      });
      pushPassportEntry({
        type: 'oracle',
        titleId:
          evalRes.status === 'quarantined'
            ? `Laporan harga ${item.nameId} (${cleanPrice} Pi) dikarantina MIZAN`
            : `Melaporkan harga jujur ${item.nameId} di ${hub} (${cleanPrice} Pi)`,
        titleEn:
          evalRes.status === 'quarantined'
            ? `Price report for ${item.nameEn} (${cleanPrice} Pi) quarantined by MIZAN`
            : `Reported fair ${item.nameEn} price in ${hub} (${cleanPrice} Pi)`,
        deltaTrust: evalRes.status === 'quarantined' ? -3 : 2,
      });
      pushToast(
        evalRes.status === 'quarantined'
          ? tr(langRef.current, 'Harga dikarantina MIZAN (-3 trust)', 'Price quarantined by MIZAN (-3 trust)')
          : tr(langRef.current, 'Laporan harga diterima (+2 trust)', 'Price report accepted (+2 trust)'),
        langRef.current === 'id' ? evalRes.reasonId : evalRes.reasonEn,
        evalRes.status === 'quarantined' ? 'rose' : 'emerald'
      );
      return report;
    },
    [appendAuditLog, currentPioneer.handle, currentPioneer.name, pushPassportEntry, pushToast, state.oracleItems]
  );

  const addForecastToStockPlan = useCallback(
    (forecastId: string) => {
      const fc = state.forecasts.find((f) => f.id === forecastId);
      if (!fc) return;
      if (state.stockPlan.some((s) => s.forecastId === forecastId)) {
        pushToast(
          tr(langRef.current, 'Sudah ada di rencana stok', 'Already in stock plan'),
          fc.itemNameId,
          'gold'
        );
        return;
      }
      const entry: StockPlanItem = {
        id: `sp-${Date.now()}`,
        forecastId: fc.id,
        hub: fc.hub,
        itemName: langRef.current === 'id' ? fc.itemNameId : fc.itemNameEn,
        qtyNote: fc.recommendedQty,
        reason: langRef.current === 'id' ? fc.reasoningId : fc.reasoningEn,
        addedAt: new Date().toLocaleDateString(),
        status: 'planned',
      };
      setState((prev) => ({
        ...prev,
        stockPlan: [entry, ...prev.stockPlan],
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'ai',
        action: `Added forecast "${fc.itemNameEn}" (${fc.recommendedQty}) to shop stock plan`,
      });
      pushToast(
        tr(langRef.current, 'Ditambahkan ke Rencana Stok', 'Added to Stock Plan'),
        `${entry.itemName} · ${fc.recommendedQty}`,
        'cyan'
      );
    },
    [appendAuditLog, currentPioneer.handle, pushToast, state.forecasts, state.stockPlan]
  );

  const toggleStockPlanStatus = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      stockPlan: prev.stockPlan.map((s) =>
        s.id === id ? { ...s, status: s.status === 'planned' ? 'ready' : 'planned' } : s
      ),
    }));
  }, []);

  const removeStockPlanItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      stockPlan: prev.stockPlan.filter((s) => s.id !== id),
    }));
  }, []);

  const requestCreditLoan = useCallback(
    (amountPi: number, purpose: string, months: number): boolean => {
      const eligibility = computeCreditLimit(currentPioneer);
      const cleanAmt = Math.min(120, sanitizeAmount(amountPi));
      const cleanPurpose = sanitizeText(purpose, 200);
      if (!eligibility.eligible || cleanAmt <= 0 || cleanAmt > eligibility.maxLimitPi) {
        pushToast(
          tr(langRef.current, 'Melebihi batas gotong royong', 'Exceeds mutual-aid limit'),
          tr(
            langRef.current,
            `Batas saat ini: ${eligibility.maxLimitPi} Pi`,
            `Current eligible limit: ${eligibility.maxLimitPi} Pi`
          ),
          'rose'
        );
        return false;
      }
      if (!cleanPurpose) return false;
      if (cleanAmt > state.creditPoolPi) {
        pushToast(
          tr(langRef.current, 'Saldo pool kredit tidak mencukupi', 'Insufficient credit pool'),
          `${state.creditPoolPi.toFixed(1)} Pi available`,
          'rose'
        );
        return false;
      }
      const perMonth = Number((cleanAmt / months).toFixed(2));
      const loan: CreditLoan = {
        id: `cr-${Date.now()}`,
        borrowerHandle: currentPioneer.handle,
        borrowerName: currentPioneer.name,
        hub: currentPioneer.location.split(',')[0] || 'Luragung',
        amountPi: cleanAmt,
        purpose: cleanPurpose,
        months,
        serviceFeePct: 0,
        status: 'Pending Review',
        requestedAt: new Date().toISOString().slice(0, 10),
        reasonSummary: `Skor ${currentPioneer.trustScore}, ${currentPioneer.tradesCompleted} transaksi, ${currentPioneer.vouchedBy} vouch. Biaya 0% gotong royong.`,
        installments: Array.from({ length: months }, (_, i) => ({
          number: i + 1,
          dueLabel: `Bulan ${i + 1}`,
          amountPi: i === months - 1 ? Number((cleanAmt - perMonth * (months - 1)).toFixed(2)) : perMonth,
          paid: false,
        })),
      };
      setState((prev) => ({
        ...prev,
        creditLoans: [loan, ...prev.creditLoans],
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'credit',
        action: `Requested mutual-aid credit ${cleanAmt} Pi (${months} mo, 0% fee): ${cleanPurpose}`,
        amountPi: cleanAmt,
      });
      pushToast(
        tr(langRef.current, 'Pengajuan dikirim ke Guardian', 'Request sent to Guardians'),
        `${cleanAmt} Pi · 0% service fee`,
        'cyan'
      );
      return true;
    },
    [appendAuditLog, currentPioneer, pushToast, state.creditPoolPi]
  );

  const approveCreditLoan = useCallback(
    (loanId: string) => {
      const target = state.creditLoans.find((l) => l.id === loanId);
      if (!target || target.status !== 'Pending Review') return;
      if (target.amountPi > state.creditPoolPi) return;
      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setState((prev) => ({
        ...prev,
        creditPoolPi: Number((prev.creditPoolPi - target.amountPi).toFixed(2)),
        walletBalance:
          target.borrowerHandle === currentPioneer.handle
            ? Number((prev.walletBalance + target.amountPi).toFixed(2))
            : prev.walletBalance,
        walletTxs:
          target.borrowerHandle === currentPioneer.handle
            ? [
                {
                  id: `tx-cr-${Date.now()}`,
                  direction: 'in',
                  type: 'credit',
                  counterparty: 'Treasury Credit Pool',
                  amountPi: target.amountPi,
                  memo: `Gotong Royong Credit: ${target.purpose}`,
                  timestamp: nowTime,
                  channel: prev.meshOnline ? 'Online' : 'Offline Mesh',
                  status: prev.meshOnline ? 'settled' : 'offline-queued',
                },
                ...prev.walletTxs,
              ]
            : prev.walletTxs,
        creditLoans: prev.creditLoans.map((l) =>
          l.id === loanId
            ? { ...l, status: 'Active', approvedBy: '@kosasih_mizan' }
            : l
        ),
      }));
      appendAuditLog({
        actor: '@kosasih_mizan',
        actionType: 'credit',
        action: `Approved mutual-aid credit ${target.amountPi} Pi for ${target.borrowerHandle}`,
        amountPi: target.amountPi,
      });
      pushPassportEntry({
        type: 'credit',
        titleId: `Kredit gotong royong disetujui: ${target.amountPi} Pi (0% biaya)`,
        titleEn: `Mutual-aid credit approved: ${target.amountPi} Pi (0% fee)`,
        amountPi: target.amountPi,
      });
      pushToast(
        tr(langRef.current, 'Kredit gotong royong disetujui', 'Mutual-aid credit approved'),
        `${target.amountPi} Pi`,
        'emerald'
      );
    },
    [appendAuditLog, currentPioneer.handle, pushPassportEntry, pushToast, state.creditLoans, state.creditPoolPi]
  );

  const repayCreditInstallment = useCallback(
    (loanId: string, markMediation = false): boolean => {
      const target = state.creditLoans.find((l) => l.id === loanId);
      if (!target || (target.status !== 'Active' && target.status !== 'Mediation')) return false;

      if (markMediation) {
        setState((prev) => ({
          ...prev,
          creditLoans: prev.creditLoans.map((l) =>
            l.id === loanId ? { ...l, status: 'Mediation' } : l
          ),
        }));
        appendAuditLog({
          actor: currentPioneer.handle,
          actionType: 'credit',
          action: `Requested private Guardian mediation for credit ${loanId} (no public shaming)`,
        });
        pushToast(
          tr(langRef.current, 'Mediasi Guardian diaktifkan', 'Guardian mediation requested'),
          tr(langRef.current, 'Dibahas secara privat bersama Guardian hub.', 'Handled privately with your hub Guardian.'),
          'gold'
        );
        return true;
      }

      const nextIdx = target.installments.findIndex((ins) => !ins.paid);
      if (nextIdx === -1) return false;
      const ins = target.installments[nextIdx];
      if (state.walletBalance < ins.amountPi) {
        pushToast(
          tr(langRef.current, 'Saldo Pi tidak cukup', 'Insufficient Pi balance'),
          `${ins.amountPi.toFixed(2)} Pi`,
          'rose'
        );
        return false;
      }
      const isFinal = nextIdx === target.installments.length - 1;
      const today = new Date().toISOString().slice(0, 10);
      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      setState((prev) => ({
        ...prev,
        walletBalance: Number((prev.walletBalance - ins.amountPi).toFixed(2)),
        creditPoolPi: Number((prev.creditPoolPi + ins.amountPi).toFixed(2)),
        walletTxs: [
          {
            id: `tx-rep-${Date.now()}`,
            direction: 'out',
            type: 'credit',
            counterparty: 'Treasury Credit Pool',
            amountPi: ins.amountPi,
            memo: `Repay ${ins.dueLabel} (${target.id})`,
            timestamp: nowTime,
            channel: prev.meshOnline ? 'Online' : 'Offline Mesh',
            status: prev.meshOnline ? 'settled' : 'offline-queued',
          },
          ...prev.walletTxs,
        ],
        pioneers: prev.pioneers.map((p) =>
          p.id === CURRENT_USER_ID
            ? { ...p, trustScore: Math.min(1000, p.trustScore + (isFinal ? 8 : 3)) }
            : p
        ),
        creditLoans: prev.creditLoans.map((l) => {
          if (l.id !== loanId) return l;
          const updatedIns = l.installments.map((item, idx) =>
            idx === nextIdx ? { ...item, paid: true, paidAt: today } : item
          );
          return {
            ...l,
            status: isFinal ? 'Repaid' : 'Active',
            installments: updatedIns,
          };
        }),
      }));

      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'credit',
        action: `Repaid credit installment ${ins.dueLabel} (${ins.amountPi} Pi)`,
        amountPi: ins.amountPi,
        trustDelta: isFinal ? 8 : 3,
      });
      pushPassportEntry({
        type: 'credit',
        titleId: isFinal
          ? `Melunasi kredit gotong royong tepat waktu (+8 trust)`
          : `Membayar cicilan ${ins.dueLabel} (${ins.amountPi} Pi, +3 trust)`,
        titleEn: isFinal
          ? `Fully repaid mutual-aid credit on time (+8 trust)`
          : `Repaid ${ins.dueLabel} installment (${ins.amountPi} Pi, +3 trust)`,
        amountPi: ins.amountPi,
        deltaTrust: isFinal ? 8 : 3,
      });
      pushToast(
        isFinal
          ? tr(langRef.current, 'Kredit lunas! (+8 trust)', 'Credit fully repaid! (+8 trust)')
          : tr(langRef.current, 'Cicilan tercatat (+3 trust)', 'Installment recorded (+3 trust)'),
        `${ins.amountPi.toFixed(2)} Pi`,
        'emerald'
      );
      return true;
    },
    [appendAuditLog, currentPioneer.handle, pushPassportEntry, pushToast, state.creditLoans, state.walletBalance]
  );

  const addLogisticsRoute = useCallback(
    (input: {
      origin: string;
      destination: string;
      departureTime: string;
      capacityKg: number;
      rewardPiPerKg: number;
      vehicle: string;
    }): LogisticsRoute => {
      const route: LogisticsRoute = {
        id: `rt-${Date.now()}`,
        origin: sanitizeText(input.origin, 40) || 'Luragung',
        destination: sanitizeText(input.destination, 40) || 'Kuningan',
        courierName: currentPioneer.name,
        courierHandle: currentPioneer.handle,
        courierTrust: currentPioneer.trustScore,
        departureTime: sanitizeText(input.departureTime, 20) || '08:00 WIB',
        capacityKg: Math.max(5, Math.min(500, Math.round(input.capacityKg))),
        availableKg: Math.max(5, Math.min(500, Math.round(input.capacityKg))),
        rewardPiPerKg: Math.max(0.05, Math.min(5, Number(input.rewardPiPerKg.toFixed(2)))),
        vehicle: sanitizeText(input.vehicle, 40) || 'Kendaraan Warga',
      };
      setState((prev) => ({
        ...prev,
        logisticsRoutes: [route, ...prev.logisticsRoutes],
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'logistics',
        action: `Offered cargo route ${route.origin} -> ${route.destination} (${route.capacityKg} kg)`,
      });
      pushToast(
        tr(langRef.current, 'Rute bagasi dibuka', 'Cargo route published'),
        `${route.origin} -> ${route.destination}`,
        'cyan'
      );
      return route;
    },
    [appendAuditLog, currentPioneer.handle, currentPioneer.name, currentPioneer.trustScore, pushToast]
  );

  const requestDelivery = useCallback(
    (routeId: string, itemDesc: string, weightKg: number): boolean => {
      const route = state.logisticsRoutes.find((r) => r.id === routeId);
      if (!route) return false;
      const w = Math.max(1, Math.min(route.availableKg, Math.round(weightKg)));
      const rewardPi = Number((w * route.rewardPiPerKg).toFixed(2));
      if (state.walletBalance < rewardPi) {
        pushToast(
          tr(langRef.current, 'Saldo Pi tidak mencukupi', 'Insufficient Pi balance'),
          `${rewardPi.toFixed(2)} Pi`,
          'rose'
        );
        return false;
      }
      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const cleanDesc = sanitizeText(itemDesc, 140) || `${w}kg barang warga`;
      const txStatus: TxStatus = state.meshOnline ? 'pending' : 'offline-queued';
      const del: LogisticsDelivery = {
        id: `del-${Date.now()}`,
        routeId,
        origin: route.origin,
        destination: route.destination,
        itemDesc: cleanDesc,
        weightKg: w,
        rewardPi,
        senderHandle: currentPioneer.handle,
        courierHandle: route.courierHandle,
        courierName: route.courierName,
        stage: 'Requested',
        createdAt: nowTime,
        updatedAt: nowTime,
        txStatus,
        timeline: [{ stage: 'Requested', time: nowTime, note: `Menunggu penjemputan oleh ${route.courierName}` }],
      };
      setState((prev) => ({
        ...prev,
        logisticsRoutes: prev.logisticsRoutes.map((r) =>
          r.id === routeId ? { ...r, availableKg: Math.max(0, r.availableKg - w) } : r
        ),
        deliveries: [del, ...prev.deliveries],
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'logistics',
        action: `Requested delivery (${w}kg) on ${route.origin} -> ${route.destination}`,
        amountPi: rewardPi,
      });
      pushToast(
        tr(langRef.current, 'Kurir dicocokkan!', 'Matched with courier!'),
        `${route.courierName} · ${rewardPi.toFixed(2)} Pi (escrow)`,
        'violet'
      );
      return true;
    },
    [appendAuditLog, currentPioneer.handle, pushToast, state.logisticsRoutes, state.meshOnline, state.walletBalance]
  );

  const advanceDeliveryStage = useCallback(
    (deliveryId: string) => {
      const stages: DeliveryStage[] = ['Requested', 'Picked Up', 'On Route', 'Delivered', 'Confirmed'];
      const target = state.deliveries.find((d) => d.id === deliveryId);
      if (!target) return;
      const idx = stages.indexOf(target.stage);
      if (idx === -1 || idx >= stages.length - 1) return;
      const nextStage = stages[idx + 1];
      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const isConfirmed = nextStage === 'Confirmed';
      const offline = !state.meshOnline;

      setState((prev) => ({
        ...prev,
        walletBalance: isConfirmed
          ? Number(Math.max(0, prev.walletBalance - target.rewardPi).toFixed(2))
          : prev.walletBalance,
        walletTxs: isConfirmed
          ? [
              {
                id: `tx-log-${Date.now()}`,
                direction: 'out',
                type: 'logistics',
                counterparty: `${target.courierName} (${target.courierHandle})`,
                amountPi: target.rewardPi,
                memo: `Delivery ${target.origin} -> ${target.destination}: ${target.itemDesc}`,
                timestamp: nowTime,
                channel: offline ? 'Offline Mesh' : 'Online',
                status: offline ? 'offline-queued' : 'settled',
              },
              ...prev.walletTxs,
            ]
          : prev.walletTxs,
        pioneers: isConfirmed
          ? prev.pioneers.map((p) => {
              if (p.id === CURRENT_USER_ID) {
                return { ...p, trustScore: Math.min(1000, p.trustScore + 4), tradesCompleted: p.tradesCompleted + 1 };
              }
              if (p.handle === target.courierHandle) {
                return { ...p, trustScore: Math.min(1000, p.trustScore + 4) };
              }
              return p;
            })
          : prev.pioneers,
        deliveries: prev.deliveries.map((d) =>
          d.id === deliveryId
            ? {
                ...d,
                stage: nextStage,
                updatedAt: nowTime,
                txStatus: isConfirmed ? (offline ? 'offline-queued' : 'settled') : d.txStatus,
                timeline: [
                  ...d.timeline,
                  {
                    stage: nextStage,
                    time: nowTime,
                    note: isConfirmed
                      ? offline
                        ? 'Dikonfirmasi penerima — antri offline di mesh'
                        : 'Dikonfirmasi penerima — Pi dilepas & trust naik'
                      : `Status diperbarui ke ${nextStage}`,
                  },
                ],
              }
            : d
        ),
      }));

      if (isConfirmed) {
        appendAuditLog({
          actor: currentPioneer.handle,
          actionType: 'logistics',
          action: `Confirmed delivery ${deliveryId} (${target.rewardPi} Pi released, ${offline ? 'offline-queued' : 'settled'})`,
          amountPi: target.rewardPi,
          trustDelta: 4,
        });
        pushPassportEntry({
          type: 'logistics',
          titleId: `Konfirmasi kirim ${target.origin}–${target.destination} (+4 trust)`,
          titleEn: `Confirmed delivery ${target.origin}–${target.destination} (+4 trust)`,
          amountPi: target.rewardPi,
          deltaTrust: 4,
          status: offline ? 'offline-queued' : 'settled',
        });
        pushToast(
          offline
            ? tr(langRef.current, 'Konfirmasi masuk antrian mesh offline', 'Confirmation queued in offline mesh')
            : tr(langRef.current, 'Pi dilepas & trust naik (+4)', 'Pi released & trust boosted (+4)'),
          `${target.rewardPi.toFixed(2)} Pi`,
          offline ? 'gold' : 'emerald'
        );
      } else {
        pushToast(
          tr(langRef.current, `Status pengiriman: ${nextStage}`, `Delivery stage: ${nextStage}`),
          target.itemDesc,
          'cyan'
        );
      }
    },
    [appendAuditLog, currentPioneer.handle, pushPassportEntry, pushToast, state.deliveries, state.meshOnline]
  );

  const completeAcademyLesson = useCallback(
    (lessonId: string, badgeLabel: string, trustBonus: number) => {
      if (state.completedLessonIds.includes(lessonId)) return;
      setState((prev) => ({
        ...prev,
        completedLessonIds: [...prev.completedLessonIds, lessonId],
        academyBadges: prev.academyBadges.includes(badgeLabel)
          ? prev.academyBadges
          : [...prev.academyBadges, badgeLabel],
        pioneers: prev.pioneers.map((p) =>
          p.id === CURRENT_USER_ID
            ? {
                ...p,
                trustScore: Math.min(1000, p.trustScore + trustBonus),
                badges: p.badges.includes(badgeLabel) ? p.badges : [...p.badges, badgeLabel],
              }
            : p
        ),
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'academy',
        action: `Completed Academy track "${badgeLabel}" (+${trustBonus} trust)`,
        trustDelta: trustBonus,
      });
      pushPassportEntry({
        type: 'academy',
        titleId: `Lulus Akademi: ${badgeLabel} (+${trustBonus} trust)`,
        titleEn: `Completed Academy: ${badgeLabel} (+${trustBonus} trust)`,
        deltaTrust: trustBonus,
      });
      pushToast(
        tr(langRef.current, `Lencana Akademi Diraih!`, `Academy Badge Earned!`),
        `${badgeLabel} (+${trustBonus} trust)`,
        'emerald'
      );
    },
    [appendAuditLog, currentPioneer.handle, pushPassportEntry, pushToast, state.completedLessonIds]
  );

  const postHealthNeed = useCallback(
    (input: {
      title: string;
      hub: string;
      healthType: 'Transport' | 'Medicine' | 'Blood Donor' | 'Cadre';
      bloodType?: string;
      rewardPi: number;
      details: string;
    }) => {
      const cleanTitle = sanitizeText(input.title, 100) || 'Urgent Health Aid';
      const newNeed: NeedItem = {
        id: `n-health-${Date.now()}`,
        title: cleanTitle,
        titleId: cleanTitle,
        category: 'Medical',
        requesterName: currentPioneer.name,
        requesterHandle: currentPioneer.handle,
        location: `${input.hub} (Hub Only — Privat)`,
        coordinates: { x: 48 + Math.random() * 14, y: 42 + Math.random() * 16 },
        urgency: 'High',
        rewardPi: Math.max(0, Number(input.rewardPi.toFixed(2))),
        quantity: input.healthType === 'Blood Donor' ? `Gol. ${input.bloodType || 'O+'}` : input.healthType,
        status: 'Open',
        createdAt: 'Just now',
        details: sanitizeText(input.details, 280),
        isHealth: true,
        privacyHubOnly: true,
        healthType: input.healthType,
        bloodType: input.bloodType,
      };
      setState((prev) => ({
        ...prev,
        needs: [newNeed, ...prev.needs],
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'health',
        action: `Posted urgent health mutual-aid need (${input.healthType}) in ${input.hub} [hub-only privacy]`,
      });
      pushToast(
        tr(langRef.current, 'Kebutuhan medis diposting (Hub Privat)', 'Health need posted (Hub Privacy)'),
        cleanTitle,
        'rose'
      );
    },
    [appendAuditLog, currentPioneer.handle, currentPioneer.name, pushToast]
  );

  const addHealthDisbursement = useCallback(
    (title: string, hub: string, amountPi: number, category: HealthDisbursement['category']): boolean => {
      const cleanAmt = Math.min(200, sanitizeAmount(amountPi));
      if (cleanAmt <= 0 || cleanAmt > state.healthFundPi) {
        pushToast(
          tr(langRef.current, 'Dana Kesehatan tidak mencukupi', 'Insufficient Health Fund'),
          `${state.healthFundPi.toFixed(1)} Pi`,
          'rose'
        );
        return false;
      }
      const entry: HealthDisbursement = {
        id: `hd-${Date.now()}`,
        title: sanitizeText(title, 120) || 'Health logistics aid',
        hub,
        amountPi: cleanAmt,
        date: new Date().toISOString().slice(0, 10),
        verifiedBy: '@kosasih_mizan',
        category,
      };
      setState((prev) => ({
        ...prev,
        healthFundPi: Number((prev.healthFundPi - cleanAmt).toFixed(2)),
        healthDisbursements: [entry, ...prev.healthDisbursements],
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'health',
        action: `Disbursed ${cleanAmt} Pi from Health Fund (${category}) in ${hub}`,
        amountPi: cleanAmt,
      });
      pushToast(
        tr(langRef.current, 'Penyaluran Dana Kesehatan dicatat', 'Health Fund disbursement recorded'),
        `${cleanAmt} Pi · ${hub}`,
        'emerald'
      );
      return true;
    },
    [appendAuditLog, currentPioneer.handle, pushToast, state.healthFundPi]
  );

  const addLandRecord = useCallback(
    (input: {
      projectName: string;
      hub: string;
      type: LandCarbonRecord['type'];
      landAreaHa: number;
      treesPlanted: number;
      harvestYieldLabel: string;
    }) => {
      const trees = Math.max(0, Math.round(input.treesPlanted));
      const area = Math.max(0.05, Number(input.landAreaHa.toFixed(2)));
      // Honest estimate formula: ~22 kg CO2/tree/year (young-mid tree avg) or solar offset estimate
      const co2Est =
        input.type === 'Solar Array'
          ? Math.round(area * 18000)
          : Math.round(trees * 22 + area * 120);
      const record: LandCarbonRecord = {
        id: `lc-${Date.now()}`,
        projectName: sanitizeText(input.projectName, 90) || 'Community Green Site',
        hub: input.hub,
        type: input.type,
        stewardHandle: currentPioneer.handle,
        stewardName: currentPioneer.name,
        landAreaHa: area,
        treesPlanted: trees,
        co2AbsorbedKgYear: co2Est,
        harvestYieldLabel: sanitizeText(input.harvestYieldLabel, 60) || 'TBD',
        updatedAt: new Date().toISOString().slice(0, 10),
        isEstimate: true,
      };
      setState((prev) => ({
        ...prev,
        landRecords: [record, ...prev.landRecords],
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'land',
        action: `Recorded land/carbon estimate "${record.projectName}" (${trees} trees, ~${co2Est} kg CO2/yr)`,
      });
      pushPassportEntry({
        type: 'land',
        titleId: `Mencatat lahan hijau: ${record.projectName} (${trees} pohon)`,
        titleEn: `Recorded green site: ${record.projectName} (${trees} trees)`,
      });
      pushToast(
        tr(langRef.current, 'Catatan lahan & estimasi CO2 disimpan', 'Land & CO2 estimate recorded'),
        `~${co2Est.toLocaleString()} kg CO2/yr (estimasi)`,
        'emerald'
      );
    },
    [appendAuditLog, currentPioneer.handle, currentPioneer.name, pushPassportEntry, pushToast]
  );

  // ---------- V6 OPEN PROTOCOL ACTIONS ----------

  const generateDemoApiKey = useCallback(
    (label: string): DemoApiKey => {
      const entry: DemoApiKey = {
        id: `dk-${Date.now()}`,
        key: generateDemoApiKeyString(),
        label: sanitizeText(label, 50) || 'Browser Sandbox Key',
        createdAt: new Date().toISOString().slice(0, 10),
        usageCount: 0,
        revoked: false,
      };
      setState((prev) => ({
        ...prev,
        demoApiKeys: [entry, ...prev.demoApiKeys],
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'protocol',
        action: `Generated local DEMO API key "${entry.label}" (browser only, never production)`,
      });
      pushToast(
        tr(langRef.current, 'DEMO KEY dibuat lokal', 'DEMO KEY created locally'),
        entry.label,
        'cyan'
      );
      return entry;
    },
    [appendAuditLog, currentPioneer.handle, pushToast]
  );

  const revokeDemoApiKey = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        demoApiKeys: prev.demoApiKeys.map((k) => (k.id === id ? { ...k, revoked: true } : k)),
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'protocol',
        action: `Revoked DEMO API key ${id}`,
      });
      pushToast(
        tr(langRef.current, 'DEMO KEY dicabut', 'DEMO KEY revoked'),
        undefined,
        'gold'
      );
    },
    [appendAuditLog, currentPioneer.handle, pushToast]
  );

  const recordApiCall = useCallback((activeKeyId?: string) => {
    setState((prev) => ({
      ...prev,
      apiRequestsToday: prev.apiRequestsToday + 1,
      demoApiKeys: activeKeyId
        ? prev.demoApiKeys.map((k) =>
            k.id === activeKeyId && !k.revoked ? { ...k, usageCount: k.usageCount + 1 } : k
          )
        : prev.demoApiKeys,
    }));
  }, []);

  const toggleWebhookEvent = useCallback((eventType: ProtocolEventType) => {
    setState((prev) => ({
      ...prev,
      subscribedEvents: prev.subscribedEvents.includes(eventType)
        ? prev.subscribedEvents.filter((e) => e !== eventType)
        : [...prev.subscribedEvents, eventType],
    }));
  }, []);

  const simulateWebhookDelivery = useCallback(
    (eventType: ProtocolEventType, targetUrl = 'https://demo-shop.local/hooks/psl') => {
      const def = PROTOCOL_EVENT_TYPES.find((e) => e.type === eventType) ?? PROTOCOL_EVENT_TYPES[0];
      const willRetry = Math.random() < 0.25;
      const log: WebhookDeliveryLog = {
        id: `wh-${Date.now()}`,
        eventType,
        targetUrl: sanitizeText(targetUrl, 120) || 'https://demo-shop.local/hooks/psl',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        status: willRetry ? 'retrying' : 'delivered',
        statusCode: willRetry ? 503 : 200,
        attempt: willRetry ? 2 : 1,
        payload: {
          ...def.samplePayload,
          dispatchedAt: new Date().toISOString(),
        },
      };
      setState((prev) => ({
        ...prev,
        webhookLogs: [log, ...prev.webhookLogs].slice(0, 20),
      }));
      pushToast(
        willRetry
          ? tr(langRef.current, `Webhook ${eventType} diulang (503)`, `Webhook ${eventType} retrying (503)`)
          : tr(langRef.current, `Webhook ${eventType} terkirim (200)`, `Webhook ${eventType} delivered (200)`),
        log.targetUrl,
        willRetry ? 'gold' : 'emerald'
      );
    },
    [pushToast]
  );

  const triggerFederationSync = useCallback(
    (scenario: 'lagos_scam' | 'cirebon_price' | 'manila_trust') => {
      const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const entry: FederationSyncEntry =
        scenario === 'lagos_scam'
          ? {
              id: `sync-${Date.now()}`,
              timestamp: ts,
              sourceHub: 'Lagos',
              targetHub: 'Luragung',
              payloadType: 'scam.alert',
              summaryId: 'Peringatan penipuan dari Lagos (@fake_yield_ng) disinkronkan ke Guardian Luragung.',
              summaryEn: 'Scam alert from Lagos (@fake_yield_ng) synced to Luragung Guardians.',
              status: 'verified',
            }
          : scenario === 'cirebon_price'
          ? {
              id: `sync-${Date.now()}`,
              timestamp: ts,
              sourceHub: 'Cirebon',
              targetHub: 'Luragung',
              payloadType: 'price.update',
              summaryId: 'Lonjakan harga telur di Cirebon disinkronkan — kepercayaan Oracle diperbarui.',
              summaryEn: 'Egg price spike in Cirebon synced — Oracle confidence updated.',
              status: 'verified',
            }
          : {
              id: `sync-${Date.now()}`,
              timestamp: ts,
              sourceHub: 'Manila',
              targetHub: 'Kuningan',
              payloadType: 'trust.delta',
              summaryId: 'Verifikasi lintas hub Manila meningkatkan konsistensi reputasi Kuningan.',
              summaryEn: 'Cross-hub Manila verification confirmed Kuningan trust delta.',
              status: 'verified',
            };

      setState((prev) => ({
        ...prev,
        syncLogs: [entry, ...prev.syncLogs].slice(0, 18),
        oracleItems:
          scenario === 'cirebon_price'
            ? prev.oracleItems.map((item) =>
                item.id === 'telur'
                  ? {
                      ...item,
                      hubPrices: item.hubPrices.map((hp) =>
                        hp.hub === 'Cirebon'
                          ? {
                              ...hp,
                              sourceCount: hp.sourceCount + 2,
                              confidence: 'High' as const,
                              updatedAt: 'Just now (Synced)',
                            }
                          : hp
                      ),
                    }
                  : item
              )
            : prev.oracleItems,
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'federation',
        action: `Mesh sync ${entry.sourceHub} -> ${entry.targetHub} (${entry.payloadType}) verified`,
      });
      pushToast(
        tr(langRef.current, `Sinkron Hub: ${entry.sourceHub} -> ${entry.targetHub}`, `Hub Sync: ${entry.sourceHub} -> ${entry.targetHub}`),
        langRef.current === 'id' ? entry.summaryId : entry.summaryEn,
        scenario === 'lagos_scam' ? 'rose' : 'cyan'
      );
    },
    [appendAuditLog, currentPioneer.handle, pushToast]
  );

  const installPlugin = useCallback(
    (pluginId: string) => {
      const target = state.communityPlugins.find((p) => p.id === pluginId);
      if (!target || state.installedPluginIds.includes(pluginId)) return;
      setState((prev) => ({
        ...prev,
        installedPluginIds: [...prev.installedPluginIds, pluginId],
        communityPlugins: prev.communityPlugins.map((p) =>
          p.id === pluginId ? { ...p, installs: p.installs + 1 } : p
        ),
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'plugin',
        action: `Installed community plugin "${target.name}" (no passphrase access granted)`,
      });
      pushToast(
        tr(langRef.current, 'Plugin dipasang (tanpa akses passphrase)', 'Plugin installed (no passphrase access)'),
        target.name,
        'emerald'
      );
    },
    [appendAuditLog, currentPioneer.handle, pushToast, state.communityPlugins, state.installedPluginIds]
  );

  const uninstallPlugin = useCallback(
    (pluginId: string) => {
      const target = state.communityPlugins.find((p) => p.id === pluginId);
      setState((prev) => ({
        ...prev,
        installedPluginIds: prev.installedPluginIds.filter((id) => id !== pluginId),
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'plugin',
        action: `Removed community plugin "${target?.name ?? pluginId}"`,
      });
    },
    [appendAuditLog, currentPioneer.handle, state.communityPlugins]
  );

  const submitCommunityPlugin = useCallback(
    (input: {
      name: string;
      category: CommunityPlugin['category'];
      description: string;
      permissions: string[];
    }) => {
      const cleanName = sanitizeText(input.name, 60) || 'Community Plugin';
      const plugin: CommunityPlugin = {
        id: `plg-${Date.now()}`,
        name: cleanName,
        builderName: currentPioneer.name,
        builderHandle: currentPioneer.handle,
        hub: currentPioneer.location.split(',')[0] || 'Luragung',
        category: input.category,
        descriptionId: sanitizeText(input.description, 200) || 'Plugin buatan komunitas PSL.',
        descriptionEn: sanitizeText(input.description, 200) || 'Community-built PSL plugin.',
        installs: 0,
        trustRequirement: 500,
        permissions:
          input.permissions.length > 0 ? input.permissions : ['Read public hub directory'],
        reviewStatus: 'Guardian Review',
        version: '0.1.0',
      };
      setState((prev) => ({
        ...prev,
        communityPlugins: [plugin, ...prev.communityPlugins],
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'plugin',
        action: `Submitted plugin "${cleanName}" for Guardian review (no passphrase permission allowed)`,
      });
      pushToast(
        tr(langRef.current, 'Plugin dikirim ke tinjauan Guardian', 'Plugin submitted for Guardian review'),
        cleanName,
        'cyan'
      );
    },
    [appendAuditLog, currentPioneer.handle, currentPioneer.location, currentPioneer.name, pushToast]
  );

  const logIdentityAction = useCallback(
    (kind: 'export' | 'import', detail: string) => {
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'identity',
        action: `${kind === 'export' ? 'Exported' : 'Verified imported'} portable identity credential: ${sanitizeText(detail, 100)}`,
      });
    },
    [appendAuditLog, currentPioneer.handle]
  );

  // ---------- V7 TRUSTWORTHY LAUNCH ACTIONS ----------

  const completeFirstRun = useCallback(
    (input: { role: UserRole; guest: boolean; language: Language; hub: string; dataSaver: boolean }) => {
      setState((prev) => ({
        ...prev,
        firstRunDone: true,
        guestMode: input.guest,
        userRole: input.role,
        language: input.language,
        nearestHub: input.hub || 'Luragung',
        accessibility: { ...prev.accessibility, dataSaver: input.dataSaver },
      }));
      appendAuditLog({
        actor: input.guest ? 'guest' : currentPioneer.handle,
        actionType: 'auth',
        action: `Completed PSL V7 first run (${input.guest ? 'Guest Mode' : input.role}) · Hub ${input.hub}`,
      });
      pushToast(
        input.guest
          ? tr(input.language, 'Mode Tamu aktif', 'Guest Mode active')
          : tr(input.language, 'Selamat datang di PSL V7', 'Welcome to PSL V7'),
        input.guest
          ? tr(input.language, 'Jelajahi semua fitur secara aman tanpa memindahkan Pi.', 'Explore everything safely read-only.')
          : `${tr(input.language, 'Hub terdekat:', 'Nearest hub:')} ${input.hub}`,
        input.guest ? 'gold' : 'emerald'
      );
    },
    [appendAuditLog, currentPioneer.handle, pushToast]
  );

  const exitGuestMode = useCallback(() => {
    setState((prev) => ({ ...prev, guestMode: false }));
    appendAuditLog({
      actor: currentPioneer.handle,
      actionType: 'auth',
      action: `Exited Guest Mode and connected profile ${currentPioneer.handle} (Demo)`,
    });
    pushToast(
      tr(langRef.current, 'Profil Demo terhubung', 'Demo profile connected'),
      tr(langRef.current, 'Sekarang Anda bisa mencoba semua aksi transaksi demo.', 'All demo actions are now unlocked.'),
      'emerald'
    );
  }, [appendAuditLog, currentPioneer.handle, pushToast]);

  const markReadinessStep = useCallback((step: keyof ReadinessProgress) => {
    setState((prev) => {
      if (prev.readinessSteps[step]) return prev;
      return {
        ...prev,
        readinessSteps: { ...prev.readinessSteps, [step]: true },
      };
    });
  }, []);

  const requireConnectedForAction = useCallback(
    (actionLabelId: string, actionLabelEn: string) => {
      if (!state.guestMode) return true;
      pushToast(
        tr(langRef.current, 'Mode Tamu — belum terhubung', 'Guest Mode — not connected'),
        tr(
          langRef.current,
          `Hubungkan akun terlebih dahulu untuk ${actionLabelId}.`,
          `Connect your profile first to ${actionLabelEn}.`
        ),
        'gold'
      );
      return false;
    },
    [pushToast, state.guestMode]
  );

  const addFamilyMember = useCallback(
    (username: string, name: string, hub: string) => {
      const cleanHandle = sanitizeHandle(username);
      if (!cleanHandle) return;
      const member: FamilyMember = {
        id: `fam-${Date.now()}`,
        username: cleanHandle,
        name: sanitizeText(name, 60) || cleanHandle.replace(/^@/, ''),
        hub: sanitizeText(hub, 40) || state.nearestHub,
        alertsCount: 0,
        addedAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        familyMembers: [member, ...prev.familyMembers],
      }));
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'safety',
        action: `Added family member ${cleanHandle} to Family Protection Mode`,
      });
      pushToast(
        tr(langRef.current, 'Anggota keluarga ditambahkan', 'Family member added'),
        `${member.name} (${member.username})`,
        'cyan'
      );
    },
    [appendAuditLog, currentPioneer.handle, pushToast, state.nearestHub]
  );

  const removeFamilyMember = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      familyMembers: prev.familyMembers.filter((m) => m.id !== id),
    }));
  }, []);

  const simulateFamilyAlert = useCallback(
    (id: string) => {
      const target = state.familyMembers.find((m) => m.id === id);
      if (!target) return;
      setState((prev) => ({
        ...prev,
        familyMembers: prev.familyMembers.map((m) =>
          m.id === id
            ? {
                ...m,
                alertsCount: m.alertsCount + 1,
                lastAlertId: 'Peringatan simulasi: tawaran "titip Pi bunga 30%" terdeteksi dan diblokir.',
                lastAlertEn: 'Simulated alert: suspicious "30% return Pi deposit" offer flagged.',
              }
            : m
        ),
      }));
      appendAuditLog({
        actor: '@mizan.shield',
        actionType: 'safety',
        action: `Simulated family protection alert for ${target.username}`,
      });
      pushToast(
        tr(langRef.current, 'Peringatan Perlindungan Keluarga', 'Family Protection Alert'),
        `${target.name}: ${tr(langRef.current, 'tawaran mencurigakan terdeteksi (simulasi).', 'suspicious offer detected (simulated).')}`,
        'rose'
      );
    },
    [appendAuditLog, pushToast, state.familyMembers]
  );

  const resolveModerationItem = useCallback(
    (input: {
      itemId: string;
      itemType: ModerationItemType;
      title: string;
      targetHandle?: string;
      decision: 'Approved' | 'Rejected' | 'Needs Info';
      reason: string;
    }) => {
      const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
      const entry: ModerationDecision = {
        id: `mod-${Date.now()}`,
        itemId: input.itemId,
        itemType: input.itemType,
        title: input.title,
        decision: input.decision,
        reason: sanitizeText(input.reason, 180) || 'Diputuskan oleh Guardian hub.',
        decidedBy: currentPioneer.handle,
        decidedAt: nowStr,
      };
      setState((prev) => {
        let nextReports = prev.scamReports;
        let nextPlugins = prev.communityPlugins;
        let nextShops = prev.onboardedShops;
        let nextInvites = prev.ambassadorInvites;
        let nextPioneers = prev.pioneers;

        if (input.itemType === 'scam_report') {
          const nextStatus: ScamReport['status'] =
            input.decision === 'Approved' ? 'Resolved' : input.decision === 'Rejected' ? 'Dismissed' : 'Open';
          nextReports = prev.scamReports.map((r) =>
            r.id === input.itemId ? { ...r, status: nextStatus } : r
          );
          if (input.targetHandle && input.decision === 'Approved') {
            nextPioneers = prev.pioneers.map((p) =>
              p.handle.toLowerCase() === input.targetHandle!.toLowerCase()
                ? recalcPioneer({ ...p, scamReportsAgainst: p.scamReportsAgainst + 1 })
                : p
            );
          } else if (input.targetHandle && input.decision === 'Rejected') {
            nextPioneers = prev.pioneers.map((p) =>
              p.handle.toLowerCase() === input.targetHandle!.toLowerCase()
                ? recalcPioneer({ ...p, scamReportsAgainst: Math.max(0, p.scamReportsAgainst - 1) })
                : p
            );
          }
        } else if (input.itemType === 'plugin') {
          nextPlugins = prev.communityPlugins.map((plg) =>
            plg.id === input.itemId
              ? {
                  ...plg,
                  reviewStatus:
                    input.decision === 'Approved'
                      ? 'Approved'
                      : input.decision === 'Rejected'
                      ? 'Submitted'
                      : 'Guardian Review',
                }
              : plg
          );
        } else if (input.itemType === 'shop') {
          nextShops = prev.onboardedShops.map((sh) =>
            sh.id === input.itemId
              ? {
                  ...sh,
                  verificationBadge:
                    input.decision === 'Approved' ? 'MIZAN Verified' : sh.verificationBadge,
                }
              : sh
          );
        } else if (input.itemType === 'ambassador') {
          nextInvites = prev.ambassadorInvites.map((inv) =>
            inv.id === input.itemId && input.decision === 'Approved'
              ? { ...inv, status: 'verified_trade' }
              : inv
          );
        }

        return {
          ...prev,
          scamReports: nextReports,
          communityPlugins: nextPlugins,
          onboardedShops: nextShops,
          ambassadorInvites: nextInvites,
          pioneers: nextPioneers,
          moderationHistory: [entry, ...prev.moderationHistory].slice(0, 40),
        };
      });
      appendAuditLog({
        actor: currentPioneer.handle,
        actionType: 'moderation',
        action: `[${input.decision}] ${input.title} — ${entry.reason}`,
      });
      pushToast(
        tr(langRef.current, 'Keputusan moderasi disimpan', 'Moderation decision saved'),
        `${input.decision}: ${input.title}`,
        input.decision === 'Approved' ? 'emerald' : input.decision === 'Rejected' ? 'rose' : 'gold'
      );
    },
    [appendAuditLog, currentPioneer.handle, pushToast]
  );

  const buildFullBackupJson = useCallback(() => {
    const backup = {
      app: 'PSL V7',
      schemaVersion: 7,
      exportedAt: new Date().toISOString(),
      mode: 'demo',
      data: state,
    };
    return JSON.stringify(backup, null, 2);
  }, [state]);

  const markBackupExported = useCallback(() => {
    const ts = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setState((prev) => ({ ...prev, lastBackupAt: ts }));
    appendAuditLog({
      actor: currentPioneer.handle,
      actionType: 'backup',
      action: 'Exported full local Data Saya JSON backup',
    });
  }, [appendAuditLog, currentPioneer.handle]);

  const restoreFullBackupJson = useCallback(
    (rawJson: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(rawJson) as { schemaVersion?: number; data?: Partial<PersistedState> };
        const candidate = parsed?.data && typeof parsed.data === 'object' ? parsed.data : (parsed as Partial<PersistedState>);
        if (!candidate || typeof candidate.walletBalance !== 'number' || !Array.isArray(candidate.pioneers)) {
          return {
            ok: false,
            error: tr(
              langRef.current,
              'File JSON tidak sesuai format cadangan PSL.',
              'JSON file does not match PSL backup format.'
            ),
          };
        }
        const defaults = createInitialState();
        const restored: PersistedState = {
          ...defaults,
          ...candidate,
          accessibility: { ...DEFAULT_ACCESSIBILITY, ...(candidate.accessibility ?? {}) },
          readinessSteps: { ...DEFAULT_READINESS_STEPS, ...(candidate.readinessSteps ?? {}) },
          pioneers: candidate.pioneers.map(recalcPioneer),
        };
        setState(restored);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(restored));
        appendAuditLog({
          actor: currentPioneer.handle,
          actionType: 'backup',
          action: 'Restored full local state from JSON backup',
        });
        pushToast(
          tr(langRef.current, 'Data berhasil dipulihkan', 'Backup restored successfully'),
          tr(langRef.current, 'Semua catatan lokal telah diperbarui.', 'All local records have been updated.'),
          'emerald'
        );
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: tr(langRef.current, 'Teks JSON tidak valid atau rusak.', 'Invalid or corrupted JSON.'),
        };
      }
    },
    [appendAuditLog, currentPioneer.handle, pushToast]
  );

  const submitFeedback = useCallback(
    (kind: FeedbackEntry['kind'], message: string): FeedbackEntry => {
      const entry: FeedbackEntry = {
        id: `fb-${Date.now()}`,
        kind,
        message: sanitizeText(message, 400),
        status: 'Diterima',
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        version: 'PSL V7',
      };
      setState((prev) => ({
        ...prev,
        feedbackItems: [entry, ...prev.feedbackItems],
      }));
      appendAuditLog({
        actor: state.guestMode ? 'guest' : currentPioneer.handle,
        actionType: 'feedback',
        action: `Submitted ${kind} feedback: ${entry.message.slice(0, 60)}`,
      });
      pushToast(
        tr(langRef.current, 'Masukan diterima', 'Feedback received'),
        tr(langRef.current, 'Tersimpan di papan komunitas lokal.', 'Saved to local community board.'),
        'emerald'
      );
      return entry;
    },
    [appendAuditLog, currentPioneer.handle, pushToast, state.guestMode]
  );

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
        settingsModalOpen,
        setSettingsModalOpen,
        updateAccessibility,
        toggleEmergencyMode,
        triggerEmergencyTreasuryProposal,
        seedHub,
        onboardShop,
        createAmbassadorInvite,
        verifyAmbassadorInvite,
        createProposal,
        voteOnProposal,
        addProposalComment,
        guardianPrefill,
        setGuardianPrefill,
        openGuardianHelpFor,
        submitGuardianCase,
        updateGuardianCaseStatus,
        reportOraclePrice,
        addForecastToStockPlan,
        toggleStockPlanStatus,
        removeStockPlanItem,
        requestCreditLoan,
        approveCreditLoan,
        repayCreditInstallment,
        addLogisticsRoute,
        requestDelivery,
        advanceDeliveryStage,
        completeAcademyLesson,
        postHealthNeed,
        addHealthDisbursement,
        addLandRecord,
        generateDemoApiKey,
        revokeDemoApiKey,
        recordApiCall,
        toggleWebhookEvent,
        simulateWebhookDelivery,
        triggerFederationSync,
        installPlugin,
        uninstallPlugin,
        submitCommunityPlugin,
        logIdentityAction,
        completeFirstRun,
        exitGuestMode,
        markReadinessStep,
        addFamilyMember,
        removeFamilyMember,
        simulateFamilyAlert,
        resolveModerationItem,
        buildFullBackupJson,
        markBackupExported,
        restoreFullBackupJson,
        submitFeedback,
        requireConnectedForAction,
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
