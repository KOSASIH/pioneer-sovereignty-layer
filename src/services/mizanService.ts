import { MizanVerificationResult, Pioneer, ScamReport } from '../types';

/**
 * MIZAN Vault Bridge Service (API-ready contract with safe simulated fallback).
 * Formats scam reports using MIZAN canonical categories:
 * janji_hasil_tetap | minta_passphrase | akun_palsu | penipuan_lainnya
 */

export async function verifyPioneerWithMizan(
  handle: string,
  knownPioneers: Pioneer[],
  mode: 'demo' | 'real' = 'demo'
): Promise<MizanVerificationResult> {
  // Brief simulated network check for realistic UX
  await new Promise((r) => window.setTimeout(r, 420));

  const normalized = handle.trim().toLowerCase().startsWith('@')
    ? handle.trim().toLowerCase()
    : `@${handle.trim().toLowerCase()}`;

  const found = knownPioneers.find((p) => p.handle.toLowerCase() === normalized);
  const now = new Date().toISOString().slice(0, 16).replace('T', ' ');

  if (found) {
    return {
      handle: found.handle,
      name: found.name,
      trustScore: found.trustScore,
      badges: found.badges,
      scamStatus: found.scamShieldStatus,
      verifiedAt: now,
      source: 'MIZAN Vault',
      mode,
    };
  }

  return {
    handle: normalized,
    name: normalized.replace(/^@/, ''),
    trustScore: 340,
    badges: ['Unverified External Account'],
    scamStatus: 'Watched',
    verifiedAt: now,
    source: 'MIZAN Vault',
    mode,
  };
}

export async function syncScamReportToMizan(
  report: ScamReport,
  online: boolean
): Promise<'synced' | 'queued'> {
  if (!online) return 'queued';
  // Ready for real MIZAN Vault POST endpoint; simulates clean acknowledgement in Demo Mode
  await new Promise((r) => window.setTimeout(r, 260));
  return report.category ? 'synced' : 'queued';
}
