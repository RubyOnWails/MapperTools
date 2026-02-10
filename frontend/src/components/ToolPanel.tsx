import { controlPalette } from '../data/regions';
import type { ControlId } from '../types/model';

interface ToolPanelProps {
  tool: 'territory' | 'frontline' | 'arrow' | 'label';
  onToolChange: (tool: 'territory' | 'frontline' | 'arrow' | 'label') => void;
  selectedControl: ControlId;
  onControlChange: (control: ControlId) => void;
  onUndo: () => void;
  onRedo: () => void;
  onSave: () => void;
  onLoad: () => void;
  onExport: () => void;
}

export function ToolPanel({
  tool,
  onToolChange,
  selectedControl,
  onControlChange,
  onUndo,
  onRedo,
  onSave,
  onLoad,
  onExport
}: ToolPanelProps) {
  return (
    <aside className="tool-panel">
      <h2>WarMap Animator</h2>
      <p>Shift+Click: add arrow | Double-click + Alt: frontline</p>
      <div className="section">
        <h3>Layers / Tools</h3>
        {(['territory', 'frontline', 'arrow', 'label'] as const).map((item) => (
          <button key={item} className={tool === item ? 'active' : ''} onClick={() => onToolChange(item)}>
            {item}
          </button>
        ))}
      </div>

      <div className="section">
        <h3>Country Colors</h3>
        {(Object.keys(controlPalette) as ControlId[]).map((key) => (
          <button key={key} className={selectedControl === key ? 'active' : ''} onClick={() => onControlChange(key)}>
            <span className="swatch" style={{ background: controlPalette[key] }} /> {key}
          </button>
        ))}
      </div>

      <div className="section row">
        <button onClick={onUndo}>Undo</button>
        <button onClick={onRedo}>Redo</button>
      </div>

      <div className="section row">
        <button onClick={onSave}>Save JSON</button>
        <button onClick={onLoad}>Load Demo</button>
      </div>

      <button className="export" onClick={onExport}>Export WebM</button>
    </aside>
  );
}
