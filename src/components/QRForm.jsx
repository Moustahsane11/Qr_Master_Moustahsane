import React from 'react';
import { Copy, Eraser, Wand2 } from 'lucide-react';
import Switch from './Switch.jsx';

const QRForm = ({
  values,
  onChange,
  onGenerate,
  onCopy,
  onClear,
  auto,
  onToggleAuto,
  error,
  loading,
}) => (
  <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
      <div>
        <p className="label" style={{ margin: 0 }}>Content</p>
        <p className="helper" style={{ margin: 0 }}>Supports URLs, text, emails, phone numbers and more.</p>
      </div>
      <Switch checked={auto} onChange={onToggleAuto} label="Auto-generate" />
    </div>

    <textarea
      className="textarea"
      placeholder="Paste a URL or type any text to turn into a QR..."
      value={values.text}
      onChange={(e) => onChange({ ...values, text: e.target.value })}
    />

    {error && (
      <div className="badge" style={{ borderColor: 'rgba(239,68,68,0.3)', color: 'rgba(239,68,68,1)' }}>
        {error}
      </div>
    )}

    <div className="grid-two" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
      <div className="input-group">
        <label className="label">Foreground</label>
        <input
          type="color"
          className="color-input"
          value={values.fgColor}
          onChange={(e) => onChange({ ...values, fgColor: e.target.value })}
        />
      </div>
      <div className="input-group">
        <label className="label">Background</label>
        <input
          type="color"
          className="color-input"
          value={values.bgColor}
          onChange={(e) => onChange({ ...values, bgColor: e.target.value })}
        />
      </div>
      <div className="input-group">
        <label className="label">Size ({values.size}px)</label>
        <input
          type="range"
          className="slider"
          min="200"
          max="520"
          step="10"
          value={values.size}
          onChange={(e) => onChange({ ...values, size: Number(e.target.value) })}
        />
      </div>
      <div className="input-group">
        <label className="label">Error correction</label>
        <select
          className="select"
          value={values.errorCorrection}
          onChange={(e) => onChange({ ...values, errorCorrection: e.target.value })}
        >
          <option value="L">Low (L)</option>
          <option value="M">Medium (M)</option>
          <option value="Q">Quartile (Q)</option>
          <option value="H">High (H)</option>
        </select>
      </div>
    </div>

    <div className="divider" />

    <div className="toolbar">
      <button className="btn" onClick={onGenerate} disabled={loading}>
        <Wand2 size={18} />
        {loading ? 'Generating…' : 'Generate QR'}
      </button>
      <button className="btn secondary" onClick={onCopy}>
        <Copy size={16} /> Copy text
      </button>
      <button className="btn ghost" onClick={onClear}>
        <Eraser size={16} /> Clear
      </button>
    </div>
  </div>
);

export default QRForm;
