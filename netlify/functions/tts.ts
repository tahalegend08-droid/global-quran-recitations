import { GoogleGenAI } from '@google/genai';
import type { Handler, HandlerResponse } from '@netlify/functions';

const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export const handler: Handler = async (event): Promise<HandlerResponse> => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: { Allow: 'POST' },
      body: JSON.stringify({ error: 'Method not allowed.' }),
    };
  }

  try {
    const { text, language, style, voice } = JSON.parse(event.body || '{}') as {
      text?: unknown;
      language?: unknown;
      style?: unknown;
      voice?: unknown;
    };

    if (typeof text !== 'string' || !text.trim()) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Text is required for voice illustration.' }),
      };
    }

    const cleanText = text.trim();
    if (cleanText.length > 420) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Text exceeds maximum illustration length.' }),
      };
    }

    if (!process.env.GEMINI_API_KEY) {
      return {
        statusCode: 500,
        body: JSON.stringify({
          error: 'Voice generation service is not configured yet. Please check your GEMINI_API_KEY secret.',
        }),
      };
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
              style:
                typeof style === 'string' && style.trim()
                  ? style.trim().slice(0, 160)
                  : 'Calm, clear, patient Arabic teacher illustrating pronunciation slowly and distinctly',
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language:
              typeof language === 'string' && language.trim() ? language.trim() : 'ar-XA',
            voice:
              typeof voice === 'string' &&
              ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'].includes(voice)
                ? voice
                : 'Charon',
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      return {
        statusCode: 502,
        body: JSON.stringify({ error: 'No audio was returned for this illustration.' }),
      };
    }

    return {
      statusCode: 200,
      headers: {
        'Content-Type': audio.mime_type || 'audio/wav',
        'Cache-Control': 'public, max-age=86400',
      },
      isBase64Encoded: true,
      body: audio.data,
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Unexpected voice generation error.';
    console.error('[TTS error]', message);
    return {
      statusCode: 502,
      body: JSON.stringify({
        error: message.includes('429')
          ? 'Voice service is briefly busy. Please wait a moment and try again.'
          : 'Unable to generate voice illustration right now. Please try again.',
      }),
    };
  }
};
