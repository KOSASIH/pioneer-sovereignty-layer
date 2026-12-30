import { useState } from 'react';
import {
  BadgeCheck,
  Check,
  Clock,
  Copy,
  MapPin,
  Printer,
  Share2,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { QrMatrix } from '../components/QrMatrix';
import { usePSL } from '../context/PSLContext';
import { tr } from '../i18n/translations';
import { OnboardedShop, ShopProductDraft, ShopVerificationLevel } from '../types';

const BADGE_STYLE: Record<ShopVerificationLevel, string> = {
  Registered: 'border-slate-400/40 bg-slate-500/15 text-slate-200',
  'MIZAN Verified': 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200',
  'Community Trusted': 'border-violet-400/50 bg-violet-500/15 text-violet-200',
  'Sovereign Shop': 'border-amber-400/60 bg-amber-500/20 text-amber-200',
};

const EMPTY_PRODUCTS: ShopProductDraft[] = [
  { name: 'Beras Lokal 5kg', pricePi: 2.4, unit: 'karung' },
  { name: 'Minyak Goreng 1L', pricePi: 0.7, unit: 'botol' },
  { name: 'Gula Pasir 1kg', pricePi: 0.5, unit: 'pack' },
  { name: 'Telur Segar 1kg', pricePi: 1.1, unit: 'kg' },
  { name: 'Air Galon Isi Ulang', pricePi: 0.3, unit: 'galon' },
];

export function ShopOnboardingKit() {
  const { onboardedShops, onboardShop, currentPioneer, language, pushToast, setActiveModule } = usePSL();

  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Grocery / Sembako');
  const [location, setLocation] = useState('Luragung');
  const [ownerUsername, setOwnerUsername] = useState(currentPioneer.handle);
  const [openingHours, setOpeningHours] = useState('07:00 - 21:00');
  const [acceptsPi, setAcceptsPi] = useState(true);
  const [products, setProducts] = useState<ShopProductDraft[]>(EMPTY_PRODUCTS);
  const [selectedShop, setSelectedShop] = useState<OnboardedShop>(onboardedShops[0]);
  const [copiedUri, setCopiedUri] = useState(false);

  const handleProductChange = (idx: number, patch: Partial<ShopProductDraft>) => {
    setProducts((prev) => prev.map((p, i) => (i === idx ? { ...p, ...patch } : p)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      pushToast(tr(language, 'Nama warung wajib diisi', 'Shop name is required'), undefined, 'rose');
      return;
    }
    const created = onboardShop({
      name,
      category,
      location,
      ownerUsername: ownerUsername || currentPioneer.handle,
      openingHours: openingHours || '07:00 - 20:00',
      acceptsPi,
      products,
    });
    setSelectedShop(created);
    setName('');
    setStep(1);
    pushToast(
      tr(language, 'Poster QR Warung siap!', 'Shop QR Poster Ready!'),
      created.name,
      'emerald'
    );
  };

  const copyPosterText = async (shop: OnboardedShop) => {
    const caption = `Kami Menerima Pi — Dilindungi MIZAN\n${shop.name} (${shop.location})\nOwner: ${shop.ownerUsername}\nPay URI: ${shop.qrUri}`;
    try {
      await navigator.clipboard.writeText(caption);
      setCopiedUri(true);
      pushToast(tr(language, 'Info poster QR disalin', 'QR poster details copied'), shop.name, 'emerald');
      window.setTimeout(() => setCopiedUri(false), 1800);
    } catch {
      pushToast(tr(language, 'Gagal menyalin', 'Copy failed'), undefined, 'rose');
    }
  };

  return (
    <div className="space-y-6">
      <div className="psl-panel-gold rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-amber-200">
              <Store className="h-3.5 w-3.5" />
              <span>{tr(language, 'Kit Onboarding Warung (< 3 Menit)', 'Shop Onboarding Kit (< 3 Min)')}</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-wide text-white sm:text-3xl">
              {tr(language, 'Daftarkan Warung Saya', 'Register My Shop', 'Irehistro ang Tindahan Ko', 'Yi Rajistar Shagona')}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">
              {tr(
                language,
                'Masukkan profil warung dan 5 produk pertama. Sistem otomatis menerbitkan poster QR psl://pay dan mendaftarkannya ke Peta Gotong Royong.',
                'Add shop details and your first 5 items. PSL generates a printable psl://pay QR poster and lists the shop in the Needs Map.'
              )}
            </p>
          </div>
          <div className="flex gap-2">
            {(['Registered', 'MIZAN Verified', 'Community Trusted', 'Sovereign Shop'] as ShopVerificationLevel[]).map(
              (lvl) => (
                <span key={lvl} className={`hidden rounded-lg border px-2 py-1 text-[10px] font-semibold xl:inline-flex ${BADGE_STYLE[lvl]}`}>
                  {lvl}
                </span>
              )
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Guided Form */}
        <form onSubmit={handleSubmit} className="psl-panel space-y-5 rounded-2xl p-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  step === 1 ? 'bg-violet-500 text-white' : 'bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                1. {tr(language, 'Identitas Warung', 'Shop Info')}
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  step === 2 ? 'bg-violet-500 text-white' : 'bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                2. {tr(language, '5 Produk Pertama', 'First 5 Products')}
              </button>
            </div>
            <span className="text-[11px] text-slate-400">
              {tr(language, 'Tanpa janji profit', 'Utility only')}
            </span>
          </div>

          {step === 1 ? (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs text-slate-300">
                  {tr(language, 'Nama Warung / Usaha', 'Shop Name')}
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Warung Barokah Jaya"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </label>
                <label className="block text-xs text-slate-300">
                  {tr(language, 'Kategori', 'Category')}
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  >
                    <option value="Grocery / Sembako">Grocery / Sembako</option>
                    <option value="Farm Produce">Farm Produce</option>
                    <option value="Food & Beverage">Food & Beverage</option>
                    <option value="Repair & Tools">Repair & Tools</option>
                    <option value="Pharmacy / Health">Pharmacy / Health</option>
                  </select>
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs text-slate-300">
                  {tr(language, 'Lokasi / Hub', 'Location / Hub')}
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </label>
                <label className="block text-xs text-slate-300">
                  {tr(language, 'Username Pemilik Pioneer', 'Owner Pioneer Username')}
                  <input
                    type="text"
                    value={ownerUsername}
                    onChange={(e) => setOwnerUsername(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs text-slate-300">
                  {tr(language, 'Jam Buka', 'Opening Hours')}
                  <input
                    type="text"
                    value={openingHours}
                    onChange={(e) => setOpeningHours(e.target.value)}
                    placeholder="06:00 - 21:00"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </label>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => setAcceptsPi((v) => !v)}
                    aria-pressed={acceptsPi}
                    className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      acceptsPi
                        ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200'
                        : 'border-white/15 bg-white/5 text-slate-300'
                    }`}
                  >
                    <span>{tr(language, 'Menerima Pembayaran Pi', 'Accepts Pi Payments')}</span>
                    <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${acceptsPi ? 'bg-emerald-400 text-slate-950' : 'bg-slate-700 text-slate-200'}`}>
                      {acceptsPi ? 'ON' : 'OFF'}
                    </span>
                  </button>
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="rounded-xl bg-violet-500 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-violet-400"
                >
                  {tr(language, 'Lanjut: Produk', 'Next: Products')}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {products.map((prod, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 rounded-lg border border-white/10 bg-black/25 p-2.5">
                  <input
                    type="text"
                    value={prod.name}
                    onChange={(e) => handleProductChange(idx, { name: e.target.value })}
                    placeholder={`Produk ${idx + 1}`}
                    aria-label={`Product ${idx + 1} name`}
                    className="col-span-6 rounded border border-white/10 bg-slate-950/70 px-2.5 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                  />
                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={prod.pricePi}
                    onChange={(e) => handleProductChange(idx, { pricePi: Number(e.target.value) || 0.1 })}
                    aria-label={`Product ${idx + 1} price in Pi`}
                    className="col-span-3 rounded border border-white/10 bg-slate-950/70 px-2.5 py-1.5 text-xs text-amber-300 focus:border-amber-400 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={prod.unit}
                    onChange={(e) => handleProductChange(idx, { unit: e.target.value })}
                    placeholder="unit"
                    aria-label={`Product ${idx + 1} unit`}
                    className="col-span-3 rounded border border-white/10 bg-slate-950/70 px-2.5 py-1.5 text-xs text-slate-300 focus:border-amber-400 focus:outline-none"
                  />
                </div>
              ))}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
                >
                  {tr(language, 'Kembali', 'Back')}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-950 shadow-lg shadow-amber-500/20 hover:brightness-110"
                >
                  {tr(language, 'Terbitkan Poster QR & Daftar', 'Publish QR Poster & Register')}
                </button>
              </div>
            </div>
          )}
        </form>

        {/* Printable Violet/Gold QR Payment Poster */}
        {selectedShop && (
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border-2 border-amber-400/50 bg-gradient-to-b from-[#20104a] via-[#120b28] to-[#211507] p-6 text-center shadow-[0_0_40px_rgba(139,92,246,0.22)]">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/50 bg-amber-500/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-amber-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>PSL · MIZAN Verified Economy</span>
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold tracking-wide text-white">
                {selectedShop.name}
              </h2>
              <p className="mt-1 text-xs text-violet-200">
                {selectedShop.category} · {selectedShop.location}
              </p>

              <div className="mt-5 flex justify-center">
                <QrMatrix
                  value={selectedShop.qrUri}
                  size={172}
                  darkColor="#1a0b38"
                  lightColor="#fefce8"
                  label={`Payment QR for ${selectedShop.name}`}
                />
              </div>

              <div className="mt-4 rounded-xl border border-amber-400/35 bg-black/40 px-3 py-2 font-mono-tabular text-[11px] text-amber-200 break-all">
                {selectedShop.qrUri}
              </div>

              <div className="mt-4 font-display text-sm font-bold tracking-wide text-amber-300">
                &ldquo;Kami Menerima Pi — Dilindungi MIZAN&rdquo;
              </div>
              <div className="mt-1 text-[11px] text-slate-300">
                {selectedShop.ownerUsername} · {selectedShop.openingHours}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => void copyPosterText(selectedShop)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
                >
                  {copiedUri ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{tr(language, 'Salin URI', 'Copy URI')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    window.print();
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>{tr(language, 'Cetak Poster', 'Print Poster')}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Registered Shops List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold uppercase tracking-widest text-slate-200">
            {tr(language, 'Warung Terdaftar', 'Registered Shops')} ({onboardedShops.length})
          </h2>
          <button
            type="button"
            onClick={() => setActiveModule('gotong-royong')}
            className="text-xs font-semibold text-cyan-300 hover:text-cyan-200"
          >
            {tr(language, 'Lihat di Peta Gotong Royong →', 'View in Needs Map →')}
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {onboardedShops.map((shop) => (
            <div
              key={shop.id}
              onClick={() => setSelectedShop(shop)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedShop(shop)}
              className={`psl-panel cursor-pointer rounded-2xl p-4 transition ${
                selectedShop?.id === shop.id ? 'border-amber-400/60 ring-1 ring-amber-400/30' : 'hover:border-violet-400/40'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-white">{shop.name}</h3>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-violet-300" />
                      {shop.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-cyan-300" />
                      {shop.openingHours}
                    </span>
                  </div>
                </div>
                <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${BADGE_STYLE[shop.verificationBadge]}`}>
                  <BadgeCheck className="h-3 w-3" />
                  {shop.verificationBadge}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {shop.products.slice(0, 5).map((p, idx) => (
                  <span
                    key={idx}
                    className="rounded-lg border border-white/10 bg-black/25 px-2 py-1 text-[11px] text-slate-200"
                  >
                    {p.name} · <span className="font-mono-tabular text-amber-300">{p.pricePi} Pi</span>
                  </span>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                <span>{shop.handle}</span>
                <span className="inline-flex items-center gap-1 text-violet-300">
                  <Share2 className="h-3 w-3" />
                  {tr(language, 'Pilih untuk Poster QR', 'Click to preview QR')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
