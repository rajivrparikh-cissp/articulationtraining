import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import websocket from '@fastify/websocket';
import { apiRoutes } from './api/routes';
import { sttService } from './services/stt/sttService';

const server = Fastify({
  logger: {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug'
  }
});

function loadAllowedOrigins(): string[] {
  if (process.env.ALLOWED_ORIGINS) {
    return process.env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean);
  }
  try {
    const cfgPath = path.resolve(__dirname, '../../../security/cors.config.json');
    const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    if (Array.isArray(parsed?.allowedOrigins)) {
      return parsed.allowedOrigins;
    }
  } catch {
    // fallback to strict localhost only
  }
  return ['http://localhost:3000', 'http://127.0.0.1:3000'];
}

const ALLOWED_ORIGINS = loadAllowedOrigins();

function isOriginAllowed(origin: string | undefined): boolean {
  if (!origin) return false;
  return ALLOWED_ORIGINS.some((pattern) => {
    if (pattern === origin) return true;
    if (pattern.startsWith('https://*.')) {
      const suffix = pattern.slice('https://*'.length); // e.g. ".executivevoice.ai"
      try {
        const u = new URL(origin);
        return u.protocol === 'https:' && u.hostname.endsWith(suffix);
      } catch {
        return false;
      }
    }
    return false;
  });
}

function isBearerAuthorized(authHeader: string | undefined): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const expected = process.env.BACKEND_API_TOKEN;
  if (!expected || !token) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function main() {
  await server.register(cors, {
    origin: (origin, cb) => {
      // Allow non-browser same-host health checks (no Origin header), reject untrusted cross-origin browsers
      if (!origin || isOriginAllowed(origin)) {
        cb(null, true);
      } else {
        cb(new Error('Origin not allowed by CORS policy'), false);
      }
    },
    credentials: true
  });

  await server.register(websocket);

  // Streaming WebSocket Endpoint for Real-Time Audio (Authenticated + Origin-Verified)
  server.register(async function (fastify) {
    fastify.get('/v1/audio/stream', { websocket: true }, (socket, req) => {
      const origin = req.headers.origin;
      if (origin && !isOriginAllowed(origin)) {
        socket.close(1008, 'Forbidden origin');
        return;
      }
      if (!isBearerAuthorized(req.headers.authorization)) {
        socket.close(1008, 'Unauthorized');
        return;
      }

      server.log.info({ ip: req.ip }, 'New authenticated client connected to streaming audio websocket');

      const sessionId = crypto.randomUUID();
      sttService.startStreamingSession(sessionId);

      socket.on('message', (message: Buffer) => {
        sttService.processAudioBuffer(sessionId, message);
      });

      socket.on('close', () => {
        sttService.endStreamingSession(sessionId);
        server.log.info({ sessionId }, 'Streaming audio socket disconnected');
      });
    });
  });

  await server.register(apiRoutes);

  const port = Number(process.env.PORT) || 4000;
  const host = process.env.HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');
  await server.listen({ port, host });
  console.log(`🎙️ ExecutiveVoice Backend is listening on http://${host}:${port}`);
}

main().catch((err) => {
  server.log.error(err);
  process.exit(1);
});
