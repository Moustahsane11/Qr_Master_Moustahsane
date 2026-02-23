import React from 'react';
import { Download, ImageOff } from 'lucide-react';
import { motion } from 'framer-motion';
import Loader from './Loader.jsx';

const QRPreview = ({ qrUrl, loading, content, onDownload }) => (
  <div className="card" style={{ padding: 20, position: 'relative' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
      <div>
        <p className="label" style={{ margin: 0 }}>Preview</p>
        <p className="helper" style={{ margin: 0 }}>Live render with your settings</p>
      </div>
      <button className="btn secondary" onClick={onDownload} disabled={!qrUrl}>
        <Download size={16} /> Download PNG
      </button>
    </div>

    <div className="preview-surface">
      {loading && (
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'rgba(0,0,0,0.05)' }}>
          <Loader size={42} />
        </div>
      )}

      {qrUrl ? (
        <motion.div
          className="qr-wrapper"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
        >
          <img src={qrUrl} alt="QR preview" width={320} height={320} loading="lazy" />
        </motion.div>
      ) : (
        <div style={{ textAlign: 'center', color: 'var(--muted)', padding: '32px 18px' }}>
          <ImageOff size={38} style={{ opacity: 0.4 }} />
          <p style={{ marginTop: 6, fontWeight: 600 }}>Start typing to see your QR.</p>
        </div>
      )}
    </div>

    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
      <div className="badge">Characters: {content.length}</div>
      <div className="badge" style={{ gap: 6 }}>
        <span style={{ width: 10, height: 10, borderRadius: '50%', background: qrUrl ? '#22c55e' : '#94a3b8' }} />
        {qrUrl ? 'Ready to export' : 'Awaiting input'}
      </div>
    </div>
  </div>
);

export default QRPreview;
