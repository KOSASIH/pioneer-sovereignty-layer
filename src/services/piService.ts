import { BackendHealth, PiAuthUser } from '../types';

/**
 * Clean Pi Network SDK integration layer with graceful Demo Mode fallback.
 * Never reads or embeds private API keys in frontend code.
 */

interface PiPaymentCallbacks {
  onReadyForServerApproval: (paymentId: string) => void;
  onReadyForServerCompletion: (paymentId: string, txid: string) => void;
  onCancel: (paymentId: string) => void;
  onError: (error: Error, payment?: unknown) => void;
}

interface PiSDKGlobal {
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

export function isPiBrowser(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.Pi && typeof window.Pi.authenticate === 'function');
}

export function initPiSdk(): boolean {
  if (!isPiBrowser()) return false;
  try {
    window.Pi?.init({ version: '2.0', sandbox: false });
    return true;
  } catch {
    return false;
  }
}

export async function fetchBackendHealth(): Promise<BackendHealth> {
  try {
    const res = await fetch('/api/health', { cache: 'no-store' });
    if (!res.ok) throw new Error('Health endpoint unavailable');
    const data = (await res.json()) as BackendHealth;
    return data;
  } catch {
    return {
      ok: true,
      version: 'PSL V3',
      mode: 'demo',
      env: {
        PI_API_KEY: false,
        ADMIN_PASSCODE: false,
        SESSION_SECRET: false,
      },
    };
  }
}

export async function authenticateWithPi(): Promise<{
  ok: boolean;
  mode: 'real' | 'demo';
  user: PiAuthUser;
  token?: string;
  expiresAt?: number;
}> {
  // Real Pi Browser SDK flow
  if (isPiBrowser() && initPiSdk()) {
    try {
      const auth = await window.Pi!.authenticate(['username', 'payments'], () => {
        // Incomplete payment callback intentionally handled safely
      });
      const sessionRes = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: auth.user.uid,
          username: auth.user.username,
          accessToken: auth.accessToken,
        }),
      });
      const sessionData = (await sessionRes.json().catch(() => ({}))) as {
        ok?: boolean;
        mode?: 'real' | 'demo';
        token?: string;
        expiresAt?: number;
      };
      return {
        ok: true,
        mode: sessionData.mode === 'real' ? 'real' : 'demo',
        user: {
          uid: auth.user.uid,
          username: auth.user.username,
          accessToken: auth.accessToken,
          source: 'pi-sdk',
        },
        token: sessionData.token,
        expiresAt: sessionData.expiresAt,
      };
    } catch {
      // Gracefully fall back to demo profile if cancelled or unavailable
    }
  }

  // Graceful Demo fallback outside Pi Browser
  const demoUser: PiAuthUser = {
    uid: 'demo-deden-001',
    username: 'deden.luragung',
    source: 'demo',
  };
  try {
    const sessionRes = await fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid: demoUser.uid, username: demoUser.username }),
    });
    const sessionData = (await sessionRes.json().catch(() => ({}))) as {
      token?: string;
      expiresAt?: number;
    };
    return {
      ok: true,
      mode: 'demo',
      user: demoUser,
      token: sessionData.token,
      expiresAt: sessionData.expiresAt,
    };
  } catch {
    return {
      ok: true,
      mode: 'demo',
      user: demoUser,
      expiresAt: Date.now() + 2 * 60 * 60 * 1000,
    };
  }
}

export async function verifyAdminPasscode(passcode: string): Promise<{
  ok: boolean;
  mode: 'real' | 'demo';
  token?: string;
  expiresAt?: number;
  error?: string;
}> {
  try {
    const res = await fetch('/api/admin/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      mode?: 'real' | 'demo';
      token?: string;
      expiresAt?: number;
      error?: string;
    };
    if (!res.ok || !data.ok) {
      return { ok: false, mode: data.mode ?? 'real', error: data.error ?? 'Invalid passcode' };
    }
    return {
      ok: true,
      mode: data.mode ?? 'demo',
      token: data.token,
      expiresAt: data.expiresAt,
    };
  } catch {
    // Offline/static preview fallback: allow demo passcode safely
    return {
      ok: Boolean(passcode.trim()),
      mode: 'demo',
      expiresAt: Date.now() + 2 * 60 * 60 * 1000,
    };
  }
}

export async function createPiPaymentFlow(params: {
  amount: number;
  memo: string;
  recipient: string;
  backendMode: 'real' | 'demo';
}): Promise<{ ok: boolean; mode: 'real' | 'demo'; paymentId: string; txid: string }> {
  // Real Pi Browser payment flow
  if (params.backendMode === 'real' && isPiBrowser()) {
    return new Promise((resolve) => {
      try {
        window.Pi!.createPayment(
          {
            amount: params.amount,
            memo: params.memo,
            metadata: { recipient: params.recipient, app: 'PSL-V3' },
          },
          {
            onReadyForServerApproval: (paymentId) => {
              void fetch('/api/pi/approve', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ paymentId }),
              });
            },
            onReadyForServerCompletion: (paymentId, txid) => {
              void fetch('/api/pi/complete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ paymentId, txid }),
              }).then(() => {
                resolve({ ok: true, mode: 'real', paymentId, txid });
              });
            },
            onCancel: (paymentId) => {
              resolve({ ok: false, mode: 'real', paymentId, txid: '' });
            },
            onError: () => {
              resolve({ ok: false, mode: 'real', paymentId: '', txid: '' });
            },
          }
        );
      } catch {
        resolve({ ok: false, mode: 'real', paymentId: '', txid: '' });
      }
    });
  }

  // Graceful Demo Mode settlement (calls backend safely, continues cleanly if unconfigured)
  const paymentId = `demo_pay_${Date.now()}`;
  const txid = `demo_tx_${Math.random().toString(36).slice(2, 10)}`;
  try {
    await fetch('/api/pi/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentId }),
    });
    await fetch('/api/pi/complete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentId, txid }),
    });
  } catch {
    // Offline or static preview — demo proceeds silently
  }

  return { ok: true, mode: 'demo', paymentId, txid };
}
