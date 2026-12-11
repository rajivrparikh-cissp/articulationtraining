import { EventEmitter } from 'events';

export interface SttChunkResult {
  transcript: string;
  isFinal: boolean;
  confidence: number;
}

interface StreamingSessionState {
  sessionId: string;
  active: boolean;
  startedAt: number;
  bytesReceived: number;
}

export class SpeechToTextStreamingService extends EventEmitter {
  private sessions = new Map<string, StreamingSessionState>();

  public startStreamingSession(sessionId: string): void {
    this.sessions.set(sessionId, {
      sessionId,
      active: true,
      startedAt: Date.now(),
      bytesReceived: 0
    });
    this.emit('session:started', { sessionId });
  }

  public processAudioBuffer(sessionId: string, chunk: Buffer): void {
    const session = this.sessions.get(sessionId);
    if (!session || !session.active) return;

    session.bytesReceived += chunk.length;
    // In production, this proxies directly to Google Cloud Speech-to-Text v2 Bi-directional Streaming gRPC
    // or local Whisper.cpp Edge streaming worker scoped to `sessionId`.
  }

  public endStreamingSession(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (!session) return;
    session.active = false;
    this.sessions.delete(sessionId);
    this.emit('session:ended', { sessionId });
  }
}

export const sttService = new SpeechToTextStreamingService();
