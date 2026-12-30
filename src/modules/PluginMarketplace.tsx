import { CheckCircle2, Lock, Plus, Puzzle, ShieldCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { tr } from '../i18n/translations';
import { CommunityPlugin } from '../types';

const PERMISSION_OPTIONS = [
  'Read public hub directory',
  'Read Pioneer trust score',
  'Read fair price oracle',
  'Create psl://pay payment request',
];

export function PluginMarketplace() {
  const {
    language,
    communityPlugins,
    installedPluginIds,
    installPlugin,
    uninstallPlugin,
    submitCommunityPlugin,
  } = usePSL();

  const [showSubmit, setShowSubmit] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CommunityPlugin['category']>('Commerce');
  const [description, setDescription] = useState('');
  const [perms, setPerms] = useState<string[]>(['Read public hub directory']);

  const togglePerm = (perm: string) => {
    setPerms((prev) => (prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    submitCommunityPlugin({ name, category, description, permissions: perms });
    setName('');
    setDescription('');
    setShowSubmit(false);
  };

  const myPlugins = communityPlugins.filter((p) => installedPluginIds.includes(p.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.18em] text-violet-400">
            PSL V7 · {tr(language, 'EKOSISTEM PLUGIN KOMUNITAS', 'COMMUNITY PLUGIN ECOSYSTEM')}
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-wide text-slate-100 sm:text-3xl">
            {tr(language, 'Pasar Plugin Komunitas', 'Community Plugin Marketplace')}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            {tr(
              language,
              'Perluas PSL dengan modul buatan warga. Aturan mutlak: plugin tidak pernah mendapatkan akses passphrase dompet Pi, selamanya.',
              'Extend PSL with community-built tools. Hard rule: plugins never receive passphrase access, ever.'
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowSubmit((v) => !v)}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-violet-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-400"
        >
          <Plus className="h-4 w-4" />
          {tr(language, 'Ajukan Plugin', 'Submit Plugin')}
        </button>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-950/25 px-4 py-2.5 text-xs text-rose-100">
        <Lock className="h-4 w-4 shrink-0 text-rose-300" />
        <span>
          {tr(
            language,
            'Keamanan Protokol: Tidak ada plugin yang dapat meminta atau membaca 24 kata passphrase Anda.',
            'Protocol Guardrail: Plugins never get passphrase access, ever.'
          )}
        </span>
      </div>

      {showSubmit && (
        <form onSubmit={handleSubmit} className="psl-panel-violet space-y-4 p-5 text-xs">
          <h2 className="font-display text-base font-semibold text-white">
            {tr(language, 'Kirim Plugin ke Tinjauan Guardian', 'Submit Plugin for Guardian Review')}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={tr(language, 'Nama plugin...', 'Plugin name...')}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CommunityPlugin['category'])}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
            >
              {['Commerce', 'Agriculture', 'Finance', 'Aid', 'Education', 'Water'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={tr(language, 'Manfaat singkat untuk komunitas...', 'Short description...')}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
          />
          <div className="space-y-1.5">
            <p className="text-slate-300">{tr(language, 'Daftar Izin (Passphrase tidak diizinkan):', 'Requested Permissions (no passphrase allowed):')}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {PERMISSION_OPTIONS.map((p) => (
                <label key={p} className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-slate-200">
                  <input type="checkbox" checked={perms.includes(p)} onChange={() => togglePerm(p)} />
                  <span>{p}</span>
                </label>
              ))}
            </div>
          </div>
          <button type="submit" className="rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-slate-950 hover:bg-emerald-400">
            {tr(language, 'Kirim untuk Tinjauan', 'Submit for Review')}
          </button>
        </form>
      )}

      {/* My Plugins */}
      {myPlugins.length > 0 && (
        <div className="psl-panel-cyan p-5">
          <h2 className="font-display mb-3 text-base font-semibold text-white">
            {tr(language, 'Plugin Saya (Terpasang)', 'My Installed Plugins')} ({myPlugins.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {myPlugins.map((mp) => (
              <div
                key={mp.id}
                className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/40 bg-slate-950/70 px-3 py-1.5 text-xs"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span className="font-semibold text-white">{mp.name}</span>
                <button
                  type="button"
                  onClick={() => uninstallPlugin(mp.id)}
                  className="text-slate-400 hover:text-rose-300"
                  aria-label={`Uninstall ${mp.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Marketplace Catalog */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {communityPlugins.map((plg) => {
          const installed = installedPluginIds.includes(plg.id);
          return (
            <div key={plg.id} className="psl-panel flex flex-col justify-between space-y-4 p-5 text-xs">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Puzzle className="h-4 w-4 text-violet-300" />
                    <span className="font-display text-sm font-bold text-white">{plg.name}</span>
                  </div>
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                      plg.reviewStatus === 'Approved'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {plg.reviewStatus}
                  </span>
                </div>
                <p className="text-slate-300">
                  {language === 'id' ? plg.descriptionId : plg.descriptionEn}
                </p>
                <p className="font-mono-tabular text-[11px] text-slate-400">
                  {plg.builderName} ({plg.builderHandle}) · {plg.hub} · v{plg.version}
                </p>
                <div className="space-y-1 border-t border-slate-800/80 pt-2">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">
                    {tr(language, 'Izin diminta:', 'Permissions:')}
                  </p>
                  {plg.permissions.map((perm) => (
                    <div key={perm} className="flex items-center gap-1.5 text-[11px] text-cyan-200">
                      <ShieldCheck className="h-3 w-3 shrink-0" />
                      <span>{perm}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2">
                <span className="font-mono-tabular text-[11px] text-slate-400">
                  {plg.installs} installs · MIZAN {plg.trustRequirement}+
                </span>
                <button
                  type="button"
                  disabled={installed}
                  onClick={() => installPlugin(plg.id)}
                  className="rounded-lg bg-violet-500 px-3 py-1.5 font-semibold text-white transition hover:bg-violet-400 disabled:bg-emerald-600/35 disabled:text-emerald-200"
                >
                  {installed ? tr(language, 'Terpasang', 'Installed') : tr(language, 'Pasang', 'Install')}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
