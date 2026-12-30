import { ArrowRight, CheckCircle2, Package, ShieldCheck, Truck, WifiOff } from 'lucide-react';
import { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { tr } from '../i18n/translations';
import { DeliveryStage } from '../types';

const STAGES: DeliveryStage[] = ['Requested', 'Picked Up', 'On Route', 'Delivered', 'Confirmed'];

export function GotongRoyongLogistics() {
  const {
    language,
    logisticsRoutes,
    deliveries,
    addLogisticsRoute,
    requestDelivery,
    advanceDeliveryStage,
    meshOnline,
  } = usePSL();

  const [tab, setTab] = useState<'board' | 'offer'>('board');
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [itemDesc, setItemDesc] = useState('');
  const [weightKg, setWeightKg] = useState('5');

  const [origin, setOrigin] = useState('Luragung');
  const [destination, setDestination] = useState('Cirebon');
  const [departureTime, setDepartureTime] = useState('08:30 WIB');
  const [capacityKg, setCapacityKg] = useState('40');
  const [rewardPiPerKg, setRewardPiPerKg] = useState('0.18');
  const [vehicle, setVehicle] = useState('Pick-up Komunitas');

  const handleRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRouteId) return;
    const ok = requestDelivery(selectedRouteId, itemDesc, Number(weightKg));
    if (ok) {
      setSelectedRouteId(null);
      setItemDesc('');
      setWeightKg('5');
    }
  };

  const handleOffer = (e: React.FormEvent) => {
    e.preventDefault();
    addLogisticsRoute({
      origin,
      destination,
      departureTime,
      capacityKg: Number(capacityKg),
      rewardPiPerKg: Number(rewardPiPerKg),
      vehicle,
    });
    setTab('board');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.18em] text-violet-400">
            {tr(language, 'JARINGAN ANTAR BARANG WARGA', 'COMMUNITY DELIVERY NETWORK')}
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-wide text-slate-100 sm:text-3xl">
            {tr(language, 'Logistik Gotong Royong', 'Gotong Royong Logistics')}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            {tr(
              language,
              'Titip barang pada Pionir yang memang sedang melakukan perjalanan. Pi hanya dilepas setelah penerima mengonfirmasi, dan kedua skor kepercayaan naik. Saat internet mati, konfirmasi masuk antrian mesh offline.',
              'Share cargo space with trusted Pioneers already traveling between hubs. Pi releases only upon receiver confirmation, boosting both trust scores. Offline confirmations queue cleanly in mesh.'
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('board')}
            className={`rounded-lg border px-3 py-2 text-xs font-medium ${
              tab === 'board'
                ? 'border-violet-400/60 bg-violet-500/20 text-white'
                : 'border-slate-800 bg-slate-900/60 text-slate-400'
            }`}
          >
            {tr(language, 'Papan Rute', 'Route Board')}
          </button>
          <button
            type="button"
            onClick={() => setTab('offer')}
            className={`rounded-lg border px-3 py-2 text-xs font-medium ${
              tab === 'offer'
                ? 'border-cyan-400/60 bg-cyan-500/20 text-white'
                : 'border-slate-800 bg-slate-900/60 text-slate-400'
            }`}
          >
            {tr(language, 'Tawarkan Bagasi', 'Offer Cargo Space')}
          </button>
        </div>
      </div>

      {!meshOnline && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
          <WifiOff className="h-4 w-4 shrink-0 text-amber-400" />
          <span>
            {tr(
              language,
              'Mode Offline aktif: konfirmasi pengiriman akan masuk antrian mesh (offline-queued).',
              'Offline mode active: delivery confirmations will queue in local mesh (offline-queued).'
            )}
          </span>
        </div>
      )}

      {tab === 'offer' ? (
        <form onSubmit={handleOffer} className="psl-panel-cyan max-w-2xl space-y-4 p-5">
          <h2 className="font-display text-base font-semibold text-white">
            {tr(language, 'Buka Rute Bagasi Komunitas', 'Publish a Community Cargo Route')}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 text-xs">
            <label className="space-y-1">
              <span className="text-slate-300">{tr(language, 'Kota / Hub Asal', 'Origin Hub')}</span>
              <input
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-cyan-400"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-300">{tr(language, 'Kota / Hub Tujuan', 'Destination Hub')}</span>
              <input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-cyan-400"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-300">{tr(language, 'Jam Berangkat', 'Departure Time')}</span>
              <input
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-cyan-400"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-300">{tr(language, 'Kendaraan', 'Vehicle')}</span>
              <input
                value={vehicle}
                onChange={(e) => setVehicle(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-cyan-400"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-300">{tr(language, 'Kapasitas (kg)', 'Capacity (kg)')}</span>
              <input
                type="number"
                min="5"
                value={capacityKg}
                onChange={(e) => setCapacityKg(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono-tabular text-slate-100 outline-none focus:border-cyan-400"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-300">{tr(language, 'Imbalan Pi / kg', 'Reward Pi / kg')}</span>
              <input
                type="number"
                step="0.01"
                min="0.05"
                value={rewardPiPerKg}
                onChange={(e) => setRewardPiPerKg(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono-tabular text-slate-100 outline-none focus:border-cyan-400"
              />
            </label>
          </div>
          <button
            type="submit"
            className="rounded-lg bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400"
          >
            {tr(language, 'Publikasikan Rute', 'Publish Route')}
          </button>
        </form>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {logisticsRoutes.map((route) => {
            const isSelected = selectedRouteId === route.id;
            return (
              <div key={route.id} className="psl-panel space-y-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 font-display text-base font-semibold text-white">
                      <span>{route.origin}</span>
                      <ArrowRight className="h-4 w-4 text-violet-400" />
                      <span>{route.destination}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {route.vehicle} · {route.departureTime}
                    </p>
                  </div>
                  <div className="rounded-md border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 font-mono-tabular text-xs font-semibold text-amber-300">
                    {route.rewardPiPerKg.toFixed(2)} Pi/kg
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 text-slate-300">
                    <ShieldCheck className="h-4 w-4 text-cyan-400" />
                    <span>{route.courierName}</span>
                    <span className="font-mono-tabular text-cyan-300">({route.courierTrust})</span>
                  </div>
                  <span className="font-mono-tabular text-slate-400">
                    {route.availableKg}/{route.capacityKg} kg {tr(language, 'sisa', 'free')}
                  </span>
                </div>

                {!isSelected ? (
                  <button
                    type="button"
                    disabled={route.availableKg < 1}
                    onClick={() => setSelectedRouteId(route.id)}
                    className="w-full rounded-lg border border-violet-500/40 bg-violet-500/15 px-3 py-2 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/25 disabled:opacity-40"
                  >
                    {tr(language, 'Minta Pengiriman di Rute Ini', 'Request Delivery on This Route')}
                  </button>
                ) : (
                  <form onSubmit={handleRequest} className="space-y-2.5 rounded-lg border border-violet-500/40 bg-slate-950/70 p-3 text-xs">
                    <input
                      required
                      value={itemDesc}
                      onChange={(e) => setItemDesc(e.target.value)}
                      placeholder={tr(language, 'Barang yang dititipkan (mis: 5kg gula)...', 'Item description...')}
                      className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 outline-none focus:border-violet-400"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        max={route.availableKg}
                        value={weightKg}
                        onChange={(e) => setWeightKg(e.target.value)}
                        className="w-24 rounded-md border border-slate-700 bg-slate-900 px-3 py-2 font-mono-tabular text-slate-100 outline-none"
                      />
                      <span className="text-slate-400">
                        kg ·{' '}
                        <strong className="font-mono-tabular text-amber-300">
                          {(Math.max(1, Number(weightKg) || 1) * route.rewardPiPerKg).toFixed(2)} Pi
                        </strong>
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 rounded-md bg-violet-500 px-3 py-2 font-semibold text-white hover:bg-violet-400"
                      >
                        {tr(language, 'Cocokkan Kurir', 'Match Courier')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedRouteId(null)}
                        className="rounded-md border border-slate-700 px-3 py-2 text-slate-300"
                      >
                        {tr(language, 'Batal', 'Cancel')}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Active Deliveries Timeline */}
      <div className="psl-panel p-5">
        <div className="mb-4 flex items-center gap-2">
          <Truck className="h-5 w-5 text-cyan-400" />
          <h2 className="font-display text-base font-semibold text-white">
            {tr(language, 'Linimasa Pengiriman Aktif', 'Active Delivery Timeline')}
          </h2>
        </div>

        <div className="space-y-4">
          {deliveries.map((del) => {
            const stageIdx = STAGES.indexOf(del.stage);
            const done = del.stage === 'Confirmed';
            return (
              <div key={del.id} className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-white">
                      <Package className="h-4 w-4 text-violet-300" />
                      <span>{del.itemDesc}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      {del.origin} → {del.destination} · {del.weightKg}kg · {del.courierName}
                    </p>
                  </div>
                  <div className="text-right font-mono-tabular">
                    <p className="text-sm font-bold text-amber-300">{del.rewardPi.toFixed(2)} Pi</p>
                    <p className="text-[11px] text-slate-400">{del.txStatus}</p>
                  </div>
                </div>

                {/* Stage Tracker */}
                <div className="grid grid-cols-5 gap-1.5">
                  {STAGES.map((st, idx) => {
                    const reached = idx <= stageIdx;
                    return (
                      <div key={st} className="space-y-1">
                        <div
                          className={`h-1.5 rounded-full transition-colors ${
                            reached ? 'bg-gradient-to-r from-violet-400 to-cyan-400' : 'bg-slate-800'
                          }`}
                        />
                        <p className={`text-[10px] truncate ${reached ? 'text-cyan-200 font-medium' : 'text-slate-600'}`}>
                          {st}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <p className="text-[11px] text-slate-400">
                    {del.timeline[del.timeline.length - 1]?.note}
                  </p>
                  {!done ? (
                    <button
                      type="button"
                      onClick={() => advanceDeliveryStage(del.id)}
                      className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
                    >
                      {del.stage === 'Delivered'
                        ? tr(language, 'Konfirmasi Terima & Lepas Pi', 'Confirm Receipt & Release Pi')
                        : tr(language, `Lanjut: ${STAGES[stageIdx + 1]}`, `Advance: ${STAGES[stageIdx + 1]}`)}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      {tr(language, 'Selesai & trust naik', 'Confirmed & trust boosted')}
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
