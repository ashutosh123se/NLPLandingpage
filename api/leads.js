// Vercel: keep the Site service credential in CW_LEADS_SITE_TOKEN.
// This endpoint forwards enquiries only. It never exposes the credential.
const BACKEND = 'https://changeworx-nlp-certification.varundavda.chatgpt.site';
const traffic = new Map();

function rateAllowed(req) {
  const now = Date.now();
  for (const [key, value] of traffic) {
    if (value.until < now) traffic.delete(key);
  }

  if (traffic.size > 5000) return false;

  const ip = String(
    req.headers['x-real-ip'] ||
    req.socket?.remoteAddress ||
    'unknown'
  ).slice(0, 100);

  const bucket = traffic.get(ip) || {
    count: 0,
    until: now + 60000
  };

  traffic.set(ip, bucket);
  return ++bucket.count <= 25;
}

async function readBody(req) {
  let value = req.body;

  if (value === undefined) {
    let length = 0;
    const chunks = [];

    for await (const chunk of req) {
      const bytes = Buffer.from(chunk);
      length += bytes.length;

      if (length > 8192) {
        throw new Error('Request too large');
      }

      chunks.push(bytes);
    }

    value = Buffer.concat(chunks).toString('utf8');
  }

  if (Buffer.isBuffer(value)) {
    value = value.toString('utf8');
  }

  if (typeof value === 'string') {
    value = JSON.parse(value);
  }

  if (!value || Array.isArray(value) || typeof value !== 'object') {
    throw new Error('Invalid request');
  }

  const body = JSON.stringify(value);

  if (Buffer.byteLength(body) > 8192) {
    throw new Error('Request too large');
  }

  return body;
}

export function createHandler({
  fetchImpl = globalThis.fetch,
  readToken = () => process.env.CW_LEADS_SITE_TOKEN
} = {}) {
  return async function leads(req, res) {
    const send = (status, value) => {
      res.statusCode = status;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.end(JSON.stringify(value));
    };

    const unavailable = () => send(503, {
      ok: false,
      error: 'Could not confirm the enquiry. Please try again.'
    });

    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return send(405, {ok: false});
    }

    if (!/^application\/json(?:;|$)/i.test(
      req.headers['content-type'] || ''
    )) {
      return send(415, {ok: false});
    }

    if (Number(req.headers['content-length']) > 8192) {
      return send(413, {ok: false});
    }

    if (req.headers.origin) {
      try {
        const origin = new URL(req.headers.origin);

        if (
          !['https:', 'http:'].includes(origin.protocol) ||
          origin.host !== req.headers.host
        ) {
          return send(403, {ok: false});
        }
      } catch {
        return send(403, {ok: false});
      }
    }

    if (!rateAllowed(req)) {
      return send(429, {ok: false});
    }

    let body;

    try {
      body = await readBody(req);
    } catch {
      return send(400, {ok: false});
    }

    const token = readToken();

    if (!token) {
      return unavailable();
    }

    try {
      const upstream = await fetchImpl(BACKEND + '/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: BACKEND,
          'OAI-Sites-Authorization': 'Bearer ' + token
        },
        body,
        // Never forward the service credential to a redirected hostname.
        redirect: 'manual',
        signal: AbortSignal.timeout(20000)
      });

      if (!/^application\/json(?:;|$)/i.test(
        upstream.headers.get('Content-Type') || ''
      )) {
        return unavailable();
      }

      const data = await upstream.json();

      if (
        upstream.status === 200 &&
        data.ok === true &&
        typeof data.created === 'boolean'
      ) {
        return send(200, {
          ok: true,
          created: data.created,
          ...(data.eventId ? {eventId: data.eventId} : {})
        });
      }

      if (upstream.status === 422 && data.fieldErrors) {
        return send(422, {
          ok: false,
          fieldErrors: data.fieldErrors
        });
      }

      if ([400, 403, 413, 415, 429].includes(upstream.status)) {
        return send(upstream.status, {ok: false});
      }

      return unavailable();
    } catch {
      return unavailable();
    }
  };
}

export default createHandler();
