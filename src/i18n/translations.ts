import { Language, ModuleId, TrustBreakdown } from '../types';

export interface NavItem {
  id: ModuleId;
  group: 'overview' | 'trust' | 'movement' | 'economy' | 'infra' | 'governance';
  labelEn: string;
  labelId: string;
  labelTl: string;
  labelHa: string;
}

export const LANGUAGE_META: Record<Language, { code: string; label: string; region: string }> = {
  id: { code: 'ID', label: 'Bahasa Indonesia', region: 'Indonesia' },
  en: { code: 'EN', label: 'English', region: 'Global' },
  tl: { code: 'TL', label: 'Filipino', region: 'Manila' },
  ha: { code: 'HA', label: 'Hausa', region: 'Lagos' },
};

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'command',
    group: 'overview',
    labelEn: 'Command Center',
    labelId: 'Pusat Komando',
    labelTl: 'Sentro ng Utos',
    labelHa: 'Cibiyar Kulawa',
  },
  {
    id: 'impact',
    group: 'overview',
    labelEn: 'Impact Proof',
    labelId: 'Bukti Dampak',
    labelTl: 'Patunay ng Epekto',
    labelHa: 'Tabbacin Tasiri',
  },
  {
    id: 'vault',
    group: 'trust',
    labelEn: 'MIZAN Vault',
    labelId: 'MIZAN Vault',
    labelTl: 'MIZAN Vault',
    labelHa: 'MIZAN Vault',
  },
  {
    id: 'passport',
    group: 'trust',
    labelEn: 'Reputation Passport',
    labelId: 'Paspor Reputasi',
    labelTl: 'Pasaporte ng Tiwala',
    labelHa: 'Fasfon Amana',
  },
  {
    id: 'guardians',
    group: 'trust',
    labelEn: 'Guardian Network',
    labelId: 'Jaringan Guardian',
    labelTl: 'Network ng Guardian',
    labelHa: 'Masu Gadi (Guardians)',
  },
  {
    id: 'federation',
    group: 'movement',
    labelEn: 'Village Federation',
    labelId: 'Federasi Desa',
    labelTl: 'Pederasyon ng Nayon',
    labelHa: 'Haɗin Gwiwar Ƙauyuka',
  },
  {
    id: 'ambassador',
    group: 'movement',
    labelEn: 'Ambassador System',
    labelId: 'Sistem Duta',
    labelTl: 'Sistema ng Embahador',
    labelHa: 'Tsarin Jakadu',
  },
  {
    id: 'kit',
    group: 'movement',
    labelEn: 'Movement Kit',
    labelId: 'Kit Gerakan',
    labelTl: 'Kit ng Kilusan',
    labelHa: 'Kayan Tafiya',
  },
  {
    id: 'gotong-royong',
    group: 'economy',
    labelEn: 'Needs Map',
    labelId: 'Peta Gotong Royong',
    labelTl: 'Mapa ng Bayanihan',
    labelHa: 'Taswirar Bukatu',
  },
  {
    id: 'shop-ai',
    group: 'economy',
    labelEn: 'Shop AI Agent',
    labelId: 'Agen AI Warung',
    labelTl: 'AI ng Tindahan',
    labelHa: 'Wakilin Shago AI',
  },
  {
    id: 'shop-kit',
    group: 'economy',
    labelEn: 'Onboard a Shop',
    labelId: 'Daftarkan Warung',
    labelTl: 'Irehistro ang Tindahan',
    labelHa: 'Yi Rajistar Shago',
  },
  {
    id: 'skills',
    group: 'economy',
    labelEn: 'Time & Skill Bank',
    labelId: 'Bank Waktu & Keahlian',
    labelTl: 'Bangko ng Kasanayan',
    labelHa: 'Bankin Fasaha',
  },
  {
    id: 'treasury',
    group: 'infra',
    labelEn: 'Community Treasury',
    labelId: 'Kas Komunitas',
    labelTl: 'Kaban ng Komunidad',
    labelHa: 'Asusun Al’umma',
  },
  {
    id: 'sovereignty',
    group: 'infra',
    labelEn: 'Food & Energy',
    labelId: 'Pangan & Energi',
    labelTl: 'Pagkain at Enerhiya',
    labelHa: 'Abinci da Makamashi',
  },
  {
    id: 'mesh',
    group: 'infra',
    labelEn: 'Offline Mesh',
    labelId: 'Jaringan Mesh',
    labelTl: 'Offline na Mesh',
    labelHa: 'Hanyar Sadarwa (Mesh)',
  },
  {
    id: 'governance',
    group: 'governance',
    labelEn: 'Governance',
    labelId: 'Tata Kelola',
    labelTl: 'Pamamahala',
    labelHa: 'Shugabancin Al’umma',
  },
  {
    id: 'oracle',
    group: 'economy',
    labelEn: 'Price Oracle',
    labelId: 'Oracle Harga Wajar',
    labelTl: 'Oracle ng Presyo',
    labelHa: 'Farashin Adalci',
  },
  {
    id: 'logistics',
    group: 'economy',
    labelEn: 'Mutual Logistics',
    labelId: 'Logistik Gotong Royong',
    labelTl: 'Logistika ng Bayanihan',
    labelHa: 'Sufurin Taimako',
  },
  {
    id: 'credit',
    group: 'infra',
    labelEn: 'Trust Credit',
    labelId: 'Kredit Kepercayaan',
    labelTl: 'Kreditong Tiwala',
    labelHa: 'Lamunin Amana',
  },
  {
    id: 'health',
    group: 'infra',
    labelEn: 'Health Mutual Aid',
    labelId: 'Gotong Royong Kesehatan',
    labelTl: 'Tulong Pangkalusugan',
    labelHa: 'Taimakon Lafiya',
  },
  {
    id: 'academy',
    group: 'movement',
    labelEn: 'Sovereign Academy',
    labelId: 'Akademi Berdaulat',
    labelTl: 'Akademiya ng Soberanya',
    labelHa: 'Makarantar Al’umma',
  },
  {
    id: 'analytics',
    group: 'governance',
    labelEn: 'Civilization Analytics',
    labelId: 'Analitik Peradaban',
    labelTl: 'Analitika ng Sibilisasyon',
    labelHa: 'Alƙaluman Al’umma',
  },
  {
    id: 'protocol',
    group: 'governance',
    labelEn: 'Open Protocol',
    labelId: 'Protokol Terbuka',
    labelTl: 'Bukas na Protokol',
    labelHa: 'Buɗaɗɗen Tsari',
  },
  {
    id: 'plugins',
    group: 'movement',
    labelEn: 'Plugin Marketplace',
    labelId: 'Pasar Plugin',
    labelTl: 'Pamilihan ng Plugin',
    labelHa: 'Kasuwar Plugin',
  },
  {
    id: 'manifesto',
    group: 'overview',
    labelEn: 'Open Manifesto',
    labelId: 'Manifesto Terbuka',
    labelTl: 'Bukas na Manipesto',
    labelHa: 'Manufar Buɗewa',
  },
  {
    id: 'safety',
    group: 'trust',
    labelEn: 'Safety Center',
    labelId: 'Pusat Keamanan',
    labelTl: 'Sentro ng Kaligtasan',
    labelHa: 'Cibiyar Tsaro',
  },
  {
    id: 'sync',
    group: 'infra',
    labelEn: 'Offline & Sync',
    labelId: 'Status Offline & Sinkron',
    labelTl: 'Offline at Sync',
    labelHa: 'Offline da Daidaitawa',
  },
  {
    id: 'readiness',
    group: 'governance',
    labelEn: 'Launch Readiness',
    labelId: 'Kesiapan Peluncuran',
    labelTl: 'Kahandaan sa Paglunsad',
    labelHa: 'Shirye-shiryen Kaddamarwa',
  },
  {
    id: 'legal',
    group: 'overview',
    labelEn: 'Privacy & Terms',
    labelId: 'Privasi & Ketentuan',
    labelTl: 'Pribasiya at Tuntunin',
    labelHa: 'Sirri da Sharudda',
  },
  {
    id: 'admin',
    group: 'governance',
    labelEn: 'Admin Console',
    labelId: 'Konsol Admin',
    labelTl: 'Console ng Admin',
    labelHa: 'Shafin Admin',
  },
];

export const GROUP_LABELS: Record<NavItem['group'], Partial<Record<Language, string>> & { id: string; en: string }> = {
  overview: { id: 'Ikhtisar', en: 'Overview', tl: 'Buod', ha: 'Taƙaitawa' },
  trust: { id: 'Lapisan Kepercayaan', en: 'Trust Layer', tl: 'Antas ng Tiwala', ha: 'Layer na Amana' },
  movement: { id: 'Gerakan', en: 'Movement', tl: 'Kilusan', ha: 'Yunkuri' },
  economy: { id: 'Ekonomi Nyata', en: 'Real Economy', tl: 'Tunay na Ekonomiya', ha: 'Tattalin Arziki' },
  infra: { id: 'Infrastruktur', en: 'Infrastructure', tl: 'Imprastraktura', ha: 'Kayan More Rayuwa' },
  governance: { id: 'Tata Kelola', en: 'Governance', tl: 'Pamamahala', ha: 'Shugabanci' },
};

export const TRUST_LEVEL_LABELS: Record<TrustBreakdown['levelKey'], Partial<Record<Language, string>> & { id: string; en: string }> = {
  new: { id: 'Pionir Baru', en: 'New Pioneer', tl: 'Bagong Pioneer', ha: 'Sabon Pioneer' },
  trusted: { id: 'Pionir Terpercaya', en: 'Trusted Pioneer', tl: 'Pinagkakatiwalaan', ha: 'Pioneer Mai Amana' },
  guardian: { id: 'Penjaga', en: 'Guardian', tl: 'Tagapangalaga', ha: 'Mai Gadi' },
  elder: { id: 'Sesepuh Berdaulat', en: 'Sovereign Elder', tl: 'Pinuno ng Komunidad', ha: 'Babban Jagora' },
};

export const SCAM_CATEGORY_LABELS: Record<string, Partial<Record<Language, string>> & { id: string; en: string }> = {
  janji_hasil_tetap: { id: 'Janji Hasil Tetap', en: 'Fixed Return Promise', tl: 'Pangako ng Fixed Kita', ha: 'Alƙawarin Riba Tsayayye' },
  minta_passphrase: { id: 'Minta Passphrase', en: 'Passphrase Phishing', tl: 'Paghingi ng Passphrase', ha: 'Neman Passphrase' },
  akun_palsu: { id: 'Akun Palsu / Tiruan', en: 'Impersonation / Fake Account', tl: 'Pekeng Account', ha: 'Asusun Bogi' },
  penipuan_lainnya: { id: 'Penipuan Lainnya', en: 'Other Fraud', tl: 'Ibang Panloloko', ha: 'Sauran Zamba' },
};

export const TX_STATUS_LABELS: Record<string, Partial<Record<Language, string>> & { id: string; en: string }> = {
  settled: { id: 'Selesai', en: 'Settled', tl: 'Tapos na', ha: 'An Kammala' },
  pending: { id: 'Menunggu', en: 'Pending', tl: 'Nakabinbin', ha: 'Yana Jira' },
  'offline-queued': { id: 'Antri Offline', en: 'Offline Queued', tl: 'Nasa Offline Queue', ha: 'A Layin Offline' },
};

type CopyEntry = { id: string; en: string; tl?: string; ha?: string };

export const UI_COPY: Record<string, CopyEntry> = {
  searchPlaceholder: {
    id: 'Cari Pionir, warung, kebutuhan, keahlian, proyek...',
    en: 'Search Pioneers, shops, needs, skills, projects...',
    tl: 'Maghanap ng Pioneer, tindahan, pangangailangan...',
    ha: 'Nemi Pioneers, shaguna, bukatu, fasaha...',
  },
  manifestoHeroTitle: {
    id: 'Mereka punya server. Kita punya kemanusiaan.',
    en: 'They have servers. We have humanity.',
    tl: 'May server sila. May sangkatauhan tayo.',
    ha: 'Suna da sabobin kwamfuta. Muna da ɗan Adam.',
  },
  manifestoHeroSub: {
    id: 'Server bisa disalin. Peradaban yang dibangun oleh Pionir terverifikasi, warung nyata, cadangan beras, panel surya, dan kepercayaan manusia tidak bisa disalin.',
    en: 'A server can be copied. A civilization built by verified Pioneers, real shops, rice reserves, solar grids, and human trust cannot.',
    tl: 'Ang server ay makokopya. Ang sibilisasyong binuo ng mga totoong Pioneer, tindahan, at tiwala ay hindi.',
    ha: 'Ana iya kwafin sabar. Ba a iya kwafin al’umma da amana da shagunan gaske.',
  },
  footerManifesto: {
    id: 'Dari sebuah brankas kecil, menjadi lapisan kepercayaan, menuju ekonomi rakyat.',
    en: 'From a small vault, to a trust layer, to a people\'s economy.',
    tl: 'Mula sa maliit na vault, tungo sa ekonomiya ng tao.',
    ha: 'Daga ƙaramin asusu, zuwa tattalin arzikin jama’a.',
  },
  offlineBanner: {
    id: 'MODE OFFLINE — Jaringan Mesh Aktif',
    en: 'OFFLINE MODE — Mesh Active',
    tl: 'MODE OFFLINE — Aktibo ang Mesh',
    ha: 'YANAYIN OFFLINE — Mesh Yana Aiki',
  },
  offlineBannerSub: {
    id: 'Semua pembayaran Pi masuk antrian lokal dan akan disinkronkan saat internet kembali aktif.',
    en: 'All Pi payments are queued locally and will settle automatically when internet returns.',
  },
  emergencyBanner: {
    id: 'MODE DARURAT AKTIF — Saat sistem lain mati, gotong royong tetap hidup.',
    en: 'EMERGENCY MODE ACTIVE — When other systems fail, mutual aid stays alive.',
    tl: 'MODE NG EMERHENSIYA — Buhay ang bayanihan kahit walang signal.',
    ha: 'YANAYIN GAGGAWA — Taimakon juna yana ci gaba da rayuwa.',
  },
  syncNow: { id: 'Sinkron Sekarang', en: 'Sync Now', tl: 'I-sync Ngayon', ha: 'Daidaita Yanzu' },
  syncing: { id: 'Menyinkronkan...', en: 'Syncing...' },
  walletTitle: { id: 'Dompet Berdaulat MIZAN', en: 'MIZAN Sovereign Wallet' },
  sendPi: { id: 'Kirim Pi', en: 'Send Pi', tl: 'Magpadala ng Pi', ha: 'Aika Pi' },
  receivePi: { id: 'Terima Pi', en: 'Receive Pi', tl: 'Tumanggap ng Pi', ha: 'Karɓi Pi' },
  balance: { id: 'Saldo Tersedia', en: 'Available Balance' },
  history: { id: 'Riwayat Transaksi', en: 'Transaction History' },
  internetOnline: { id: 'Internet: AKTIF', en: 'Internet: ON' },
  internetOffline: { id: 'Internet: MATI', en: 'Internet: OFF' },
  syncQueue: { id: 'Sinkron & Selesaikan', en: 'Sync & Settle' },
  treasuryQuote: { id: 'Banknya adalah rakyat itu sendiri.', en: 'The bank is the people themselves.' },
  passportQuote: {
    id: 'Dipercaya karena rekam jejak, bukan dokumen.',
    en: 'Trusted because of track record, not documents.',
  },
  sharePassport: { id: 'Bagikan Paspor Saya', en: 'Share My Passport' },
  shareStats: { id: 'Bagikan Statistik Peradaban', en: 'Share Civilization Stats' },
  copyCaptionId: { id: 'Salin Caption (ID)', en: 'Copy Caption (ID)' },
  copyCaptionEn: { id: 'Salin Caption (EN)', en: 'Copy Caption (EN)' },
  confirm: { id: 'Konfirmasi', en: 'Confirm' },
  cancel: { id: 'Batal', en: 'Cancel' },
  resetDemo: { id: 'Reset Data Demo', en: 'Reset Demo Data' },
  civHealth: { id: 'Indeks Kesehatan Peradaban', en: 'Civilization Health Index' },
  yourAction: { id: 'Aksi Anda', en: 'Your Action' },
  trustEngine: { id: 'Rincian Mesin Skor Kepercayaan', en: 'Trust Score Engine Breakdown' },
};

export function tr(
  lang: Language,
  idText: string,
  enText: string,
  tlText?: string,
  haText?: string
): string {
  if (lang === 'id') return idText;
  if (lang === 'tl') return tlText ?? enText;
  if (lang === 'ha') return haText ?? enText;
  return enText;
}

export function pickNavLabel(item: NavItem, lang: Language): string {
  if (lang === 'id') return item.labelId;
  if (lang === 'tl') return item.labelTl || item.labelEn;
  if (lang === 'ha') return item.labelHa || item.labelEn;
  return item.labelEn;
}

export function pickCopy(key: keyof typeof UI_COPY, lang: Language): string {
  const entry = UI_COPY[key];
  if (!entry) return '';
  return tr(lang, entry.id, entry.en, entry.tl, entry.ha);
}

export function pickGroupLabel(group: NavItem['group'], lang: Language): string {
  const entry = GROUP_LABELS[group];
  return entry[lang] ?? entry.en;
}

export function pickTrustLabel(levelKey: TrustBreakdown['levelKey'], lang: Language): string {
  const entry = TRUST_LEVEL_LABELS[levelKey];
  return entry[lang] ?? entry.en;
}

export function pickScamLabel(category: string, lang: Language): string {
  const entry = SCAM_CATEGORY_LABELS[category];
  return entry ? (entry[lang] ?? entry.en) : category;
}

export function pickTxStatusLabel(status: string, lang: Language): string {
  const entry = TX_STATUS_LABELS[status];
  return entry ? (entry[lang] ?? entry.en) : status;
}
