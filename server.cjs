const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8080;
const DIST_DIR = path.join(__dirname, 'dist');

const GCP_PROJECT_ID = process.env.GCP_PROJECT_ID || 'passiveincome01';
const FIREBASE_WEB_API_KEY =
  process.env.FIREBASE_WEB_API_KEY || 'AIzaSyDgUMPfWwTSrSz0Zw1aVtunBi5ASPf1KQs';

const ALLOWED_LLM_HOSTS = new Set([
  'generativelanguage.googleapis.com',
  'api.openai.com',
  'api.anthropic.com',
  'api.x.ai',
  'api.deepseek.com',
  'dashscope-intl.aliyuncs.com',
  'dashscope.aliyuncs.com',
  'api.moonshot.ai',
  'api.moonshot.cn',
  'open.bigmodel.cn'
]);

const MAX_PROXY_BODY_BYTES = 25 * 1024 * 1024; // 25 MB for audio uploads

const ALLOWED_UPSTREAM_HEADERS = new Set([
  'authorization',
  'x-api-key',
  'x-goog-api-key',
  'anthropic-version',
  'accept'
]);

function sanitizeUpstreamHeaders(rawHeaders) {
  const safe = {};
  if (!rawHeaders || typeof rawHeaders !== 'object') return safe;
  for (const [k, v] of Object.entries(rawHeaders)) {
    const lower = String(k).toLowerCase();
    if (ALLOWED_UPSTREAM_HEADERS.has(lower) && typeof v === 'string') {
      safe[lower] = v;
    }
  }
  return safe;
}

const ALLOWED_OLLAMA_ROUTES = [
  { method: 'GET', path: '/api/tags' },
  { method: 'POST', path: '/api/chat' },
  { method: 'POST', path: '/api/generate' }
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.webm': 'audio/webm',
  '.m4a': 'audio/m4a'
};

// Cached GCE Metadata Server OAuth Token for Cloud Run -> Firestore REST calls
let cachedGcpToken = null;
let cachedGcpTokenExpiry = 0;

async function getGcpMetadataAccessToken() {
  const now = Date.now();
  if (cachedGcpToken && now < cachedGcpTokenExpiry - 60000) {
    return cachedGcpToken;
  }
  try {
    const res = await fetch(
      'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token',
      { headers: { 'Metadata-Flavor': 'Google' }, signal: AbortSignal.timeout(2500) }
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.access_token) {
      cachedGcpToken = data.access_token;
      cachedGcpTokenExpiry = now + (data.expires_in || 3000) * 1000;
      return cachedGcpToken;
    }
  } catch {
    // Running outside GCP (e.g. local laptop)
  }
  return null;
}

async function verifyFirebaseIdToken(idToken) {
  if (!idToken) return null;
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken })
    }
  );
  if (!res.ok) return null;
  const data = await res.json();
  const user = data?.users?.[0];
  if (!user || !user.localId) return null;
  return {
    uid: user.localId,
    email: user.email || '',
    displayName: user.displayName || '',
    photoUrl: user.photoUrl || ''
  };
}

function readRequestBody(req, maxBytes = 2 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (c) => {
      total += c.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function handleUserProgressApi(req, res) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    res.end();
    return;
  }

  const authHeader = req.headers.authorization || '';
  const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const verifiedUser = await verifyFirebaseIdToken(idToken);
  if (!verifiedUser) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Invalid or expired Google authentication token.' }));
    return;
  }

  const gcpToken = await getGcpMetadataAccessToken();
  if (!gcpToken) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        cloudSyncAvailable: false,
        uid: verifiedUser.uid,
        progress: null
      })
    );
    return;
  }

  const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    GCP_PROJECT_ID
  )}/databases/(default)/documents/executive_voice_users/${encodeURIComponent(verifiedUser.uid)}`;

  if (req.method === 'GET') {
    try {
      const fsRes = await fetch(docUrl, {
        headers: { Authorization: `Bearer ${gcpToken}` }
      });
      if (fsRes.status === 404) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ cloudSyncAvailable: true, uid: verifiedUser.uid, progress: null }));
        return;
      }
      if (!fsRes.ok) {
        const errText = await fsRes.text();
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Firestore read error', details: errText }));
        return;
      }
      const doc = await fsRes.json();
      const progressStr = doc?.fields?.progressJson?.stringValue || null;
      const updatedAt = doc?.fields?.updatedAt?.stringValue || null;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          cloudSyncAvailable: true,
          uid: verifiedUser.uid,
          updatedAt,
          progress: progressStr ? JSON.parse(progressStr) : null
        })
      );
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  if (req.method === 'PUT') {
    try {
      const raw = await readRequestBody(req);
      const parsed = JSON.parse(raw || '{}');
      const nowIso = new Date().toISOString();

      const firestoreBody = {
        fields: {
          uid: { stringValue: verifiedUser.uid },
          email: { stringValue: verifiedUser.email },
          displayName: { stringValue: verifiedUser.displayName },
          photoUrl: { stringValue: verifiedUser.photoUrl },
          updatedAt: { stringValue: nowIso },
          progressJson: { stringValue: JSON.stringify(parsed.progress || {}) }
        }
      };

      const fsRes = await fetch(docUrl, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${gcpToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(firestoreBody)
      });

      if (!fsRes.ok) {
        const errText = await fsRes.text();
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Firestore write error', details: errText }));
        return;
      }

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, cloudSyncAvailable: true, updatedAt: nowIso }));
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  res.writeHead(405, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Method not allowed' }));
}

function handleLlmProxy(req, res) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Method not allowed. Use POST.' }));
    return;
  }

  const chunks = [];
  let totalBytes = 0;
  let aborted = false;

  req.on('data', (chunk) => {
    totalBytes += chunk.length;
    if (totalBytes > MAX_PROXY_BODY_BYTES) {
      aborted = true;
      res.writeHead(413, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Audio/request payload exceeds 25 MB limit.' }));
      req.destroy();
      return;
    }
    chunks.push(chunk);
  });

  req.on('end', () => {
    if (aborted) return;
    try {
      const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      const { targetUrl, method = 'POST', headers = {}, body } = parsed || {};

      if (!targetUrl || typeof targetUrl !== 'string') {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Missing targetUrl' }));
        return;
      }

      const upstreamMethod = String(method || 'POST').toUpperCase();
      if (upstreamMethod !== 'GET' && upstreamMethod !== 'POST') {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: `Unsupported proxy method: ${upstreamMethod}` }));
        return;
      }

      const urlObj = new URL(targetUrl);
      if (urlObj.protocol !== 'https:' || !ALLOWED_LLM_HOSTS.has(urlObj.hostname)) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: `Host not allowed by LLM proxy: ${urlObj.hostname}` }));
        return;
      }

      const payloadString =
        upstreamMethod === 'POST'
          ? typeof body === 'string'
            ? body
            : JSON.stringify(body || {})
          : null;

      const safeCallerHeaders = sanitizeUpstreamHeaders(headers);
      const outHeaders =
        upstreamMethod === 'POST'
          ? {
              ...safeCallerHeaders,
              'Content-Type': 'application/json',
              'Content-Length': Buffer.byteLength(payloadString)
            }
          : {
              Accept: 'application/json',
              ...safeCallerHeaders
            };

      const upstreamReq = https.request(
        {
          hostname: urlObj.hostname,
          port: urlObj.port || 443,
          path: urlObj.pathname + urlObj.search,
          method: upstreamMethod,
          headers: outHeaders
        },
        (upstreamRes) => {
          res.writeHead(upstreamRes.statusCode || 502, {
            'Content-Type': upstreamRes.headers['content-type'] || 'application/json'
          });
          upstreamRes.pipe(res, { end: true });
        }
      );

      upstreamReq.on('error', (err) => {
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Upstream LLM provider unreachable', details: err.message }));
      });

      if (payloadString !== null) {
        upstreamReq.write(payloadString);
      }
      upstreamReq.end();
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Invalid JSON proxy request', details: err.message }));
    }
  });
}

const server = http.createServer((req, res) => {
  // 0. Per-User Google Auth & Cloud Firestore Progress Sync API
  if (req.url === '/api/user/progress') {
    handleUserProgressApi(req, res);
    return;
  }

  // 1. Stateless CORS-safe proxy for commercial LLM providers (BYOK)
  if (req.url === '/api/llm-proxy') {
    handleLlmProxy(req, res);
    return;
  }

  // 2. Hardened proxy /api/ollama to local Ollama runtime (127.0.0.1:11434)
  if (req.url.startsWith('/api/ollama')) {
    // Reject cross-origin browser requests to prevent CSRF against local Ollama
    const origin = req.headers.origin;
    const host = req.headers.host;
    if (origin && host) {
      try {
        const originHost = new URL(origin).host;
        if (originHost !== host) {
          res.writeHead(403, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Cross-origin requests to /api/ollama are forbidden.' }));
          return;
        }
      } catch {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid Origin header.' }));
        return;
      }
    }

    const rawSubPath = (req.url.replace(/^\/api\/ollama/, '') || '/').split('?')[0];
    const reqMethod = String(req.method || 'GET').toUpperCase();
    const isAllowedRoute = ALLOWED_OLLAMA_ROUTES.some(
      (r) => r.method === reqMethod && r.path === rawSubPath
    );
    if (!isAllowedRoute) {
      res.writeHead(403, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: `Ollama endpoint or method not permitted: ${reqMethod} ${rawSubPath}` }));
      return;
    }

    const proxyHeaders = {
      host: '127.0.0.1:11434',
      'content-type': req.headers['content-type'] || 'application/json',
      accept: 'application/json'
    };
    if (req.headers['content-length']) {
      proxyHeaders['content-length'] = req.headers['content-length'];
    }

    const proxyReq = http.request(
      {
        hostname: '127.0.0.1',
        port: 11434,
        path: rawSubPath,
        method: reqMethod,
        headers: proxyHeaders
      },
      (proxyRes) => {
        res.writeHead(proxyRes.statusCode, proxyRes.headers);
        proxyRes.pipe(res, { end: true });
      }
    );

    proxyReq.on('error', (err) => {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Ollama local server unreachable on 127.0.0.1:11434', details: err.message }));
    });

    req.pipe(proxyReq, { end: true });
    return;
  }

  // 3. Serve static SPA files (hardened against path traversal)
  let decodedPath = '/';
  try {
    decodedPath = decodeURIComponent(req.url.split('?')[0]);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    res.end('Bad Request');
    return;
  }

  const resolvedDist = path.resolve(DIST_DIR);
  const candidatePath = path.resolve(resolvedDist, '.' + (decodedPath.startsWith('/') ? decodedPath : '/' + decodedPath));
  if (candidatePath !== resolvedDist && !candidatePath.startsWith(resolvedDist + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Forbidden');
    return;
  }

  let filePath = candidatePath;

  // Fallback to index.html for SPA client-side routing
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(resolvedDist, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Internal Server Error');
      return;
    }
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable'
    });
    res.end(content);
  });
});

const LISTEN_HOST = process.env.HOST || (process.env.K_SERVICE || process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');
server.listen(PORT, LISTEN_HOST, () => {
  console.log(`🎙️ ExecutiveVoice Server listening on http://${LISTEN_HOST}:${PORT}`);
});
