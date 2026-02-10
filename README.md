# WarMap Animator

WarMap Animator is a full-stack historical map animation studio. It provides an interactive map editor, timeline keyframes, interpolation preview, autosave, JSON project persistence, and server-side deterministic video export to WebM using FFmpeg.

## Stack

- **Frontend**: React + TypeScript + Vite
- **Map rendering**: SVG layer system (territories, frontlines, arrows, labels)
- **Backend**: Node.js + Express + TypeScript
- **Export engine**: FFmpeg (via `ffmpeg-static`)
- **Storage**: JSON files in `data/`

## Features

- Territory painting by clicking regions
- Frontline and offensive arrow layers
- Keyframe timeline with play/pause/scrub and speed control
- Keyframe copy-forward and interpolation between map states
- Undo/redo history and browser autosave
- Save/load project files from backend
- Deterministic WebM export endpoint with progress-ready pipeline
- Included WW2 sample project (`data/demo.json`)

## Run locally

```bash
npm install
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:4000

## Build and start

```bash
npm run build
npm run start
```

## Usage tips

- **Territory tool**: select a control color and click a region.
- **Arrow tool**: `Shift + click` on map to add offensive arrow.
- **Frontline tool**: `Alt + double-click` on map to add frontline stroke.
- Use timeline controls to add keyframes and animate progression.
- Click **Export WebM** to render a deterministic video server-side.

## API

- `POST /api/projects` — save project JSON
- `GET /api/projects/:id` — load project JSON
- `POST /api/export/webm` — render WebM video to `exports/`

## Project architecture

- `frontend/src/components` UI modules (`MapCanvas`, `Timeline`, `ToolPanel`)
- `frontend/src/utils/interpolate.ts` state interpolation engine
- `backend/src/renderer.ts` deterministic frame rasterizer
- `backend/src/server.ts` REST API and ffmpeg integration

