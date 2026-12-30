import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownLeft, ArrowUpRight, Wallet, X } from 'lucide-react';
import React, { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { UI_COPY } from '../i18n/translations';

export function WalletModal() {
  const {
    walletModalOpen,
    setWalletModalOpen,
    walletBalance,
    walletTxs,
    sendPi,
    receivePi,
    language,
    meshOnline,
  } = usePSL();
  const [tab, setTab] = useState<'send' | 'receive'>('send');
  const [recipient, setRecipient] = useState('@warung.berkah');
  const [amount, setAmount] = useState('5.0');
  const [memo, setMemo] = useState('Daily rice purchase');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) return;
    if (tab === 'send') {
      const ok = sendPi(recipient, numeric, memo);
      if (ok) {
        setMemo('');
      }
    } else {
      receivePi(recipient, numeric, memo || 'Simulated peer inflow');
      setMemo('');
    }
  };

  return (
    <AnimatePresence>
      {walletModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWalletModalOpen(false)}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-amber-500/30 bg-[#080D1B] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <Wallet className="h-4 w-4 text-amber-400" />
                <h2 className="font-display text-base font-semibold tracking-wider text-slate-100">
                  MIZAN Sovereign Wallet
                </h2>
              </div>
              <button
                onClick={() => setWalletModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close wallet"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex items-end justify-between border-b border-slate-800/80 pb-4">
                <div>
                  <p className="text-xs text-slate-400">{UI_COPY.balance[language]}</p>
                  <p className="mt-1 font-mono-tabular text-3xl font-semibold text-amber-300">
                    {walletBalance.toFixed(2)}{' '}
                    <span className="text-sm font-normal text-slate-400">Pi</span>
                  </p>
                </div>
                <p className="text-xs font-mono-tabular text-slate-400">
                  Route: {meshOnline ? 'Main Ledger' : 'Offline Mesh'}
                </p>
              </div>

              <div className="flex gap-1 rounded-lg bg-slate-900/80 p-1">
                <button
                  onClick={() => setTab('send')}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-xs font-medium transition-colors ${
                    tab === 'send'
                      ? 'bg-violet-500/25 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                  {UI_COPY.sendPi[language]}
                </button>
                <button
                  onClick={() => setTab('receive')}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-xs font-medium transition-colors ${
                    tab === 'receive'
                      ? 'bg-cyan-500/25 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <ArrowDownLeft className="h-3.5 w-3.5" />
                  {UI_COPY.receivePi[language]}
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">
                    {tab === 'send' ? 'Recipient Pioneer / Shop' : 'Sender Pioneer / Shop'}
                  </label>
                  <input
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 outline-none focus:border-violet-500/60"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">Amount (Pi)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 font-mono-tabular text-sm text-slate-100 outline-none focus:border-amber-500/60"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">Memo</label>
                    <input
                      value={memo}
                      onChange={(e) => setMemo(e.target.value)}
                      placeholder="Purpose"
                      className="w-full rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 outline-none focus:border-violet-500/60"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className={`w-full rounded-lg py-2.5 text-sm font-medium transition-colors ${
                    tab === 'send'
                      ? 'bg-violet-600 text-white hover:bg-violet-500'
                      : 'bg-cyan-600 text-white hover:bg-cyan-500'
                  }`}
                >
                  {tab === 'send' ? 'Simulate Pi Transfer' : 'Simulate Incoming Pi'}
                </button>
              </form>

              <div>
                <p className="mb-2 text-xs font-medium text-slate-400">Recent Settlements</p>
                <div className="max-h-40 space-y-2 overflow-y-auto pr-1">
                  {walletTxs.slice(0, 5).map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between border-b border-slate-800/60 pb-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-200">{tx.counterparty}</p>
                        <p className="truncate text-slate-500">
                          {tx.memo} · {tx.channel}
                        </p>
                      </div>
                      <span
                        className={`ml-3 shrink-0 font-mono-tabular font-medium ${
                          tx.direction === 'in' ? 'text-emerald-400' : 'text-amber-300'
                        }`}
                      >
                        {tx.direction === 'in' ? '+' : '-'}
                        {tx.amountPi.toFixed(2)} Pi
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                Simulated local wallet only. Production signing reads PI_API_KEY and SESSION_SECRET on a backend service.
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
