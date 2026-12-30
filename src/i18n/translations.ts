import { Language, ModuleId } from '../types';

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
  overview: { en: 'Overview', id: 'Ikhtisar' },
  trust: { en: 'Trust Layer', id: 'Lapisan Kepercayaan' },
  economy: { en: 'Real Economy', id: 'Ekonomi Nyata' },
  infra: { en: 'Infrastructure', id: 'Infrastruktur' },
  governance: { en: 'Governance', id: 'Tata Kelola' },
};

export const UI_COPY = {
  searchPlaceholder: { en: 'Search Pioneers, shops, needs, skills...', id: 'Cari Pionir, warung, kebutuhan, keahlian...' },
  manifestoHeroTitle: { en: 'They have servers. We have humanity.', id: 'Mereka punya server. Kita punya kemanusiaan.' },
  manifestoHeroSub: {
    en: 'A server can be copied. A civilization built by verified Pioneers, real shops, rice reserves, solar grids, and human trust cannot.',
    id: 'Server bisa disalin. Peradaban yang dibangun oleh Pionir terverifikasi, warung nyata, cadangan beras, panel surya, dan kepercayaan manusia tidak bisa disalin.',
  },
  footerManifesto: {
    en: 'From a small vault, to a trust layer, to a people\'s economy.',
    id: 'Dari sebuah brankas kecil, menjadi lapisan kepercayaan, menuju ekonomi rakyat.',
  },
  wallet: { en: 'Wallet', id: 'Dompet' },
  sendPi: { en: 'Send Pi', id: 'Kirim Pi' },
  receivePi: { en: 'Receive Pi', id: 'Terima Pi' },
  balance: { en: 'Available Balance', id: 'Saldo Tersedia' },
  internetOnline: { en: 'Internet: ON', id: 'Internet: AKTIF' },
  internetOffline: { en: 'Internet: OFF', id: 'Internet: MATI' },
  syncQueue: { en: 'Sync & Settle', id: 'Sinkron & Selesaikan' },
  treasuryQuote: { en: 'The bank is the people themselves.', id: 'Banknya adalah rakyat itu sendiri.' },
  passportQuote: {
    en: 'Trusted because of track record, not documents.',
    id: 'Dipercaya karena rekam jejak, bukan dokumen.',
  },
};

export const SCAM_CATEGORY_LABELS: Record<string, { en: string; id: string }> = {
  janji_hasil_tetap: { en: 'Fixed Return Promise', id: 'Janji Hasil Tetap' },
  minta_passphrase: { en: 'Passphrase Phishing', id: 'Minta Passphrase' },
  akun_palsu: { en: 'Impersonation / Fake Account', id: 'Akun Palsu' },
  penipuan_lainnya: { en: 'Other Fraud', id: 'Penipuan Lainnya' },
};
