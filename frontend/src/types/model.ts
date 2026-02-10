export type ControlId = 'neutral' | 'allies' | 'axis' | 'ussr' | 'japan' | 'china';

export interface Region {
  id: string;
  name: string;
  points: [number, number][];
}

export interface FrontlineStroke {
  id: string;
  points: [number, number][];
  color: string;
  width: number;
}

export interface Arrow {
  id: string;
  from: [number, number];
  to: [number, number];
  color: string;
  label?: string;
}

export interface Label {
  id: string;
  text: string;
  at: [number, number];
}

export interface FrameState {
  controls: Record<string, ControlId>;
  frontlines: FrontlineStroke[];
  arrows: Arrow[];
  labels: Label[];
}

export interface TimelineFrame {
  id: string;
  date: string;
  state: FrameState;
}

export interface Project {
  id: string;
  name: string;
  fps: 30 | 60;
  resolution: '1080p' | '4k';
  frames: TimelineFrame[];
}
