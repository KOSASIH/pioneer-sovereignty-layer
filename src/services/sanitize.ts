/**
 * Input sanitization & payment request URI parsing for PSL V3.
 * Keeps user-supplied strings clean and blocks unexpected schemes or oversized amounts.
 */

export const MAX_SINGLE_PAYMENT_PI = 500;
export const LARGE_PAYMENT_CONFIRM_THRESHOLD_PI = 50;

export function sanitizeText(input: string, maxLen = 160): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function sanitizeHandle(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9._@-]/g, '')
    .trim()
    .slice(0, 48);
  if (!cleaned) return '';
  return cleaned.startsWith('@') ? cleaned : `@${cleaned}`;
}

export function sanitizeAmount(value: string | number): number {
  const num = typeof value === 'number' ? value : Number(String(value).replace(',', '.'));
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Number(Math.min(num, MAX_SINGLE_PAYMENT_PI).toFixed(2));
}

export interface ParsedPaymentRequest {
  to: string;
  amount: number;
  note: string;
}

/**
 * Parses `psl://pay?to=warung.berkah&amount=5&note=beras` payment URIs cleanly.
 */
export function parsePaymentUri(raw: string): ParsedPaymentRequest | null {
  const trimmed = raw.trim();
  if (!trimmed.toLowerCase().startsWith('psl://pay')) {
    return null;
  }

  try {
    const queryIndex = trimmed.indexOf('?');
    if (queryIndex === -1) return null;
    const params = new URLSearchParams(trimmed.slice(queryIndex + 1));
    const rawTo = params.get('to') ?? '';
    const to = sanitizeHandle(rawTo);
    const amount = sanitizeAmount(params.get('amount') ?? 0);
    const note = sanitizeText(params.get('note') ?? '', 100);
    if (!to || amount <= 0) return null;
    return { to, amount, note };
  } catch {
    return null;
  }
}

export function buildPaymentUri(to: string, amount: number, note: string): string {
  const cleanTo = sanitizeHandle(to).replace(/^@/, '');
  const cleanAmount = sanitizeAmount(amount);
  const cleanNote = sanitizeText(note, 80);
  const params = new URLSearchParams();
  params.set('to', cleanTo);
  if (cleanAmount > 0) params.set('amount', String(cleanAmount));
  if (cleanNote) params.set('note', cleanNote);
  return `psl://pay?${params.toString()}`;
}
