import Groq from 'groq-sdk';
import { NextResponse } from 'next/server';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

/**
 * Whisper hallucinates these phrases on silence / very short audio.
 * We treat any transcription that exactly matches (case-insensitive, trimmed)
 * one of these as empty — so the UI shows "didn't catch that" instead.
 */
const WHISPER_HALLUCINATIONS = new Set([
  'thank you.',
  'thank you',
  'thanks.',
  'thanks',
  'thank you for watching.',
  'thank you for watching',
  'thanks for watching.',
  'thanks for watching',
  'thanks for watching!',
  'you',
  '.',
  '...',
  'bye.',
  'bye',
  'goodbye.',
  'goodbye',
  'please subscribe.',
  'subscribe.',
  'like and subscribe.',
]);

const MIN_AUDIO_BYTES = 4096; // Reject blobs smaller than 4 KB — likely silence

export async function POST(req) {
  try {
    const formData = await req.formData();
    const audioFile = formData.get('audio');

    if (!audioFile) {
      return NextResponse.json({ error: 'No audio file provided.' }, { status: 400 });
    }

    const audioBuffer = await audioFile.arrayBuffer();

    // Reject suspiciously small blobs (pure silence / mic closed immediately)
    if (audioBuffer.byteLength < MIN_AUDIO_BYTES) {
      return NextResponse.json(
        { error: 'Audio too short — please speak clearly and hold the mic for at least 1-2 seconds.' },
        { status: 400 }
      );
    }

    const file = new File([audioBuffer], 'recording.webm', { type: audioFile.type || 'audio/webm' });

    const transcription = await groq.audio.transcriptions.create({
      file,
      model: 'whisper-large-v3-turbo',
      response_format: 'json',
      language: 'en',
      // Prompt nudges Whisper away from filler hallucinations
      prompt: 'A user is speaking a question or statement to an AI mentor.',
    });

    const text = transcription.text?.trim() || '';

    // Block known Whisper hallucination phrases
    if (!text || WHISPER_HALLUCINATIONS.has(text.toLowerCase())) {
      return NextResponse.json(
        { error: "Couldn't catch that — please speak clearly into your mic." },
        { status: 400 }
      );
    }

    return NextResponse.json({ text });

  } catch (error) {
    console.error('Whisper transcription error:', error);
    return NextResponse.json(
      { error: error?.message || 'Transcription failed.' },
      { status: 500 }
    );
  }
}
