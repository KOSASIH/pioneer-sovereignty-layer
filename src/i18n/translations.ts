import { Language, ModuleId, TrustBreakdown } from '../types';

export interface NavItem {
  id: ModuleId;
  group: 'overview' | 'trust' | 'economy' | 'infra' | 'governance';
  labelEn: string;
  labelId: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'command', group: 'overview', labelEn: 'Command Center', labelId: 'Pusat Komando' },
  { id: 'vault', group: 'trust', labelEn: 'MIZAN Vault', labelId: 'MIZAN Vault' },
  { id: 'passport', group: 'trust', labelEn: 'Reputation Passport', labelId: 'Paspor Reputasi' },
  { id: 'gotong-royong', group: 'economy', labelEn: 'Needs Map', labelId: 'Peta Gotong Royong' },
  { id: 'shop-ai', group: 'economy', labelEn: 'Shop AI Agent', labelId: 'Agen AI Warung' },
  { id: 'skills', group: 'economy', labelEn: 'Time & Skill Bank', labelId: 'Bank Waktu & Keahlian' },
  { id: 'treasury', group: 'infra', labelEn: 'Community Treasury', labelId: 'Kas Komunitas' },
  { id: 'sovereignty', group: 'infra', labelEn: 'Food & Energy', labelId: 'Pangan & Energi' },
  { id: 'mesh', group: 'infra', labelEn: 'Offline Mesh', labelId: 'Jaringan Mesh' },
  { id: 'admin', group: 'governance', labelEn: 'Admin Console', labelId: 'Konsol Admin' },
];

export const GROUP_LABELS: Record<NavItem['group'], Record<Language, string>> = {
  overview: { id: 'Ikhtisar', en: 'Overview' },
  trust: { id: 'Lapisan Kepercayaan', en: 'Trust Layer' },
  economy: { id: 'Ekonomi Nyata', en: 'Real Economy' },
  infra: { id: 'Infrastruktur', en: 'Infrastructure' },
  governance: { id: 'Tata Kelola', en: 'Governance' },
};

export const TRUST_LEVEL_LABELS: Record<TrustBreakdown['levelKey'], Record<Language, string>> = {
  new: { id: 'Pionir Baru', en: 'New Pioneer' },
  trusted: { id: 'Pionir Terpercaya', en: 'Trusted Pioneer' },
  guardian: { id: 'Penjaga', en: 'Guardian' },
  elder: { id: 'Sesepuh Berdaulat', en: 'Sovereign Elder' },
};

export const SCAM_CATEGORY_LABELS: Record<string, Record<Language, string>> = {
  janji_hasil_tetap: { id: 'Janji Hasil Tetap', en: 'Fixed Return Promise' },
  minta_passphrase: { id: 'Minta Passphrase', en: 'Passphrase Phishing' },
  akun_palsu: { id: 'Akun Palsu / Tiruan', en: 'Impersonation / Fake Account' },
  penipuan_lainnya: { id: 'Penipuan Lainnya', en: 'Other Fraud' },
};

export const TX_STATUS_LABELS: Record<string, Record<Language, string>> = {
  settled: { id: 'Selesai', en: 'Settled' },
  pending: { id: 'Menunggu', en: 'Pending' },
  'offline-queued': { id: 'Antri Offline', en: 'Offline Queued' },
};

export const UI_COPY = {
  searchPlaceholder: {
    id: 'Cari Pionir, warung, kebutuhan, keahlian, proyek...',
    en: 'Search Pioneers, shops, needs, skills, projects...',
  },
  manifestoHeroTitle: {
    id: 'Mereka punya server. Kita punya kemanusiaan.',
    en: 'They have servers. We have humanity.',
  },
  manifestoHeroSub: {
    id: 'Server bisa disalin. Peradaban yang dibangun oleh Pionir terverifikasi, warung nyata, cadangan beras, panel surya, dan kepercayaan manusia tidak bisa disalin.',
    en: 'A server can be copied. A civilization built by verified Pioneers, real shops, rice reserves, solar grids, and human trust cannot.',
  },
  footerManifesto: {
    id: 'Dari sebuah brankas kecil, menjadi lapisan kepercayaan, menuju ekonomi rakyat.',
    en: 'From a small vault, to a trust layer, to a people\'s economy.',
  },
  offlineBanner: {
    id: 'MODE OFFLINE — Jaringan Mesh Aktif',
    en: 'OFFLINE MODE — Mesh Active',
  },
  offlineBannerSub: {
    id: 'Semua pembayaran Pi masuk antrian lokal dan akan disinkronkan saat internet kembali aktif.',
    en: 'All Pi payments are queued locally and will settle automatically when internet returns.',
  },
  syncNow: { id: 'Sinkron Sekarang', en: 'Sync Now' },
  syncing: { id: 'Menyinkronkan...', en: 'Syncing...' },
  walletTitle: { id: 'Dompet Berdaulat MIZAN', en: 'MIZAN Sovereign Wallet' },
  sendPi: { id: 'Kirim Pi', en: 'Send Pi' },
  receivePi: { id: 'Terima Pi', en: 'Receive Pi' },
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

export function tr(lang: Language, idText: string, enText: string) {
  return lang === 'id' ? idText : enText;
}
