import type { TimelineFrame } from '../types/model';

interface TimelineProps {
  frames: TimelineFrame[];
  currentIndex: number;
  onSelect: (index: number) => void;
  onAddFrame: () => void;
  onCopyForward: () => void;
  playing: boolean;
  onPlayToggle: () => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
}

export function Timeline({
  frames,
  currentIndex,
  onSelect,
  onAddFrame,
  onCopyForward,
  playing,
  onPlayToggle,
  speed,
  onSpeedChange
}: TimelineProps) {
  return (
    <div className="timeline-panel">
      <div className="timeline-controls">
        <button onClick={onPlayToggle}>{playing ? 'Pause' : 'Play'}</button>
        <button onClick={onAddFrame}>Add Keyframe</button>
        <button onClick={onCopyForward}>Copy Forward</button>
        <label>
          Speed
          <input type="range" min={0.25} max={3} step={0.25} value={speed} onChange={(e) => onSpeedChange(Number(e.target.value))} />
          {speed.toFixed(2)}x
        </label>
      </div>
      <div className="timeline-strip">
        {frames.map((frame, i) => (
          <button key={frame.id} className={i === currentIndex ? 'frame active' : 'frame'} onClick={() => onSelect(i)}>
            {frame.date}
          </button>
        ))}
      </div>
    </div>
  );
}
