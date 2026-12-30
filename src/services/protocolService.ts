import {
  FederationHub,
  OracleItem,
  Pioneer,
  PortableIdentityCredential,
  ScamCategory,
} from '../types';

/**
 * Deterministic educational browser hash for demo identity credentials.
 * Production uses server-side cryptographic signing with SESSION_SECRET.
 */
export function computeDemoSignature(payloadStr: string, protocol: 'psl-v7-identity' | 'psl-v6-identity' = 'psl-v7-identity'): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x1000193;
  for (let i = 0; i < payloadStr.length; i++) {
    const ch = payloadStr.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const partA = (h1 >>> 0).toString(16).padStart(8, '0');
  const partB = (h2 >>> 0).toString(16).padStart(8, '0');
  const suffix = protocol === 'psl-v6-identity' ? 'pslv6' : 'pslv7';
  return `demo_${partA}${partB}_${suffix}`;
}

export function buildPortableCredential(pioneer: Pioneer, levelLabel: string): PortableIdentityCredential {
  const issuedAt = new Date().toISOString().slice(0, 10);
  const core = {
    protocol: 'psl-v7-identity' as const,
    version: '1.0' as const,
    username: pioneer.handle,
    name: pioneer.name,
    trustScore: pioneer.trustScore,
    level: levelLabel,
    badges: pioneer.badges,
    hub: pioneer.location.split(',')[0]?.trim() || 'Luragung',
    issuedAt,
    issuer: 'PSL V7 / MIZAN Vault (Demo Mode)',
    signatureType: 'demo-sha256-like' as const,
  };
  const signature = computeDemoSignature(JSON.stringify(core), 'psl-v7-identity');
  return {
    ...core,
    signature,
    note: 'Demo signature for education only. Production credentials are signed server-side using SESSION_SECRET.',
  };
}

export function verifyPortableCredential(rawJson: string): {
  valid: boolean;
  reasonId: string;
  reasonEn: string;
  credential?: PortableIdentityCredential;
} {
  try {
    const parsed = JSON.parse(rawJson) as Partial<PortableIdentityCredential>;
    const isSupportedProtocol =
      parsed.protocol === 'psl-v7-identity' || parsed.protocol === 'psl-v6-identity';
    if (
      !isSupportedProtocol ||
      typeof parsed.username !== 'string' ||
      typeof parsed.trustScore !== 'number' ||
      typeof parsed.signature !== 'string' ||
      !Array.isArray(parsed.badges)
    ) {
      return {
        valid: false,
        reasonId: 'Format JSON tidak sesuai skema identitas PSL V7.',
        reasonEn: 'JSON format does not match the PSL V7 identity schema.',
      };
    }
    const protocol = parsed.protocol!;
    const core = {
      protocol,
      version: parsed.version ?? '1.0',
      username: parsed.username,
      name: parsed.name ?? parsed.username,
      trustScore: parsed.trustScore,
      level: parsed.level ?? 'Pioneer',
      badges: parsed.badges,
      hub: parsed.hub ?? 'Luragung',
      issuedAt: parsed.issuedAt ?? '',
      issuer: parsed.issuer ?? 'PSL V7 / MIZAN Vault (Demo Mode)',
      signatureType: parsed.signatureType ?? 'demo-sha256-like',
    };
    const expected = computeDemoSignature(JSON.stringify(core), protocol);
    if (parsed.signature !== expected) {
      return {
        valid: false,
        reasonId: 'Tanda tangan demo tidak cocok — data kemungkinan telah diubah.',
        reasonEn: 'Demo signature mismatch — credential payload may have been tampered with.',
        credential: parsed as PortableIdentityCredential,
      };
    }
    return {
      valid: true,
      reasonId: 'Format dan hash tanda tangan demo VALID (edukasi browser).',
      reasonEn: 'Format and demo signature hash VALID (educational verification).',
      credential: parsed as PortableIdentityCredential,
    };
  } catch {
    return {
      valid: false,
      reasonId: 'Teks bukan JSON yang valid.',
      reasonEn: 'Input is not valid JSON.',
    };
  }
}

export function generateDemoApiKeyString(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let rand = '';
  for (let i = 0; i < 20; i++) {
    rand += chars[Math.floor(Math.random() * chars.length)];
  }
  return `psl_demo_${rand}`;
}

export interface ApiPlaygroundResult {
  status: number;
  latencyMs: number;
  response: Record<string, unknown>;
  curl: string;
  fetchSnippet: string;
}

export function executeSimulatedApiCall(params: {
  endpoint:
    | 'GET /api/v1/trust/:username'
    | 'GET /api/v1/hubs'
    | 'GET /api/v1/prices/:item'
    | 'POST /api/v1/report-scam'
    | 'POST /api/v1/payment-request';
  username?: string;
  item?: string;
  scamTarget?: string;
  scamCategory?: ScamCategory;
  scamNote?: string;
  payTo?: string;
  payAmount?: number;
  payMemo?: string;
  demoKey?: string;
  pioneers: Pioneer[];
  hubs: FederationHub[];
  oracleItems: OracleItem[];
}): ApiPlaygroundResult {
  const latencyMs = 42 + Math.floor(Math.random() * 88);
  const authHeader = params.demoKey ? `-H "X-PSL-Key: ${params.demoKey}" ` : '';
  const baseUrl = 'https://psl-protocol.example';

  if (params.endpoint === 'GET /api/v1/trust/:username') {
    const raw = (params.username || '@deden.luragung').trim().toLowerCase();
    const normalized = raw.startsWith('@') ? raw : `@${raw}`;
    const found = params.pioneers.find((p) => p.handle.toLowerCase() === normalized);
    const curl = `curl -s ${authHeader}"${baseUrl}/api/v1/trust/${encodeURIComponent(normalized)}"`;
    const fetchSnippet = `const res = await fetch('${baseUrl}/api/v1/trust/${encodeURIComponent(normalized)}');\nconst data = await res.json();`;
    if (!found) {
      return {
        status: 404,
        latencyMs,
        response: { ok: false, error: 'Pioneer not found in local MIZAN state', username: normalized },
        curl,
        fetchSnippet,
      };
    }
    const level =
      found.trustScore >= 880
        ? 'Sovereign Elder'
        : found.trustScore >= 700
        ? 'Guardian'
        : found.trustScore >= 400
        ? 'Trusted Pioneer'
        : 'New Pioneer';
    return {
      status: 200,
      latencyMs,
      response: {
        ok: true,
        apiVersion: 'v1',
        mode: 'demo',
        username: found.handle,
        name: found.name,
        trustScore: found.trustScore,
        level,
        badges: found.badges,
        hub: found.location.split(',')[0]?.trim() || 'Luragung',
        scamShieldStatus: found.scamShieldStatus,
        lastVerified: new Date().toISOString(),
      },
      curl,
      fetchSnippet,
    };
  }

  if (params.endpoint === 'GET /api/v1/hubs') {
    const curl = `curl -s ${authHeader}"${baseUrl}/api/v1/hubs"`;
    const fetchSnippet = `const res = await fetch('${baseUrl}/api/v1/hubs');\nconst { hubs } = await res.json();`;
    return {
      status: 200,
      latencyMs,
      response: {
        ok: true,
        apiVersion: 'v1',
        mode: 'demo',
        count: params.hubs.length,
        hubs: params.hubs.map((h) => ({
          id: h.id,
          name: h.name,
          country: h.country,
          status: h.status,
          pioneers: h.pioneers,
          activeShops: h.activeShops,
          avgTrust: h.avgTrust,
          meshNodes: h.meshNodes,
          guardian: h.guardianHandle,
        })),
      },
      curl,
      fetchSnippet,
    };
  }

  if (params.endpoint === 'GET /api/v1/prices/:item') {
    const key = (params.item || 'beras').trim().toLowerCase();
    const found =
      params.oracleItems.find((i) => i.id === key) ??
      params.oracleItems.find((i) => i.nameEn.toLowerCase().includes(key) || i.nameId.toLowerCase().includes(key)) ??
      params.oracleItems[0];
    const curl = `curl -s ${authHeader}"${baseUrl}/api/v1/prices/${encodeURIComponent(found.id)}"`;
    const fetchSnippet = `const res = await fetch('${baseUrl}/api/v1/prices/${encodeURIComponent(found.id)}');\nconst priceData = await res.json();`;
    return {
      status: 200,
      latencyMs,
      response: {
        ok: true,
        apiVersion: 'v1',
        mode: 'demo',
        itemId: found.id,
        nameId: found.nameId,
        nameEn: found.nameEn,
        unit: found.unit,
        hubPrices: found.hubPrices,
      },
      curl,
      fetchSnippet,
    };
  }

  if (params.endpoint === 'POST /api/v1/report-scam') {
    const body = {
      targetHandle: params.scamTarget || '@suspicious_acc',
      category: params.scamCategory || 'minta_passphrase',
      description: params.scamNote || 'Submitted via PSL V7 Open Protocol Playground',
    };
    const curl = `curl -X POST ${authHeader}-H "Content-Type: application/json" -d '${JSON.stringify(body)}' "${baseUrl}/api/v1/report-scam"`;
    const fetchSnippet = `const res = await fetch('${baseUrl}/api/v1/report-scam', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json', 'X-PSL-Key': 'YOUR_SERVER_SESSION' },\n  body: JSON.stringify(${JSON.stringify(body)}),\n});`;
    return {
      status: 201,
      latencyMs,
      response: {
        ok: true,
        apiVersion: 'v1',
        mode: 'demo',
        reportId: `sr-api-${Date.now().toString().slice(-5)}`,
        acceptedCategory: body.category,
        targetHandle: body.targetHandle,
        mizanStatus: 'queued_for_guardian_review',
        note: 'Write endpoints require a signed session on the backend in Real Mode.',
      },
      curl,
      fetchSnippet,
    };
  }

  // POST /api/v1/payment-request
  const cleanTo = (params.payTo || 'warung.berkah').replace(/^@/, '');
  const amt = Math.max(0.1, Number(params.payAmount) || 2.5);
  const memo = params.payMemo || 'beras';
  const uri = `psl://pay?to=${encodeURIComponent(cleanTo)}&amount=${amt.toFixed(2)}&memo=${encodeURIComponent(memo)}`;
  const body = { to: cleanTo, amountPi: amt, memo };
  const curl = `curl -X POST ${authHeader}-H "Content-Type: application/json" -d '${JSON.stringify(body)}' "${baseUrl}/api/v1/payment-request"`;
  const fetchSnippet = `const res = await fetch('${baseUrl}/api/v1/payment-request', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json', 'X-PSL-Key': 'YOUR_SERVER_SESSION' },\n  body: JSON.stringify(${JSON.stringify(body)}),\n});`;
  return {
    status: 201,
    latencyMs,
    response: {
      ok: true,
      apiVersion: 'v1',
      mode: 'demo',
      paymentUri: uri,
      amountPi: amt,
      recipient: `@${cleanTo}`,
      memo,
      passphraseRequired: false,
      note: 'Write endpoints require a signed session on the backend in Real Mode.',
    },
    curl,
    fetchSnippet,
  };
}
