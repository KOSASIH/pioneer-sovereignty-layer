import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Handshake,
  Landmark,
  LifeBuoy,
  QrCode,
  ShieldAlert,
  ShoppingBag,
  Wallet,
  WifiOff,
  X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { pickCopy, pickTxStatusLabel, tr } from '../i18n/translations';
import {
  LARGE_PAYMENT_CONFIRM_THRESHOLD_PI,
  MAX_SINGLE_PAYMENT_PI,
  parsePaymentUri,
  sanitizeHandle,
  sanitizeText,
} from '../services/sanitize';
import { AnimatedCounter } from './AnimatedCounter';

function ReceiveQRVisual({ seed }: { seed: string }) {
  const size = 9;
  const cells = useMemo(() => {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Array.from({ length: size * size }, (_, idx) => {
      const r = Math.floor(idx / size);
      const c = idx % size;
      if ((r < 2 && c < 2) || (r < 2 && c >= size - 2) || (r >= size - 2 && c < 2)) return true;
      return Math.abs(Math.sin(h * 0.0001 + r * 13.7 + c * 29.1)) > 0.45;
    });
  }, [seed]);

  return (
    <div className="inline-block rounded-xl border border-cyan-500/35 bg-[#040710] p-3">
      <div
        className="grid gap-1"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`, width: 126, height: 126 }}
      >
        {cells.map((filled, idx) => (
          <div
            key={idx}
            className={`rounded-[2px] ${
              filled
                ? idx % 4 === 0
                  ? 'bg-amber-400'
                  : 'bg-cyan-300'
                : 'bg-slate-900/70'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function WalletModal() {
  const {
    walletModalOpen,
    setWalletModalOpen,
    walletBalance,
    walletTxs,
    pioneers,
    currentPioneer,
    sendPi,
    receivePi,
    language,
    meshOnline,
    queuedCount,
    pushToast,
    inFlightPayment,
    sessionExpiresAt,
    appMode,
    openGuardianHelpFor,
    guestMode,
    exitGuestMode,
    requireConnectedForAction,
  } = usePSL();

  const [tab, setTab] = useState<'send' | 'receive' | 'history'>('send');
  const [searchRecipient, setSearchRecipient] = useState('');
  const [recipient, setRecipient] = useState('@warung.berkah');
  const [amount, setAmount] = useState('5.0');
  const [memo, setMemo] = useState('');
  const [paymentUriInput, setPaymentUriInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmStep, setConfirmStep] = useState(false);
  const [copiedHandle, setCopiedHandle] = useState(false);

  const sessionMinsLeft = sessionExpiresAt
    ? Math.max(0, Math.round((sessionExpiresAt - Date.now()) / 60000))
    : null;

  const handleParseUri = () => {
    const parsed = parsePaymentUri(paymentUriInput);
    if (!parsed) {
      setFormError(
        tr(
          language,
          'Format URI tidak valid. Contoh: psl://pay?to=warung.berkah&amount=5&note=beras',
          'Invalid URI format. Example: psl://pay?to=warung.berkah&amount=5&note=beras'
        )
      );
      return;
    }
    setRecipient(parsed.to);
    setAmount(String(parsed.amount));
    setMemo(parsed.note);
    setPaymentUriInput('');
    setFormError(null);
    pushToast(
      tr(language, 'Permintaan pembayaran dimuat', 'Payment request loaded'),
      `${parsed.to} · ${parsed.amount.toFixed(2)} Pi`,
      'cyan'
    );
  };

  const matchingPioneers = useMemo(() => {
    const q = searchRecipient.trim().toLowerCase();
    return pioneers.filter(
      (p) =>
        p.id !== currentPioneer.id &&
        (!q || p.name.toLowerCase().includes(q) || p.handle.toLowerCase().includes(q))
    );
  }, [pioneers, currentPioneer.id, searchRecipient]);

  const handleValidate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireConnectedForAction('mengirim atau menerima Pi', 'send or receive Pi')) {
      setFormError(
        tr(
          language,
          'Anda sedang dalam Mode Tamu (baca saja). Klik "Hubungkan Profil" untuk mencoba transaksi demo.',
          'You are in Guest Mode (read only). Click "Connect Profile" to try demo transfers.'
        )
      );
      return;
    }
    const numeric = Number(amount);
    const cleanRec = sanitizeHandle(recipient);
    if (!cleanRec) {
      setFormError(tr(language, 'Pilih penerima terlebih dahulu.', 'Select a recipient first.'));
      return;
    }
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setFormError(tr(language, 'Jumlah harus lebih dari 0 Pi.', 'Amount must be greater than 0 Pi.'));
      return;
    }
    if (numeric > MAX_SINGLE_PAYMENT_PI) {
      setFormError(
        tr(
          language,
          `Batas keamanan maksimum ${MAX_SINGLE_PAYMENT_PI} Pi per transaksi.`,
          `Safety limit is ${MAX_SINGLE_PAYMENT_PI} Pi per transaction.`
        )
      );
      return;
    }
    if (tab === 'send' && numeric > walletBalance) {
      const msg = tr(
        language,
        `Saldo tidak cukup (tersedia ${walletBalance.toFixed(2)} Pi).`,
        `Insufficient balance (${walletBalance.toFixed(2)} Pi available).`
      );
      setFormError(msg);
      pushToast(tr(language, 'Saldo Pi tidak cukup', 'Insufficient Pi balance'), msg, 'rose');
      return;
    }
    setRecipient(cleanRec);
    setMemo(sanitizeText(memo, 120));
    setFormError(null);
    if (tab === 'send') {
      setConfirmStep(true);
    } else {
      receivePi(cleanRec, numeric, sanitizeText(memo, 120) || tr(language, 'Transfer masuk', 'Incoming transfer'));
      setMemo('');
      setTab('history');
    }
  };

  const handleConfirmedSend = () => {
    if (inFlightPayment) return;
    const numeric = Number(amount);
    if (sendPi(recipient, numeric, memo)) {
      setConfirmStep(false);
      setMemo('');
      setTab('history');
    } else {
      setConfirmStep(false);
    }
  };

  const copyHandle = async () => {
    try {
      await navigator.clipboard.writeText(currentPioneer.handle);
      setCopiedHandle(true);
      pushToast(tr(language, 'Handle disalin', 'Handle copied'), currentPioneer.handle, 'emerald');
      window.setTimeout(() => setCopiedHandle(false), 1600);
    } catch {
      // ignore
    }
  };

  const txIcon = (type: string) => {
    if (type === 'shop') return ShoppingBag;
    if (type === 'stake') return Landmark;
    if (type === 'need') return Handshake;
    if (type === 'skill') return Clock;
    return Wallet;
  };

  return (
    <AnimatePresence>
      {walletModalOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setWalletModalOpen(false);
              setConfirmStep(false);
            }}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-amber-500/30 bg-[#070B18] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <Wallet className="h-4 w-4 text-amber-400" />
                <h2 className="font-display text-base font-semibold tracking-wide text-slate-100">
                  {pickCopy('walletTitle', language)}
                </h2>
              </div>
              <button
                onClick={() => {
                  setWalletModalOpen(false);
                  setConfirmStep(false);
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close wallet"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Balance readout */}
            <div className="border-b border-slate-800/80 bg-gradient-to-br from-amber-500/10 via-transparent to-violet-500/10 px-5 py-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-slate-400">{pickCopy('balance', language)}</p>
                <span className={`font-mono-tabular text-[10px] ${appMode === 'real' ? 'text-emerald-400' : 'text-amber-300'}`}>
                  {appMode === 'real' ? 'PI CONNECTED' : 'DEMO MODE'}
                </span>
              </div>
              <p className="mt-1 text-3xl font-semibold text-amber-300">
                <AnimatedCounter value={walletBalance} decimals={2} suffix=" Pi" />
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-mono-tabular">
                <span className={meshOnline ? 'text-emerald-400' : 'text-amber-300'}>
                  {meshOnline ? tr(language, 'Online · Buku Besar Aktif', 'Online · Main Ledger') : tr(language, 'Offline · Antrian Mesh', 'Offline · Mesh Queue')}
                </span>
                {queuedCount > 0 && (
                  <span className="inline-flex items-center gap-1 text-amber-300">
                    <WifiOff className="h-3 w-3" />
                    {queuedCount} {tr(language, 'antri', 'queued')}
                  </span>
                )}
                {sessionMinsLeft !== null && (
                  <span className="text-slate-500">
                    · {tr(language, `Sesi ${sessionMinsLeft}m`, `Session ${sessionMinsLeft}m`)}
                  </span>
                )}
              </div>
            </div>

            {/* Permanent Passphrase Safety Warning Banner */}
            <div className="flex items-start gap-2 border-b border-rose-500/25 bg-rose-950/40 px-5 py-2.5 text-[11px] leading-snug text-rose-200">
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
              <span>
                {tr(
                  language,
                  'PSL dan MIZAN tidak pernah meminta passphrase. Yang meminta adalah penipu.',
                  'PSL and MIZAN never ask for your passphrase. Anyone who asks is a scammer.'
                )}
              </span>
            </div>

            {/* Tabs */}
            <div className="px-5 pt-4">
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-900/90 p-1">
                {(['send', 'receive', 'history'] as const).map((key) => (
                  <button
                    key={key}
                    onClick={() => {
                      setTab(key);
                      setConfirmStep(false);
                      setFormError(null);
                    }}
                    className={`min-h-[38px] rounded-md text-xs font-medium transition-colors ${
                      tab === key
                        ? 'bg-violet-500/25 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {key === 'send'
                      ? pickCopy('sendPi', language)
                      : key === 'receive'
                      ? pickCopy('receivePi', language)
                      : pickCopy('history', language)}
                  </button>
                ))}
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {tab === 'send' && !confirmStep && (
                <>
                  {guestMode && (
                    <div className="mb-3 rounded-xl border border-amber-400/50 bg-amber-500/15 p-3 text-xs text-amber-100">
                      <p className="font-semibold">
                        {tr(language, 'Mode Tamu — belum terhubung', 'Guest Mode — not connected')}
                      </p>
                      <p className="mt-0.5 opacity-90">
                        {tr(
                          language,
                          'Anda bisa melihat semua saldo dan riwayat. Hubungkan profil untuk mengirim Pi demo.',
                          'You can inspect everything read-only. Connect your profile to send demo Pi.'
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          exitGuestMode();
                          setFormError(null);
                        }}
                        className="mt-2 rounded-lg bg-amber-400 px-3 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-amber-300"
                      >
                        {tr(language, 'Hubungkan Profil Demo', 'Connect Demo Profile')}
                      </button>
                    </div>
                  )}
                  <form onSubmit={handleValidate} className="space-y-4">
                  {/* Scan / Paste Payment Request URI */}
                  <div className="rounded-xl border border-cyan-500/25 bg-cyan-950/20 p-3">
                    <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-cyan-300">
                      <QrCode className="h-3.5 w-3.5" />
                      {tr(language, 'Pindai / Tempel Permintaan Bayar', 'Scan / Paste Payment Request')}
                    </label>
                    <div className="flex gap-2">
                      <input
                        value={paymentUriInput}
                        onChange={(e) => {
                          setPaymentUriInput(e.target.value);
                          setFormError(null);
                        }}
                        placeholder="psl://pay?to=warung.berkah&amount=5&note=beras"
                        className="min-w-0 flex-1 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 font-mono-tabular text-[11px] text-cyan-100 placeholder-slate-600 outline-none focus:border-cyan-500/50"
                      />
                      <button
                        type="button"
                        onClick={handleParseUri}
                        className="shrink-0 rounded-lg bg-cyan-600/85 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-cyan-500"
                      >
                        {tr(language, 'Muat', 'Load')}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-slate-400">
                      {tr(language, 'Cari Pionir / Warung', 'Search Pioneer / Shop')}
                    </label>
                    <input
                      value={searchRecipient}
                      onChange={(e) => setSearchRecipient(e.target.value)}
                      placeholder="@warung.berkah, Rina..."
                      className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-violet-500/60"
                    />
                    <div className="mt-2 max-h-32 space-y-1 overflow-y-auto pr-1">
                      {matchingPioneers.slice(0, 5).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setRecipient(p.handle);
                            setFormError(null);
                          }}
                          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                            recipient === p.handle
                              ? 'bg-violet-500/20 text-white'
                              : 'text-slate-300 hover:bg-slate-900'
                          }`}
                        >
                          <span>
                            {p.name} <span className="text-slate-500">({p.handle})</span>
                          </span>
                          <span className="font-mono-tabular text-cyan-300">{p.trustScore}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-slate-400">
                      {tr(language, 'Penerima Terpilih', 'Selected Recipient')}
                    </label>
                    <input
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono-tabular text-sm text-amber-200 outline-none focus:border-amber-500/60"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs text-slate-400">
                        {tr(language, 'Jumlah (Pi)', 'Amount (Pi)')}
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        value={amount}
                        onChange={(e) => {
                          setAmount(e.target.value);
                          setFormError(null);
                        }}
                        className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono-tabular text-sm text-slate-100 outline-none focus:border-amber-500/60"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-slate-400">Memo</label>
                      <input
                        value={memo}
                        onChange={(e) => setMemo(e.target.value)}
                        placeholder={tr(language, 'Keperluan', 'Purpose')}
                        className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-violet-500/60"
                      />
                    </div>
                  </div>

                  {formError && <p className="text-xs text-rose-400">{formError}</p>}

                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-violet-600 text-sm font-medium text-white hover:bg-violet-500"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                    {tr(language, 'Lanjut ke Konfirmasi', 'Continue to Confirm')}
                  </button>
                  </form>
                </>
              )}

              {tab === 'send' && confirmStep && (
                <div className="space-y-4 rounded-xl border border-amber-500/30 bg-slate-950/70 p-4">
                  <p className="font-display text-base font-medium text-amber-300">
                    {tr(language, 'Konfirmasi Pengiriman Pi', 'Confirm Pi Transfer')}
                  </p>
                  <div className="space-y-2 text-xs font-mono-tabular">
                    <div className="flex justify-between">
                      <span className="text-slate-400">{tr(language, 'Penerima', 'Recipient')}</span>
                      <span className="text-slate-100">{recipient}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">{tr(language, 'Jumlah', 'Amount')}</span>
                      <span className="text-amber-300">{Number(amount).toFixed(2)} Pi</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">{tr(language, 'Jalur', 'Route')}</span>
                      <span className={meshOnline ? 'text-emerald-400' : 'text-amber-300'}>
                        {meshOnline ? 'Online Ledger' : 'Offline Mesh Queue'}
                      </span>
                    </div>
                  </div>
                  {Number(amount) >= LARGE_PAYMENT_CONFIRM_THRESHOLD_PI && (
                    <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-950/35 px-3 py-2 text-[11px] text-amber-200">
                      <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                      <span>
                        {tr(
                          language,
                          `Nominal besar (>= ${LARGE_PAYMENT_CONFIRM_THRESHOLD_PI} Pi). Pastikan handle penerima & skor MIZAN sudah benar.`,
                          `Large transfer (>= ${LARGE_PAYMENT_CONFIRM_THRESHOLD_PI} Pi). Double-check the recipient handle and MIZAN score.`
                        )}
                      </span>
                    </div>
                  )}
                  <div className="flex gap-2.5 pt-2">
                    <button
                      onClick={() => setConfirmStep(false)}
                      disabled={inFlightPayment}
                      className="min-h-[42px] flex-1 rounded-lg border border-slate-700 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                    >
                      {pickCopy('cancel', language)}
                    </button>
                    <button
                      onClick={handleConfirmedSend}
                      disabled={inFlightPayment}
                      className="min-h-[42px] flex-1 rounded-lg bg-emerald-600 text-xs font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
                    >
                      {inFlightPayment ? tr(language, 'Memproses...', 'Processing...') : pickCopy('confirm', language)}
                    </button>
                  </div>
                </div>
              )}

              {tab === 'receive' && (
                <div className="space-y-5 text-center">
                  <p className="text-xs text-slate-400">
                    {tr(
                      language,
                      'Tunjukkan kode visual ini atau bagikan handle Anda untuk menerima Pi.',
                      'Show this visual matrix or share your handle to receive Pi.'
                    )}
                  </p>
                  <ReceiveQRVisual seed={currentPioneer.handle} />
                  <div className="flex items-center justify-center gap-2">
                    <span className="font-mono-tabular text-sm text-cyan-300">
                      {currentPioneer.handle}
                    </span>
                    <button
                      onClick={copyHandle}
                      className="rounded-md border border-slate-700 p-1.5 text-slate-300 hover:border-cyan-400/50"
                      aria-label="Copy handle"
                    >
                      {copiedHandle ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>

                  <form onSubmit={handleValidate} className="space-y-3 border-t border-slate-800 pt-4 text-left">
                    <p className="text-xs font-medium text-slate-300">
                      {tr(language, 'Simulasi Terima Pi Masuk', 'Simulate Incoming Pi')}
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        value={recipient}
                        onChange={(e) => setRecipient(e.target.value)}
                        placeholder="@sender"
                        className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100"
                      />
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono-tabular text-xs text-slate-100"
                      />
                    </div>
                    <button
                      type="submit"
                      className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-cyan-600 text-xs font-medium text-white hover:bg-cyan-500"
                    >
                      <ArrowDownLeft className="h-4 w-4" />
                      {tr(language, 'Simulasikan Dana Masuk', 'Simulate Inflow')}
                    </button>
                  </form>
                </div>
              )}

              {tab === 'history' && (
                <div className="divide-y divide-slate-800/70">
                  {walletTxs.map((tx) => {
                    const Icon = txIcon(tx.type);
                    return (
                      <div key={tx.id} className="flex items-start justify-between gap-3 py-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900">
                            <Icon className="h-3.5 w-3.5 text-violet-300" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-100">
                              {tx.counterparty}
                            </p>
                            <p className="truncate text-xs text-slate-400">{tx.memo}</p>
                            <p className="mt-0.5 font-mono-tabular text-[11px] text-slate-500">
                              {tx.timestamp} · {tx.channel}
                            </p>
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <p
                            className={`font-mono-tabular text-sm font-medium ${
                              tx.direction === 'in' ? 'text-emerald-400' : 'text-amber-300'
                            }`}
                          >
                            {tx.direction === 'in' ? '+' : '-'}
                            {tx.amountPi.toFixed(2)} Pi
                          </p>
                          <p
                            className={`text-[11px] font-mono-tabular ${
                              tx.status === 'settled'
                                ? 'text-emerald-400'
                                : tx.status === 'offline-queued'
                                ? 'text-amber-400'
                                : 'text-cyan-300'
                            }`}
                          >
                            {pickTxStatusLabel(tx.status, language)}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setWalletModalOpen(false);
                              openGuardianHelpFor(tx.counterparty, tx.id);
                            }}
                            aria-label={tr(language, 'Minta bantuan Guardian untuk transaksi ini', 'Request Guardian help for this transaction')}
                            className="mt-1 inline-flex items-center gap-1 rounded border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 text-[10px] font-medium text-cyan-200 hover:bg-cyan-500/20"
                          >
                            <LifeBuoy className="h-2.5 w-2.5" />
                            <span>Help</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
