import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';

const CHALLENGE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const pendingChallenges = new Map<string, { challenge: string; expiresAt: number }>();

function isAuthorized(req: NextRequest): boolean {
  const authHeader = req.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const expected = process.env.WEBAUTHN_API_TOKEN;
  if (!expected || !token) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  try {
    if (!isAuthorized(req)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { action, userId, userEmail, displayName, response } = body || {};

    if (action === 'generate-options') {
      if (typeof userId !== 'string' || !/^[a-zA-Z0-9_-]{3,64}$/.test(userId)) {
        return NextResponse.json({ error: 'Valid authenticated userId is required' }, { status: 400 });
      }

      const challenge = crypto.randomBytes(32).toString('base64url');
      pendingChallenges.set(userId, { challenge, expiresAt: Date.now() + CHALLENGE_TTL_MS });

      const rpId = process.env.WEBAUTHN_RP_ID || 'localhost';
      return NextResponse.json({
        challenge,
        rp: { name: 'ExecutiveVoice', id: rpId },
        user: {
          id: userId,
          name: typeof userEmail === 'string' ? userEmail : userId,
          displayName: typeof displayName === 'string' ? displayName : 'Executive Candidate'
        },
        pubKeyCredParams: [
          { alg: -7, type: 'public-key' },
          { alg: -257, type: 'public-key' }
        ],
        timeout: 60000
      });
    }

    if (action === 'verify-registration') {
      if (typeof userId !== 'string') {
        return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
      }
      const pending = pendingChallenges.get(userId);
      pendingChallenges.delete(userId); // single-use challenge

      if (!pending || Date.now() > pending.expiresAt) {
        return NextResponse.json({ error: 'Challenge missing or expired' }, { status: 400 });
      }
      if (!response?.attestationObject || !response?.clientDataJSON) {
        return NextResponse.json({ error: 'Missing WebAuthn attestation payload' }, { status: 400 });
      }

      // Fail closed: do NOT return verified:true or static tokens until @simplewebauthn/server
      // cryptographic attestation & origin verification is wired to a persistent credential store.
      return NextResponse.json(
        {
          verified: false,
          error: 'WebAuthn cryptographic attestation verification is not yet configured on this server.'
        },
        { status: 501 }
      );
    }

    return NextResponse.json({ error: 'Unsupported WebAuthn action' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'WebAuthn request failed' }, { status: 500 });
  }
}
