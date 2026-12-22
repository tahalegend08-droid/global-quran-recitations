const clientVoiceCache = new Map<string, string>();

export interface VoiceIllustrationOptions {
  text: string;
  language?: string;
  style?: string;
  voice?: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
}

/**
 * Fetches a spoken voice illustration from the server-side /api/tts endpoint
 * and caches the resulting object URL in memory for instant replay.
 */
export async function fetchVoiceIllustrationUrl(
  options: VoiceIllustrationOptions
): Promise<string> {
  const lang = options.language || 'ar-XA';
  const voice = options.voice || 'Charon';
  const style =
    options.style ||
    'Calm, clear, patient Arabic teacher illustrating pronunciation slowly and distinctly';
  const key = `${lang}|${voice}|${style}|${options.text.trim()}`;

  const cached = clientVoiceCache.get(key);
  if (cached) return cached;

  const res = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: options.text,
      language: lang,
      style,
      voice,
    }),
  });

  if (!res.ok) {
    let message = 'Unable to load voice illustration right now.';
    try {
      const data = (await res.json()) as { error?: string };
      if (data?.error) message = data.error;
    } catch {
      // Keep default message
    }
    throw new Error(message);
  }

  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  clientVoiceCache.set(key, objectUrl);
  return objectUrl;
}
