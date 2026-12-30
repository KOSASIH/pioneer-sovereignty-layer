import {
  Language,
  OracleItem,
  Pioneer,
  ScamAnalysisResult,
  ScamCategory,
} from '../types';

export interface CreditEligibility {
  eligible: boolean;
  maxLimitPi: number;
  serviceFeePct: number;
  breakdown: { labelId: string; labelEn: string; valuePi: number }[];
  noteId: string;
  noteEn: string;
}

/**
 * Transparent mutual-aid credit formula — no black boxes, no profit promises.
 */
export function computeCreditLimit(pioneer: Pioneer): CreditEligibility {
  const trustBase = Math.max(0, Math.round((pioneer.trustScore - 50) * 1.1));
  const tradeBonus = Math.min(40, pioneer.tradesCompleted * 1);
  const vouchBonus = Math.min(25, pioneer.vouchedBy * 2);
  const penalty = pioneer.scamShieldStatus === 'Flagged' ? 100 : pioneer.scamReportsAgainst * 10;
  const rawLimit = Math.max(0, trustBase + tradeBonus + vouchBonus - penalty);
  const maxLimitPi = Math.min(120, rawLimit);
  const eligible = pioneer.trustScore >= 65 && pioneer.scamShieldStatus !== 'Flagged' && maxLimitPi >= 10;

  return {
    eligible,
    maxLimitPi: eligible ? maxLimitPi : 0,
    serviceFeePct: 0,
    breakdown: [
      { labelId: `Skor Kepercayaan (${pioneer.trustScore})`, labelEn: `Trust Score (${pioneer.trustScore})`, valuePi: trustBase },
      { labelId: `Transaksi Selesai (${pioneer.tradesCompleted})`, labelEn: `Trades Completed (${pioneer.tradesCompleted})`, valuePi: tradeBonus },
      { labelId: `Dukungan Warga (${pioneer.vouchedBy})`, labelEn: `Community Vouches (${pioneer.vouchedBy})`, valuePi: vouchBonus },
      { labelId: `Pengurang Sengketa/Laporan`, labelEn: `Dispute/Report Deduction`, valuePi: -penalty },
    ],
    noteId:
      'Kredit ini bersifat gotong royong tanpa janji bunga/keuntungan. Biaya layanan 0% (maksimal transparan). Keputusan akhir tetap oleh Guardian hub.',
    noteEn:
      'This credit is mutual aid with zero profit or interest promises. Service fee is explicitly 0%. Final approval is always by human hub Guardians.',
  };
}

export function evaluateOraclePrice(
  item: OracleItem,
  hub: string,
  pricePi: number
): {
  status: 'accepted' | 'quarantined';
  median: number;
  deviationPct: number;
  reasonId: string;
  reasonEn: string;
} {
  const hubEntry = item.hubPrices.find((h) => h.hub === hub) ?? item.hubPrices[0];
  const median = hubEntry.medianPi;
  const deviationPct = median > 0 ? Math.round(((pricePi - median) / median) * 100) : 0;
  const absDev = Math.abs(deviationPct);

  if (absDev > 35) {
    return {
      status: 'quarantined',
      median,
      deviationPct,
      reasonId: `Dikarantina MIZAN: menyimpang ${deviationPct > 0 ? '+' : ''}${deviationPct}% dari median pasar (${median.toFixed(2)} Pi). Harga ini tidak dimasukkan ke rata-rata.`,
      reasonEn: `Quarantined by MIZAN: ${deviationPct > 0 ? '+' : ''}${deviationPct}% from local median (${median.toFixed(2)} Pi). Excluded from fair average.`,
    };
  }

  return {
    status: 'accepted',
    median,
    deviationPct,
    reasonId: `Diterima: berada dalam rentang wajar (${deviationPct >= 0 ? '+' : ''}${deviationPct}% vs median ${median.toFixed(2)} Pi). Terima kasih menjaga kejujuran pasar!`,
    reasonEn: `Accepted: within fair market tolerance (${deviationPct >= 0 ? '+' : ''}${deviationPct}% vs ${median.toFixed(2)} Pi median). Thank you for honest reporting.`,
  };
}

export function analyzeScamMessage(message: string, _lang: Language): ScamAnalysisResult {
  const text = message.toLowerCase().trim();
  const reasonsId: string[] = [];
  const reasonsEn: string[] = [];
  let score = 0;
  let suggestedCategory: ScamCategory = 'penipuan_lainnya';

  const hasPassphrase =
    /passphrase|24\s*kata|24\s*word|seed\s*phrase|kata\s*sandi\s*dompet|recovery\s*phrase|frasa\s*pemulihan|mnemonic/.test(text);
  const hasProfitPromise =
    /janji|pasti\s*untung|dobel|double\s*pi|2x|3x|10x|profit|bunga\s*tetap|passive\s*income|guaranteed|fixed\s*return|cair\s*otomatis|auto\s*cair|investasi/.test(
      text
    );
  const hasImpersonation =
    /core\s*team|admin\s*resmi|official\s*pi|guardian\s*resmi|tim\s*kyc|verifikasi\s*dompet|akun\s*anda\s*dibekukan|account\s*suspended|claim\s*reward|hadiah/.test(
      text
    );
  const hasUrgency =
    /segera|sekarang\s*juga|buru|terbatas|hari\s*ini\s*saja|5\s*menit|urgent|immediately|expires|suspend|hangus/.test(
      text
    );
  const hasLink = /http|bit\.ly|t\.me|tinyurl|\.xyz|\.top|wa\.me/.test(text);

  if (hasPassphrase) {
    score += 75;
    suggestedCategory = 'minta_passphrase';
    reasonsId.push('Meminta passphrase / 24 kata pemulihan. Tidak ada pihak resmi yang pernah meminta ini.');
    reasonsEn.push('Requests passphrase / 24 recovery words. No legitimate party ever asks for this.');
  }
  if (hasProfitPromise) {
    score += 45;
    if (suggestedCategory === 'penipuan_lainnya') suggestedCategory = 'janji_hasil_tetap';
    reasonsId.push('Menjanjikan hasil tetap, Pi berlipat, atau keuntungan pasti — pola umum penipuan investasi.');
    reasonsEn.push('Promises fixed returns, doubled Pi, or guaranteed profits — classic scam pattern.');
  }
  if (hasImpersonation) {
    score += 30;
    if (suggestedCategory === 'penipuan_lainnya') suggestedCategory = 'akun_palsu';
    reasonsId.push('Mengaku tim resmi / admin / ancaman blokir akun untuk membangun rasa percaya palsu.');
    reasonsEn.push('Claims to be official team/admin or threatens account suspension to build false authority.');
  }
  if (hasUrgency) {
    score += 18;
    reasonsId.push('Mendorong keputusan terburu-buru ("segera", "hangus hari ini") agar korban tidak sempat bertanya.');
    reasonsEn.push('Applies urgency pressure ("immediately", "expires today") to prevent verification.');
  }
  if (hasLink) {
    score += 15;
    reasonsId.push('Mengandung tautan eksternal yang perlu diperiksa terlebih dahulu sebelum diklik.');
    reasonsEn.push('Contains an external link that should never be opened without verification.');
  }

  const handleMatch = message.match(/@[a-zA-Z0-9_]{3,24}/);
  const detectedHandle = handleMatch ? handleMatch[0] : undefined;

  score = Math.min(100, score);

  if (score >= 60) {
    return {
      level: 'Penipuan',
      score,
      suggestedCategory,
      detectedHandle,
      summaryId: 'Risiko tinggi penipuan. Jangan membalas, jangan klik tautan, dan jangan pernah membagikan passphrase.',
      summaryEn: 'High scam risk. Do not reply, do not open links, and never share your passphrase.',
      reasonsId,
      reasonsEn,
    };
  }
  if (score >= 25) {
    return {
      level: 'Waspada',
      score,
      suggestedCategory,
      detectedHandle,
      summaryId: 'Ada sinyal mencurigakan. Konfirmasi dulu dengan Guardian hub sebelum bertindak.',
      summaryEn: 'Suspicious signals detected. Check with a hub Guardian before taking any action.',
      reasonsId,
      reasonsEn,
    };
  }

  return {
    level: 'Aman',
    score,
    suggestedCategory,
    detectedHandle,
    summaryId: 'Tidak ditemukan pola phishing passphrase atau janji keuntungan palsu yang jelas. Tetap waspada dan cek skor MIZAN lawan transaksi.',
    summaryEn: 'No obvious passphrase phishing or fake profit promise found. Still stay cautious and verify MIZAN trust scores.',
    reasonsId: ['Tidak ada permintaan 24 kata passphrase.', 'Tidak ada janji hasil tetap atau tekanan ekstrem.'],
    reasonsEn: ['No request for 24-word passphrase.', 'No fixed-return promise or extreme urgency pressure.'],
  };
}

export function answerGuardianQuestion(
  question: string,
  ctx: { lang: Language; oracleItems: OracleItem[]; userTrust: number; userHub: string }
): { text: string; reasoning: string; relatedModule?: 'oracle' | 'credit' | 'logistics' | 'academy' | 'health' | 'vault' | 'mesh' } {
  const q = question.toLowerCase();
  const reminder =
    ctx.lang === 'id'
      ? ' Pengingat keamanan: jangan pernah membagikan 24 kata passphrase kepada siapa pun.'
      : ' Safety reminder: never share your 24-word passphrase with anyone.';

  // Price check against live oracle items
  const matchedOracle = ctx.oracleItems.find(
    (item) =>
      q.includes(item.id) ||
      q.includes(item.nameId.toLowerCase().split(' ')[0]) ||
      q.includes(item.nameEn.toLowerCase().split(' ')[0])
  );
  if (matchedOracle || /harga|price|oracle/.test(q)) {
    const item = matchedOracle ?? ctx.oracleItems[0];
    const hubInfo = item.hubPrices.find((h) => h.hub === ctx.userHub) ?? item.hubPrices[0];
    const text =
      ctx.lang === 'id'
        ? `Menurut Oracle Harga Wajar, harga ${item.nameId} di ${hubInfo.hub} hari ini berkisar ${hubInfo.minPi.toFixed(2)}–${hubInfo.maxPi.toFixed(2)} Pi/${item.unit} (berdasarkan ${hubInfo.sourceCount} warung, kepercayaan: ${hubInfo.confidence}). Anda tetap bebas menentukan kesepakatan akhir.`
        : `According to the Fair Price Oracle, ${item.nameEn} in ${hubInfo.hub} today ranges ${hubInfo.minPi.toFixed(2)}–${hubInfo.maxPi.toFixed(2)} Pi/${item.unit} (based on ${hubInfo.sourceCount} shops, confidence: ${hubInfo.confidence}). Humans always decide the final trade.`;
    return {
      text: text + reminder,
      reasoning:
        ctx.lang === 'id'
          ? 'Diambil langsung dari median laporan warung lokal (outlier >35% dikarantina).'
          : 'Computed directly from local shop reports (outliers >35% quarantined).',
      relatedModule: 'oracle',
    };
  }

  if (/kredit|pinjam|credit|loan|modal/.test(q)) {
    return {
      text:
        (ctx.lang === 'id'
          ? `Skor MIZAN Anda saat ini ${ctx.userTrust}. Di Kredit Kepercayaan, batas bantu modal dihitung transparan dari skor kepercayaan, transaksi nyata, dan dukungan warga—tanpa bunga atau janji untung.`
          : `Your MIZAN score is currently ${ctx.userTrust}. In Trust Credit, your mutual-aid limit is calculated openly from trust score, real trades, and community vouches—with zero profit promises.`) +
        reminder,
      reasoning:
        ctx.lang === 'id'
          ? 'Menggunakan rumus terbuka berbasis komunitas, diawasi Guardian manusia.'
          : 'Uses an open community formula reviewed by human Guardians.',
      relatedModule: 'credit',
    };
  }

  if (/kirim|antar|logistik|kurir|delivery|route/.test(q)) {
    return {
      text:
        (ctx.lang === 'id'
          ? 'Gunakan Logistik Gotong Royong untuk menitipkan barang ke kurir warga di rute seperti Luragung–Kuningan atau Cirebon–Jakarta. Pi baru dilepas setelah penerima mengonfirmasi.'
          : 'Use Mutual Logistics to send cargo with verified community couriers on routes like Luragung–Kuningan or Cirebon–Jakarta. Pi is released only after receiver confirmation.') +
        reminder,
      reasoning:
        ctx.lang === 'id'
          ? 'Tahapan transparan: Requested -> Picked Up -> On Route -> Delivered -> Confirmed.'
          : 'Transparent stages: Requested -> Picked Up -> On Route -> Delivered -> Confirmed.',
      relatedModule: 'logistics',
    };
  }

  if (/sakit|obat|darah|rumah sakit|health|blood|hospital/.test(q)) {
    return {
      text:
        (ctx.lang === 'id'
          ? 'Untuk kebutuhan medis darurat, buka Gotong Royong Kesehatan. Alamat lengkap dijaga privat (hanya hub yang ditampilkan). Catatan: modul ini hanya logistik saling bantu, bukan diagnosis medis.'
          : 'For urgent medical needs, open Health Mutual Aid. Exact addresses stay private (hub-only display). Note: this module is mutual-aid logistics only, never medical diagnosis.') +
        reminder,
      reasoning:
        ctx.lang === 'id'
          ? 'Kebutuhan kesehatan otomatis diprioritaskan saat Mode Darurat aktif.'
          : 'Health needs are automatically pinned to the top during Emergency Mode.',
      relatedModule: 'health',
    };
  }

  if (/offline|mesh|sinyal|internet/.test(q)) {
    return {
      text:
        (ctx.lang === 'id'
          ? 'Saat internet mati, PSL tetap mencatat pembayaran dan konfirmasi pengiriman dengan status offline-queued. Begitu sinyal kembali, tekan Sinkron Sekarang.'
          : 'When internet drops, PSL records payments and delivery confirmations as offline-queued. Once connectivity returns, tap Sync Now.') +
        reminder,
      reasoning:
        ctx.lang === 'id'
          ? 'Jaringan mesh lokal menjaga aktivitas ekonomi kampung tetap hidup.'
          : 'Local mesh queuing keeps village commerce alive during outages.',
      relatedModule: 'mesh',
    };
  }

  if (/belajar|akademi|academy|quiz|scam/.test(q)) {
    return {
      text:
        (ctx.lang === 'id'
          ? 'Akademi Berdaulat menyediakan 6 jalur belajar singkat (3–5 menit), termasuk Keamanan Pi & Anti-Scam yang memberi lencana paspor dan poin kepercayaan.'
          : 'Sovereign Academy offers 6 short tracks (3–5 min), including Pi Security & Anti-Scam which grants a passport badge and small trust boost.') +
        reminder,
      reasoning:
        ctx.lang === 'id'
          ? 'Edukasi singkat membantu warga mencegah penipuan sebelum terjadi.'
          : 'Short practical lessons prevent fraud before it happens.',
      relatedModule: 'academy',
    };
  }

  return {
    text:
      (ctx.lang === 'id'
        ? `Halo tetangga di ${ctx.userHub}! Saya Guardian AI pendamping PSL. Anda bisa menanyakan harga beras/minyak hari ini, cara kerja skor MIZAN (${ctx.userTrust}), kredit gotong royong, logistik warga, atau menempelkan pesan mencurigakan di tab Cek Penipuan. Keputusan akhir selalu di tangan manusia.`
        : `Hello neighbor in ${ctx.userHub}! I am your PSL AI Guardian companion. Ask me about today's fair prices, how MIZAN trust (${ctx.userTrust}) works, mutual-aid credit, community logistics, or paste any suspicious message in the Scam Checker tab. Humans always decide.`) +
      reminder,
    reasoning:
      ctx.lang === 'id'
        ? 'Asisten AI lokal bersifat menjelaskan dan dapat selalu diabaikan.'
        : 'Local AI guidance is transparent, advisory-only, and can always be ignored.',
    relatedModule: 'vault',
  };
}
