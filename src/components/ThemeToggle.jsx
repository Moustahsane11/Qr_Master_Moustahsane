import { Moon, Sun } from 'lucide-react';
import React from 'react';

const ThemeToggle = ({ theme = 'light', onToggle }) => (
  <button
    type="button"
    className="btn secondary"
    style={{ padding: '10px 12px' }}
    aria-label="Toggle theme"
    onClick={onToggle}
  >
    {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
    <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
  </button>
);

export default ThemeToggle;
