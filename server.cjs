const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8080;
const DIST_DIR = path.join(__dirname, 'dist');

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

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.webm': 'audio/webm',
  '.m4a': 'audio/m4a'
};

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
      const { targetUrl, headers = {}, body } = parsed || {};

      if (!targetUrl || typeof targetUrl !== 'string') {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Missing targetUrl' }));
        return;
      }

      const urlObj = new URL(targetUrl);
      if (urlObj.protocol !== 'https:' || !ALLOWED_LLM_HOSTS.has(urlObj.hostname)) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: `Host not allowed by LLM proxy: ${urlObj.hostname}` }));
        return;
      }

      const payloadString = typeof body === 'string' ? body : JSON.stringify(body || {});
      const outHeaders = {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payloadString),
        ...headers
      };

      const upstreamReq = https.request(
        {
          hostname: urlObj.hostname,
          port: urlObj.port || 443,
          path: urlObj.pathname + urlObj.search,
          method: 'POST',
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

      upstreamReq.write(payloadString);
      upstreamReq.end();
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Invalid JSON proxy request', details: err.message }));
    }
  });
}

const server = http.createServer((req, res) => {
  // 0. Stateless CORS-safe proxy for commercial LLM providers (BYOK)
  if (req.url === '/api/llm-proxy') {
    handleLlmProxy(req, res);
    return;
  }

  // 1. Proxy /api/ollama to local Ollama runtime (127.0.0.1:11434)
  if (req.url.startsWith('/api/ollama')) {
    const targetPath = req.url.replace(/^\/api\/ollama/, '') || '/';
    const proxyHeaders = { ...req.headers, host: '127.0.0.1:11434' };

    const proxyReq = http.request(
      {
        hostname: '127.0.0.1',
        port: 11434,
        path: targetPath,
        method: req.method,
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

  // 2. Serve static SPA files
  const urlPath = req.url.split('?')[0];
  let filePath = path.join(DIST_DIR, urlPath);

  // Fallback to index.html for SPA client-side routing
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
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

server.listen(PORT, '0.0.0.0', () => {
  console.log(`🎙️ ExecutiveVoice Production Server listening on http://0.0.0.0:${PORT}`);
});
