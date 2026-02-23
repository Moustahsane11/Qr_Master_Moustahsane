import React from 'react';

const GradientBackground = () => (
  <>
    <div className="bg-orb one" />
    <div className="bg-orb two" />
    <div className="bg-orb three" />
    <div
      aria-hidden
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'radial-gradient(circle at 10% 10%, rgba(124,58,237,0.14), transparent 30%),\n           radial-gradient(circle at 90% 10%, rgba(34,211,238,0.14), transparent 32%),\n           radial-gradient(circle at 80% 70%, rgba(34,197,94,0.12), transparent 35%)',
        zIndex: 0,
      }}
    />
  </>
);

export default GradientBackground;
