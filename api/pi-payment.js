/**
 * Vercel Serverless Function: POST /api/pi-payment
 * Actions: "approve" and "complete" for Pi Network User-to-App payments.
 * Calls https://api.minepi.com/v2/payments/{paymentId}/{approve|complete}
 * with Authorization: Key ${process.env.PI_API_KEY}.
 * Never exposes PI_API_KEY to the client.
 */

const PI_PAYMENTS_BASE = 'https://api.minepi.com/v2/payments';
const ID_PATTERN = /^[a-zA-Z0-9_-]{3,160}$/;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Metode tidak diizinkan.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Format JSON tidak valid.' });
    }
  }

  const action = body && typeof body === 'object' ? body.action : '';
  const paymentId =
    body && typeof body === 'object' && typeof body.paymentId === 'string'
      ? body.paymentId.trim()
      : '';
  const txid =
    body && typeof body === 'object' && typeof body.txid === 'string'
      ? body.txid.trim()
      : '';

  if (action !== 'approve' && action !== 'complete') {
    return res.status(400).json({ error: 'Aksi harus "approve" atau "complete".' });
  }

  if (!ID_PATTERN.test(paymentId)) {
    return res.status(400).json({ error: 'paymentId tidak valid.' });
  }

  if (action === 'complete' && !ID_PATTERN.test(txid)) {
    return res.status(400).json({ error: 'txid wajib diisi dan valid untuk penyelesaian pembayaran.' });
  }

  const apiKey = process.env.PI_API_KEY ? process.env.PI_API_KEY.trim() : '';
  if (!apiKey) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({
      ok: false,
      error: 'PI_API_KEY belum dikonfigurasi di server.',
    });
  }

  const url = `${PI_PAYMENTS_BASE}/${encodeURIComponent(paymentId)}/${action}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const piRes = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Key ${apiKey}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: action === 'complete' ? JSON.stringify({ txid }) : undefined,
      signal: controller.signal,
    });

    const data = await piRes.json().catch(() => null);
    res.setHeader('Cache-Control', 'no-store');

    if (!piRes.ok) {
      return res.status(piRes.status).json({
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
    }

    return res.status(piRes.status).json({
      ok: true,
      status: piRes.status,
      action,
      paymentId,
      ...(txid ? { txid } : {}),
      data,
    });
  } catch (err) {
    res.setHeader('Cache-Control', 'no-store');
    if (err && err.name === 'AbortError') {
      return res.status(504).json({
        ok: false,
        error: 'Koneksi ke server Pi Network melebihi batas waktu.',
      });
    }
    return res.status(502).json({
      ok: false,
      error: 'Tidak dapat terhubung ke server Pi Network.',
    });
  } finally {
    clearTimeout(timeout);
  }
}
