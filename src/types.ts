export type Language = 'id' | 'en' | 'tl' | 'ha';

export type UserRole = 'pioneer' | 'shop_owner' | 'guardian';

export type AppMode = 'demo' | 'real';

export type ModuleId =
  | 'command'
  | 'vault'
  | 'passport'
  | 'federation'
  | 'gotong-royong'
  | 'shop-ai'
  | 'shop-kit'
  | 'skills'
  | 'treasury'
  | 'sovereignty'
  | 'mesh'
  | 'ambassador'
  | 'governance'
  | 'guardians'
  | 'impact'
  | 'kit'
  | 'admin';

export type ScamCategory =
  | 'janji_hasil_tetap'
  | 'minta_passphrase'
  | 'akun_palsu'
  | 'penipuan_lainnya';

export type TxStatus = 'settled' | 'pending' | 'offline-queued';

export interface TrustHistoryPoint {
  month: string;
  score: number;
  note: string;
}

export interface TrustBreakdown {
  identityVerified: number;
  transactionsCompleted: number;
  needsFulfilled: number;
  communityVouches: number;
  accountAge: number;
  scamPenalty: number;
  total: number;
  levelKey: 'new' | 'trusted' | 'guardian' | 'elder';
}

export interface Pioneer {
  id: string;
  name: string;
  handle: string;
  role: string;
  location: string;
  region: 'West Java' | 'Global';
  kycStatus: 'Verified' | 'Pending' | 'Under Review';
  trustScore: number;
  joinedDate: string;
  tradesCompleted: number;
  needsFulfilled: number;
  piVolume: number;
  scamReportsAgainst: number;
  scamShieldStatus: 'Clean' | 'Watched' | 'Flagged';
  badges: string[];
  vouchedBy: number;
  bio: string;
  history: TrustHistoryPoint[];
}

export interface ScamReport {
  id: string;
  targetHandle: string;
  reporterHandle: string;
  category: ScamCategory;
  description: string;
  timestamp: string;
  status: 'Open' | 'Resolved' | 'Dismissed';
  penaltyApplied: number;
  vaultSyncStatus?: 'synced' | 'queued';
}

export interface NeedItem {
  id: string;
  title: string;
  titleId: string;
  category: 'Food' | 'Water' | 'Transport' | 'Service' | 'Energy' | 'Medical' | 'Tools';
  requesterName: string;
  requesterHandle: string;
  location: string;
  coordinates: { x: number; y: number };
  urgency: 'High' | 'Normal';
  rewardPi: number;
  quantity: string;
  status: 'Open' | 'Matched' | 'Completed';
  helperName?: string;
  helperHandle?: string;
  createdAt: string;
  details: string;
}

export interface ShopProduct {
  id: string;
  name: string;
  nameId: string;
  stock: number;
  unit: string;
  pricePi: number;
  minPricePi: number;
  priceIdr: number;
  reorderLevel: number;
  soldToday: number;
}

export interface ShopCreditEntry {
  id: string;
  customerName: string;
  amountPi: number;
  dueDate: string;
  status: 'Active' | 'Settled';
  note: string;
}

export interface ShopSalePoint {
  day: string;
  piSales: number;
  cashEquivalentPi: number;
}

export interface TreasuryProject {
  id: string;
  title: string;
  titleId: string;
  location: string;
  category: 'Retail' | 'Food Reserve' | 'Energy' | 'Agriculture';
  description: string;
  descriptionId: string;
  targetPi: number;
  fundedPi: number;
  contributors: number;
  expectedYield: string;
  supervisionYes: number;
  supervisionTotal: number;
  durationMonths: number;
  userStakedPi: number;
}

export interface MeshNode {
  id: string;
  label: string;
  type: 'Shop' | 'Pioneer' | 'Hub' | 'Farm';
  location: string;
  x: number;
  y: number;
  neighbors: string[];
  linkType: 'Bluetooth' | 'Local WiFi' | 'LoRa Mesh';
  batteryPct: number;
  queuedCount: number;
}

export interface MeshTransaction {
  id: string;
  from: string;
  to: string;
  amountPi: number;
  memo: string;
  timestamp: string;
  status: TxStatus;
  hopPath: string[];
}

export interface FoodEnergyAsset {
  id: string;
  name: string;
  location: string;
  type: 'Farm' | 'Rice Warehouse' | 'Solar Array';
  metricLabel: string;
  metricValue: number;
  unit: string;
  backedPi: number;
  steward: string;
  status: 'Active' | 'Harvest Ready' | 'Peak Output';
}

export interface HarvestSeasonPoint {
  month: string;
  riceKg: number;
  solarKwh: number;
}

export interface SkillListing {
  id: string;
  name: string;
  handle: string;
  profession: string;
  professionId: string;
  location: string;
  ratePiPerHour: number;
  hoursAvailable: number;
  reputation: number;
  completedSessions: number;
  summary: string;
  summaryId: string;
  nextSlot: string;
}

export interface SkillBooking {
  id: string;
  skillId: string;
  providerName: string;
  profession: string;
  hours: number;
  totalPi: number;
  bookedAt: string;
  slot: string;
  note: string;
  status: TxStatus;
}

export interface PassportStamp {
  id: string;
  city: string;
  country: string;
  date: string;
  issuedBy: string;
  event: string;
  code: string;
}

export interface PassportTimelineEvent {
  id: string;
  date: string;
  type: 'commerce' | 'treasury' | 'need' | 'skill' | 'trust' | 'scam' | 'mesh';
  titleId: string;
  titleEn: string;
  deltaTrust?: number;
  amountPi?: number;
  status?: TxStatus;
}

export interface ActivityEvent {
  id: string;
  category: 'commerce' | 'treasury' | 'trust' | 'mesh' | 'skills' | 'needs' | 'scam';
  message: string;
  messageId: string;
  location: string;
  cityId?: string;
  amountPi?: number;
  timestamp: string;
  isUserAction?: boolean;
}

export interface WalletTransaction {
  id: string;
  direction: 'in' | 'out';
  type: 'transfer' | 'shop' | 'stake' | 'need' | 'skill' | 'credit';
  counterparty: string;
  amountPi: number;
  memo: string;
  timestamp: string;
  channel: 'Online' | 'Offline Mesh';
  status: TxStatus;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'violet' | 'cyan' | 'gold' | 'emerald' | 'rose';
}

export interface GlobeCity {
  id: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
  pioneers: number;
  shops: number;
  trustAvg: number;
  primaryRole: string;
}

export interface HealthHistoryPoint {
  day: string;
  index: number;
  activeShops: number;
  trustAvg: number;
}

export type AuditActionType =
  | 'payment'
  | 'shop'
  | 'stake'
  | 'need'
  | 'skill'
  | 'trust'
  | 'scam'
  | 'auth'
  | 'mesh'
  | 'federation'
  | 'governance'
  | 'ambassador'
  | 'guardian'
  | 'emergency'
  | 'admin';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  actionType: AuditActionType;
  action: string;
  amountPi?: number;
  trustDelta?: number;
  mode: AppMode;
  syncStatus: 'synced' | 'offline-queued' | 'pending';
}

export interface BackendHealth {
  ok: boolean;
  version: string;
  mode: AppMode;
  env: {
    PI_API_KEY: boolean;
    ADMIN_PASSCODE: boolean;
    SESSION_SECRET: boolean;
  };
  timestamp?: string;
}

export interface PiAuthUser {
  uid: string;
  username: string;
  accessToken?: string;
  source: 'pi-sdk' | 'demo';
}

export interface MizanVerificationResult {
  handle: string;
  name: string;
  trustScore: number;
  badges: string[];
  scamStatus: 'Clean' | 'Watched' | 'Flagged';
  verifiedAt: string;
  source: 'MIZAN Vault';
  mode: AppMode;
}

// ---------- V4: THE MOVEMENT UPDATE TYPES ----------

export type HubStatus = 'Genesis' | 'Active' | 'Seeding' | 'Dormant';
export type FederationLevel = 'Seed' | 'Village' | 'Cluster' | 'Citadel' | 'Genesis';

export interface FederationHub {
  id: string;
  name: string;
  region: string;
  country: string;
  x: number;
  y: number;
  pioneers: number;
  activeShops: number;
  avgTrust: number;
  treasuryFundedPi: number;
  meshNodes: number;
  guardianName: string;
  guardianHandle: string;
  status: HubStatus;
  needsFulfilled: number;
  offlineSyncs: number;
  firstGoal: string;
  languages: string[];
}

export type ShopVerificationLevel =
  | 'Registered'
  | 'MIZAN Verified'
  | 'Community Trusted'
  | 'Sovereign Shop';

export interface ShopProductDraft {
  name: string;
  pricePi: number;
  unit: string;
}

export interface OnboardedShop {
  id: string;
  name: string;
  handle: string;
  category: string;
  location: string;
  ownerUsername: string;
  openingHours: string;
  acceptsPi: boolean;
  products: ShopProductDraft[];
  verificationBadge: ShopVerificationLevel;
  createdAt: string;
  qrUri: string;
}

export type AmbassadorLevel = 'Spark' | 'Torch' | 'Lighthouse' | 'Sovereign Ambassador';

export interface AmbassadorInvite {
  id: string;
  inviteeHandle: string;
  inviteeName: string;
  hub: string;
  invitedAt: string;
  status: 'pending_first_action' | 'verified_trade' | 'verified_need';
  onboardedShop?: boolean;
}

export type ProposalCategory = 'Treasury' | 'Trust Rules' | 'Hub' | 'Safety';
export type ProposalStatus = 'Draft' | 'Voting' | 'Passed' | 'Rejected' | 'Executed';

export interface GovernanceComment {
  id: string;
  authorHandle: string;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface GovernanceProposal {
  id: string;
  title: string;
  titleId: string;
  category: ProposalCategory;
  description: string;
  descriptionId: string;
  proposerHandle: string;
  status: ProposalStatus;
  createdAt: string;
  endsAt: string;
  votesForWeight: number;
  votesAgainstWeight: number;
  voterHandles: string[];
  userVote?: 'for' | 'against';
  comments: GovernanceComment[];
}

export interface GuardianProfile {
  id: string;
  name: string;
  handle: string;
  hub: string;
  trustScore: number;
  casesHandled: number;
  avgResponseMins: number;
  languages: string[];
  specialty: string;
  online: boolean;
}

export type GuardianCaseStatus = 'Open' | 'In Review' | 'Resolved';

export interface GuardianCase {
  id: string;
  requesterHandle: string;
  targetHandle?: string;
  txRef?: string;
  issueType: 'Scam / Fraud' | 'Payment Dispute' | 'Trust Review' | 'Shop Verification' | 'Emergency Aid';
  description: string;
  assignedGuardianId: string;
  status: GuardianCaseStatus;
  createdAt: string;
  timeline: { time: string; note: string }[];
}

export interface AccessibilitySettings {
  largeText: boolean;
  highContrast: boolean;
  reduceMotion: boolean;
  dataSaver: boolean;
}
