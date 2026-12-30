/**
 * Vercel Serverless Function: POST /api/pi-auth
 * Verifies a Pi Network user accessToken against https://api.minepi.com/v2/me
 * and returns only { uid, username }. Never exposes PI_API_KEY to the client.
 */

const PI_ME_URL = 'https://api.minepi.com/v2/me';
const MAX_TOKEN_LENGTH = 4096;

function sanitizeField(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, maxLen);
}

function isValidAccessToken(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed.length < 10 || trimmed.length > MAX_TOKEN_LENGTH) return false;
  // Block CR/LF/control chars or whitespace that could break Authorization header
  return !/[\s\u0000-\u001F\u007F]/.test(trimmed);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON body' });
    }
  }

  const rawToken = body && typeof body === 'object' ? body.accessToken : undefined;
  if (!isValidAccessToken(rawToken)) {
    return res.status(400).json({ error: 'Missing or invalid accessToken' });
  }

  const accessToken = rawToken.trim();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const meRes = await fetch(PI_ME_URL, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    if (!meRes.ok) {
      return res.status(meRes.status === 401 || meRes.status === 403 ? 401 : 502).json({
        error: 'Pi access token verification failed',
      });
    }

    const data = await meRes.json().catch(() => null);
    const uid = sanitizeField(data?.uid, 128);
    const username = sanitizeField(data?.username, 64);

    if (!uid || !username) {
      return res.status(502).json({ error: 'Invalid response from Pi Network API' });
    }

    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ uid, username });
  } catch (err) {
    if (err && err.name === 'AbortError') {
      return res.status(504).json({ error: 'Pi Network API timeout' });
    }
    return res.status(502).json({ error: 'Unable to reach Pi Network API' });
  } finally {
    clearTimeout(timeout);
  }
}
