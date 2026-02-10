import fs from 'node:fs/promises';
import path from 'node:path';
import type { Region } from './regions.js';

interface FrameInput {
  date: string;
  state: {
    controls: Record<string, string>;
  };
}

function pointInPolygon(x: number, y: number, polygon: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][0];
    const yi = polygon[i][1];
    const xj = polygon[j][0];
    const yj = polygon[j][1];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / ((yj - yi) || 1) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function putPixel(buffer: Uint8Array, width: number, x: number, y: number, color: [number, number, number]) {
  const idx = (y * width + x) * 3;
  buffer[idx] = color[0];
  buffer[idx + 1] = color[1];
  buffer[idx + 2] = color[2];
}

export async function renderFrames(args: {
  frames: FrameInput[];
  regions: Region[];
  palette: Record<string, [number, number, number]>;
  outDir: string;
  width: number;
  height: number;
}) {
  await fs.mkdir(args.outDir, { recursive: true });

  for (let i = 0; i < args.frames.length; i += 1) {
    const frame = args.frames[i];
    const buffer = new Uint8Array(args.width * args.height * 3);

    for (let y = 0; y < args.height; y += 1) {
      for (let x = 0; x < args.width; x += 1) {
        putPixel(buffer, args.width, x, y, [11, 18, 32]);
      }
    }

    for (const region of args.regions) {
      const color = args.palette[frame.state.controls[region.id] ?? 'neutral'] ?? args.palette.neutral;
      for (let y = 0; y < args.height; y += 1) {
        for (let x = 0; x < args.width; x += 1) {
          const sx = (x / args.width) * 1000;
          const sy = (y / args.height) * 560;
          if (pointInPolygon(sx, sy, region.points)) {
            putPixel(buffer, args.width, x, y, color);
          }
        }
      }
    }

    const header = Buffer.from(`P6\n${args.width} ${args.height}\n255\n`);
    const ppm = Buffer.concat([header, Buffer.from(buffer)]);
    await fs.writeFile(path.join(args.outDir, `frame-${String(i).padStart(4, '0')}.ppm`), ppm);
  }
}
