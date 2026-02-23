import React from 'react';
import clsx from 'clsx';

const Switch = ({ checked, onChange, label }) => (
  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
    <div className="switch">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <div className="track" />
      <div className="thumb" />
    </div>
    {label && <span className={clsx('small-text')} style={{ fontWeight: 600 }}>{label}</span>}
  </label>
);

export default Switch;
