import { useEffect, useMemo, useRef, useState } from 'react';
import { MapCanvas } from './components/MapCanvas';
import { Timeline } from './components/Timeline';
import { ToolPanel } from './components/ToolPanel';
import { regions } from './data/regions';
import { loadAutosave, useAutosave } from './hooks/useAutosave';
import type { ControlId, FrameState, Project, TimelineFrame } from './types/model';
import { interpolateState } from './utils/interpolate';
import './styles.css';

const blankState: FrameState = { controls: {}, frontlines: [], arrows: [], labels: [] };

const starterProject: Project = {
  id: 'demo',
  name: 'WW2 Frontlines Every Month',
  fps: 30,
  resolution: '1080p',
  frames: [
    { id: 'f1', date: '1939-09-01', state: { ...blankState, controls: { europe: 'axis', asia: 'japan' } } },
    { id: 'f2', date: '1941-12-07', state: { ...blankState, controls: { europe: 'axis', asia: 'japan', 'north-america': 'allies', 'south-america': 'allies' } } },
    { id: 'f3', date: '1945-05-08', state: { ...blankState, controls: { europe: 'allies', asia: 'ussr', africa: 'allies' } } }
  ]
};

function cloneState(state: FrameState): FrameState {
  return JSON.parse(JSON.stringify(state)) as FrameState;
}

export default function App() {
  const [project, setProject] = useState<Project>(() => loadAutosave() ?? starterProject);
  const [frameIndex, setFrameIndex] = useState(0);
  const [tool, setTool] = useState<'territory' | 'frontline' | 'arrow' | 'label'>('territory');
  const [selectedControl, setSelectedControl] = useState<ControlId>('allies');
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [interp, setInterp] = useState(0);
  const [history, setHistory] = useState<FrameState[]>([]);
  const [future, setFuture] = useState<FrameState[]>([]);
  const [status, setStatus] = useState<string>('Ready');
  const raf = useRef<number>();

  useAutosave(project);

  const currentFrame = project.frames[frameIndex];
  const nextFrame = project.frames[Math.min(frameIndex + 1, project.frames.length - 1)];

  const renderedState = useMemo(
    () => interpolateState(currentFrame.state, nextFrame.state, interp),
    [currentFrame.state, nextFrame.state, interp]
  );

  const updateCurrentState = (state: FrameState) => {
    setHistory((prev) => [...prev, cloneState(currentFrame.state)].slice(-100));
    setFuture([]);
    setProject((prev) => {
      const frames = [...prev.frames];
      frames[frameIndex] = { ...frames[frameIndex], state };
      return { ...prev, frames };
    });
  };

  useEffect(() => {
    if (!playing) {
      return;
    }

    const start = performance.now();
    const duration = 1000 / speed;
    const tick = (time: number) => {
      const t = Math.min((time - start) / duration, 1);
      setInterp(t);
      if (t >= 1) {
        setFrameIndex((i) => {
          const next = i + 1;
          if (next >= project.frames.length - 1) {
            setPlaying(false);
            return i;
          }
          return next;
        });
        setInterp(0);
        return;
      }
      raf.current = requestAnimationFrame(tick);
    };

    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) {
        cancelAnimationFrame(raf.current);
      }
    };
  }, [playing, speed, project.frames.length, frameIndex]);

  const addFrame = () => {
    const lastDate = new Date(project.frames[project.frames.length - 1].date);
    lastDate.setMonth(lastDate.getMonth() + 1);
    const nextDate = lastDate.toISOString().slice(0, 10);
    const frame: TimelineFrame = {
      id: crypto.randomUUID(),
      date: nextDate,
      state: cloneState(currentFrame.state)
    };

    setProject((prev) => ({ ...prev, frames: [...prev.frames, frame] }));
  };

  const copyForward = () => {
    if (frameIndex + 1 >= project.frames.length) {
      return;
    }
    setProject((prev) => {
      const frames = [...prev.frames];
      frames[frameIndex + 1] = {
        ...frames[frameIndex + 1],
        state: cloneState(frames[frameIndex].state)
      };
      return { ...prev, frames };
    });
  };

  const undo = () => {
    const previous = history[history.length - 1];
    if (!previous) {
      return;
    }
    setFuture((cur) => [cloneState(currentFrame.state), ...cur]);
    setHistory((cur) => cur.slice(0, -1));
    updateCurrentState(previous);
  };

  const redo = () => {
    const [next, ...rest] = future;
    if (!next) {
      return;
    }
    setHistory((cur) => [...cur, cloneState(currentFrame.state)]);
    setFuture(rest);
    updateCurrentState(next);
  };

  const saveProject = async () => {
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(project)
    });
    const data = await res.json() as { id: string };
    setStatus(`Saved project ${data.id}`);
  };

  const loadDemo = async () => {
    const res = await fetch('/api/projects/demo');
    if (!res.ok) {
      setStatus('Demo project not found.');
      return;
    }
    const data = await res.json() as Project;
    setProject(data);
    setFrameIndex(0);
    setStatus('Demo loaded.');
  };

  const exportVideo = async () => {
    setStatus('Rendering video...');
    const payload = {
      name: project.name,
      fps: project.fps,
      frames: project.frames.map((frame) => ({ date: frame.date, state: frame.state }))
    };
    const res = await fetch('/api/export/webm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      setStatus('Export failed.');
      return;
    }
    const data = await res.json() as { url: string };
    setStatus(`Video exported: ${data.url}`);
  };

  return (
    <div className="layout">
      <ToolPanel
        tool={tool}
        onToolChange={setTool}
        selectedControl={selectedControl}
        onControlChange={setSelectedControl}
        onUndo={undo}
        onRedo={redo}
        onSave={saveProject}
        onLoad={loadDemo}
        onExport={exportVideo}
      />

      <main className="editor">
        <header>
          <h1>{project.name}</h1>
          <p>{currentFrame.date} {interp > 0 ? `→ ${nextFrame.date} (${Math.round(interp * 100)}%)` : ''}</p>
          <p>{status}</p>
        </header>

        <MapCanvas
          regions={regions}
          state={renderedState}
          selectedControl={selectedControl}
          tool={tool}
          onStateChange={updateCurrentState}
        />

        <Timeline
          frames={project.frames}
          currentIndex={frameIndex}
          onSelect={(i) => {
            setFrameIndex(i);
            setInterp(0);
          }}
          onAddFrame={addFrame}
          onCopyForward={copyForward}
          playing={playing}
          onPlayToggle={() => setPlaying((p) => !p)}
          speed={speed}
          onSpeedChange={setSpeed}
        />
      </main>
    </div>
  );
}
