import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Database, Sparkles, Shield, Zap } from 'lucide-react';
import GradientBackground from './components/GradientBackground.jsx';
import Header from './components/Header.jsx';
import QRForm from './components/QRForm.jsx';
import QRPreview from './components/QRPreview.jsx';
import FeatureRail from './components/FeatureRail.jsx';
import ToastStack from './components/ToastStack.jsx';
import Footer from './components/Footer.jsx';
import WifiBuilder from './components/WifiBuilder.jsx';
import ScanPanel from './components/ScanPanel.jsx';
import useTheme from './hooks/useTheme.js';
import useToast from './hooks/useToast.js';
import useDebounce from './hooks/useDebounce.js';
import { createFileName, downloadPng, generateDataUrl, copyToClipboard } from './services/qrService.js';
import { validateContent } from './utils/validation.js';
import { saveGeneration, saveScan, isApiEnabled } from './services/api.js';

const DEFAULT_STATE = {
  text: 'https://qrmaster.studio/demo',
  fgColor: '#0f172a',
  bgColor: '#ffffff',
  size: 320,
  errorCorrection: 'H',
};

const App = () => {
  const [values, setValues] = useState(DEFAULT_STATE);
  const [auto, setAuto] = useState(true);
  const [qrUrl, setQrUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const debouncedValues = useDebounce(values, 360);
  const { theme, toggleTheme } = useTheme();
  const { toasts, pushToast, removeToast } = useToast();

  const generate = async (silent = false, snapshot = values) => {
    const validationError = validateContent(snapshot.text);
    setError(validationError);
    if (validationError) return;

    setLoading(true);
    try {
      const url = await generateDataUrl(snapshot.text, {
        size: snapshot.size,
        dark: snapshot.fgColor,
        light: snapshot.bgColor,
        errorCorrection: snapshot.errorCorrection,
      });
      setQrUrl(url);
      if (isApiEnabled()) {
        saveGeneration({
          content: snapshot.text,
          foregroundColor: snapshot.fgColor,
          backgroundColor: snapshot.bgColor,
          size: snapshot.size,
          errorCorrection: snapshot.errorCorrection,
        }).catch(() => pushToast('API unreachable, saved locally', 'error'));
      }
      if (!silent) pushToast('QR generated successfully');
    } catch (err) {
      console.error(err);
      setError('Something went wrong while generating your QR.');
      if (!silent) pushToast('Unable to generate QR right now.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!auto) return;
    generate(true, debouncedValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedValues, auto]);

  const handleCopy = async () => {
    if (!values.text.trim()) {
      pushToast('Nothing to copy yet', 'error');
      return;
    }
    try {
      await copyToClipboard(values.text);
      pushToast('Content copied to clipboard');
    } catch (err) {
      pushToast('Clipboard not available', 'error');
    }
  };

  const handleDownload = () => {
    if (!qrUrl) {
      pushToast('Generate a QR first', 'error');
      return;
    }
    downloadPng(qrUrl, createFileName(values.text));
    pushToast('PNG downloaded');
  };

  const handleClear = () => {
    setValues({ ...DEFAULT_STATE, text: '' });
    setQrUrl('');
    setError('');
  };

  const handleScanSave = (text, contentType) => {
    if (!isApiEnabled()) return;
    saveScan({
      scannedContent: text,
      contentType,
      userIdentifier: 'web-user',
    }).catch(() => pushToast('Scan saved locally; API down', 'error'));
  };

  const handleWifiApply = (wifiText) => {
    const next = { ...values, text: wifiText };
    setValues(next);
    if (auto) generate(false, next);
  };

  return (
    <div className="app-shell" data-theme={theme}>
      <GradientBackground />
      <div className="app-content">
        <Header theme={theme} onToggle={toggleTheme} />

        <section className="hero">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <p className="badge" style={{ background: 'rgba(124,58,237,0.12)' }}>
              <Sparkles size={16} /> Modern glassmorphic QR studio
            </p>
          </motion.div>
          <motion.h2
            className="gradient-text"
            style={{ margin: '8px 0 4px', fontSize: 38, letterSpacing: -0.02 }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05, duration: 0.35 }}
          >
            Ship-ready QR codes with SaaS polish.
          </motion.h2>
          <p className="helper" style={{ maxWidth: 720, margin: '4px auto 0' }}>
            Auto-generate as you type, fine-tune colors and size, then export production-grade PNGs with smooth animations and dark/light awareness.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 8 }}>
            <div className="badge" style={{ background: 'rgba(14,165,233,0.08)' }}>
              <Database size={14} /> {isApiEnabled() ? 'API connected' : 'API not configured'}
            </div>
            <div className="badge">Camera scan + Wi‑Fi payloads</div>
          </div>
        </section>

        <div className="grid-two" style={{ alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <QRForm
              values={values}
              onChange={setValues}
              onGenerate={() => generate(false)}
              onCopy={handleCopy}
              onClear={handleClear}
              auto={auto}
              onToggleAuto={setAuto}
              error={error}
              loading={loading}
            />
            <WifiBuilder onApply={handleWifiApply} pushToast={pushToast} />
          </div>

          <QRPreview
            qrUrl={qrUrl}
            loading={loading}
            content={values.text}
            onDownload={handleDownload}
          />
        </div>

        <div style={{ marginTop: 18 }}>
          <FeatureRail />
        </div>

        <div style={{ marginTop: 18 }}>
          <ScanPanel
            onResult={(text) => setValues((prev) => ({ ...prev, text }))}
            onSave={handleScanSave}
            pushToast={pushToast}
          />
        </div>

        <div className="card" style={{ marginTop: 18, padding: 16, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="badge" style={{ background: 'rgba(14,165,233,0.08)' }}>
            <Shield size={16} /> Input validation
          </div>
          <div className="badge" style={{ background: 'rgba(34,197,94,0.1)' }}>
            <Zap size={16} /> Smooth transitions
          </div>
          <div className="badge" style={{ background: 'rgba(248,113,113,0.12)' }}>
            <ArrowRight size={16} /> Download + copy + clear in one place
          </div>
        </div>

        <Footer />
      </div>

      <ToastStack toasts={toasts} onDismiss={removeToast} />
    </div>
  );
};

export default App;
