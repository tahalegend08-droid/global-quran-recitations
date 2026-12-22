import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Dedicated v1beta client required for Gemini 3.8 TTS models
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const app = express();
app.use(express.json({ limit: '64kb' }));

// Simple in-memory WAV cache so repeated alphabet/vowel/Tajweed clips play instantaneously
const ttsCache = new Map<string, Buffer>();
const MAX_CACHE_ENTRIES = 400;

function storeInCache(key: string, buf: Buffer): void {
  if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) ttsCache.delete(oldestKey);
  }
  ttsCache.set(key, buf);
}

app.post('/api/tts', async (req, res) => {
  try {
    const { text, language, style, voice } = (req.body || {}) as {
      text?: unknown;
      language?: unknown;
      style?: unknown;
      voice?: unknown;
    };

    if (typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ error: 'Text is required for voice illustration.' });
      return;
    }

    const cleanText = text.trim();
    if (cleanText.length > 420) {
      res.status(400).json({ error: 'Text exceeds maximum illustration length.' });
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
      res.send(cached);
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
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
      res.status(502).json({ error: 'No audio was returned for this illustration.' });
      return;
    }

    const wavBuffer = Buffer.from(audio.data, 'base64');
    storeInCache(cacheKey, wavBuffer);

    res.setHeader('Content-Type', audio.mime_type || 'audio/wav');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(wavBuffer);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unexpected voice generation error.';
    console.error('[TTS error]', message);
    res.status(502).json({
      error: message.includes('429')
        ? 'Voice service is briefly busy. Please wait a moment and try again.'
        : 'Unable to generate voice illustration right now. Please try again.',
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Tilawah server listening on http://localhost:${port}`);
  });
}

startServer();
