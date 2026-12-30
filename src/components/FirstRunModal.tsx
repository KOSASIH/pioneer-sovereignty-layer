import { Eye, Globe2, ShieldCheck, Store, User, WifiOff } from 'lucide-react';
import { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { LANGUAGE_META, tr } from '../i18n/translations';
import { Language, UserRole } from '../types';

export function FirstRunModal() {
  const {
    onboardingDone,
    firstRunDone,
    completeFirstRun,
    federationHubs,
    language,
    accessibility,
  } = usePSL();

  const [selectedRole, setSelectedRole] = useState<'pioneer' | 'shop_owner' | 'guardian' | 'guest'>('pioneer');
  const [selectedLang, setSelectedLang] = useState<Language>(language);
  const [selectedHub, setSelectedHub] = useState<string>(federationHubs[0]?.name ?? 'Luragung');
  const [dataSaver, setDataSaver] = useState<boolean>(accessibility.dataSaver);

  if (!onboardingDone || firstRunDone) return null;

  const roles: Array<{
    key: 'pioneer' | 'shop_owner' | 'guardian' | 'guest';
    icon: typeof User;
    titleId: string;
    titleEn: string;
    descId: string;
    descEn: string;
  }> = [
    {
      key: 'pioneer',
      icon: User,
      titleId: 'Pionir',
      titleEn: 'Pioneer',
      descId: 'Belanja aman, cek penipuan, dan bangun reputasi MIZAN.',
      descEn: 'Trade safely, verify accounts, and build MIZAN trust.',
    },
    {
      key: 'shop_owner',
      icon: Store,
      titleId: 'Pemilik Warung',
      titleEn: 'Shop Owner',
      descId: 'Terima Pi lewat QR dan pantau harga wajar harian.',
      descEn: 'Accept Pi via QR and check daily fair prices.',
    },
    {
      key: 'guardian',
      icon: ShieldCheck,
      titleId: 'Guardian',
      titleEn: 'Guardian',
      descId: 'Bantu moderasi laporan dan lindungi warga hub lokal.',
      descEn: 'Review reports and protect local hub members.',
    },
    {
      key: 'guest',
      icon: Eye,
      titleId: 'Lihat-lihat Dulu (Tamu)',
      titleEn: 'Just Looking (Guest)',
      descId: 'Jelajahi semua halaman tanpa memindahkan Pi.',
      descEn: 'Explore everything read-only without moving Pi.',
    },
  ];

  const handleStart = () => {
    const isGuest = selectedRole === 'guest';
    const mappedRole: UserRole = isGuest ? 'pioneer' : selectedRole;
    completeFirstRun({
      role: mappedRole,
      guest: isGuest,
      language: selectedLang,
      hub: selectedHub,
      dataSaver,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[72] flex items-center justify-center bg-[#02040a]/90 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={tr(selectedLang, 'Mulai Ramah di PSL V7', 'Friendly PSL V7 Setup')}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-cyan-400/35 bg-[#070c19] p-6 shadow-2xl sm:p-8">
        <p className="font-mono-tabular text-xs uppercase tracking-[0.2em] text-cyan-300">
          PSL V7 · {tr(selectedLang, 'Pengaturan Awal Singkat', 'Quick Friendly Setup')}
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
          {tr(selectedLang, 'Siapa Anda Hari Ini?', 'Who Are You Today?')}
        </h2>
        <p className="mt-1 text-sm text-slate-300">
          {tr(
            selectedLang,
            'Pilihan ini bisa diubah kapan saja. Tidak perlu akun rumit dan tidak pernah meminta passphrase.',
            'You can change this anytime. No complex account setup and zero passphrase requests.'
          )}
        </p>

        {/* Role picker */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {roles.map((role) => {
            const Icon = role.icon;
            const active = selectedRole === role.key;
            return (
              <button
                key={role.key}
                type="button"
                onClick={() => setSelectedRole(role.key)}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                  active
                    ? 'border-cyan-400 bg-cyan-500/15 text-white'
                    : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
                    active ? 'border-cyan-300 bg-cyan-400/20 text-cyan-200' : 'border-white/10 bg-black/30 text-slate-400'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-base font-bold text-white">
                    {selectedLang === 'en' ? role.titleEn : role.titleId}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-300">
                    {selectedLang === 'en' ? role.descEn : role.descId}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Language & Nearest Hub */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Globe2 className="h-3.5 w-3.5 text-cyan-300" />
              {tr(selectedLang, 'Bahasa Utama', 'Language')}
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {(['id', 'en', 'tl', 'ha'] as Language[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setSelectedLang(code)}
                  className={`min-h-[40px] rounded-lg border text-xs font-mono-tabular font-semibold ${
                    selectedLang === code
                      ? 'border-violet-400 bg-violet-500/25 text-white'
                      : 'border-white/10 bg-black/30 text-slate-400 hover:text-white'
                  }`}
                  title={LANGUAGE_META[code].label}
                >
                  {LANGUAGE_META[code].code}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              {tr(selectedLang, 'Hub Terdekat', 'Nearest Hub')}
            </span>
            <select
              value={selectedHub}
              onChange={(e) => setSelectedHub(e.target.value)}
              className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#050914] px-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
            >
              {federationHubs.map((h) => (
                <option key={h.id} value={h.name}>
                  {h.name} ({h.country})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Data Saver Toggle */}
        <button
          type="button"
          onClick={() => setDataSaver((v) => !v)}
          aria-pressed={dataSaver}
          className={`mt-5 flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition ${
            dataSaver ? 'border-amber-400/60 bg-amber-500/15' : 'border-white/10 bg-white/[0.03]'
          }`}
        >
          <div className="flex items-start gap-3">
            <WifiOff className={`mt-0.5 h-5 w-5 shrink-0 ${dataSaver ? 'text-amber-300' : 'text-slate-400'}`} />
            <div>
              <p className="text-sm font-bold text-white">
                {tr(selectedLang, 'Mode Hemat Data / HP Ringan', 'Data Saver / Low-End Phone')}
              </p>
              <p className="text-xs text-slate-300">
                {tr(
                  selectedLang,
                  'Mematikan efek bintang & globe bergerak agar aplikasi lebih cepat dan irit kuota.',
                  'Replaces animated starfield and globe with crisp static visuals to save battery and data.'
                )}
              </p>
            </div>
          </div>
          <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${dataSaver ? 'bg-amber-400' : 'bg-slate-700'}`}>
            <span className={`absolute top-1 h-4 w-4 rounded-full bg-slate-950 transition ${dataSaver ? 'left-6' : 'left-1'}`} />
          </span>
        </button>

        <button
          type="button"
          onClick={handleStart}
          className="mt-6 min-h-[50px] w-full rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-sm font-bold text-white shadow-lg transition hover:brightness-110 sm:text-base"
        >
          {selectedRole === 'guest'
            ? tr(selectedLang, 'Mulai sebagai Tamu (Baca Saja)', 'Start as Guest (Read Only)')
            : tr(selectedLang, 'Masuk ke PSL V7', 'Enter PSL V7')}
        </button>
      </div>
    </div>
  );
}
