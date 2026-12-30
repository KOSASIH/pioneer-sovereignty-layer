export type Language = 'en' | 'id';

export type ModuleId =
  | 'command'
  | 'vault'
  | 'gotong-royong'
  | 'shop-ai'
  | 'treasury'
  | 'mesh'
  | 'sovereignty'
  | 'skills'
  | 'passport'
  | 'admin';

export type ScamCategory =
  | 'janji_hasil_tetap'
  | 'minta_passphrase'
  | 'akun_palsu'
  | 'penipuan_lainnya';

export interface TrustHistoryPoint {
  month: string;
  score: number;
  note: string;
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
  piVolume: number;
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
}

export interface NeedItem {
  id: string;
  title: string;
  titleId: string;
  category: 'Food' | 'Transport' | 'Service' | 'Energy' | 'Medical' | 'Tools';
  requesterName: string;
  requesterHandle: string;
  location: string;
  coordinates: { x: number; y: number };
  urgency: 'High' | 'Normal';
  rewardPi: number;
  quantity: string;
  status: 'Open' | 'Matched' | 'Completed';
  helperName?: string;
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
  status: 'Settled' | 'Queued Offline' | 'Syncing';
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

export interface ActivityEvent {
  id: string;
  category: 'commerce' | 'treasury' | 'trust' | 'mesh' | 'skills' | 'needs';
  message: string;
  messageId: string;
  location: string;
  amountPi?: number;
  timestamp: string;
}

export interface WalletTransaction {
  id: string;
  direction: 'in' | 'out';
  counterparty: string;
  amountPi: number;
  memo: string;
  timestamp: string;
  channel: 'Online' | 'Offline Mesh';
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
