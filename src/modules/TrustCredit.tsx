import { CheckCircle2, HandHeart, ShieldCheck, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { tr } from '../i18n/translations';
import { computeCreditLimit } from '../services/intelligenceService';

export function TrustCredit() {
  const {
    language,
    currentPioneer,
    creditLoans,
    creditPoolPi,
    requestCreditLoan,
    approveCreditLoan,
    repayCreditInstallment,
  } = usePSL();

  const eligibility = useMemo(() => computeCreditLimit(currentPioneer), [currentPioneer]);
  const [amount, setAmount] = useState('25');
  const [months, setMonths] = useState(3);
  const [purpose, setPurpose] = useState('');

  const activeTotalPi = creditLoans
    .filter((l) => l.status === 'Active' || l.status === 'Mediation')
    .reduce((acc, l) => acc + l.installments.filter((i) => !i.paid).reduce((s, i) => s + i.amountPi, 0), 0);

  const repaidCount = creditLoans.filter((l) => l.status === 'Repaid').length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = requestCreditLoan(Number(amount), purpose, months);
    if (ok) {
      setPurpose('');
      setAmount('20');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-tabular text-xs tracking-[0.18em] text-amber-400">
          {tr(language, 'MODAL GOTONG ROYONG TANPA BANK', 'MUTUAL-AID CREDIT WITHOUT BANKS')}
        </p>
        <h1 className="font-display mt-1 text-2xl font-bold tracking-wide text-slate-100 sm:text-3xl">
          {tr(language, 'Kredit Kepercayaan Komunitas', 'Trust-Based Community Credit')}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          {tr(
            language,
            'Kredit gotong royong dari pool Community Treasury — bukan pinjaman komersial, tanpa bunga, dan tanpa janji keuntungan. Biaya layanan transparan 0%. Keputusan akhir disetujui Guardian manusia.',
            'Mutual-aid credit from the Community Treasury pool — not profit lending, no interest promises, and explicitly 0% service fee. Final approval is always by human Guardians.'
          )}
        </p>
      </div>

      {/* Pool Health KPIs */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="psl-panel-gold p-4">
          <p className="text-xs text-slate-400">{tr(language, 'Saldo Pool Tersedia', 'Available Pool Balance')}</p>
          <p className="font-mono-tabular mt-1 text-2xl font-bold text-amber-300">{creditPoolPi.toFixed(1)} Pi</p>
        </div>
        <div className="psl-panel p-4">
          <p className="text-xs text-slate-400">{tr(language, 'Kredit Aktif Berjalan', 'Active Outstanding')}</p>
          <p className="font-mono-tabular mt-1 text-2xl font-bold text-cyan-300">{activeTotalPi.toFixed(1)} Pi</p>
        </div>
        <div className="psl-panel p-4">
          <p className="text-xs text-slate-400">{tr(language, 'Kredit Lunas Tepat Waktu', 'Repaid Credits')}</p>
          <p className="font-mono-tabular mt-1 text-2xl font-bold text-emerald-300">{repaidCount}</p>
        </div>
      </div>

      {/* Transparent Formula + Request Form */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="psl-panel-cyan space-y-4 p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-white">
              {tr(language, 'Rumus Transparan Batas Kredit Anda', 'Transparent Limit Formula')}
            </h2>
            <span className="font-mono-tabular text-lg font-bold text-cyan-300">
              {eligibility.maxLimitPi} Pi
            </span>
          </div>
          <div className="space-y-2 text-xs">
            {eligibility.breakdown.map((row) => (
              <div
                key={row.labelEn}
                className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2"
              >
                <span className="text-slate-300">{language === 'id' ? row.labelId : row.labelEn}</span>
                <span className={`font-mono-tabular font-semibold ${row.valuePi < 0 ? 'text-rose-300' : 'text-emerald-300'}`}>
                  {row.valuePi >= 0 ? '+' : ''}
                  {row.valuePi} Pi
                </span>
              </div>
            ))}
          </div>
          <div className="flex items-start gap-2 rounded-lg border border-cyan-500/25 bg-cyan-500/10 p-3 text-xs text-cyan-100">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
            <span>{language === 'id' ? eligibility.noteId : eligibility.noteEn}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="psl-panel-violet space-y-4 p-5">
          <div className="flex items-center gap-2">
            <HandHeart className="h-5 w-5 text-violet-300" />
            <h2 className="font-display text-base font-semibold text-white">
              {tr(language, 'Ajukan Bantu Modal Gotong Royong', 'Request Mutual-Aid Credit')}
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 text-xs">
            <label className="space-y-1">
              <span className="text-slate-300">{tr(language, 'Jumlah (Pi)', 'Amount (Pi)')}</span>
              <input
                type="number"
                min="1"
                max={Math.max(1, eligibility.maxLimitPi)}
                step="1"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono-tabular text-slate-100 outline-none focus:border-violet-400"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-300">{tr(language, 'Tenor Cicilan', 'Repayment Term')}</span>
              <select
                value={months}
                onChange={(e) => setMonths(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-violet-400"
              >
                <option value={2}>2 {tr(language, 'bulan (0% biaya)', 'months (0% fee)')}</option>
                <option value={3}>3 {tr(language, 'bulan (0% biaya)', 'months (0% fee)')}</option>
                <option value={4}>4 {tr(language, 'bulan (0% biaya)', 'months (0% fee)')}</option>
              </select>
            </label>
          </div>

          <label className="block space-y-1 text-xs">
            <span className="text-slate-300">{tr(language, 'Tujuan Penggunaan Nyata', 'Real Community Purpose')}</span>
            <input
              type="text"
              required
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder={tr(language, 'Contoh: Restok beras menjelang hari pasaran...', 'Example: Restock rice for market day...')}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-violet-400"
            />
          </label>

          <button
            type="submit"
            disabled={!eligibility.eligible}
            className="w-full rounded-lg bg-violet-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-400 disabled:opacity-50"
          >
            {tr(language, 'Kirim ke Tinjauan Guardian', 'Submit for Guardian Review')}
          </button>
        </form>
      </div>

      {/* Loans List */}
      <div className="psl-panel p-5">
        <h2 className="font-display mb-4 text-base font-semibold text-white">
          {tr(language, 'Daftar Kredit Aktif, Tinjauan & Riwayat', 'Active Loans, Reviews & Repayment History')}
        </h2>
        <div className="space-y-4">
          {creditLoans.map((loan) => {
            const paidCount = loan.installments.filter((i) => i.paid).length;
            const pct = Math.round((paidCount / loan.installments.length) * 100);
            const canRepay = loan.status === 'Active' || loan.status === 'Mediation';
            return (
              <div key={loan.id} className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-100">{loan.borrowerName}</span>
                      <span className="font-mono-tabular text-xs text-slate-400">{loan.borrowerHandle}</span>
                      <span className="text-xs text-cyan-300">{loan.hub}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300">{loan.purpose}</p>
                    <p className="mt-1 text-[11px] text-slate-500">{loan.reasonSummary}</p>
                  </div>
                  <div className="text-right font-mono-tabular">
                    <p className="text-lg font-bold text-amber-300">{loan.amountPi} Pi</p>
                    <p className="text-[11px] text-slate-400">{loan.serviceFeePct}% fee · {loan.status}</p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>
                      {paidCount}/{loan.installments.length} {tr(language, 'cicilan lunas', 'installments paid')}
                    </span>
                    <span className="font-mono-tabular">{pct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {loan.status === 'Pending Review' && (
                    <button
                      type="button"
                      onClick={() => approveCreditLoan(loan.id)}
                      className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
                    >
                      {tr(language, 'Simulasi Setujui Guardian', 'Simulate Guardian Approve')}
                    </button>
                  )}
                  {canRepay && (
                    <>
                      <button
                        type="button"
                        onClick={() => repayCreditInstallment(loan.id, false)}
                        className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400"
                      >
                        {tr(language, 'Bayar Cicilan Berikutnya (+trust)', 'Pay Next Installment (+trust)')}
                      </button>
                      {loan.status === 'Active' && (
                        <button
                          type="button"
                          onClick={() => repayCreditInstallment(loan.id, true)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200 transition hover:bg-amber-500/20"
                        >
                          <Users className="h-3.5 w-3.5" />
                          {tr(language, 'Minta Mediasi Privat', 'Request Private Mediation')}
                        </button>
                      )}
                    </>
                  )}
                  {loan.status === 'Repaid' && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      {tr(language, 'Lunas tepat waktu', 'Repaid in full')}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
