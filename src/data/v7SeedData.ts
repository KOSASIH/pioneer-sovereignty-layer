import { FamilyMember, FeedbackEntry, ModerationDecision } from '../types';

export const SAFETY_GOLDEN_RULES = [
  {
    id: 'gr-1',
    titleId: 'Pi Core Team & MIZAN Tidak Pernah Meminta Passphrase',
    titleEn: 'Pi Core Team & MIZAN Never Ask for Your Passphrase',
    bodyId:
      'Simpan 24 kata passphrase hanya untuk diri sendiri. Siapa pun yang memintanya lewat chat, telepon, atau tautan web adalah penipu.',
    bodyEn:
      'Keep your 24-word passphrase strictly private. Anyone asking for it via chat, phone, or website is trying to steal your wallet.',
  },
  {
    id: 'gr-2',
    titleId: 'Tidak Ada Janji Keuntungan Tetap atau Pi Berlipat',
    titleEn: 'No Guaranteed Profit or Doubled Pi Promises',
    bodyId:
      'Hindari tawaran investasi, titip modal, atau bot yang menjanjikan hasil pasti. Ekonomi nyata tumbuh dari barang dan jasa nyata.',
    bodyEn:
      'Avoid investment schemes, deposit pools, or bots promising guaranteed returns. Real value comes from real goods and services.',
  },
  {
    id: 'gr-3',
    titleId: 'Cek Skor & Riwayat Sebelum Mengirim Pi',
    titleEn: 'Check Trust Score & History Before Transferring',
    bodyId:
      'Selalu periksa username penerima di menu Cek Sebelum Kirim. Jika statusnya Hati-hati atau Berbahaya, tunda transaksi.',
    bodyEn:
      'Always verify the recipient handle using Check Before You Send. Pause immediately if the verdict says Caution or Dangerous.',
  },
  {
    id: 'gr-4',
    titleId: 'Bertemu di Tempat Umum yang Aman untuk Transaksi Offline',
    titleEn: 'Meet in a Safe Public Place for Offline Trades',
    bodyId:
      'Saat tukar barang atau transaksi tunai offline, pilih tempat ramai seperti pasar desa, warung terdaftar, atau posko hub Guardian.',
    bodyEn:
      'For offline handoffs, choose a visible public spot such as a local market, registered shop, or hub Guardian post.',
  },
];

export const INITIAL_FAMILY_MEMBERS: FamilyMember[] = [
  {
    id: 'fam-1',
    username: '@ibu.aminah',
    name: 'Ibu Aminah',
    hub: 'Luragung',
    alertsCount: 0,
    addedAt: '2026-12-28',
  },
  {
    id: 'fam-2',
    username: '@ayah.hendri',
    name: 'Ayah Hendri',
    hub: 'Kuningan',
    alertsCount: 1,
    lastAlertId: 'Pesan mencurigakan "hadiah 500 Pi" terdeteksi & diabaikan.',
    lastAlertEn: 'Suspicious "500 Pi gift" message flagged and ignored.',
    addedAt: '2026-12-29',
  },
];

export const INITIAL_MODERATION_HISTORY: ModerationDecision[] = [
  {
    id: 'mod-hist-1',
    itemId: 'sr-seed-0',
    itemType: 'scam_report',
    title: 'Laporan @pi_bonus_kilat (janji_hasil_tetap)',
    decision: 'Approved',
    reason: 'Bukti tangkapan layar jelas menjanjikan hasil 2x lipat dalam 24 jam.',
    decidedBy: '@nisa.guardian',
    decidedAt: '2026-12-29 14:20',
  },
  {
    id: 'mod-hist-2',
    itemId: 'shop-seed-0',
    itemType: 'shop',
    title: 'Verifikasi Warung Berkah Luragung',
    decision: 'Approved',
    reason: 'Pemilik & lokasi terkonfirmasi langsung oleh Guardian hub Luragung.',
    decidedBy: '@nisa.guardian',
    decidedAt: '2026-12-29 11:05',
  },
];

export const INITIAL_FEEDBACK_ITEMS: FeedbackEntry[] = [
  {
    id: 'fb-1',
    kind: 'feature',
    message: 'Tambahkan Mode Lansia dengan tombol besar khusus untuk cek penipuan dan saldo.',
    status: 'Selesai',
    createdAt: '2026-12-29 16:40',
    version: 'PSL V7',
  },
  {
    id: 'fb-2',
    kind: 'bug',
    message: 'Perjelas status antrian sinkronisasi offline ketika sinyal kembali aktif.',
    status: 'Sedang Dikerjakan',
    createdAt: '2026-12-30 07:12',
    version: 'PSL V7',
  },
  {
    id: 'fb-3',
    kind: 'help',
    message: 'Panduan singkat cetak poster QR warung untuk pemilik warung baru.',
    status: 'Diterima',
    createdAt: '2026-12-30 08:55',
    version: 'PSL V7',
  },
];

export const MODERATION_REASONS = {
  Approved: [
    'Bukti lengkap & terverifikasi Guardian lokal',
    'Memenuhi aturan keamanan MIZAN (tanpa passphrase)',
    'Lokasi / identitas telah dikonfirmasi langsung',
  ],
  Rejected: [
    'Bukti belum cukup kuat untuk tindakan',
    'Laporan duplikat atau sudah ditangani',
    'Melanggar pedoman komunitas atau izin berbahaya',
  ],
  'Needs Info': [
    'Mohon lampirkan tangkapan layar percakapan lengkap',
    'Perlu konfirmasi ulang username atau nomor transaksi',
    'Menunggu verifikasi langsung dari Guardian hub setempat',
  ],
};
