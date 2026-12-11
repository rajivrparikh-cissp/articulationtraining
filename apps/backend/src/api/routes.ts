import crypto from 'crypto';
import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { evaluationService } from '../services/evaluation/executiveEvaluationService';

function isAuthorized(authHeader: string | undefined): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const expected = process.env.BACKEND_API_TOKEN;
  if (!expected || !token) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export const apiRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // Health & Liveness
  fastify.get('/health', async () => {
    return { status: 'ok', service: 'executive-voice-backend', timestamp: new Date().toISOString() };
  });

  // Evaluate Spoken Articulation (Authenticated)
  fastify.post('/v1/evaluation/audit', async (request, reply) => {
    if (!isAuthorized(request.headers.authorization)) {
      return reply.code(401).send({ error: 'Unauthorized' });
    }

    const body = request.body as {
      transcript?: unknown;
      durationSeconds?: unknown;
      frameworkUsed?: unknown;
    };

    if (!body || typeof body.transcript !== 'string' || !body.transcript.trim()) {
      return reply.code(400).send({ error: 'Missing or invalid transcript in request payload' });
    }

    const evaluation = evaluationService.evaluateDelivery({
      transcript: body.transcript.slice(0, 50000),
      durationSeconds: typeof body.durationSeconds === 'number' && body.durationSeconds > 0 ? body.durationSeconds : 60,
      frameworkUsed: typeof body.frameworkUsed === 'string' ? body.frameworkUsed : 'PREP'
    });

    return reply.code(200).send(evaluation);
  });
};
