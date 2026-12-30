import {
  Activity,
  Award,
  Check,
  Code2,
  Copy,
  KeyRound,
  Play,
  Radio,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { calculateTrustBreakdown, usePSL } from '../context/PSLContext';
import { PROTOCOL_EVENT_TYPES, PSL_CHANGELOG } from '../data/v6SeedData';
import { pickTrustLabel, tr } from '../i18n/translations';
import { ApiPlaygroundResult, executeSimulatedApiCall } from '../services/protocolService';
import { ProtocolEventType, ScamCategory } from '../types';

type EndpointKey =
  | 'GET /api/v1/trust/:username'
  | 'GET /api/v1/hubs'
  | 'GET /api/v1/prices/:item'
  | 'POST /api/v1/report-scam'
  | 'POST /api/v1/payment-request';

export function OpenProtocol() {
  const {
    language,
    pioneers,
    federationHubs,
    oracleItems,
    demoApiKeys,
    apiRequestsToday,
    subscribedEvents,
    webhookLogs,
    generateDemoApiKey,
    revokeDemoApiKey,
    recordApiCall,
    toggleWebhookEvent,
    simulateWebhookDelivery,
    pushToast,
  } = usePSL();

  const [tab, setTab] = useState<'playground' | 'keys' | 'badge' | 'webhooks' | 'status'>('playground');

  // Playground state
  const [endpoint, setEndpoint] = useState<EndpointKey>('GET /api/v1/trust/:username');
  const [paramUser, setParamUser] = useState(pioneers[0]?.handle ?? '@deden.luragung');
  const [paramItem, setParamItem] = useState('beras');
  const [scamTarget, setScamTarget] = useState('@fake_pi_promo');
  const [scamCat, setScamCat] = useState<ScamCategory>('minta_passphrase');
  const [scamNote, setScamNote] = useState('Asked for 24-word passphrase via DM');
  const [payTo, setPayTo] = useState('warung.berkah');
  const [payAmount, setPayAmount] = useState('3.5');
  const [payMemo, setPayMemo] = useState('beras');
  const [apiResult, setApiResult] = useState<ApiPlaygroundResult | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Keys state
  const [keyLabel, setKeyLabel] = useState('Warung App Sandbox');
  const activeKey = useMemo(() => demoApiKeys.find((k) => !k.revoked), [demoApiKeys]);

  // Badge state
  const [badgePioneerId, setBadgePioneerId] = useState(pioneers[0]?.id ?? 'p-1');
  const [badgeSize, setBadgeSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [badgeTheme, setBadgeTheme] = useState<'dark' | 'light'>('dark');

  // Webhook state
  const [webhookUrl, setWebhookUrl] = useState('https://demo-shop.local/hooks/psl');
  const [selectedEventSample, setSelectedEventSample] = useState<ProtocolEventType>('trust.updated');

  const badgePioneer = pioneers.find((p) => p.id === badgePioneerId) ?? pioneers[0];
  const badgeBreakdown = calculateTrustBreakdown(badgePioneer);
  const badgeLevel = pickTrustLabel(badgeBreakdown.levelKey, language);
  const badgeHub = badgePioneer.location.split(',')[0]?.trim() || 'Luragung';
  const passportLink = `https://psl.network/passport/${encodeURIComponent(badgePioneer.handle)}`;

  const badgeHtmlSnippet = `<a href="${passportLink}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:10px;padding:${badgeSize === 'sm' ? '6px 10px' : badgeSize === 'lg' ? '14px 18px' : '10px 14px'};border-radius:12px;border:1px solid ${badgeTheme === 'dark' ? '#38bdf8' : '#0284c7'};background:${badgeTheme === 'dark' ? '#070b18' : '#f8fafc'};color:${badgeTheme === 'dark' ? '#f8fafc' : '#0f172a'};font-family:sans-serif;text-decoration:none;"><strong>${badgePioneer.handle}</strong><span>MIZAN ${badgeBreakdown.total} · ${badgeLevel} · ${badgeHub}</span></a>`;

  const badgeMarkdownSnippet = `[![MIZAN Trust ${badgeBreakdown.total}](https://img.shields.io/badge/MIZAN%20Trust-${badgeBreakdown.total}%2F1000-06B6D4?style=for-the-badge)](${passportLink}) <!-- ${badgePioneer.handle} · ${badgeLevel} · ${badgeHub} · PSL V7 -->`;

  const copyText = async (id: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      pushToast(label, undefined, 'emerald');
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      pushToast(tr(language, 'Salin manual', 'Copy manually'), undefined, 'gold');
    }
  };

  const handleSend = () => {
    const res = executeSimulatedApiCall({
      endpoint,
      username: paramUser,
      item: paramItem,
      scamTarget,
      scamCategory: scamCat,
      scamNote,
      payTo,
      payAmount: Number(payAmount),
      payMemo,
      demoKey: activeKey?.key,
      pioneers,
      hubs: federationHubs,
      oracleItems,
    });
    setApiResult(res);
    recordApiCall(activeKey?.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.18em] text-cyan-400">
            PSL V7 · {tr(language, 'PROTOKOL TERBUKA & INTEROPERABILITAS', 'OPEN PROTOCOL & INTEROPERABILITY')}
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-wide text-slate-100 sm:text-3xl">
            {tr(language, 'PSL Open Protocol & API v1', 'PSL Open Protocol & API v1')}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            {tr(
              language,
              'Standar terbuka: aplikasi, warung, dan hub lain dapat membaca kepercayaan MIZAN dan reputasi Pionir tanpa izin tertutup. Endpoint baca bersifat publik; endpoint tulis butuh sesi bertanda tangan di Real Mode.',
              'Open standard: external apps, shops, and hubs can read MIZAN trust and Pioneer reputation without gated permission. Read endpoints are public; write endpoints require a signed session in Real Mode.'
            )}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2 font-mono-tabular text-xs text-emerald-200">
          API v1 · {apiRequestsToday} {tr(language, 'req hari ini', 'req today')}
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'playground', icon: Code2, label: tr(language, 'API Playground', 'API Playground') },
          { id: 'keys', icon: KeyRound, label: tr(language, 'Developer Keys', 'Developer Keys') },
          { id: 'badge', icon: Award, label: tr(language, 'Embed Trust Badge', 'Trust Badge Embed') },
          { id: 'webhooks', icon: Radio, label: tr(language, 'Webhook & Events', 'Webhooks & Events') },
          { id: 'status', icon: Activity, label: tr(language, 'Health & Changelog', 'Health & Changelog') },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition ${
                active
                  ? 'border-cyan-400/60 bg-cyan-500/20 text-white'
                  : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: API PLAYGROUND */}
      {tab === 'playground' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="psl-panel space-y-4 p-5 lg:col-span-5">
            <h2 className="font-display text-base font-semibold text-white">
              {tr(language, 'Pilih Endpoint Publik / Simulasi', 'Select Endpoint')}
            </h2>
            <div className="space-y-1.5 text-xs font-mono-tabular">
              {(
                [
                  'GET /api/v1/trust/:username',
                  'GET /api/v1/hubs',
                  'GET /api/v1/prices/:item',
                  'POST /api/v1/report-scam',
                  'POST /api/v1/payment-request',
                ] as EndpointKey[]
              ).map((ep) => {
                const isPost = ep.startsWith('POST');
                const active = endpoint === ep;
                return (
                  <button
                    key={ep}
                    type="button"
                    onClick={() => setEndpoint(ep)}
                    className={`flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left transition ${
                      active
                        ? 'border-violet-400/60 bg-violet-500/20 text-white'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span className="truncate">{ep}</span>
                    <span
                      className={`ml-2 shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        isPost ? 'bg-amber-500/20 text-amber-300' : 'bg-cyan-500/20 text-cyan-300'
                      }`}
                    >
                      {isPost ? 'WRITE' : 'PUBLIC'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-3 border-t border-slate-800 pt-3 text-xs">
              {endpoint === 'GET /api/v1/trust/:username' && (
                <label className="block space-y-1">
                  <span className="text-slate-300">username</span>
                  <select
                    value={paramUser}
                    onChange={(e) => setParamUser(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono-tabular text-slate-100"
                  >
                    {pioneers.map((p) => (
                      <option key={p.id} value={p.handle}>
                        {p.handle} ({p.trustScore})
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {endpoint === 'GET /api/v1/prices/:item' && (
                <label className="block space-y-1">
                  <span className="text-slate-300">item</span>
                  <select
                    value={paramItem}
                    onChange={(e) => setParamItem(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono-tabular text-slate-100"
                  >
                    {oracleItems.map((it) => (
                      <option key={it.id} value={it.id}>
                        {it.id} — {language === 'id' ? it.nameId : it.nameEn}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {endpoint === 'POST /api/v1/report-scam' && (
                <>
                  <input
                    value={scamTarget}
                    onChange={(e) => setScamTarget(e.target.value)}
                    placeholder="@target_handle"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono-tabular text-slate-100"
                  />
                  <select
                    value={scamCat}
                    onChange={(e) => setScamCat(e.target.value as ScamCategory)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono-tabular text-slate-100"
                  >
                    <option value="minta_passphrase">minta_passphrase</option>
                    <option value="janji_hasil_tetap">janji_hasil_tetap</option>
                    <option value="akun_palsu">akun_palsu</option>
                    <option value="penipuan_lainnya">penipuan_lainnya</option>
                  </select>
                  <input
                    value={scamNote}
                    onChange={(e) => setScamNote(e.target.value)}
                    placeholder="Description..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
                  />
                </>
              )}

              {endpoint === 'POST /api/v1/payment-request' && (
                <>
                  <input
                    value={payTo}
                    onChange={(e) => setPayTo(e.target.value)}
                    placeholder="warung.berkah"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono-tabular text-slate-100"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      value={payAmount}
                      onChange={(e) => setPayAmount(e.target.value)}
                      className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono-tabular text-slate-100"
                    />
                    <input
                      value={payMemo}
                      onChange={(e) => setPayMemo(e.target.value)}
                      placeholder="memo"
                      className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
                    />
                  </div>
                </>
              )}

              <button
                type="button"
                onClick={handleSend}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-cyan-400"
              >
                <Play className="h-3.5 w-3.5" />
                {tr(language, 'Kirim Permintaan (Send)', 'Send Request')}
              </button>

              <p className="text-[11px] text-slate-400">
                {tr(
                  language,
                  'Catatan keamanan: endpoint GET terbuka untuk publik; endpoint POST membutuhkan sesi bertanda tangan di server pada Real Mode.',
                  'Security note: GET read endpoints are public; POST write endpoints require a server-signed session in Real Mode.'
                )}
              </p>
            </div>
          </div>

          <div className="psl-panel-cyan space-y-4 p-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-white">
                {tr(language, 'Respons JSON Langsung (Dari State PSL)', 'Live JSON Response (From PSL State)')}
              </h2>
              {apiResult && (
                <div className="flex items-center gap-2 font-mono-tabular text-xs">
                  <span
                    className={`rounded px-2 py-0.5 font-bold ${
                      apiResult.status < 300
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    HTTP {apiResult.status}
                  </span>
                  <span className="text-slate-400">{apiResult.latencyMs} ms</span>
                </div>
              )}
            </div>

            {apiResult ? (
              <>
                <pre className="max-h-72 overflow-auto rounded-xl border border-slate-800 bg-[#040710] p-4 font-mono-tabular text-xs text-cyan-100">
                  {JSON.stringify(apiResult.response, null, 2)}
                </pre>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void copyText(
                        'curl',
                        apiResult.curl,
                        tr(language, 'Perintah curl disalin', 'curl command copied')
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
                  >
                    {copiedId === 'curl' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    {tr(language, 'Salin curl', 'Copy curl')}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void copyText(
                        'fetch',
                        apiResult.fetchSnippet,
                        tr(language, 'Snippet fetch disalin', 'JS fetch snippet copied')
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
                  >
                    {copiedId === 'fetch' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    {tr(language, 'Salin JS fetch', 'Copy JS fetch')}
                  </button>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/50 p-10 text-center text-xs text-slate-400">
                {tr(
                  language,
                  'Pilih endpoint lalu tekan Send untuk membaca data live dari state PSL V7.',
                  'Pick an endpoint and press Send to inspect live JSON from PSL V7 app state.'
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: DEMO DEVELOPER KEYS */}
      {tab === 'keys' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="psl-panel-violet space-y-4 p-5">
            <h2 className="font-display text-base font-semibold text-white">
              {tr(language, 'Buat DEMO KEY Lokal (Browser Only)', 'Generate Local DEMO KEY')}
            </h2>
            <p className="text-xs text-slate-300">
              {tr(
                language,
                'DEMO KEY ini hanya tersimpan di browser Anda untuk belajar mencoba Playground. Kunci produksi asli HANYA dibuat di sisi server, tidak pernah diletakkan di kode frontend.',
                'This DEMO KEY is stored strictly in your browser for sandbox testing. Real API keys are issued server-side only and never placed in frontend code.'
              )}
            </p>
            <div className="flex gap-2">
              <input
                value={keyLabel}
                onChange={(e) => setKeyLabel(e.target.value)}
                placeholder="App label..."
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
              />
              <button
                type="button"
                onClick={() => generateDemoApiKey(keyLabel)}
                className="rounded-lg bg-violet-500 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-400"
              >
                {tr(language, 'Generate DEMO KEY', 'Generate DEMO KEY')}
              </button>
            </div>

            <div className="space-y-2.5 pt-2">
              {demoApiKeys.length === 0 ? (
                <p className="text-xs text-slate-500">
                  {tr(language, 'Belum ada DEMO KEY aktif.', 'No DEMO KEY generated yet.')}
                </p>
              ) : (
                demoApiKeys.map((k) => (
                  <div
                    key={k.id}
                    className={`rounded-xl border p-3 text-xs ${
                      k.revoked
                        ? 'border-slate-800 bg-slate-950/30 opacity-60'
                        : 'border-cyan-500/35 bg-slate-950/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">{k.label}</span>
                      <span className="rounded bg-amber-500/20 px-2 py-0.5 font-mono-tabular text-[10px] font-bold text-amber-300">
                        {k.revoked ? 'REVOKED' : 'DEMO KEY'}
                      </span>
                    </div>
                    <p className="mt-1 break-all font-mono-tabular text-cyan-200">{k.key}</p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                      <span>
                        {k.createdAt} · {k.usageCount} {tr(language, 'panggilan', 'calls')}
                      </span>
                      {!k.revoked && (
                        <button
                          type="button"
                          onClick={() => revokeDemoApiKey(k.id)}
                          className="inline-flex items-center gap-1 text-rose-300 hover:text-rose-200"
                        >
                          <Trash2 className="h-3 w-3" />
                          {tr(language, 'Cabut', 'Revoke')}
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="psl-panel space-y-4 p-5 text-xs">
            <h2 className="font-display text-base font-semibold text-white">
              {tr(language, 'Contoh Integrasi Cepat', 'Quick Integration Snippets')}
            </h2>
            <div>
              <p className="mb-1 text-slate-400">JavaScript fetch</p>
              <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#040710] p-3 font-mono-tabular text-cyan-100">
{`const res = await fetch(
  'https://psl-protocol.example/api/v1/trust/@deden.luragung',
  { headers: { 'X-PSL-Key': '${activeKey?.key ?? 'psl_demo_your_key'}' } }
);
console.log(await res.json());`}
              </pre>
            </div>
            <div>
              <p className="mb-1 text-slate-400">cURL</p>
              <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#040710] p-3 font-mono-tabular text-emerald-100">
{`curl -s -H "X-PSL-Key: ${activeKey?.key ?? 'psl_demo_your_key'}" \\
  "https://psl-protocol.example/api/v1/hubs"`}
              </pre>
            </div>
            <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-amber-200">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                {tr(
                  language,
                  'Kunci asli tidak pernah ditaruh di kode frontend. Gunakan server proxy di produksi.',
                  'Production keys live on the server only — never in frontend bundles.'
                )}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TRUST BADGE EMBED */}
      {tab === 'badge' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="psl-panel space-y-4 p-5">
            <h2 className="font-display text-base font-semibold text-white">
              {tr(language, 'Atur Lencana Kepercayaan MIZAN', 'Customize MIZAN Trust Badge')}
            </h2>
            <div className="grid gap-3 sm:grid-cols-3 text-xs">
              <select
                value={badgePioneerId}
                onChange={(e) => setBadgePioneerId(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 sm:col-span-3"
              >
                {pioneers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.handle}) — {p.trustScore}
                  </option>
                ))}
              </select>
              {(['sm', 'md', 'lg'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setBadgeSize(s)}
                  className={`rounded-lg border py-2 uppercase ${
                    badgeSize === s ? 'border-violet-400 bg-violet-500/20 text-white' : 'border-slate-800 text-slate-400'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {(['dark', 'light'] as const).map((th) => (
                <button
                  key={th}
                  type="button"
                  onClick={() => setBadgeTheme(th)}
                  className={`rounded-lg border py-2 capitalize ${
                    badgeTheme === th ? 'border-cyan-400 bg-cyan-500/20 text-white' : 'border-slate-800 text-slate-400'
                  }`}
                >
                  {th}
                </button>
              ))}
            </div>

            <div className="flex min-h-[140px] items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-950/60 p-6">
              <div
                className={`inline-flex items-center gap-3 rounded-xl border shadow-lg ${
                  badgeTheme === 'dark'
                    ? 'border-cyan-400/60 bg-[#070B18] text-slate-100'
                    : 'border-sky-600/50 bg-slate-50 text-slate-900'
                } ${
                  badgeSize === 'sm' ? 'px-3 py-1.5 text-xs' : badgeSize === 'lg' ? 'px-6 py-4 text-base' : 'px-4 py-2.5 text-sm'
                }`}
              >
                <ShieldCheck className={`shrink-0 ${badgeTheme === 'dark' ? 'text-cyan-400' : 'text-sky-600'} h-5 w-5`} />
                <div>
                  <div className="font-display font-bold">{badgePioneer.handle}</div>
                  <div className="font-mono-tabular text-[11px] opacity-80">
                    MIZAN {badgeBreakdown.total} · {badgeLevel} · {badgeHub}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="psl-panel space-y-4 p-5 text-xs">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="font-semibold text-slate-200">HTML Embed Snippet</span>
                <button
                  type="button"
                  onClick={() => void copyText('html', badgeHtmlSnippet, tr(language, 'HTML badge disalin', 'HTML snippet copied'))}
                  className="inline-flex items-center gap-1 text-cyan-300"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy
                </button>
              </div>
              <pre className="max-h-32 overflow-auto rounded-lg border border-slate-800 bg-[#040710] p-3 font-mono-tabular text-cyan-100">
                {badgeHtmlSnippet}
              </pre>
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="font-semibold text-slate-200">GitHub README Markdown</span>
                <button
                  type="button"
                  onClick={() => void copyText('md', badgeMarkdownSnippet, tr(language, 'Markdown badge disalin', 'Markdown snippet copied'))}
                  className="inline-flex items-center gap-1 text-emerald-300"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy
                </button>
              </div>
              <pre className="max-h-28 overflow-auto rounded-lg border border-slate-800 bg-[#040710] p-3 font-mono-tabular text-emerald-100">
                {badgeMarkdownSnippet}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: WEBHOOK & EVENT STREAM */}
      {tab === 'webhooks' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="psl-panel space-y-4 p-5 text-xs">
            <h2 className="font-display text-base font-semibold text-white">
              {tr(language, 'Langganan Event Protokol', 'Protocol Event Subscriptions')}
            </h2>
            <input
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono-tabular text-slate-100"
            />
            <div className="space-y-2">
              {PROTOCOL_EVENT_TYPES.map((ev) => {
                const sub = subscribedEvents.includes(ev.type);
                return (
                  <div
                    key={ev.type}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/60 p-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedEventSample(ev.type)}
                      className="text-left"
                    >
                      <p className="font-mono-tabular font-semibold text-cyan-300">{ev.type}</p>
                      <p className="text-[11px] text-slate-400">
                        {language === 'id' ? ev.labelId : ev.labelEn}
                      </p>
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleWebhookEvent(ev.type)}
                        className={`rounded px-2 py-1 text-[10px] font-bold ${
                          sub ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {sub ? 'SUBSCRIBED' : 'OFF'}
                      </button>
                      <button
                        type="button"
                        onClick={() => simulateWebhookDelivery(ev.type, webhookUrl)}
                        className="rounded border border-cyan-500/40 px-2 py-1 text-[10px] text-cyan-200 hover:bg-cyan-500/15"
                      >
                        Test
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <div className="psl-panel p-5 text-xs">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-display text-sm font-semibold text-white">
                  {tr(language, 'Contoh Payload:', 'Sample Payload:')} {selectedEventSample}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const found = PROTOCOL_EVENT_TYPES.find((e) => e.type === selectedEventSample);
                    if (found) {
                      void copyText(
                        'ev',
                        JSON.stringify(found.samplePayload, null, 2),
                        tr(language, 'Payload disalin', 'Payload copied')
                      );
                    }
                  }}
                  className="inline-flex items-center gap-1 text-cyan-300"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy JSON
                </button>
              </div>
              <pre className="max-h-40 overflow-auto rounded-lg border border-slate-800 bg-[#040710] p-3 font-mono-tabular text-cyan-100">
                {JSON.stringify(
                  PROTOCOL_EVENT_TYPES.find((e) => e.type === selectedEventSample)?.samplePayload,
                  null,
                  2
                )}
              </pre>
            </div>

            <div className="psl-panel p-5 text-xs">
              <h3 className="font-display mb-3 text-sm font-semibold text-white">
                {tr(language, 'Log Pengiriman Webhook', 'Webhook Delivery Log')}
              </h3>
              <div className="max-h-56 space-y-2 overflow-y-auto">
                {webhookLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 p-2.5">
                    <div>
                      <p className="font-mono-tabular font-semibold text-slate-100">{log.eventType}</p>
                      <p className="text-[10px] text-slate-500">
                        {log.timestamp} · attempt {log.attempt}
                      </p>
                    </div>
                    <span
                      className={`rounded px-2 py-0.5 font-mono-tabular text-[10px] font-bold ${
                        log.status === 'delivered'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {log.statusCode} {log.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: HEALTH & V1-V6 CHANGELOG */}
      {tab === 'status' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'API Version', val: 'v1', cls: 'text-violet-300' },
              { label: 'Uptime (sim)', val: '99.94%', cls: 'text-emerald-300' },
              { label: 'Requests Today', val: String(apiRequestsToday), cls: 'text-cyan-300' },
              { label: 'Avg Latency', val: '64 ms', cls: 'text-amber-300' },
              { label: 'Hubs Synced', val: String(federationHubs.length), cls: 'text-white' },
              { label: 'Events Delivered', val: String(webhookLogs.length), cls: 'text-emerald-200' },
            ].map((item) => (
              <div key={item.label} className="psl-panel p-4">
                <p className="text-[11px] text-slate-400">{item.label}</p>
                <p className={`mt-1 font-mono-tabular text-xl font-bold ${item.cls}`}>{item.val}</p>
              </div>
            ))}
          </div>

          <div className="psl-panel p-5">
            <h2 className="font-display mb-4 text-lg font-semibold text-white">
              {tr(language, 'Riwayat Versi Publik (V1 – V7)', 'Public Protocol Changelog (V1 – V7)')}
            </h2>
            <div className="space-y-3">
              {[...PSL_CHANGELOG].reverse().map((c) => (
                <div
                  key={c.version}
                  className={`rounded-xl border p-4 ${
                    c.version === 'PSL V7'
                      ? 'border-cyan-400/50 bg-cyan-950/20'
                      : 'border-slate-800 bg-slate-950/60'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-white">
                      {c.version} — {c.codename}
                    </span>
                    <span className="font-mono-tabular text-xs text-slate-400">{c.date}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    {language === 'id' ? c.summaryId : c.summaryEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
