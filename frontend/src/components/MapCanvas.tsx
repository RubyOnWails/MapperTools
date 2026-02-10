import { useMemo, type MouseEvent } from 'react';
import type { Arrow, ControlId, FrameState, FrontlineStroke, Region } from '../types/model';
import { controlPalette } from '../data/regions';

interface MapCanvasProps {
  regions: Region[];
  state: FrameState;
  selectedControl: ControlId;
  tool: 'territory' | 'frontline' | 'arrow' | 'label';
  onStateChange: (next: FrameState) => void;
}

function polygonPath(points: [number, number][]) {
  return `${points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x},${y}`).join(' ')} Z`;
}

export function MapCanvas({ regions, state, selectedControl, tool, onStateChange }: MapCanvasProps) {
  const arrowDefs = useMemo(
    () => state.arrows.map((arrow) => (
      <marker id={`arrow-${arrow.id}`} key={arrow.id} markerWidth="8" markerHeight="8" refX="8" refY="4" orient="auto">
        <polygon points="0,0 8,4 0,8" fill={arrow.color} />
      </marker>
    )),
    [state.arrows]
  );

  const setRegionControl = (regionId: string) => {
    if (tool !== 'territory') {
      return;
    }
    onStateChange({ ...state, controls: { ...state.controls, [regionId]: selectedControl } });
  };

  const addArrow = (evt: MouseEvent<SVGSVGElement>) => {
    if (tool !== 'arrow' || evt.shiftKey === false) {
      return;
    }

    const rect = evt.currentTarget.getBoundingClientRect();
    const x = evt.clientX - rect.left;
    const y = evt.clientY - rect.top;

    const nextArrow: Arrow = {
      id: crypto.randomUUID(),
      from: [x - 30, y - 30],
      to: [x + 40, y + 20],
      color: '#f59e0b',
      label: 'Offensive'
    };

    onStateChange({ ...state, arrows: [...state.arrows, nextArrow] });
  };

  const addFrontline = (evt: MouseEvent<SVGSVGElement>) => {
    if (tool !== 'frontline' || evt.altKey === false) {
      return;
    }

    const rect = evt.currentTarget.getBoundingClientRect();
    const x = evt.clientX - rect.left;
    const y = evt.clientY - rect.top;

    const line: FrontlineStroke = {
      id: crypto.randomUUID(),
      color: '#f8fafc',
      width: 3,
      points: [
        [x - 30, y - 10],
        [x, y + 10],
        [x + 30, y - 5]
      ]
    };

    onStateChange({ ...state, frontlines: [...state.frontlines, line] });
  };

  return (
    <svg viewBox="0 0 1000 560" className="map-svg" onClick={addArrow} onContextMenu={(e) => e.preventDefault()} onDoubleClick={addFrontline}>
      <defs>{arrowDefs}</defs>
      <rect x={0} y={0} width={1000} height={560} fill="#0b1220" />
      {regions.map((region) => (
        <path
          key={region.id}
          d={polygonPath(region.points)}
          fill={controlPalette[state.controls[region.id] ?? 'neutral']}
          stroke="#1f2937"
          strokeWidth={2}
          onClick={() => setRegionControl(region.id)}
        >
          <title>{region.name}</title>
        </path>
      ))}

      {state.frontlines.map((line) => (
        <polyline
          key={line.id}
          points={line.points.map(([x, y]) => `${x},${y}`).join(' ')}
          fill="none"
          stroke={line.color}
          strokeWidth={line.width}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}

      {state.arrows.map((arrow) => (
        <g key={arrow.id}>
          <line
            x1={arrow.from[0]}
            y1={arrow.from[1]}
            x2={arrow.to[0]}
            y2={arrow.to[1]}
            stroke={arrow.color}
            strokeWidth={3}
            markerEnd={`url(#arrow-${arrow.id})`}
          />
          {arrow.label ? <text x={arrow.to[0] + 5} y={arrow.to[1] - 5} fill="#fef3c7">{arrow.label}</text> : null}
        </g>
      ))}

      {state.labels.map((label) => (
        <text key={label.id} x={label.at[0]} y={label.at[1]} fill="#e2e8f0" fontSize="18">
          {label.text}
        </text>
      ))}
    </svg>
  );
}
