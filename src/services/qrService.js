import QRCode from 'qrcode';

export const generateDataUrl = async (text, options = {}) => {
  const {
    size = 320,
    margin = 2,
    dark = '#0f172a',
    light = '#ffffff',
    errorCorrection = 'H',
  } = options;

  return QRCode.toDataURL(text, {
    width: size,
    margin,
    color: { dark, light },
    errorCorrectionLevel: errorCorrection,
  });
};

export const downloadPng = (dataUrl, filename = 'qr-master.png') => {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  link.click();
};

export const copyToClipboard = async (value) => {
  if (!navigator?.clipboard) return Promise.reject(new Error('Clipboard not supported'));
  return navigator.clipboard.writeText(value);
};

export const createFileName = (text) => {
  const safe = text.replace(/[^a-z0-9]+/gi, '-').slice(0, 32) || 'qr-code';
  return `${safe}.png`;
};
