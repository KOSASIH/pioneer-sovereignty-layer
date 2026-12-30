/**
 * Real Pi Network SDK client helper.
 * - Initializes window.Pi once with sandbox auto-detected from hostname.
 * - Never persists accessToken in localStorage (stores only uid & username).
 */

export const PI_BROWSER_REQUIRED_MESSAGE = 'Buka PSL di Pi Browser untuk masuk dengan Pi.';
export const PI_IDENTITY_STORAGE_KEY = 'psl_pi_identity';

export interface PiSdkUser {
  uid: string;
  username: string;
}

export interface PiSdkAuthResult {
  accessToken: string;
  user: PiSdkUser;
}

export interface PiPaymentCallbacks {
  onReadyForServerApproval: (paymentId: string) => void;
  onReadyForServerCompletion: (paymentId: string, txid: string) => void;
  onCancel: (paymentId: string) => void;
  onError: (error: Error, payment?: unknown) => void;
}

export interface PiSDKGlobal {
  init: (config: { version: string; sandbox?: boolean }) => void;
  authenticate: (
    scopes: string[],
    onIncompletePaymentFound: (payment: unknown) => void
  ) => Promise<{ accessToken: string; user: { uid: string; username: string } }>;
  createPayment: (
    data: { amount: number; memo: string; metadata: Record<string, unknown> },
    callbacks: PiPaymentCallbacks
  ) => void;
}

declare global {
  interface Window {
    Pi?: PiSDKGlobal;
  }
}

let initialized = false;

export function isPiSdkAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.Pi && typeof window.Pi.authenticate === 'function');
}

export function shouldUseSandbox(): boolean {
  if (typeof window === 'undefined') return false;
  const host = (window.location?.hostname || '').toLowerCase();
  return host.includes('testnet') || host.includes('pinet.com');
}

export function initPiSdkOnce(): boolean {
  if (!isPiSdkAvailable()) return false;
  if (initialized) return true;
  try {
    window.Pi!.init({ version: '2.0', sandbox: shouldUseSandbox() });
    initialized = true;
    return true;
  } catch {
    return false;
  }
}

export async function authenticatePi(
  onIncompletePaymentFound: (payment: unknown) => void = () => undefined
): Promise<PiSdkAuthResult> {
  if (!isPiSdkAvailable()) {
    throw new Error(PI_BROWSER_REQUIRED_MESSAGE);
  }
  if (!initPiSdkOnce()) {
    throw new Error(PI_BROWSER_REQUIRED_MESSAGE);
  }

  const auth = await window.Pi!.authenticate(['username', 'payments'], onIncompletePaymentFound);
  const accessToken = typeof auth?.accessToken === 'string' ? auth.accessToken.trim() : '';
  const uid = typeof auth?.user?.uid === 'string' ? auth.user.uid.trim() : '';
  const username = typeof auth?.user?.username === 'string' ? auth.user.username.trim() : '';

  if (!accessToken || !uid || !username) {
    throw new Error('Autentikasi Pi tidak mengembalikan data akun yang lengkap.');
  }

  return {
    accessToken,
    user: { uid, username },
  };
}

export async function verifyPiAccessToken(accessToken: string): Promise<PiSdkUser> {
  const res = await fetch('/api/pi-auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ accessToken }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    uid?: unknown;
    username?: unknown;
    error?: unknown;
  };

  if (!res.ok) {
    const errMsg = typeof data.error === 'string' ? data.error : 'Verifikasi akun Pi gagal.';
    throw new Error(errMsg);
  }

  const uid = typeof data.uid === 'string' ? data.uid.trim() : '';
  const username = typeof data.username === 'string' ? data.username.trim() : '';
  if (!uid || !username) {
    throw new Error('Respons verifikasi Pi tidak valid.');
  }

  return { uid, username };
}

export function loadStoredPiIdentity(): PiSdkUser | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(PI_IDENTITY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const record = parsed as Record<string, unknown>;
    const uid = typeof record.uid === 'string' ? record.uid.trim() : '';
    const username = typeof record.username === 'string' ? record.username.trim() : '';
    if (!uid || !username) return null;
    return { uid, username };
  } catch {
    return null;
  }
}

export function saveStoredPiIdentity(user: PiSdkUser): void {
  try {
    if (typeof localStorage === 'undefined') return;
    // Strictly persist ONLY uid and username — never accessToken
    localStorage.setItem(
      PI_IDENTITY_STORAGE_KEY,
      JSON.stringify({ uid: user.uid, username: user.username })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function clearStoredPiIdentity(): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(PI_IDENTITY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
