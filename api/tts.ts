import { GoogleGenAI } from '@google/genai';
import type { IncomingMessage, ServerResponse } from 'node:http';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsCache = new Map<string, Buffer>();
const MAX_CACHE_ENTRIES = 400;

function sendJson(res: ServerResponse, statusCode: number, body: object): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

function storeInCache(key: string, buffer: Buffer): void {
  if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) ttsCache.delete(oldestKey);
  }
  ttsCache.set(key, buffer);
}

export default async function handler(
  req: VercelRequest,
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const { text, language, style, voice } = (req.body || {}) as {
      text?: unknown;
      language?: unknown;
      style?: unknown;
      voice?: unknown;
    };

    if (typeof text !== 'string' || !text.trim()) {
      sendJson(res, 400, { error: 'Text is required for voice illustration.' });
      return;
    }

    const cleanText = text.trim();
    if (cleanText.length > 420) {
      sendJson(res, 400, { error: 'Text exceeds maximum illustration length.' });
      return;
    }

    const lang = typeof language === 'string' && language.trim() ? language.trim() : 'ar-XA';
    const selectedVoice =
      typeof voice === 'string' &&
      ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'].includes(voice)
        ? voice
        : 'Charon';
    const speechStyle =
      typeof style === 'string' && style.trim()
        ? style.trim().slice(0, 160)
        : 'Calm, clear, patient Arabic teacher illustrating pronunciation slowly and distinctly';

    const cacheKey = `${lang}|${selectedVoice}|${speechStyle}|${cleanText}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.end(cached);
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      sendJson(res, 500, {
        error: 'Voice generation service is not configured yet. Please check your GEMINI_API_KEY secret.',
      });
      return;
    }

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: cleanText,
          annotations: [
            {
              type: 'speech_metadata',
              style: speechStyle,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: lang,
            voice: selectedVoice,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      sendJson(res, 502, { error: 'No audio was returned for this illustration.' });
      return;
    }

    const buffer = Buffer.from(audio.data, 'base64');
    storeInCache(cacheKey, buffer);

    res.setHeader('Content-Type', audio.mime_type || 'audio/wav');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.end(buffer);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Unexpected voice generation error.';
    console.error('[TTS error]', message);
    sendJson(res, 502, {
      error: message.includes('429')
        ? 'Voice service is briefly busy. Please wait a moment and try again.'
        : 'Unable to generate voice illustration right now. Please try again.',
    });
  }
}
