import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import https from 'https'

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
])

const MAX_PROXY_BODY_BYTES = 25 * 1024 * 1024
const ALLOWED_UPSTREAM_HEADERS = new Set([
  'authorization',
  'x-api-key',
  'x-goog-api-key',
  'anthropic-version',
  'accept'
])

function sanitizeUpstreamHeaders(rawHeaders) {
  const safe = {}
  if (!rawHeaders || typeof rawHeaders !== 'object') return safe
  for (const [k, v] of Object.entries(rawHeaders)) {
    const lower = String(k).toLowerCase()
    if (ALLOWED_UPSTREAM_HEADERS.has(lower) && typeof v === 'string') {
      safe[lower] = v
    }
  }
  return safe
}

function llmProxyPlugin() {
  return {
    name: 'executive-voice-llm-proxy',
    configureServer(server) {
      server.middlewares.use('/api/llm-proxy', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end(JSON.stringify({ error: 'Use POST' }))
          return
        }
        const chunks = []
        let totalBytes = 0
        let aborted = false
        req.on('data', (c) => {
          totalBytes += c.length
          if (totalBytes > MAX_PROXY_BODY_BYTES) {
            aborted = true
            res.statusCode = 413
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: 'Payload exceeds 25 MB limit.' }))
            req.destroy()
            return
          }
          chunks.push(c)
        })
        req.on('end', () => {
          if (aborted) return
          try {
            const { targetUrl, method = 'POST', headers = {}, body } = JSON.parse(Buffer.concat(chunks).toString('utf8'))
            const upstreamMethod = String(method || 'POST').toUpperCase()
            if (upstreamMethod !== 'GET' && upstreamMethod !== 'POST') {
              res.statusCode = 400
              res.end(JSON.stringify({ error: `Unsupported proxy method: ${upstreamMethod}` }))
              return
            }
            const urlObj = new URL(targetUrl)
            if (urlObj.protocol !== 'https:' || !ALLOWED_LLM_HOSTS.has(urlObj.hostname)) {
              res.statusCode = 403
              res.end(JSON.stringify({ error: `Host not allowed: ${urlObj.hostname}` }))
              return
            }
            const payloadString =
              upstreamMethod === 'POST'
                ? typeof body === 'string'
                  ? body
                  : JSON.stringify(body || {})
                : null
            const safeHeaders = sanitizeUpstreamHeaders(headers)
            const outHeaders =
              upstreamMethod === 'POST'
                ? {
                    ...safeHeaders,
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(payloadString)
                  }
                : {
                    Accept: 'application/json',
                    ...safeHeaders
                  }
            const upstreamReq = https.request(
              {
                hostname: urlObj.hostname,
                port: urlObj.port || 443,
                path: urlObj.pathname + urlObj.search,
                method: upstreamMethod,
                headers: outHeaders
              },
              (upstreamRes) => {
                res.statusCode = upstreamRes.statusCode || 502
                res.setHeader('Content-Type', upstreamRes.headers['content-type'] || 'application/json')
                upstreamRes.pipe(res, { end: true })
              }
            )
            upstreamReq.on('error', (err) => {
              res.statusCode = 502
              res.end(JSON.stringify({ error: err.message }))
            })
            if (payloadString !== null) {
              upstreamReq.write(payloadString)
            }
            upstreamReq.end()
          } catch (err) {
            res.statusCode = 400
            res.end(JSON.stringify({ error: err.message }))
          }
        })
      })
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), llmProxyPlugin()],
  server: {
    proxy: {
      '/api/ollama': {
        target: 'http://127.0.0.1:11434',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/ollama/, '')
      }
    }
  }
})
