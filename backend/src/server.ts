import express from 'express';
import cors from 'cors';
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import ffmpegPath from 'ffmpeg-static';
import { nanoid } from 'nanoid';
import { palette, regions } from './regions.js';
import { renderFrames } from './renderer.js';

const app = express();
const PORT = Number(process.env.PORT ?? 4000);
const ROOT = path.resolve(process.cwd(), '..');
const PROJECT_DIR = path.join(ROOT, 'data');
const EXPORT_DIR = path.join(ROOT, 'exports');

app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use('/exports', express.static(EXPORT_DIR));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/projects', async (req, res) => {
  const payload = req.body;
  const id = payload.id || nanoid(8);
  await fs.mkdir(PROJECT_DIR, { recursive: true });
  await fs.writeFile(path.join(PROJECT_DIR, `${id}.json`), JSON.stringify({ ...payload, id }, null, 2));
  res.json({ id });
});

app.get('/api/projects/:id', async (req, res) => {
  try {
    const file = await fs.readFile(path.join(PROJECT_DIR, `${req.params.id}.json`), 'utf-8');
    res.type('application/json').send(file);
  } catch {
    res.status(404).json({ error: 'Project not found' });
  }
});

app.post('/api/export/webm', async (req, res) => {
  const { frames, fps = 30, name = 'warmap' } = req.body as {
    frames: Array<{ date: string; state: { controls: Record<string, string> } }>;
    fps: number;
    name: string;
  };

  if (!frames?.length) {
    res.status(400).json({ error: 'No frames provided' });
    return;
  }

  const exportId = `${name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;
  const outDir = path.join(EXPORT_DIR, exportId);
  const frameDir = path.join(outDir, 'frames');
  await fs.mkdir(frameDir, { recursive: true });

  await renderFrames({ frames, regions, palette, outDir: frameDir, width: 1280, height: 720 });

  const outVideo = path.join(outDir, 'animation.webm');
  const ffmpegBinary = typeof ffmpegPath === 'string' ? ffmpegPath : 'ffmpeg';
  const ffmpeg: ChildProcessWithoutNullStreams = spawn(ffmpegBinary, [
    '-y',
    '-framerate', String(fps),
    '-i', path.join(frameDir, 'frame-%04d.ppm'),
    '-c:v', 'libvpx-vp9',
    '-pix_fmt', 'yuv420p',
    '-b:v', '4M',
    '-row-mt', '1',
    '-threads', '4',
    '-g', String(fps),
    '-lag-in-frames', '0',
    outVideo
  ]);

  let stderr = '';
  ffmpeg.stderr.on('data', (chunk: Buffer) => {
    stderr += chunk.toString();
  });

  ffmpeg.on('close', async (code: number) => {
    if (code !== 0) {
      res.status(500).json({ error: 'FFmpeg failed', details: stderr });
      return;
    }
    await fs.rm(frameDir, { recursive: true, force: true });
    res.json({ url: `/exports/${exportId}/animation.webm` });
  });
});

app.listen(PORT, async () => {
  await fs.mkdir(PROJECT_DIR, { recursive: true });
  await fs.mkdir(EXPORT_DIR, { recursive: true });
  console.log(`WarMap Animator backend running on http://localhost:${PORT}`);
});
