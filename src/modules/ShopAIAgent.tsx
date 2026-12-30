import { Bot, CheckCircle2, Plus, Send, ShoppingBag } from 'lucide-react';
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
import { SHOP_SALES_CHART } from '../data/seedData';

interface ChatMsg {
  id: string;
  sender: 'customer' | 'agent';
  text: string;
  time: string;
  offerPi?: number;
}

export function ShopAIAgent() {
  const { shopProducts, shopCredits, recordShopSale, restockProduct, settleShopCredit, language } =
    usePSL();
  const [chatLang, setChatLang] = useState<'id' | 'en'>(language);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>(() => [
    {
      id: 'm-1',
      sender: 'agent',
      text:
        language === 'id'
          ? 'Selamat datang di Warung Berkah. Saya menjaga harga adil, stok beras, catatan kasbon, dan reputasi MIZAN. Mau pesan apa hari ini?'
          : 'Welcome to Warung Berkah. I manage fair Pi pricing, rice inventory, credit tabs, and MIZAN reputation. What do you need today?',
      time: '09:12',
    },
  ]);

  const totalPiSales = useMemo(
    () => SHOP_SALES_CHART.reduce((sum, p) => sum + p.piSales, 0),
    []
  );
  const totalCashSales = useMemo(
    () => SHOP_SALES_CHART.reduce((sum, p) => sum + p.cashEquivalentPi, 0),
    []
  );
  const ratioData = [
    { name: 'Pi Settlements', value: Number(totalPiSales.toFixed(1)), color: '#8B5CF6' },
    { name: 'Cash (Pi eq.)', value: Number(totalCashSales.toFixed(1)), color: '#F59E0B' },
  ];

  const handleToggleChatLang = (lang: 'id' | 'en') => {
    setChatLang(lang);
    setMessages((prev) => [
      ...prev,
      {
        id: `lang-${Date.now()}`,
        sender: 'agent',
        text:
          lang === 'id'
            ? 'Mode Bahasa Indonesia aktif. Silakan tawar harga beras, minyak goreng, atau cek stok warung.'
            : 'English negotiation mode active. Feel free to ask about rice prices, cooking oil, stock levels, or Pi discounts.',
        time: new Date().toTimeString().slice(0, 5),
      },
    ]);
  };

  const replyAsAgent = (userText: string) => {
    const q = userText.toLowerCase();
    const now = new Date().toTimeString().slice(0, 5);
    let text = '';
    let offerPi: number | undefined;

    if (q.includes('beras') || q.includes('rice')) {
      const rice = shopProducts[0];
      if (q.includes('2') || q.includes('tawar') || q.includes('discount') || q.includes('lower') || q.includes('kurang')) {
        offerPi = 2.25;
        text =
          chatLang === 'id'
            ? `Beras Pandan Wangi 5kg stok ${rice.stock} karung. Harga normal ${rice.pricePi} Pi. Karena Anda membayar pakai Pi langsung di Warung Berkah, saya bisa kasih 2.25 Pi (hemat 0.15 Pi). Setuju?`
            : `Pandan Wangi Rice 5kg has ${rice.stock} bags in stock. Listed at ${rice.pricePi} Pi. Since you are paying directly in Pi, I can offer 2.25 Pi (save 0.15 Pi). Shall I record it?`;
      } else {
        offerPi = rice.pricePi;
        text =
          chatLang === 'id'
            ? `Stok Beras Pandan Wangi 5kg tersedia ${rice.stock} karung, harga ${rice.pricePi} Pi per karung (setara Rp ${rice.priceIdr.toLocaleString('id-ID')}). Mau ambil 1 atau tawar harga grosir?`
            : `We have ${rice.stock} bags of Pandan Wangi Rice (5kg) at ${rice.pricePi} Pi each. Would you like to buy 1 bag or negotiate a Pioneer bundle?`;
      }
    } else if (q.includes('stok') || q.includes('stock') || q.includes('habis') || q.includes('low')) {
      const low = shopProducts.filter((p) => p.stock <= p.reorderLevel);
      text =
        chatLang === 'id'
          ? `Perlu restok segera: ${low.map((i) => `${i.nameId} (${i.stock} ${i.unit})`).join(', ')}. Semua barang lain aman.`
          : `Low-stock alert: ${low.map((i) => `${i.name} (${i.stock} ${i.unit})`).join(', ')}. All other staples are healthy.`;
    } else if (q.includes('minyak') || q.includes('oil')) {
      const oil = shopProducts[1];
      offerPi = oil.pricePi;
      text =
        chatLang === 'id'
          ? `Minyak Goreng 1L tersedia ${oil.stock} bungkus di harga ${oil.pricePi} Pi. Bisa dibayar tunai atau Pi mesh offline.`
          : `Cooking Oil (1L) has ${oil.stock} pouches left at ${oil.pricePi} Pi. Payable online or via offline mesh.`;
    } else if (q.includes('hutang') || q.includes('kasbon') || q.includes('credit') || q.includes('debt')) {
      const open = shopCredits.filter((c) => c.status === 'Active');
      const total = open.reduce((s, c) => s + c.amountPi, 0);
      text =
        chatLang === 'id'
          ? `Saat ini ada ${open.length} kasbon aktif dengan total ${total.toFixed(2)} Pi. Semua dijamin kepercayaan komunitas MIZAN.`
          : `There are currently ${open.length} active credit tabs totaling ${total.toFixed(2)} Pi, protected by MIZAN neighborhood accountability.`;
    } else {
      text =
        chatLang === 'id'
          ? 'Saya bisa bantu cek stok, tawar harga beras/minyak, rekap kasbon, dan catat penjualan Pi. Coba tanya: "Bisa kurang harga beras 5kg?" atau "Cek stok menipis".'
          : 'I can check inventory, negotiate fair Pi pricing, review credit tabs, and log settlements. Try: "Can you discount 5kg rice?" or "Check low stock".';
    }

    setMessages((prev) => [
      ...prev,
      { id: `a-${Date.now()}`, sender: 'agent', text, time: now, offerPi },
    ]);
  };

  const sendPrompt = (text: string) => {
    if (!text.trim()) return;
    const now = new Date().toTimeString().slice(0, 5);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'customer', text: text.trim(), time: now },
    ]);
    setInput('');
    window.setTimeout(() => replyAsAgent(text), 420);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendPrompt(input);
  };

  const quickPrompts =
    chatLang === 'id'
      ? ['Bisa tawar harga beras 5kg?', 'Cek stok menipis', 'Ringkasan kasbon aktif']
      : ['Can you discount 5kg rice?', 'Check low stock', 'Show active credit tabs'];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.2em] text-violet-300">
            WARUNG BERKAH · LURAGUNG
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-wide text-slate-50">
            {language === 'en' ? 'AI Agent for Every Shop' : 'Agen AI untuk Setiap Warung'}
          </h1>
        </div>
        <div className="text-xs font-mono-tabular text-slate-400">
          Pi Share:{' '}
          <span className="text-violet-300">
            {Math.round((totalPiSales / (totalPiSales + totalCashSales)) * 100)}%
          </span>{' '}
          · Trust Score <span className="text-cyan-300">934/1000</span>
        </div>
      </div>

      {/* Chat Panel + Sales Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* AI Negotiation Chat */}
        <div className="psl-panel-violet flex flex-col rounded-2xl p-6 lg:col-span-6">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2.5">
              <Bot className="h-4 w-4 text-violet-300" />
              <h2 className="font-display text-lg font-medium text-slate-100">
                Shopkeeper AI Negotiation
              </h2>
            </div>
            <div className="flex rounded-lg bg-slate-900/90 p-0.5">
              <button
                onClick={() => handleToggleChatLang('id')}
                className={`rounded-md px-2.5 py-1 text-[11px] font-mono-tabular ${
                  chatLang === 'id' ? 'bg-violet-500/30 text-white' : 'text-slate-400'
                }`}
              >
                ID
              </button>
              <button
                onClick={() => handleToggleChatLang('en')}
                className={`rounded-md px-2.5 py-1 text-[11px] font-mono-tabular ${
                  chatLang === 'en' ? 'bg-violet-500/30 text-white' : 'text-slate-400'
                }`}
              >
                EN
              </button>
            </div>
          </div>

          <div className="my-4 h-72 space-y-3 overflow-y-auto pr-1">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'customer' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm ${
                    m.sender === 'customer'
                      ? 'bg-violet-600/35 text-slate-100 border border-violet-500/30'
                      : 'bg-slate-900/85 text-slate-200 border border-slate-800'
                  }`}
                >
                  <p className="leading-relaxed">{m.text}</p>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <span className="font-mono-tabular text-[10px] text-slate-500">{m.time}</span>
                    {m.offerPi !== undefined && (
                      <button
                        onClick={() =>
                          recordShopSale(shopProducts[0].id, 1, true, m.offerPi)
                        }
                        className="rounded-md bg-emerald-600/90 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-emerald-500"
                      >
                        Accept {m.offerPi.toFixed(2)} Pi Sale
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mb-3 flex flex-wrap gap-1.5">
            {quickPrompts.map((p) => (
              <button
                key={p}
                onClick={() => sendPrompt(p)}
                className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1 text-[11px] text-slate-300 transition-colors hover:border-violet-400/40 hover:text-white"
              >
                {p}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                chatLang === 'id'
                  ? 'Ketik penawaran pelanggan...'
                  : 'Type customer negotiation message...'
              }
              className="flex-1 rounded-lg border border-slate-800 bg-[#050812] px-3 py-2 text-sm text-slate-100 outline-none focus:border-violet-500/60"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Daily Sales Chart & Pi vs Cash Ratio */}
        <div className="flex flex-col gap-6 lg:col-span-6">
          <div className="psl-panel rounded-2xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-medium text-slate-100">
                Daily Sales (Pi vs Cash)
              </h2>
              <span className="font-mono-tabular text-xs text-slate-400">7-day volume</span>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={SHOP_SALES_CHART}>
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
                  <Bar dataKey="piSales" name="Pi Sales" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                  <Bar
                    dataKey="cashEquivalentPi"
                    name="Cash (Pi eq.)"
                    fill="#F59E0B"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="psl-panel rounded-2xl p-6">
            <div className="grid items-center gap-4 sm:grid-cols-2">
              <div className="h-36 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={ratioData}
                      dataKey="value"
                      innerRadius={38}
                      outerRadius={58}
                      paddingAngle={4}
                    >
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
                  Payment Ratio
                </p>
                <div className="space-y-1.5 text-xs font-mono-tabular">
                  <div className="flex justify-between">
                    <span className="text-violet-300">Pi Settlements</span>
                    <span className="text-slate-100">{totalPiSales.toFixed(1)} Pi</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-300">Cash (Pi eq.)</span>
                    <span className="text-slate-100">{totalCashSales.toFixed(1)} Pi</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Inventory + Credit/Debt Ledger */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="psl-panel rounded-2xl p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h3 className="font-display text-lg font-medium text-slate-100">
              Live Inventory Ledger
            </h3>
            <span className="font-mono-tabular text-xs text-slate-400">
              {shopProducts.length} SKUs
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 text-xs text-slate-400">
                <tr>
                  <th className="pb-2.5 font-medium">Item</th>
                  <th className="pb-2.5 text-right font-medium">Stock</th>
                  <th className="pb-2.5 text-right font-medium">Price</th>
                  <th className="pb-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {shopProducts.map((p) => {
                  const low = p.stock <= p.reorderLevel;
                  return (
                    <tr key={p.id} className="hover:bg-slate-900/40">
                      <td className="py-3 pr-3">
                        <p className="font-medium text-slate-100">
                          {language === 'en' ? p.name : p.nameId}
                        </p>
                        <p className="text-xs text-slate-500">
                          Sold today: {p.soldToday} {p.unit}
                        </p>
                      </td>
                      <td
                        className={`py-3 text-right font-mono-tabular ${
                          low ? 'text-amber-300' : 'text-slate-200'
                        }`}
                      >
                        {p.stock} {p.unit}
                      </td>
                      <td className="py-3 text-right font-mono-tabular text-violet-300">
                        {p.pricePi.toFixed(2)} Pi
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            onClick={() => recordShopSale(p.id, 1, true)}
                            className="inline-flex items-center gap-1 rounded-md bg-violet-600/80 px-2.5 py-1 text-xs text-white hover:bg-violet-500"
                          >
                            <ShoppingBag className="h-3 w-3" />
                            Sell
                          </button>
                          <button
                            onClick={() => restockProduct(p.id, 10)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 text-xs text-slate-300 hover:border-cyan-400/50"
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
          <div className="mb-4 flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h3 className="font-display text-lg font-medium text-slate-100">
              Trust Credit / Kasbon Book
            </h3>
          </div>
          <div className="divide-y divide-slate-800/60">
            {shopCredits.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-3 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-100">
                    {c.customerName}
                  </p>
                  <p className="truncate text-xs text-slate-400">
                    {c.note} · Due {c.dueDate}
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
                      Mark Settled
                    </button>
                  ) : (
                    <span className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" />
                      Settled
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
