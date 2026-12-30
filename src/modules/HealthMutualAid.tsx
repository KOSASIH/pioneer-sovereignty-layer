import { AlertTriangle, Droplets, HeartHandshake, Lock, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { tr } from '../i18n/translations';

export function HealthMutualAid() {
  const {
    language,
    needs,
    healthVolunteers,
    healthFundPi,
    healthDisbursements,
    postHealthNeed,
    addHealthDisbursement,
    emergencyMode,
  } = usePSL();

  const [title, setTitle] = useState('');
  const [hub, setHub] = useState('Luragung');
  const [healthType, setHealthType] = useState<'Transport' | 'Medicine' | 'Blood Donor' | 'Cadre'>('Transport');
  const [bloodType, setBloodType] = useState('O+');
  const [rewardPi, setRewardPi] = useState('3');
  const [details, setDetails] = useState('');

  const [disbTitle, setDisbTitle] = useState('');
  const [disbAmount, setDisbAmount] = useState('5');
  const [disbCategory, setDisbCategory] = useState<'Transport' | 'Medicine' | 'Emergency Aid'>('Transport');

  const healthNeeds = needs.filter((n) => n.isHealth || n.category === 'Medical');

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    postHealthNeed({
      title,
      hub,
      healthType,
      bloodType: healthType === 'Blood Donor' ? bloodType : undefined,
      rewardPi: Number(rewardPi) || 0,
      details,
    });
    setTitle('');
    setDetails('');
  };

  const handleDisburse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disbTitle.trim()) return;
    const ok = addHealthDisbursement(disbTitle, hub, Number(disbAmount), disbCategory);
    if (ok) setDisbTitle('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.18em] text-rose-400">
            {tr(language, 'LOGISTIK GOTONG ROYONG KESEHATAN', 'HEALTH MUTUAL-AID LOGISTICS')}
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-wide text-slate-100 sm:text-3xl">
            {tr(language, 'Gotong Royong Kesehatan', 'Health Mutual Aid')}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            {tr(
              language,
              'Koordinasi transport rumah sakit, antar obat, dan relawan donor darah dengan privasi hub saja (tidak pernah menampilkan alamat lengkap). Catatan penting: fitur ini hanya logistik saling bantu, BUKAN diagnosis medis.',
              'Coordinate hospital transport, medicine pickup, and opt-in blood donors with hub-only privacy (exact addresses are never exposed). Notice: mutual-aid logistics only, NEVER medical diagnosis.'
            )}
          </p>
        </div>
        <div className="psl-panel border-rose-500/40 px-4 py-2.5 text-right font-mono-tabular">
          <p className="text-[11px] text-rose-300">{tr(language, 'Dana Kesehatan Komunitas', 'Health Fund Pool')}</p>
          <p className="text-xl font-bold text-white">{healthFundPi.toFixed(1)} Pi</p>
        </div>
      </div>

      {emergencyMode && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/60 bg-rose-950/40 p-3 text-xs text-rose-100">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
          <span>
            {tr(
              language,
              'Mode Darurat aktif: semua kebutuhan kesehatan otomatis disematkan di paling atas Peta Gotong Royong.',
              'Emergency Mode active: health mutual-aid needs are pinned to the top of the Needs Map.'
            )}
          </span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Post Urgent Health Need */}
        <form onSubmit={handlePost} className="psl-panel space-y-4 border-rose-500/35 p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display flex items-center gap-2 text-base font-semibold text-white">
              <HeartHandshake className="h-5 w-5 text-rose-400" />
              {tr(language, 'Posting Kebutuhan Mendesak', 'Post Urgent Health Need')}
            </h2>
            <span className="inline-flex items-center gap-1 rounded-md border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 text-[10px] text-cyan-200">
              <Lock className="h-3 w-3" /> Hub Only
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 text-xs">
            <label className="space-y-1">
              <span className="text-slate-300">{tr(language, 'Jenis Bantuan', 'Support Type')}</span>
              <select
                value={healthType}
                onChange={(e) => setHealthType(e.target.value as typeof healthType)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none"
              >
                <option value="Transport">{tr(language, 'Transport Rumah Sakit', 'Hospital Transport')}</option>
                <option value="Medicine">{tr(language, 'Antar Obat', 'Medicine Pickup')}</option>
                <option value="Blood Donor">{tr(language, 'Donor Darah', 'Blood Donor')}</option>
                <option value="Cadre">{tr(language, 'Kader Pendamping', 'Health Cadre')}</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-slate-300">{tr(language, 'Hub (Privat)', 'Hub (Private)')}</span>
              <select
                value={hub}
                onChange={(e) => setHub(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none"
              >
                <option value="Luragung">Luragung</option>
                <option value="Kuningan">Kuningan</option>
                <option value="Cirebon">Cirebon</option>
                <option value="Jakarta">Jakarta</option>
              </select>
            </label>
          </div>

          {healthType === 'Blood Donor' && (
            <label className="block space-y-1 text-xs">
              <span className="text-slate-300">{tr(language, 'Golongan Darah Dibutuhkan', 'Needed Blood Type')}</span>
              <select
                value={bloodType}
                onChange={(e) => setBloodType(e.target.value)}
                className="w-36 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono-tabular text-slate-100 outline-none"
              >
                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </label>
          )}

          <label className="block space-y-1 text-xs">
            <span className="text-slate-300">{tr(language, 'Judul Singkat (tanpa alamat rumah)', 'Short Title (no exact address)')}</span>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={tr(language, 'Contoh: Butuh mobil siaga ke RSUD Kuningan', 'Example: Need standby car to regional hospital')}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-rose-400"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-3 text-xs">
            <label className="space-y-1 sm:col-span-2">
              <span className="text-slate-300">{tr(language, 'Catatan Logistik', 'Logistics Note')}</span>
              <input
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={tr(language, 'Hubungi lewat Guardian hub...', 'Contact via hub Guardian...')}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-300">{tr(language, 'Apresiasi Pi', 'Support Pi')}</span>
              <input
                type="number"
                min="0"
                step="0.5"
                value={rewardPi}
                onChange={(e) => setRewardPi(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono-tabular text-slate-100 outline-none"
              />
            </label>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-rose-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-rose-400"
          >
            {tr(language, 'Posting ke Peta Mendesak (Privat Hub)', 'Post Urgent Need (Hub Privacy)')}
          </button>
        </form>

        {/* Health Fund Transparent Disbursement */}
        <div className="psl-panel space-y-4 p-5">
          <h2 className="font-display text-base font-semibold text-white">
            {tr(language, 'Transparansi Penyaluran Dana Kesehatan', 'Transparent Health Fund Ledger')}
          </h2>
          <div className="space-y-2.5">
            {healthDisbursements.map((d) => (
              <div key={d.id} className="flex items-start justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs">
                <div>
                  <p className="font-medium text-slate-100">{d.title}</p>
                  <p className="mt-0.5 text-slate-500">
                    {d.hub} · {d.category} · {d.date} · {tr(language, 'Verifikasi:', 'Verified:')} {d.verifiedBy}
                  </p>
                </div>
                <span className="shrink-0 font-mono-tabular font-bold text-amber-300">
                  {d.amountPi.toFixed(1)} Pi
                </span>
              </div>
            ))}
          </div>

          <form onSubmit={handleDisburse} className="space-y-2 border-t border-slate-800/80 pt-3 text-xs">
            <p className="text-[11px] text-slate-400">
              {tr(language, 'Catat penyaluran baru (simulasi Guardian):', 'Record disbursement (Guardian simulation):')}
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              <input
                value={disbTitle}
                onChange={(e) => setDisbTitle(e.target.value)}
                placeholder={tr(language, 'Keterangan bantuan...', 'Aid note...')}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none sm:col-span-2"
              />
              <input
                type="number"
                min="0.5"
                step="0.5"
                value={disbAmount}
                onChange={(e) => setDisbAmount(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono-tabular text-slate-100 outline-none"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={disbCategory}
                onChange={(e) => setDisbCategory(e.target.value as typeof disbCategory)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none"
              >
                <option value="Transport">Transport</option>
                <option value="Medicine">Medicine</option>
                <option value="Emergency Aid">Emergency Aid</option>
              </select>
              <button
                type="submit"
                className="flex-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 font-semibold text-emerald-200 hover:bg-emerald-500/25"
              >
                {tr(language, 'Catat Penyaluran', 'Record Aid')}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Active Health Needs */}
      {healthNeeds.length > 0 && (
        <div className="psl-panel p-5">
          <h2 className="font-display mb-3 text-base font-semibold text-white">
            {tr(language, 'Permintaan Medis Aktif (Privat Hub)', 'Active Urgent Health Needs (Hub Only)')}
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {healthNeeds.map((n) => (
              <div key={n.id} className="rounded-xl border border-rose-500/40 bg-rose-950/15 p-3.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-white">{n.titleId}</p>
                  <span className="rounded-md bg-rose-500/20 px-2 py-0.5 font-mono-tabular text-[10px] text-rose-200">
                    URGENT
                  </span>
                </div>
                <p className="mt-1 text-slate-300">{n.details}</p>
                <p className="mt-2 flex items-center gap-2 font-mono-tabular text-[11px] text-cyan-300">
                  <Lock className="h-3 w-3" /> {n.location} · {n.quantity}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Opt-in Volunteer Directory */}
      <div className="psl-panel p-5">
        <h2 className="font-display mb-4 text-base font-semibold text-white">
          {tr(language, 'Direktori Relawan Sukarela (Opt-In)', 'Opt-In Volunteer Directory')}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {healthVolunteers.map((vol) => (
            <div key={vol.id} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-white">{vol.name}</span>
                {vol.bloodType && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-rose-500/40 bg-rose-500/15 px-2 py-0.5 font-mono-tabular text-[11px] text-rose-200">
                    <Droplets className="h-3 w-3" /> {vol.bloodType}
                  </span>
                )}
              </div>
              <p className="mt-0.5 font-mono-tabular text-[11px] text-slate-400">
                {vol.role} · {vol.hub}
              </p>
              <p className="mt-2 text-slate-300">{language === 'id' ? vol.noteId : vol.noteEn}</p>
              <p className="mt-2 flex items-center gap-1.5 font-mono-tabular text-[11px] text-cyan-300">
                <ShieldCheck className="h-3.5 w-3.5" /> MIZAN {vol.trustScore}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
