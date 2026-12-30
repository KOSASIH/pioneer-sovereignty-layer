import crypto from 'crypto';
import express, { Request, Response } from 'express';

const router = express.Router();

// Read secrets strictly from server environment variables.
// Never hardcode credentials or return env values to the client.
const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  return configured && configured.length >= 16 ? configured : EPHEMERAL_SESSION_SECRET;
}

function getEnvStatus() {
  return {
    PI_API_KEY: Boolean(process.env.PI_API_KEY?.trim()),
    ADMIN_PASSCODE: Boolean(process.env.ADMIN_PASSCODE?.trim()),
    SESSION_SECRET: Boolean(process.env.SESSION_SECRET?.trim()),
  };
}

function isRealMode(): boolean {
  return Boolean(process.env.PI_API_KEY?.trim());
}

function sanitizeText(input: unknown, maxLen = 120): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

function signSession(payload: Record<string, unknown>): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + 2 * 60 * 60 * 1000; // 2 hours
  const fullPayload = { ...payload, iat: Date.now(), exp: expiresAt };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return { token: `${encoded}.${sig}`, expiresAt };
}

function verifySessionToken(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const data = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as Record<
      string,
      unknown
    >;
    if (typeof data.exp !== 'number' || data.exp < Date.now()) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

function safeCompareString(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

/**
 * GET /api/health
 * Returns boolean configuration status only — never exposes secret values.
 */
router.get('/health', (_req: Request, res: Response) => {
  const env = getEnvStatus();
  res.json({
    ok: true,
    version: 'PSL V7',
    mode: env.PI_API_KEY ? 'real' : 'demo',
    env,
    timestamp: new Date().toISOString(),
  });
});

/**
 * POST /api/pi-auth
 * Verifies a Pi Network user accessToken against https://api.minepi.com/v2/me
 * and returns only { uid, username }. Never exposes PI_API_KEY to the client.
 */
router.post('/pi-auth', async (req: Request, res: Response) => {
  const rawToken = typeof req.body?.accessToken === 'string' ? req.body.accessToken.trim() : '';
  if (
    rawToken.length < 10 ||
    rawToken.length > 4096 ||
    /[\s\u0000-\u001F\u007F]/.test(rawToken)
  ) {
    res.status(400).json({ error: 'Missing or invalid accessToken' });
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const meRes = await fetch('https://api.minepi.com/v2/me', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${rawToken}`,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });
    if (!meRes.ok) {
      res.status(meRes.status === 401 || meRes.status === 403 ? 401 : 502).json({
        error: 'Pi access token verification failed',
      });
      return;
    }
    const data = (await meRes.json().catch(() => null)) as { uid?: unknown; username?: unknown } | null;
    const uid = sanitizeText(data?.uid, 128);
    const username = sanitizeText(data?.username, 64);
    if (!uid || !username) {
      res.status(502).json({ error: 'Invalid response from Pi Network API' });
      return;
    }
    res.setHeader('Cache-Control', 'no-store');
    res.json({ uid, username });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      res.status(504).json({ error: 'Pi Network API timeout' });
      return;
    }
    res.status(502).json({ error: 'Unable to reach Pi Network API' });
  } finally {
    clearTimeout(timeout);
  }
});

/**
 * POST /api/pi-payment
 * Actions: "approve" and "complete" for Pi Network User-to-App payments.
 * Mirrors Vercel serverless api/pi-payment.js. PI_API_KEY never leaves server.
 */
router.post('/pi-payment', async (req: Request, res: Response) => {
  const idPattern = /^[a-zA-Z0-9_-]{3,160}$/;
  const action = req.body?.action;
  const paymentId = typeof req.body?.paymentId === 'string' ? req.body.paymentId.trim() : '';
  const txid = typeof req.body?.txid === 'string' ? req.body.txid.trim() : '';

  if (action !== 'approve' && action !== 'complete') {
    res.status(400).json({ error: 'Aksi harus "approve" atau "complete".' });
    return;
  }
  if (!idPattern.test(paymentId)) {
    res.status(400).json({ error: 'paymentId tidak valid.' });
    return;
  }
  if (action === 'complete' && !idPattern.test(txid)) {
    res.status(400).json({ error: 'txid wajib diisi dan valid untuk penyelesaian pembayaran.' });
    return;
  }

  const apiKey = process.env.PI_API_KEY?.trim();
  if (!apiKey) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(503).json({
      ok: false,
      error: 'PI_API_KEY belum dikonfigurasi di server.',
    });
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const piRes = await fetch(
      `https://api.minepi.com/v2/payments/${encodeURIComponent(paymentId)}/${action}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Key ${apiKey}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: action === 'complete' ? JSON.stringify({ txid }) : undefined,
        signal: controller.signal,
      }
    );
    const data = await piRes.json().catch(() => null);
    res.setHeader('Cache-Control', 'no-store');
    if (!piRes.ok) {
      res.status(piRes.status).json({
        ok: false,
        status: piRes.status,
        action,
        paymentId,
        error:
          action === 'approve'
            ? `Pi API menolak persetujuan (HTTP ${piRes.status}).`
            : `Pi API menolak penyelesaian (HTTP ${piRes.status}).`,
        data,
      });
      return;
    }
    res.status(piRes.status).json({
      ok: true,
      status: piRes.status,
      action,
      paymentId,
      ...(txid ? { txid } : {}),
      data,
    });
  } catch (err) {
    res.setHeader('Cache-Control', 'no-store');
    if (err instanceof Error && err.name === 'AbortError') {
      res.status(504).json({
        ok: false,
        error: 'Koneksi ke server Pi Network melebihi batas waktu.',
      });
      return;
    }
    res.status(502).json({
      ok: false,
      error: 'Tidak dapat terhubung ke server Pi Network.',
    });
  } finally {
    clearTimeout(timeout);
  }
});

/**
 * POST /api/auth/session
 * Creates a signed session token after Pi login (or graceful demo session).
 */
router.post('/auth/session', async (req: Request, res: Response) => {
  const uid = sanitizeText(req.body?.uid, 80);
  const username = sanitizeText(req.body?.username, 64);
  const accessToken = typeof req.body?.accessToken === 'string' ? req.body.accessToken.trim() : '';

  if (!uid || !username) {
    res.status(400).json({ ok: false, error: 'Missing uid or username' });
    return;
  }

  if (isRealMode()) {
    if (!accessToken) {
      res.status(401).json({ ok: false, error: 'Missing Pi accessToken' });
      return;
    }
    try {
      const meRes = await fetch('https://api.minepi.com/v2/me', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!meRes.ok) {
        res.status(401).json({ ok: false, error: 'Pi token verification failed' });
        return;
      }
      const verifiedUser = (await meRes.json()) as { uid?: string; username?: string };
      const { token, expiresAt } = signSession({
        uid: sanitizeText(verifiedUser.uid || uid, 80),
        username: sanitizeText(verifiedUser.username || username, 64),
        mode: 'real',
        role: 'pioneer',
      });
      res.json({ ok: true, mode: 'real', token, expiresAt, user: { uid: verifiedUser.uid, username: verifiedUser.username } });
      return;
    } catch {
      res.status(502).json({ ok: false, error: 'Unable to reach Pi Platform API' });
      return;
    }
  }

  // Graceful Demo Mode fallback
  const { token, expiresAt } = signSession({ uid, username, mode: 'demo', role: 'pioneer' });
  res.json({
    ok: true,
    notConfigured: true,
    mode: 'demo',
    token,
    expiresAt,
    user: { uid, username },
  });
});

/**
 * POST /api/admin/verify
 * Verifies ADMIN_PASSCODE in Real Mode using timing-safe comparison.
 * In Demo Mode (unset), issues a demo guardian session token.
 */
router.post('/admin/verify', (req: Request, res: Response) => {
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
  if (!passcode) {
    res.status(400).json({ ok: false, error: 'Passcode required' });
    return;
  }

  const configuredPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (configuredPasscode) {
    if (!safeCompareString(passcode, configuredPasscode)) {
      res.status(401).json({ ok: false, mode: 'real', error: 'Invalid admin passcode' });
      return;
    }
    const { token, expiresAt } = signSession({ role: 'guardian', mode: 'real' });
    res.json({ ok: true, mode: 'real', token, expiresAt });
    return;
  }

  // Demo Mode fallback when ADMIN_PASSCODE env is not configured
  const { token, expiresAt } = signSession({ role: 'guardian', mode: 'demo' });
  res.json({ ok: true, notConfigured: true, mode: 'demo', token, expiresAt });
});

/**
 * GET /api/auth/verify
 * Validates active Bearer token for session timeout checks.
 */
router.get('/auth/verify', (req: Request, res: Response) => {
  const auth = req.headers.authorization;
  const token = auth?.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) {
    res.status(401).json({ ok: false });
    return;
  }
  const verified = verifySessionToken(token);
  if (!verified) {
    res.status(401).json({ ok: false, expired: true });
    return;
  }
  res.json({ ok: true, expiresAt: verified.exp, mode: verified.mode });
});

/**
 * POST /api/pi/approve
 * Approves a Pi payment via Pi Platform API when PI_API_KEY is configured.
 */
router.post('/pi/approve', async (req: Request, res: Response) => {
  const paymentId = sanitizeText(req.body?.paymentId, 128);
  if (!paymentId || !/^[a-zA-Z0-9_-]+$/.test(paymentId)) {
    res.status(400).json({ ok: false, error: 'Invalid paymentId' });
    return;
  }

  const apiKey = process.env.PI_API_KEY?.trim();
  if (!apiKey) {
    res.json({
      ok: false,
      notConfigured: true,
      mode: 'demo',
      message: 'PI_API_KEY not configured on server; continue in Demo Mode.',
    });
    return;
  }

  try {
    const response = await fetch(
      `https://api.minepi.com/v2/payments/${encodeURIComponent(paymentId)}/approve`,
      {
        method: 'POST',
        headers: {
          Authorization: `Key ${apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      res.status(response.status).json({ ok: false, mode: 'real', error: 'Pi approval failed' });
      return;
    }
    res.json({ ok: true, mode: 'real', paymentId, data });
  } catch {
    res.status(502).json({ ok: false, mode: 'real', error: 'Network error reaching Pi API' });
  }
});

/**
 * POST /api/pi/complete
 * Completes a Pi payment with txid via Pi Platform API when PI_API_KEY is configured.
 */
router.post('/pi/complete', async (req: Request, res: Response) => {
  const paymentId = sanitizeText(req.body?.paymentId, 128);
  const txid = sanitizeText(req.body?.txid, 160);
  if (!paymentId || !/^[a-zA-Z0-9_-]+$/.test(paymentId) || !txid || !/^[a-zA-Z0-9_-]+$/.test(txid)) {
    res.status(400).json({ ok: false, error: 'Invalid paymentId or txid' });
    return;
  }

  const apiKey = process.env.PI_API_KEY?.trim();
  if (!apiKey) {
    res.json({
      ok: false,
      notConfigured: true,
      mode: 'demo',
      message: 'PI_API_KEY not configured on server; continue in Demo Mode.',
    });
    return;
  }

  try {
    const response = await fetch(
      `https://api.minepi.com/v2/payments/${encodeURIComponent(paymentId)}/complete`,
      {
        method: 'POST',
        headers: {
          Authorization: `Key ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ txid }),
      }
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      res.status(response.status).json({ ok: false, mode: 'real', error: 'Pi completion failed' });
      return;
    }
    res.json({ ok: true, mode: 'real', paymentId, txid, data });
  } catch {
    res.status(502).json({ ok: false, mode: 'real', error: 'Network error reaching Pi API' });
  }
});

export default router;
