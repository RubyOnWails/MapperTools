import type { FrameState } from '../types/model';

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function interpolateState(a: FrameState, b: FrameState, t: number): FrameState {
  const interpolatedArrows = a.arrows.map((arrow, i) => {
    const target = b.arrows[i] ?? arrow;
    return {
      ...arrow,
      from: [lerp(arrow.from[0], target.from[0], t), lerp(arrow.from[1], target.from[1], t)] as [number, number],
      to: [lerp(arrow.to[0], target.to[0], t), lerp(arrow.to[1], target.to[1], t)] as [number, number]
    };
  });

  const interpolatedFrontlines = a.frontlines.map((line, i) => {
    const target = b.frontlines[i] ?? line;
    return {
      ...line,
      points: line.points.map((pt, idx) => {
        const tPt = target.points[idx] ?? pt;
        return [lerp(pt[0], tPt[0], t), lerp(pt[1], tPt[1], t)] as [number, number];
      })
    };
  });

  return {
    controls: t >= 0.5 ? b.controls : a.controls,
    arrows: interpolatedArrows,
    frontlines: interpolatedFrontlines,
    labels: t >= 0.5 ? b.labels : a.labels
  };
}
