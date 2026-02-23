import React from 'react';
import { Sparkles, Github } from 'lucide-react';
import ThemeToggle from './ThemeToggle.jsx';
import logo from '../assets/logo.svg';

const Header = ({ theme, onToggle }) => (
  <header
    className="card"
    style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: 14,
          background: 'linear-gradient(135deg, rgba(124,58,237,0.9), rgba(14,165,233,0.9))',
          display: 'grid',
          placeItems: 'center',
          boxShadow: '0 18px 45px rgba(124,58,237,0.32)',
        }}
      >
        <img src={logo} alt="QR Master logo" style={{ width: 34, height: 34 }} />
      </div>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <h1 className="gradient-text" style={{ margin: 0, fontSize: 22, letterSpacing: -0.02 }}>
            QR Master Studio
          </h1>
          <span className="badge">
            <Sparkles size={14} /> SaaS-ready UI
          </span>
        </div>
        <p className="small-text" style={{ margin: '4px 0 0' }}>
          Generate, style, and export high-fidelity QR codes instantly.
        </p>
      </div>
    </div>

    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
      <ThemeToggle theme={theme} onToggle={onToggle} />
      <a
        className="btn ghost"
        style={{ padding: '10px 12px' }}
        href="https://github.com"
        target="_blank"
        rel="noreferrer"
      >
        <Github size={18} />
        <span>View repo</span>
      </a>
    </div>
  </header>
);

export default Header;
