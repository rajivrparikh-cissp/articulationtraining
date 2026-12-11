import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

const MAX_AUDIO_BYTES = 15 * 1024 * 1024; // 15 MB hard limit
const ALLOWED_AUDIO_MIMES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
  'audio/x-m4a',
  'audio/aac'
]);
const SESSION_ID_RE = /^[a-zA-Z0-9_-]{8,64}$/;

function isAuthorized(req: NextRequest): boolean {
  const authHeader = req.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const expected = process.env.AUDIO_INGEST_API_TOKEN;
  if (!expected || !token || token.length !== expected.length) return false;
  // Constant-time comparison compatible with Edge runtime
  let diff = 0;
  for (let i = 0; i < token.length; i++) {
    diff |= token.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

export async function POST(req: NextRequest) {
  try {
    if (!isAuthorized(req)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const contentLengthHeader = req.headers.get('content-length');
    if (contentLengthHeader) {
      const contentLength = Number(contentLengthHeader);
      if (!Number.isFinite(contentLength) || contentLength > MAX_AUDIO_BYTES + 65536) {
        return NextResponse.json({ error: 'Audio payload exceeds 15 MB limit' }, { status: 413 });
      }
    }

    const formData = await req.formData();
    const sessionId = formData.get('sessionId');
    const audioFile = formData.get('audio');

    if (typeof sessionId !== 'string' || !SESSION_ID_RE.test(sessionId)) {
      return NextResponse.json({ error: 'Invalid or missing sessionId' }, { status: 400 });
    }

    if (!(audioFile instanceof Blob) || audioFile.size === 0) {
      return NextResponse.json({ error: 'Missing or empty audio file' }, { status: 400 });
    }

    if (audioFile.size > MAX_AUDIO_BYTES) {
      return NextResponse.json({ error: 'Audio file exceeds 15 MB limit' }, { status: 413 });
    }

    const baseMime = (audioFile.type || '').split(';')[0].trim().toLowerCase();
    if (!ALLOWED_AUDIO_MIMES.has(baseMime)) {
      return NextResponse.json({ error: 'Unsupported audio MIME type' }, { status: 415 });
    }

    // In production, stream to Google Cloud Storage Audio Vault and trigger Fastify worker
    return NextResponse.json({
      success: true,
      sessionId,
      byteSize: audioFile.size,
      mimeType: baseMime,
      status: 'INGESTED_FOR_EVALUATION'
    });
  } catch {
    return NextResponse.json({ error: 'Audio ingestion failed' }, { status: 500 });
  }
}
