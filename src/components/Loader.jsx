import React from 'react';

const Loader = ({ size = 32 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: '999px',
      border: '3px solid rgba(255,255,255,0.24)',
      borderTopColor: 'var(--accent-2)',
      animation: 'spin 1s linear infinite',
    }}
  />
);

export default Loader;
