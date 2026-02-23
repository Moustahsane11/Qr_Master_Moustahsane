import React from 'react';
import { ShieldCheck, Timer, Zap } from 'lucide-react';

const FeatureRail = () => (
  <div className="grid-two" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', marginTop: 16 }}>
    {[{
      icon: <ShieldCheck size={18} />, title: 'Error correction', text: 'Selectable ECC levels keep your codes resilient in print.'
    }, {
      icon: <Zap size={18} />, title: 'Instant preview', text: 'Auto-generate on change with silky transitions.'
    }, {
      icon: <Timer size={18} />, title: 'Export ready', text: 'Download PNGs sized for product packaging or pitch decks.'
    }].map((item) => (
      <div key={item.title} className="card" style={{ padding: 14, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <div className="badge" style={{ borderRadius: 12, padding: '8px 10px' }}>{item.icon}</div>
        <div>
          <p className="label" style={{ margin: '2px 0' }}>{item.title}</p>
          <p className="helper" style={{ margin: 0 }}>{item.text}</p>
        </div>
      </div>
    ))}
  </div>
);

export default FeatureRail;
