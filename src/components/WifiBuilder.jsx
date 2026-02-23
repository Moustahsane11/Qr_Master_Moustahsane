import React, { useState } from 'react';
import { Wifi, Check } from 'lucide-react';
import { buildWifiString } from '../utils/content.js';

const WifiBuilder = ({ onApply, pushToast }) => {
  const [ssid, setSsid] = useState('MyNetwork');
  const [password, setPassword] = useState('supersecret');
  const [security, setSecurity] = useState('WPA');

  const apply = () => {
    if (!ssid.trim()) {
      pushToast?.('SSID required', 'error');
      return;
    }
    const payload = buildWifiString({ ssid, password, security });
    onApply?.(payload);
    pushToast?.('Wi-Fi QR ready');
  };

  return (
    <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div className="badge" style={{ background: 'rgba(14,165,233,0.12)' }}>
          <Wifi size={14} /> Wi-Fi helper
        </div>
        <p className="helper" style={{ margin: 0 }}>Build a QR that auto-joins your network.</p>
      </div>
      <div className="grid-two" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
        <div className="input-group">
          <label className="label">SSID</label>
          <input className="text-input" value={ssid} onChange={(e) => setSsid(e.target.value)} placeholder="Network name" />
        </div>
        <div className="input-group">
          <label className="label">Password</label>
          <input className="text-input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" />
        </div>
        <div className="input-group">
          <label className="label">Security</label>
          <select className="select" value={security} onChange={(e) => setSecurity(e.target.value)}>
            <option value="WPA">WPA/WPA2</option>
            <option value="WEP">WEP</option>
            <option value="nopass">Open</option>
          </select>
        </div>
      </div>
      <div className="toolbar" style={{ justifyContent: 'flex-start' }}>
        <button className="btn" onClick={apply}>
          <Check size={16} /> Insert into generator
        </button>
      </div>
    </div>
  );
};

export default WifiBuilder;
