import { Bot, Check, CheckCircle2, Copy, Plus, QrCode, Send, Share2, ShieldAlert, ShoppingBag } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePSL } from '../context/PSLContext';
import { tr } from '../i18n/translations';
import { buildPaymentUri } from '../services/sanitize';

function ShopQRVisual({ seed }: { seed: string }) {
  const size = 11;
  const cells = useMemo(() => {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Array.from({ length: size * size }, (_, idx) => {
      const r = Math.floor(idx / size);
      const c = idx % size;
      const inFinder =
        (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
      if (inFinder) {
        return !(r === 1 && c === 1) && !(r === 1 && c === size - 2) && !(r === size - 2 && c === 1);
      }
      return Math.abs(Math.sin(h * 0.00013 + r * 17.3 + c * 31.7)) > 0.44;
    });
  }, [seed]);

  return (
    <div className="inline-block rounded-xl border border-amber-500/35 bg-[#040710] p-3">
      <div
        className="grid gap-[3px]"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`, width: 138, height: 138 }}
      >
        {cells.map((filled, idx) => (
          <div
            key={idx}
            className={`rounded-[2px] ${
              filled
                ? idx % 5 === 0
                  ? 'bg-amber-400'
                  : 'bg-violet-300'
                : 'bg-slate-900/75'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

interface ChatMsg {
  id: string;
  sender: 'customer' | 'agent';
  text: string;
  time: string;
  action?: { productId: string; label: string; qty: number; pricePi: number };
}

export function ShopAIAgent() {
  const {
    shopProducts,
    shopCredits,
    shopSalesChart,
    payShopPurchase,
    restockProduct,
    settleShopCredit,
    walletBalance,
    meshOnline,
    language,
    highlightTarget,
    userRole,
    inFlightPayment,
    openScamReportFor,
    oracleItems,
    stockPlan,
    toggleStockPlanStatus,
    removeStockPlanItem,
    pushToast,
  } = usePSL();

  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [qrAmount, setQrAmount] = useState('5');
  const [qrNote, setQrNote] = useState('beras');
  const [copiedUri, setCopiedUri] = useState(false);

  const paymentUri = useMemo(
    () => buildPaymentUri('warung.berkah', Number(qrAmount) || 0, qrNote),
    [qrAmount, qrNote]
  );

  const handleCopyUri = async () => {
    try {
      await navigator.clipboard.writeText(paymentUri);
      setCopiedUri(true);
      pushToast(tr(language, 'URI pembayaran disalin', 'Payment URI copied'), paymentUri, 'emerald');
      window.setTimeout(() => setCopiedUri(false), 1600);
    } catch {
      // ignore
    }
  };

  const handleShareCaption = async () => {
    const caption = tr(
      language,
      `Bayar ${qrAmount || 0} Pi ke Warung Berkah (@warung.berkah) untuk ${qrNote || 'belanja'}. Tempel di Dompet PSL: ${paymentUri}`,
      `Pay ${qrAmount || 0} Pi to Warung Berkah (@warung.berkah) for ${qrNote || 'purchase'}. Paste in PSL Wallet: ${paymentUri}`
    );
    try {
      await navigator.clipboard.writeText(caption);
      pushToast(tr(language, 'Caption siap dibagikan', 'Share caption copied'), '@warung.berkah', 'cyan');
    } catch {
      // ignore
    }
  };
  const [messages, setMessages] = useState<ChatMsg[]>(() => [
    {
      id: 'm-1',
      sender: 'agent',
      text: tr(
        language,
        'Halo! Saya asisten AI Warung Berkah. Stok beras, minyak, telur, dan catatan kasbon tersambung langsung ke dompet Pi Anda.',
        'Hello! I am the Warung Berkah AI agent. Rice stock, oil, eggs, and credit tabs are synced directly to your Pi wallet.'
      ),
      time: new Date().toTimeString().slice(0, 5),
    },
  ]);

  const totalPiSales = useMemo(() => shopSalesChart.reduce((s, p) => s + p.piSales, 0), [shopSalesChart]);
  const totalCashSales = useMemo(() => shopSalesChart.reduce((s, p) => s + p.cashEquivalentPi, 0), [shopSalesChart]);
  const ratioData = [
    { name: 'Pi', value: Number(totalPiSales.toFixed(1)), color: '#8B5CF6' },
    { name: 'Tunai / Cash', value: Number(totalCashSales.toFixed(1)), color: '#F59E0B' },
  ];

  const generateReply = (userText: string): ChatMsg => {
    const q = userText.toLowerCase();
    const now = new Date().toTimeString().slice(0, 5);
    const rice = shopProducts[0];
    const oil = shopProducts[1];

    // Check numeric negotiation offer e.g. "nego 2.0" or "tawar 1.9"
    const numMatch = userText.match(/(\d+(?:[.,]\d+)?)/);
    const offeredVal = numMatch ? Number(numMatch[1].replace(',', '.')) : null;

    if (q.includes('utang') || q.includes('kasbon') || q.includes('debt') || q.includes('credit')) {
      const open = shopCredits.filter((c) => c.status === 'Active');
      const total = open.reduce((s, c) => s + c.amountPi, 0);
      return {
        id: `a-${Date.now()}`,
        sender: 'agent',
        time: now,
        text: tr(
          language,
          open.length > 0
            ? `Catatan kasbon aktif: ${open.map((c) => `${c.customerName} (${c.amountPi.toFixed(2)} Pi)`).join(', ')}. Total: ${total.toFixed(2)} Pi.`
            : 'Tidak ada kasbon aktif saat ini. Semua catatan lunas!',
          open.length > 0
            ? `Active credit tabs: ${open.map((c) => `${c.customerName} (${c.amountPi.toFixed(2)} Pi)`).join(', ')}. Total: ${total.toFixed(2)} Pi.`
            : 'No active credit tabs right now. Everything is settled!'
        ),
      };
    }

    if (q.includes('nego') || q.includes('tawar') || q.includes('offer') || q.includes('discount') || q.includes('kurang')) {
      const riceOracle = oracleItems.find((o) => o.id === 'beras');
      const luragungHub = riceOracle?.hubPrices.find((h) => h.hub === 'Luragung') ?? riceOracle?.hubPrices[0];
      const oracleHintId = luragungHub
        ? ` Menurut Oracle Harga Wajar: harga wajar beras di ${luragungHub.hub} hari ini ${luragungHub.minPi.toFixed(2)}–${luragungHub.maxPi.toFixed(2)} Pi/kg berdasarkan ${luragungHub.sourceCount} warung.`
        : '';
      const oracleHintEn = luragungHub
        ? ` Per Fair Price Oracle: fair rice range in ${luragungHub.hub} today is ${luragungHub.minPi.toFixed(2)}–${luragungHub.maxPi.toFixed(2)} Pi/kg from ${luragungHub.sourceCount} shops.`
        : '';
      const candidate = offeredVal && offeredVal > 0 && offeredVal < rice.pricePi ? offeredVal : rice.minPricePi;
      if (candidate < rice.minPricePi) {
        return {
          id: `a-${Date.now()}`,
          sender: 'agent',
          time: now,
          text: tr(
            language,
            `Maaf, penawaran ${candidate.toFixed(2)} Pi di bawah batas modal Warung Berkah (${rice.minPricePi.toFixed(2)} Pi).${oracleHintId} Harga terbaik saya untuk pembayaran Pi langsung adalah ${rice.minPricePi.toFixed(2)} Pi. Anda tetap bebas memutuskan.`,
            `Sorry, ${candidate.toFixed(2)} Pi is below our cost floor (${rice.minPricePi.toFixed(2)} Pi).${oracleHintEn} My best direct-Pi counter-offer is ${rice.minPricePi.toFixed(2)} Pi. Humans always decide.`
          ),
          action: {
            productId: rice.id,
            qty: 1,
            pricePi: rice.minPricePi,
            label: tr(language, `Bayar ${rice.minPricePi.toFixed(2)} Pi via Dompet`, `Pay ${rice.minPricePi.toFixed(2)} Pi via Wallet`),
          },
        };
      }
      return {
        id: `a-${Date.now()}`,
        sender: 'agent',
        time: now,
        text: tr(
          language,
          `Setuju! Untuk Beras Pandan Wangi 5kg (stok ${rice.stock} ${rice.unit}), kita sepakat di ${candidate.toFixed(2)} Pi. ${meshOnline ? 'Akan langsung selesai.' : 'Mode offline aktif — akan masuk antrian mesh.'}`,
          `Deal! For Pandan Wangi Rice 5kg (${rice.stock} ${rice.unit} left), we agree on ${candidate.toFixed(2)} Pi. ${meshOnline ? 'Settling immediately.' : 'Offline mode active — will queue on mesh.'}`
        ),
        action: {
          productId: rice.id,
          qty: 1,
          pricePi: candidate,
          label: tr(language, `Bayar ${candidate.toFixed(2)} Pi via Dompet`, `Pay ${candidate.toFixed(2)} Pi via Wallet`),
        },
      };
    }

    if (q.includes('bayar') || q.includes('pay') || q.includes('beli') || q.includes('buy')) {
      const target = q.includes('minyak') || q.includes('oil') ? oil : rice;
      return {
        id: `a-${Date.now()}`,
        sender: 'agent',
        time: now,
        text: tr(
          language,
          `Siap! Saldo dompet Anda saat ini ${walletBalance.toFixed(2)} Pi. Klik tombol di bawah untuk membayar 1x ${target.nameId} (${target.pricePi.toFixed(2)} Pi).`,
          `Ready! Your wallet balance is ${walletBalance.toFixed(2)} Pi. Tap below to pay for 1x ${target.name} (${target.pricePi.toFixed(2)} Pi).`
        ),
        action: {
          productId: target.id,
          qty: 1,
          pricePi: target.pricePi,
          label: tr(language, `Konfirmasi Bayar ${target.pricePi.toFixed(2)} Pi`, `Confirm Pay ${target.pricePi.toFixed(2)} Pi`),
        },
      };
    }

    if (q.includes('stok') || q.includes('stock') || q.includes('beras') || q.includes('rice')) {
      const low = shopProducts.filter((p) => p.stock <= p.reorderLevel);
      return {
        id: `a-${Date.now()}`,
        sender: 'agent',
        time: now,
        text: tr(
          language,
          `Stok Beras Pandan Wangi 5kg: ${rice.stock} ${rice.unit} (harga ${rice.pricePi.toFixed(2)} Pi, lantai nego ${rice.minPricePi.toFixed(2)} Pi). Barang menipis: ${low.map((i) => `${i.nameId} (${i.stock})`).join(', ') || 'tidak ada'}.`,
          `Pandan Wangi Rice 5kg stock: ${rice.stock} ${rice.unit} (${rice.pricePi.toFixed(2)} Pi, floor ${rice.minPricePi.toFixed(2)} Pi). Low items: ${low.map((i) => `${i.name} (${i.stock})`).join(', ') || 'none'}.`
        ),
        action: {
          productId: rice.id,
          qty: 1,
          pricePi: rice.pricePi,
          label: tr(language, `Beli 1x Beras (${rice.pricePi.toFixed(2)} Pi)`, `Buy 1x Rice (${rice.pricePi.toFixed(2)} Pi)`),
        },
      };
    }

    return {
      id: `a-${Date.now()}`,
      sender: 'agent',
      time: now,
      text: tr(
        language,
        'Saya bisa cek stok asli, negosiasi harga dengan batas modal, cek utang/kasbon, dan memproses pembayaran Pi langsung dari dompet Anda.',
        'I check real inventory, counter-offer above our cost floor, track credit tabs, and settle Pi payments directly from your wallet.'
      ),
    };
  };

  const sendPrompt = (text: string) => {
    if (!text.trim() || typing) return;
    const now = new Date().toTimeString().slice(0, 5);
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, sender: 'customer', text: text.trim(), time: now }]);
    setInput('');
    setTyping(true);
    window.setTimeout(() => {
      const reply = generateReply(text);
      setMessages((prev) => [...prev, reply]);
      setTyping(false);
    }, 520);
  };

  const quickChips =
    language === 'id'
      ? ['Cek stok beras', 'Nego harga 1.9 Pi', 'Bayar pakai Pi', 'Lihat utang saya']
      : ['Check rice stock', 'Offer 1.9 Pi', 'Pay with Pi', 'Show my credit tabs'];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.2em] text-violet-300">
            WARUNG BERKAH · LURAGUNG
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-wide text-slate-50">
            {tr(language, 'Agen AI untuk Setiap Warung', 'AI Agent for Every Shop')}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono-tabular text-slate-400">
          {userRole === 'shop_owner' && (
            <span className="rounded-md border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
              {tr(language, 'MODE PEMILIK WARUNG', 'SHOP OWNER MODE')}
            </span>
          )}
          <span>
            Pi Share:{' '}
            <span className="text-violet-300">
              {Math.round((totalPiSales / Math.max(1, totalPiSales + totalCashSales)) * 100)}%
            </span>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {tr(language, 'Saldo Anda', 'Your Balance')}:{' '}
            <span className="text-amber-300">{walletBalance.toFixed(2)} Pi</span>
          </span>
          <button
            onClick={() => openScamReportFor('@warung.berkah')}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-rose-500/35 bg-rose-500/10 px-2.5 text-[11px] text-rose-200 hover:bg-rose-500/20"
          >
            <ShieldAlert className="h-3 w-3 text-rose-400" />
            {tr(language, 'Laporkan', 'Report Scam')}
          </button>
        </div>
      </div>

      {/* Terima Pi QR Payment Request Panel */}
      <div className="psl-panel rounded-2xl border border-amber-500/25 bg-gradient-to-br from-amber-500/8 via-[#070B18] to-violet-500/8 p-6">
        <div className="grid gap-6 md:grid-cols-12 md:items-center">
          <div className="flex justify-center md:col-span-3">
            <ShopQRVisual seed={paymentUri} />
          </div>
          <div className="space-y-3 md:col-span-9">
            <div className="flex items-center gap-2">
              <QrCode className="h-4 w-4 text-amber-400" />
              <h2 className="font-display text-lg font-medium text-slate-100">
                {tr(language, 'Terima Pi — Kode QR Pembayaran', 'Receive Pi — QR Payment Request')}
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              {tr(
                language,
                'Bagikan URI ini ke pembeli. Pembeli cukup menempel di Dompet PSL untuk mengisi penerima, nominal, dan catatan otomatis.',
                'Share this URI with customers. Pasting it inside the PSL Wallet pre-fills recipient, amount, and note automatically.'
              )}
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] text-slate-400">
                  {tr(language, 'Nominal (Pi)', 'Amount (Pi)')}
                </label>
                <input
                  type="number"
                  min="0.1"
                  step="0.5"
                  value={qrAmount}
                  onChange={(e) => setQrAmount(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-[#050812] px-3 py-2 font-mono-tabular text-sm text-amber-200 outline-none focus:border-amber-500/50"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] text-slate-400">
                  {tr(language, 'Catatan Barang', 'Order Note')}
                </label>
                <input
                  value={qrNote}
                  onChange={(e) => setQrNote(e.target.value)}
                  placeholder="beras"
                  className="w-full rounded-lg border border-slate-800 bg-[#050812] px-3 py-2 text-sm text-slate-100 outline-none focus:border-violet-500/50"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <code className="max-w-full truncate rounded-lg border border-slate-800 bg-[#040710] px-3 py-2 font-mono-tabular text-[11px] text-cyan-300">
                {paymentUri}
              </code>
              <button
                onClick={handleCopyUri}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 px-3 text-xs font-medium text-amber-200 hover:bg-amber-500/30"
              >
                {copiedUri ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {tr(language, 'Salin URI', 'Copy URI')}
              </button>
              <button
                onClick={handleShareCaption}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-3 text-xs text-slate-200 hover:border-cyan-400/50"
              >
                <Share2 className="h-3.5 w-3.5 text-cyan-300" />
                {tr(language, 'Salin Caption', 'Copy Caption')}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* AI Chat */}
        <div className="psl-panel-violet flex flex-col rounded-2xl p-6 lg:col-span-6">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2.5">
              <Bot className="h-4 w-4 text-violet-300" />
              <h2 className="font-display text-lg font-medium text-slate-100">
                {tr(language, 'Negosiasi AI Warung Berkah', 'Shopkeeper AI Negotiation')}
              </h2>
            </div>
            <span className="font-mono-tabular text-[11px] text-cyan-300">
              {language.toUpperCase()}
            </span>
          </div>

          <div className="my-4 h-72 space-y-3 overflow-y-auto pr-1">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.sender === 'customer' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[88%] rounded-xl px-4 py-2.5 text-sm ${
                    m.sender === 'customer'
                      ? 'border border-violet-500/35 bg-violet-600/30 text-slate-100'
                      : 'border border-slate-800 bg-slate-900/90 text-slate-200'
                  }`}
                >
                  <p className="leading-relaxed">{m.text}</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-tabular text-[10px] text-slate-500">{m.time}</span>
                    {m.action && (
                      <button
                        disabled={inFlightPayment}
                        onClick={() => payShopPurchase(m.action!.productId, m.action!.qty, m.action!.pricePi, true)}
                        className="rounded-md bg-emerald-600 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
                      >
                        {m.action.label}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-2.5 text-xs font-mono-tabular text-cyan-300">
                  {tr(language, 'Agen sedang mengecek stok & harga...', 'Agent checking inventory & floor price...')}
                </div>
              </div>
            )}
          </div>

          <div className="mb-3 flex flex-wrap gap-1.5">
            {quickChips.map((chip) => (
              <button
                key={chip}
                onClick={() => sendPrompt(chip)}
                className="min-h-[32px] rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1 text-[11px] text-slate-300 transition-colors hover:border-violet-400/40 hover:text-white"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(input);
            }}
            className="flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={tr(language, 'Tanya stok atau ajukan tawaran Pi...', 'Ask stock or offer a Pi price...')}
              className="flex-1 rounded-lg border border-slate-800 bg-[#050812] px-3 py-2 text-sm text-slate-100 outline-none focus:border-violet-500/60"
            />
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-violet-600 px-4 text-sm font-medium text-white hover:bg-violet-500"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Charts */}
        <div className="flex flex-col gap-6 lg:col-span-6">
          <div className="psl-panel rounded-2xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-medium text-slate-100">
                {tr(language, 'Penjualan Harian (Pi vs Tunai)', 'Daily Sales (Pi vs Cash)')}
              </h2>
              <span className="font-mono-tabular text-xs text-emerald-400">Live</span>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={shopSalesChart}>
                  <CartesianGrid stroke="rgba(148,163,184,0.08)" strokeDasharray="3 3" />
                  <XAxis dataKey="day" stroke="#64748B" fontSize={12} />
                  <YAxis stroke="#64748B" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#080D1B',
                      border: '1px solid rgba(139,92,246,0.35)',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="piSales" name="Pi" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="cashEquivalentPi" name="Cash eq." fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="psl-panel rounded-2xl p-6">
            <div className="grid items-center gap-4 sm:grid-cols-2">
              <div className="h-36 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={ratioData} dataKey="value" innerRadius={38} outerRadius={58} paddingAngle={4}>
                      {ratioData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#080D1B',
                        border: '1px solid rgba(148,163,184,0.2)',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3">
                <p className="font-display text-base font-medium text-slate-100">
                  {tr(language, 'Rasio Pembayaran', 'Payment Ratio')}
                </p>
                <div className="space-y-1.5 text-xs font-mono-tabular">
                  <div className="flex justify-between">
                    <span className="text-violet-300">Pi</span>
                    <span className="text-slate-100">{totalPiSales.toFixed(1)} Pi</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-300">{tr(language, 'Tunai (setara Pi)', 'Cash (Pi eq.)')}</span>
                    <span className="text-slate-100">{totalCashSales.toFixed(1)} Pi</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Inventory + Credit */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="psl-panel rounded-2xl p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h3 className="font-display text-lg font-medium text-slate-100">
              {tr(language, 'Inventaris Langsung', 'Live Inventory Ledger')}
            </h3>
            <span className="font-mono-tabular text-xs text-slate-400">
              {shopProducts.length} SKU
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 text-xs text-slate-400">
                <tr>
                  <th className="pb-2.5 font-medium">{tr(language, 'Barang', 'Item')}</th>
                  <th className="pb-2.5 text-right font-medium">{tr(language, 'Stok', 'Stock')}</th>
                  <th className="pb-2.5 text-right font-medium">{tr(language, 'Harga', 'Price')}</th>
                  <th className="pb-2.5 text-right font-medium">{tr(language, 'Aksi', 'Actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {shopProducts.map((p) => {
                  const low = p.stock <= p.reorderLevel;
                  const highlighted = highlightTarget?.module === 'shop-ai' && highlightTarget.id === p.id;
                  return (
                    <tr key={p.id} className={highlighted ? 'bg-amber-500/15' : 'hover:bg-slate-900/40'}>
                      <td className="py-3 pr-3">
                        <p className="font-medium text-slate-100">
                          {language === 'id' ? p.nameId : p.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {tr(language, 'Terjual hari ini', 'Sold today')}: {p.soldToday} · Floor {p.minPricePi} Pi
                        </p>
                      </td>
                      <td className={`py-3 text-right font-mono-tabular ${low ? 'text-amber-300' : 'text-slate-200'}`}>
                        {p.stock} {p.unit}
                      </td>
                      <td className="py-3 text-right font-mono-tabular text-violet-300">
                        {p.pricePi.toFixed(2)} Pi
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            disabled={inFlightPayment}
                            onClick={() => payShopPurchase(p.id, 1, p.pricePi, true)}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-md bg-violet-600/85 px-2.5 text-xs text-white hover:bg-violet-500 disabled:opacity-50"
                          >
                            <ShoppingBag className="h-3 w-3" />
                            {tr(language, 'Bayar', 'Buy')}
                          </button>
                          <button
                            onClick={() => restockProduct(p.id, 10)}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-slate-700 px-2 text-xs text-slate-300 hover:border-cyan-400/50"
                          >
                            <Plus className="h-3 w-3" />
                            10
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="psl-panel rounded-2xl p-6 lg:col-span-5">
          <div className="mb-4 border-b border-slate-800/80 pb-3">
            <h3 className="font-display text-lg font-medium text-slate-100">
              {tr(language, 'Buku Kasbon / Utang', 'Trust Credit / Kasbon Book')}
            </h3>
          </div>
          <div className="divide-y divide-slate-800/60">
            {shopCredits.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-3 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-100">{c.customerName}</p>
                  <p className="truncate text-xs text-slate-400">
                    {c.note} · {tr(language, 'Jatuh tempo', 'Due')} {c.dueDate}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-mono-tabular text-sm font-medium text-amber-300">
                    {c.amountPi.toFixed(2)} Pi
                  </p>
                  {c.status === 'Active' ? (
                    <button
                      onClick={() => settleShopCredit(c.id)}
                      className="mt-1 text-xs text-cyan-300 hover:text-cyan-200"
                    >
                      {tr(language, 'Lunasi', 'Settle')}
                    </button>
                  ) : (
                    <span className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" />
                      {tr(language, 'Lunas', 'Settled')}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* V5 Synced Stock Plan from Predictive Needs Engine */}
      {stockPlan.length > 0 && (
        <div className="psl-panel-cyan rounded-2xl p-6">
          <div className="mb-4 flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h3 className="font-display text-lg font-medium text-slate-100">
              {tr(language, 'Rencana Stok dari Prediksi Kebutuhan', 'Stock Plan from Predictive Needs')}
            </h3>
            <span className="font-mono-tabular text-xs text-cyan-300">
              {stockPlan.length} {tr(language, 'item', 'items')}
            </span>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {stockPlan.map((sp) => (
              <div
                key={sp.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 text-xs"
              >
                <div className="space-y-1">
                  <p className="font-semibold text-white">
                    {sp.itemName} <span className="font-mono-tabular text-amber-300">({sp.qtyNote})</span>
                  </p>
                  <p className="text-slate-400">{sp.hub} · {sp.reason}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleStockPlanStatus(sp.id)}
                    className={`rounded-md px-2 py-1 text-[10px] font-semibold ${
                      sp.status === 'ready'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-violet-500/20 text-violet-200 border border-violet-500/40'
                    }`}
                  >
                    {sp.status === 'ready' ? tr(language, 'Siap', 'Ready') : tr(language, 'Rencana', 'Planned')}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeStockPlanItem(sp.id)}
                    className="rounded-md border border-slate-700 px-2 py-1 text-[10px] text-slate-400 hover:text-rose-300"
                  >
                    {tr(language, 'Hapus', 'Remove')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
