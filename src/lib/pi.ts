/**
 * Real Pi Network SDK client helper.
 * - Initializes window.Pi once with sandbox auto-detected from hostname.
 * - Never persists accessToken in localStorage (stores only uid & username).
 * - Handles User-to-App payments via /api/pi-payment (server holds PI_API_KEY).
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

export type PiPaymentStep =
  | 'idle'
  | 'creating'
  | 'created'
  | 'approved'
  | 'completed'
  | 'cancelled'
  | 'error';

export interface PiPaymentStatusUpdate {
  step: PiPaymentStep;
  paymentId?: string;
  txid?: string;
  error?: string;
}

export interface PiPaymentResult {
  ok: boolean;
  step: PiPaymentStep;
  paymentId?: string;
  txid?: string;
  error?: string;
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

async function postPiPaymentAction(
  payload: { action: 'approve' | 'complete'; paymentId: string; txid?: string }
): Promise<{ ok: boolean; status: number; data?: unknown; error?: string }> {
  const res = await fetch('/api/pi-payment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: unknown;
    data?: unknown;
  };
  if (!res.ok) {
    const errMsg =
      typeof data.error === 'string' && data.error
        ? data.error
        : payload.action === 'approve'
        ? 'Persetujuan pembayaran oleh server gagal.'
        : 'Penyelesaian pembayaran oleh server gagal.';
    return { ok: false, status: res.status, error: errMsg };
  }
  return { ok: true, status: res.status, data: data.data };
}

/**
 * Handles incomplete payments found during Pi.authenticate by posting to the
 * completion endpoint so stuck transactions can be finalized safely.
 */
export async function handleIncompletePaymentFound(payment: unknown): Promise<void> {
  if (!payment || typeof payment !== 'object') return;
  const record = payment as {
    identifier?: unknown;
    transaction?: { txid?: unknown } | null;
  };
  const paymentId = typeof record.identifier === 'string' ? record.identifier.trim() : '';
  const txid =
    record.transaction && typeof record.transaction.txid === 'string'
      ? record.transaction.txid.trim()
      : '';
  if (!paymentId) return;
  try {
    await postPiPaymentAction({
      action: 'complete',
      paymentId,
      ...(txid ? { txid } : {}),
    });
  } catch {
    // Do not interrupt login if cleanup request fails offline
  }
}

export async function authenticatePi(
  onIncompletePaymentFound: (payment: unknown) => void = (payment) => {
    void handleIncompletePaymentFound(payment);
  }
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

export function createPiPayment(
  amount: number,
  memo: string,
  metadata: Record<string, unknown> = {},
  onStatus?: (status: PiPaymentStatusUpdate) => void
): Promise<PiPaymentResult> {
  if (!isPiSdkAvailable() || typeof window.Pi?.createPayment !== 'function') {
    const error = 'Buka PSL di Pi Browser untuk melakukan pembayaran Pi.';
    onStatus?.({ step: 'error', error });
    return Promise.resolve({ ok: false, step: 'error', error });
  }
  if (!initPiSdkOnce()) {
    const error = 'SDK Pi belum siap. Muat ulang halaman di Pi Browser.';
    onStatus?.({ step: 'error', error });
    return Promise.resolve({ ok: false, step: 'error', error });
  }
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    const error = 'Nominal pembayaran Pi tidak valid.';
    onStatus?.({ step: 'error', error });
    return Promise.resolve({ ok: false, step: 'error', error });
  }

  onStatus?.({ step: 'creating' });

  return new Promise<PiPaymentResult>((resolve) => {
    let settled = false;
    let lastPaymentId: string | undefined;
    let lastTxid: string | undefined;

    const finish = (result: PiPaymentResult) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    try {
      window.Pi!.createPayment(
        { amount, memo, metadata },
        {
          onReadyForServerApproval: (paymentId) => {
            lastPaymentId = paymentId;
            onStatus?.({ step: 'created', paymentId });
            void postPiPaymentAction({ action: 'approve', paymentId })
              .then((res) => {
                if (res.ok) {
                  onStatus?.({ step: 'approved', paymentId });
                } else {
                  const error = res.error || 'Server gagal menyetujui pembayaran Pi.';
                  onStatus?.({ step: 'error', paymentId, error });
                  finish({ ok: false, step: 'error', paymentId, error });
                }
              })
              .catch(() => {
                const error = 'Tidak dapat menghubungi server untuk persetujuan pembayaran.';
                onStatus?.({ step: 'error', paymentId, error });
                finish({ ok: false, step: 'error', paymentId, error });
              });
          },
          onReadyForServerCompletion: (paymentId, txid) => {
            lastPaymentId = paymentId;
            lastTxid = txid;
            void postPiPaymentAction({ action: 'complete', paymentId, txid })
              .then((res) => {
                if (res.ok) {
                  onStatus?.({ step: 'completed', paymentId, txid });
                  finish({ ok: true, step: 'completed', paymentId, txid });
                } else {
                  const error = res.error || 'Server gagal menyelesaikan pembayaran di blockchain.';
                  onStatus?.({ step: 'error', paymentId, txid, error });
                  finish({ ok: false, step: 'error', paymentId, txid, error });
                }
              })
              .catch(() => {
                const error = 'Tidak dapat menghubungi server untuk menyelesaikan pembayaran.';
                onStatus?.({ step: 'error', paymentId, txid, error });
                finish({ ok: false, step: 'error', paymentId, txid, error });
              });
          },
          onCancel: (paymentId) => {
            lastPaymentId = paymentId || lastPaymentId;
            const error = 'Pembayaran dibatalkan oleh pengguna.';
            onStatus?.({ step: 'cancelled', paymentId: lastPaymentId, txid: lastTxid, error });
            finish({ ok: false, step: 'cancelled', paymentId: lastPaymentId, txid: lastTxid, error });
          },
          onError: (err, payment) => {
            const pObj = payment && typeof payment === 'object' ? (payment as { identifier?: unknown }) : null;
            const pId = typeof pObj?.identifier === 'string' ? pObj.identifier : lastPaymentId;
            const error =
              err instanceof Error && err.message
                ? `Terjadi kesalahan pembayaran Pi: ${err.message}`
                : 'Terjadi kesalahan saat memproses pembayaran Pi.';
            onStatus?.({ step: 'error', paymentId: pId, txid: lastTxid, error });
            finish({ ok: false, step: 'error', paymentId: pId, txid: lastTxid, error });
          },
        }
      );
    } catch (err) {
      const error =
        err instanceof Error && err.message
          ? `Gagal memulai pembayaran Pi: ${err.message}`
          : 'Gagal memulai pembayaran Pi.';
      onStatus?.({ step: 'error', error });
      finish({ ok: false, step: 'error', error });
    }
  });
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
