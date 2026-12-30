import { RefreshCw, Send, Wifi, WifiOff } from 'lucide-react';
import React, { useState } from 'react';
import { usePSL } from '../context/PSLContext';
import { UI_COPY } from '../i18n/translations';

export function OfflineMesh() {
  const {
    meshOnline,
    toggleMeshOnline,
    meshNodes,
    meshTransactions,
    sendMeshTransaction,
    syncMeshQueue,
    language,
  } = usePSL();

  const [fromNode, setFromNode] = useState(meshNodes[1].label);
  const [toNode, setToNode] = useState(meshNodes[2].label);
  const [amountPi, setAmountPi] = useState('4.5');
  const [memo, setMemo] = useState('Rice & oil swap via local mesh');

  const queuedTxs = meshTransactions.filter((t) => t.status === 'Queued Offline');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amountPi);
    if (!Number.isFinite(numeric) || numeric <= 0) return;
    sendMeshTransaction(fromNode, toNode, numeric, memo);
    setMemo('');
  };

  // Deduplicate node links
  const edges: [string, string][] = [];
  const seen = new Set<string>();
  for (const node of meshNodes) {
    for (const nbr of node.neighbors) {
      const key = [node.id, nbr].sort().join('-');
      if (!seen.has(key)) {
        seen.add(key);
        edges.push([node.id, nbr]);
      }
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-tabular text-xs tracking-[0.2em] text-cyan-300">
            RESILIENCE PROOF · BLUETOOTH / WIFI / LORA
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-wide text-slate-50">
            {language === 'en' ? 'Offline Mesh Network' : 'Jaringan Mesh Offline'}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Disconnect the internet and keep transacting. Impossible to shut down.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={toggleMeshOnline}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all whitespace-nowrap ${
              meshOnline
                ? 'border border-cyan-500/40 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25'
                : 'border border-amber-500/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
            }`}
          >
            {meshOnline ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
            {meshOnline ? UI_COPY.internetOnline[language] : UI_COPY.internetOffline[language]}
          </button>

          <button
            onClick={syncMeshQueue}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-500 whitespace-nowrap"
          >
            <RefreshCw className="h-4 w-4" />
            {UI_COPY.syncQueue[language]} ({queuedTxs.length})
          </button>
        </div>
      </div>

      {/* Mesh Simulation Canvas + Offline Tx Composer */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="psl-panel-cyan rounded-2xl p-5 lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tabular">
            <span className={meshOnline ? 'text-cyan-300' : 'text-amber-300'}>
              {meshOnline
                ? 'Global Backbone Connected · Local relays mirrored'
                : 'ISLAND MODE ACTIVE · Bluetooth & LoRa Mesh Carrying Commerce'}
            </span>
            <span className="text-slate-400">
              {meshNodes.length} active nodes · {queuedTxs.length} queued
            </span>
          </div>

          <div className="relative h-[360px] w-full overflow-hidden rounded-xl border border-slate-800/90 bg-[#040814]">
            <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" className="h-full w-full">
              <defs>
                <pattern id="meshGrid" width="6" height="6" patternUnits="userSpaceOnUse">
                  <path
                    d="M 6 0 L 0 0 0 6"
                    fill="none"
                    stroke="rgba(148,163,184,0.06)"
                    strokeWidth="0.25"
                  />
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#meshGrid)" />

              {/* Animated Mesh Edges */}
              {edges.map(([aId, bId], idx) => {
                const a = meshNodes.find((n) => n.id === aId)!;
                const b = meshNodes.find((n) => n.id === bId)!;
                const strokeColor = meshOnline ? '#22D3EE' : '#F59E0B';
                return (
                  <g key={`${aId}-${bId}`}>
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={strokeColor}
                      strokeOpacity="0.35"
                      strokeWidth="0.55"
                      strokeDasharray={meshOnline ? '1.8 1.2' : '1.1 1.4'}
                    />
                    <circle r="0.95" fill={strokeColor}>
                      <animateMotion
                        dur={`${2.6 + (idx % 4) * 0.55}s`}
                        repeatCount="indefinite"
                        path={`M ${a.x} ${a.y} L ${b.x} ${b.y}`}
                      />
                    </circle>
                  </g>
                );
              })}

              {/* Nodes */}
              {meshNodes.map((node) => {
                const color =
                  node.type === 'Hub'
                    ? '#A78BFA'
                    : node.queuedCount > 0
                    ? '#F59E0B'
                    : meshOnline
                    ? '#22D3EE'
                    : '#FBBF24';

                return (
                  <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                    <circle r="4.6" fill="none" stroke={color} strokeWidth="0.35" opacity="0.5">
                      <animate
                        attributeName="r"
                        values="3.4;5.8;3.4"
                        dur="2.8s"
                        repeatCount="indefinite"
                      />
                    </circle>
                    <circle r="2.7" fill="#080D1B" stroke={color} strokeWidth="0.7" />
                    <circle r="0.9" fill={color} />
                    <text
                      y="6.2"
                      textAnchor="middle"
                      fill="#E2E8F0"
                      fontSize="2.7"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {node.label}
                    </text>
                    <text
                      y="9"
                      textAnchor="middle"
                      fill="#94A3B8"
                      fontSize="2"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {node.linkType}
                      {node.queuedCount > 0 ? ` · ${node.queuedCount} queued` : ''}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Transmit over Mesh */}
        <form onSubmit={handleSend} className="psl-panel flex flex-col justify-between rounded-2xl p-6 lg:col-span-4">
          <div className="space-y-4">
            <h2 className="font-display text-lg font-medium text-slate-100">
              Send Mesh Transaction
            </h2>
            <p className="text-xs leading-relaxed text-slate-400">
              Toggle <span className="text-amber-300">Internet: OFF</span> above, send several shop
              payments, then press <span className="text-emerald-400">Sync & Settle</span> to watch
              every queued receipt reconcile.
            </p>
            <div>
              <label className="mb-1 block text-xs text-slate-400">From Node</label>
              <select
                value={fromNode}
                onChange={(e) => setFromNode(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-[#050812] px-3 py-2 text-sm text-slate-100"
              >
                {meshNodes.map((n) => (
                  <option key={n.id} value={n.label}>
                    {n.label} ({n.location})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">To Node</label>
              <select
                value={toNode}
                onChange={(e) => setToNode(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-[#050812] px-3 py-2 text-sm text-slate-100"
              >
                {meshNodes.map((n) => (
                  <option key={n.id} value={n.label}>
                    {n.label} ({n.location})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Amount (Pi)</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={amountPi}
                onChange={(e) => setAmountPi(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-[#050812] px-3 py-2 font-mono-tabular text-sm text-slate-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Trade Memo</label>
              <input
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="Item or service"
                className="w-full rounded-lg border border-slate-800 bg-[#050812] px-3 py-2 text-sm text-slate-100"
              />
            </div>
          </div>

          <button
            type="submit"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-600 py-2.5 text-sm font-medium text-white hover:bg-cyan-500"
          >
            <Send className="h-4 w-4" />
            {meshOnline ? 'Broadcast & Settle' : 'Queue Offline via Mesh'}
          </button>
        </form>
      </div>

      {/* Mesh Transaction Log */}
      <div className="psl-panel rounded-2xl p-6">
        <div className="mb-4 flex items-center justify-between border-b border-slate-800/80 pb-3">
          <h3 className="font-display text-lg font-medium text-slate-100">
            Relay Settlement Queue
          </h3>
          <span className="font-mono-tabular text-xs text-slate-400">
            {queuedTxs.length} pending · {meshTransactions.length - queuedTxs.length} settled
          </span>
        </div>
        <div className="divide-y divide-slate-800/60">
          {meshTransactions.map((tx) => (
            <div key={tx.id} className="flex flex-wrap items-center justify-between gap-4 py-3 text-sm">
              <div>
                <p className="font-medium text-slate-100">
                  {tx.from} → {tx.to}
                </p>
                <p className="mt-0.5 text-xs font-mono-tabular text-slate-500">
                  {tx.memo} · Hops: {tx.hopPath.join(' › ')} · {tx.timestamp}
                </p>
              </div>
              <div className="text-right font-mono-tabular">
                <p className="text-amber-300">{tx.amountPi.toFixed(2)} Pi</p>
                <p
                  className={`text-xs ${
                    tx.status === 'Settled' ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {tx.status}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
