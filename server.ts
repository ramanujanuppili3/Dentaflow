import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Audio TTS requires v1beta with dedicated module-scope client
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsCache = new Map<string, string>();
const ALLOWED_VOICES = new Set(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']);

const DEFAULT_STYLE =
  'Warm, articulate executive product presenter for a healthcare SaaS client demo';

async function synthesizeSpeechBase64(
  rawText: string,
  requestedVoice?: string,
  requestedStyle?: string
): Promise<{ mimeType: string; data: string; cached: boolean }> {
  if (!process.env.GEMINI_API_KEY) {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Select an API key in Settings > Secrets, or switch to Browser Voice / Silent MP4.'
    ) as Error & { statusCode?: number };
    err.statusCode = 503;
    throw err;
  }

  const voice =
    requestedVoice && ALLOWED_VOICES.has(requestedVoice)
      ? requestedVoice
      : 'Kore';
  const style =
    requestedStyle && requestedStyle.trim()
      ? requestedStyle.trim().slice(0, 120)
      : DEFAULT_STYLE;

  const cacheKey = crypto
    .createHash('sha256')
    .update(`${voice}|${style}|${rawText}`)
    .digest('hex');

  const cached = ttsCache.get(cacheKey);
  if (cached) {
    return { mimeType: 'audio/wav', data: cached, cached: true };
  }

  const interaction = await audioAi.interactions.create({
    model: 'gemini-3.8-flash-lite-tts',
    input: [
      {
        type: 'text',
        text: rawText,
        annotations: [
          {
            type: 'speech_metadata',
            style,
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [
        {
          language: 'en-US',
          voice,
        },
      ],
    },
    store: false,
  });

  const audio = interaction.output_audio;
  if (!audio?.data) {
    const err = new Error('TTS model returned no audio data.') as Error & {
      statusCode?: number;
    };
    err.statusCode = 502;
    throw err;
  }

  if (ttsCache.size > 60) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) ttsCache.delete(oldestKey);
  }
  ttsCache.set(cacheKey, audio.data);

  return {
    mimeType: audio.mime_type || 'audio/wav',
    data: audio.data,
    cached: false,
  };
}

function getWavDurationSec(wavBuf: Buffer): number {
  if (wavBuf.length < 44) return 5;
  const byteRate = wavBuf.readUInt32LE(28);
  // Locate 'data' chunk dynamically in case of extra metadata chunks
  let offset = 12;
  while (offset + 8 <= wavBuf.length) {
    const chunkId = wavBuf.toString('ascii', offset, offset + 4);
    const chunkSize = wavBuf.readUInt32LE(offset + 4);
    if (chunkId === 'data' && byteRate > 0) {
      return Math.max(1.5, chunkSize / byteRate);
    }
    offset += 8 + chunkSize;
  }
  return byteRate > 0 ? Math.max(1.5, (wavBuf.length - 44) / byteRate) : 8;
}

const app = express();
app.use(express.json({ limit: '25mb' }));

app.post('/api/tts', async (req, res) => {
  try {
    const rawText =
      typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const requestedVoice =
      typeof req.body?.voice === 'string' ? req.body.voice : 'Kore';
    const requestedStyle =
      typeof req.body?.style === 'string' ? req.body.style : undefined;

    if (!rawText) {
      res.status(400).json({ error: 'Text is required for narration.' });
      return;
    }
    if (rawText.length > 1500) {
      res.status(400).json({ error: 'Narration segment exceeds 1500 characters.' });
      return;
    }

    const result = await synthesizeSpeechBase64(
      rawText,
      requestedVoice,
      requestedStyle
    );
    res.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown TTS error';
    console.error('[TTS Error]', message);
    const statusCode =
      (err as { statusCode?: number })?.statusCode ??
      (message.includes('429')
        ? 429
        : message.includes('403') || message.includes('PERMISSION_DENIED')
        ? 403
        : 500);
    res.status(statusCode).json({ error: message });
  }
});

app.post('/api/export-mp4', async (req, res) => {
  const tmpDir = path.join(os.tmpdir(), `dentaflow-mp4-${crypto.randomUUID()}`);
  try {
    const rawSlides = Array.isArray(req.body?.slides) ? req.body.slides : [];
    const voice = typeof req.body?.voice === 'string' ? req.body.voice : 'Kore';
    const includeAudio = Boolean(req.body?.includeAudio);

    if (rawSlides.length === 0 || rawSlides.length > 15) {
      res.status(400).json({ error: 'Provide between 1 and 15 slides.' });
      return;
    }

    if (includeAudio && !process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured for AI voice narration. You can download the silent HD MP4 now or add a key in Settings > Secrets.',
      });
      return;
    }

    fs.mkdirSync(tmpDir, { recursive: true });
    const segmentPaths: string[] = [];

    for (let i = 0; i < rawSlides.length; i++) {
      const slide = rawSlides[i];
      const dataUrl =
        typeof slide?.imageDataUrl === 'string' ? slide.imageDataUrl : '';
      const match = dataUrl.match(/^data:image\/(jpeg|jpg|png);base64,(.+)$/);
      if (!match) {
        res.status(400).json({ error: `Slide ${i + 1} has an invalid image.` });
        return;
      }

      const ext = match[1] === 'png' ? 'png' : 'jpg';
      const imgPath = path.join(tmpDir, `slide_${i}.${ext}`);
      fs.writeFileSync(imgPath, Buffer.from(match[2], 'base64'));

      const narration =
        typeof slide?.narration === 'string' ? slide.narration.trim() : '';
      const fallbackDur = Math.min(
        30,
        Math.max(2, Number(slide?.durationSec) || 8)
      );

      let audioPath: string | null = null;
      let segDuration = fallbackDur;

      if (includeAudio && narration) {
        const tts = await synthesizeSpeechBase64(narration.slice(0, 1500), voice);
        const wavBuf = Buffer.from(tts.data, 'base64');
        audioPath = path.join(tmpDir, `audio_${i}.wav`);
        fs.writeFileSync(audioPath, wavBuf);
        segDuration = getWavDurationSec(wavBuf) + 0.55;
      }

      const segPath = path.join(tmpDir, `seg_${i}.mp4`);
      const fadeOutStart = Math.max(0.2, segDuration - 0.3).toFixed(2);
      const vf = `scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=#F7F9FC,fade=t=in:st=0:d=0.25,fade=t=out:st=${fadeOutStart}:d=0.25,format=yuv420p`;

      const args = audioPath
        ? [
            '-y',
            '-loop',
            '1',
            '-framerate',
            '24',
            '-t',
            segDuration.toFixed(2),
            '-i',
            imgPath,
            '-i',
            audioPath,
            '-af',
            `apad=pad_dur=0.6`,
            '-vf',
            vf,
            '-c:v',
            'libx264',
            '-preset',
            'veryfast',
            '-crf',
            '23',
            '-c:a',
            'aac',
            '-b:a',
            '128k',
            '-ar',
            '44100',
            '-ac',
            '2',
            '-shortest',
            segPath,
          ]
        : [
            '-y',
            '-loop',
            '1',
            '-framerate',
            '24',
            '-t',
            segDuration.toFixed(2),
            '-i',
            imgPath,
            '-f',
            'lavfi',
            '-t',
            segDuration.toFixed(2),
            '-i',
            'anullsrc=channel_layout=stereo:sample_rate=44100',
            '-vf',
            vf,
            '-c:v',
            'libx264',
            '-preset',
            'veryfast',
            '-crf',
            '23',
            '-c:a',
            'aac',
            '-b:a',
            '64k',
            '-ar',
            '44100',
            '-ac',
            '2',
            '-shortest',
            segPath,
          ];

      await execFileAsync('ffmpeg', args, { timeout: 60000 });
      segmentPaths.push(segPath);
    }

    const concatListPath = path.join(tmpDir, 'concat.txt');
    const concatContent = segmentPaths
      .map((p) => `file '${p.replace(/'/g, "'\\''")}'`)
      .join('\n');
    fs.writeFileSync(concatListPath, concatContent, 'utf8');

    const outputPath = path.join(tmpDir, 'dentaflow-client-demo.mp4');
    await execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-f',
        'concat',
        '-safe',
        '0',
        '-i',
        concatListPath,
        '-c',
        'copy',
        '-movflags',
        '+faststart',
        outputPath,
      ],
      { timeout: 60000 }
    );

    const mp4Buffer = fs.readFileSync(outputPath);
    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="dentaflow-client-demo.mp4"'
    );
    res.setHeader('Content-Length', String(mp4Buffer.length));
    res.send(mp4Buffer);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'MP4 encoding failed';
    console.error('[MP4 Export Error]', message);
    const statusCode = (err as { statusCode?: number })?.statusCode ?? 500;
    res.status(statusCode).json({ error: message });
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // Ignore temp cleanup errors
    }
  }
});

async function start() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Dentaflow server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
