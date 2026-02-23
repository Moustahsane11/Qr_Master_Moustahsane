import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, Image as ImageIcon, StopCircle, Wifi, CheckCircle2, AlertTriangle } from 'lucide-react';
import Loader from './Loader.jsx';
import { detectContentType, parseWifiPayload } from '../utils/content.js';

const ScanPanel = ({ onResult, onSave, pushToast }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);

  const [scanning, setScanning] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [lastResult, setLastResult] = useState('');
  const [wifiDetails, setWifiDetails] = useState(null);

  useEffect(() => () => stopCamera(), []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setScanning(false);
  };

  const startCamera = async () => {
    try {
      setProcessing(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      setScanning(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        requestAnimationFrame(scanFrame);
      }
      pushToast?.('Camera started');
    } catch (err) {
      pushToast?.('Camera permission denied', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const scanFrame = () => {
    if (!scanning || !videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height);
      if (code?.data) {
        handleResult(code.data);
        stopCamera();
        return;
      }
    }
    requestAnimationFrame(scanFrame);
  };

  const handleResult = (text) => {
    setLastResult(text);
    const wifi = parseWifiPayload(text);
    setWifiDetails(wifi);
    onResult?.(text, detectContentType(text));
    onSave?.(text, detectContentType(text));
    pushToast?.('QR scanned');
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const img = new Image();
    const reader = new FileReader();
    reader.onload = () => {
      img.onload = () => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        if (code?.data) {
          handleResult(code.data);
        } else {
          pushToast?.('No QR found in image', 'error');
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="card" style={{ padding: 18, position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}>
        <div>
          <p className="label" style={{ margin: 0 }}>Scan QR with camera or image</p>
          <p className="helper" style={{ margin: 0 }}>Decodes URLs, text, Wi-Fi payloads and more.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn secondary" onClick={() => fileInputRef.current?.click()}>
            <ImageIcon size={16} /> Upload
          </button>
          {scanning ? (
            <button className="btn ghost" onClick={stopCamera}>
              <StopCircle size={16} /> Stop
            </button>
          ) : (
            <button className="btn" onClick={startCamera} disabled={processing}>
              {processing ? <Loader size={16} /> : <Camera size={16} />}
              Start camera
            </button>
          )}
        </div>
      </div>

      <div className="preview-surface" style={{ marginTop: 14, minHeight: 260 }}>
        {scanning ? (
          <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', borderRadius: 12 }} />
        ) : lastResult ? (
          <div style={{ width: '100%', color: 'var(--text)' }}>
            <div className="badge" style={{ marginBottom: 10 }}>
              <CheckCircle2 size={16} color="#22c55e" /> {detectContentType(lastResult)}
            </div>
            <div style={{ background: 'var(--card-strong)', border: '1px solid var(--border)', borderRadius: 14, padding: 14, wordBreak: 'break-word' }}>
              <p style={{ margin: 0, fontFamily: 'monospace' }}>{lastResult}</p>
            </div>
            {wifiDetails && (
              <div style={{ marginTop: 12, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <div className="badge"><Wifi size={14} /> SSID: {wifiDetails.ssid || '—'}</div>
                <div className="badge">Security: {wifiDetails.type || '—'}</div>
                <div className="badge">Password: {wifiDetails.password ? '••••••' : 'None'}</div>
              </div>
            )}
          </div>
        ) : (
          <div style={{ textAlign: 'center', color: 'var(--muted)', padding: '28px 12px' }}>
            <Camera size={32} style={{ opacity: 0.45 }} />
            <p style={{ marginTop: 6, fontWeight: 600 }}>Start camera or upload an image.</p>
          </div>
        )}
      </div>

      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {scanning && (
        <div className="badge" style={{ position: 'absolute', bottom: 14, left: 18, background: 'rgba(255,255,255,0.06)' }}>
          <AlertTriangle size={14} /> Move the code closer if not detected.
        </div>
      )}
    </div>
  );
};

export default ScanPanel;
