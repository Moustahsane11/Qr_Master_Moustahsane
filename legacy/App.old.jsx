import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, QrCode, History, BarChart3, Copy, Download, Check, X, AlertCircle, Palette } from 'lucide-react';

const API_BASE_URL = 'https://localhost:5248/api';

const App = () => {
  const [currentPage, setCurrentPage] = useState('scan');
  const [notification, setNotification] = useState(null);
  
  return (
    <div className="min-h-screen relative overflow-hidden bg-black">
      <MatrixBackground />
      
      {notification && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-2xl flex items-center gap-2 animate-slide-in ${
          notification.type === 'success' ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white' : 'bg-gradient-to-r from-red-500 to-rose-600 text-white'
        }`}>
          {notification.type === 'success' ? <Check size={20} /> : <AlertCircle size={20} />}
          {notification.message}
        </div>
      )}

      <nav className="relative z-10 bg-black/80 backdrop-blur-md border-b border-cyan-500/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 via-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/50 animate-pulse-glow">
                <QrCode className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400">
                  QR Master
                </h1>
                <p className="text-xs text-cyan-300/70">Scan • Generate • Track</p>
              </div>
            </div>
            
            <div className="flex gap-2">
              <NavButton 
                icon={Camera} 
                text="Scan" 
                active={currentPage === 'scan'}
                onClick={() => setCurrentPage('scan')}
              />
              <NavButton 
                icon={QrCode} 
                text="Generate" 
                active={currentPage === 'generate'}
                onClick={() => setCurrentPage('generate')}
              />
              <NavButton 
                icon={History} 
                text="History" 
                active={currentPage === 'history'}
                onClick={() => setCurrentPage('history')}
              />
              <NavButton 
                icon={BarChart3} 
                text="Stats" 
                active={currentPage === 'stats'}
                onClick={() => setCurrentPage('stats')}
              />
            </div>
          </div>
        </div>
      </nav>

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentPage === 'scan' && <ScanPage setNotification={setNotification} />}
        {currentPage === 'generate' && <GeneratePage setNotification={setNotification} />}
        {currentPage === 'history' && <HistoryPage setNotification={setNotification} />}
        {currentPage === 'stats' && <StatsPage />}
      </main>
    </div>
  );
};

const NavButton = ({ icon: Icon, text, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all font-medium ${
      active
        ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/50'
        : 'text-cyan-300 hover:bg-cyan-500/10 hover:text-cyan-200 border border-cyan-500/30'
    }`}
  >
    <Icon size={18} />
    <span className="hidden sm:inline">{text}</span>
  </button>
);

const MatrixBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
    const fontSize = 14;
    const columns = canvas.width / fontSize;
    const drops = Array(Math.floor(columns)).fill(1);

    const draw = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.fillStyle = '#0ff';
      ctx.font = fontSize + 'px monospace';

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    };

    const interval = setInterval(draw, 33);
    return () => clearInterval(interval);
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 z-0 opacity-20" />;
};

const ScanPage = ({ setNotification }) => {
  const [scannedContent, setScannedContent] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [jsQRReady, setJsQRReady] = useState(false);
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const checkJsQR = setInterval(() => {
      if (typeof window.jsQR !== 'undefined') {
        setJsQRReady(true);
        clearInterval(checkJsQR);
      }
    }, 100);

    setTimeout(() => clearInterval(checkJsQR), 10000);
    return () => clearInterval(checkJsQR);
  }, []);

  const detectContentType = (content) => {
    if (/^https?:\/\//i.test(content)) return 'URL';
    if (/^mailto:/i.test(content)) return 'Email';
    if (/^tel:/i.test(content)) return 'Phone';
    if (/^\d{13}$/.test(content)) return 'Barcode';
    return 'Text';
  };

  const saveScanToDatabase = async (content) => {
    try {
      const response = await fetch(`${API_BASE_URL}/qr/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scannedContent: content,
          contentType: detectContentType(content),
          userIdentifier: 'web-user'
        })
      });

      if (response.ok) {
        setNotification({ message: 'Scan saved to history!', type: 'success' });
      }
    } catch (error) {
      console.error('Failed to save scan:', error);
    }
  };

  const handleScanResult = (content) => {
    setScannedContent(content);
    saveScanToDatabase(content);
    setNotification({ message: 'QR Code scanned successfully!', type: 'success' });
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsScanning(true);
        scanQRCode();
      }
    } catch (error) {
      setNotification({ message: 'Camera access denied', type: 'error' });
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
  };

  const scanQRCode = () => {
    if (!videoRef.current || !canvasRef.current || !isScanning) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext('2d');

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      
      if (jsQRReady && typeof window.jsQR !== 'undefined') {
        const code = window.jsQR(imageData.data, imageData.width, imageData.height);

        if (code) {
          handleScanResult(code.data);
          stopCamera();
          return;
        }
      }
    }

    requestAnimationFrame(scanQRCode);
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!jsQRReady) {
      setNotification({ message: 'QR scanner loading...', type: 'error' });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = window.jsQR(imageData.data, imageData.width, imageData.height);

        if (code) {
          handleScanResult(code.data);
        } else {
          setNotification({ message: 'No QR code found in image', type: 'error' });
        }
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(scannedContent);
    setNotification({ message: 'Copied to clipboard!', type: 'success' });
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 mb-3">
          Scan QR Code
        </h2>
        <p className="text-cyan-300/70 text-lg">Use camera or upload image to scan any QR code</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-cyan-900/40 to-blue-900/40 backdrop-blur-sm border border-cyan-500/30 rounded-2xl p-6 shadow-xl hover:shadow-cyan-500/20 transition-all">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg shadow-cyan-500/50">
              <Camera className="text-white" size={24} />
            </div>
            <h3 className="text-xl font-semibold text-cyan-100">Camera Scan</h3>
          </div>
          <p className="text-cyan-300/70 mb-6">Real-time QR code scanning with your camera</p>
          {!isScanning ? (
            <button
              onClick={startCamera}
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-cyan-600 hover:to-blue-700 transition-all shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50"
            >
              Start Camera
            </button>
          ) : (
            <button
              onClick={stopCamera}
              className="w-full bg-gradient-to-r from-red-500 to-rose-600 text-white py-3 rounded-lg font-semibold hover:from-red-600 hover:to-rose-700 transition-all shadow-lg"
            >
              Stop Camera
            </button>
          )}
        </div>

        <div className="bg-gradient-to-br from-purple-900/40 to-pink-900/40 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 shadow-xl hover:shadow-purple-500/20 transition-all">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center shadow-lg shadow-purple-500/50">
              <Upload className="text-white" size={24} />
            </div>
            <h3 className="text-xl font-semibold text-purple-100">Upload Image</h3>
          </div>
          <p className="text-purple-300/70 mb-6">Upload an image containing a QR code</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-700 transition-all shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50"
          >
            Choose Image
          </button>
        </div>
      </div>

      {isScanning && (
        <div className="bg-black/60 backdrop-blur-sm border border-cyan-500/30 rounded-2xl p-6 shadow-xl">
          <video ref={videoRef} autoPlay playsInline className="w-full rounded-lg shadow-lg" />
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />

      {scannedContent && (
        <div className="bg-gradient-to-br from-cyan-900/60 to-blue-900/60 backdrop-blur-md border border-cyan-500/30 rounded-2xl p-8 shadow-2xl animate-fade-in">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-cyan-100">Scanned Content</h3>
            <button
              onClick={copyToClipboard}
              className="flex items-center gap-2 bg-cyan-500/20 text-cyan-300 px-4 py-2 rounded-lg hover:bg-cyan-500/30 transition-all border border-cyan-500/30"
            >
              <Copy size={18} />
              Copy
            </button>
          </div>
          <div className="bg-black/40 border border-cyan-500/20 rounded-lg p-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">
                {detectContentType(scannedContent)}
              </span>
            </div>
            <p className="text-cyan-100 font-mono text-sm break-all leading-relaxed">
              {scannedContent}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

const GeneratePage = ({ setNotification }) => {
  const [content, setContent] = useState('');
  const [designStyle, setDesignStyle] = useState('default');
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [size, setSize] = useState(300);
  const [generatedQR, setGeneratedQR] = useState(null);
  const qrRef = useRef(null);

  const designs = [
    { id: 'default', name: 'Classic', dots: false, rounded: false },
    { id: 'dots', name: 'Dots', dots: true, rounded: false },
    { id: 'rounded', name: 'Rounded', dots: false, rounded: true },
    { id: 'dots-rounded', name: 'Rounded Dots', dots: true, rounded: true }
  ];

  const colorPresets = [
    { name: 'Classic', fg: '#000000', bg: '#FFFFFF' },
    { name: 'Cyber', fg: '#00FFFF', bg: '#000000' },
    { name: 'Neon', fg: '#FF00FF', bg: '#000000' },
    { name: 'Ocean', fg: '#0066CC', bg: '#E6F3FF' },
    { name: 'Forest', fg: '#006633', bg: '#E6FFE6' },
    { name: 'Sunset', fg: '#FF6600', bg: '#FFF0E6' }
  ];

  const generateQR = async () => {
    if (!content.trim()) {
      setNotification({ message: 'Please enter content to generate QR code', type: 'error' });
      return;
    }

    if (typeof window.QRCode === 'undefined') {
      setNotification({ message: 'QR Code library loading...', type: 'error' });
      return;
    }

    if (qrRef.current) {
      qrRef.current.innerHTML = '';
    }

    const design = designs.find(d => d.id === designStyle);
    
    new window.QRCode(qrRef.current, {
      text: content,
      width: size,
      height: size,
      colorDark: fgColor,
      colorLight: bgColor,
      correctLevel: window.QRCode.CorrectLevel.H
    });

    setGeneratedQR(content);

    try {
      await fetch(`${API_BASE_URL}/qr/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          designStyle,
          foregroundColor: fgColor,
          backgroundColor: bgColor,
          size,
          userIdentifier: 'web-user'
        })
      });
    } catch (error) {
      console.error('Failed to save generation:', error);
    }

    setNotification({ message: 'QR Code generated successfully!', type: 'success' });
  };

  const downloadQR = () => {
    const canvas = qrRef.current.querySelector('canvas');
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `qr-code-${Date.now()}.png`;
      a.click();
      setNotification({ message: 'QR Code downloaded!', type: 'success' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mb-3">
          Generate QR Code
        </h2>
        <p className="text-purple-300/70 text-lg">Create beautiful QR codes with custom designs</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-purple-900/40 to-pink-900/40 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 shadow-xl">
            <label className="block text-purple-100 font-semibold mb-3">Content</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Enter text, URL, or any content..."
              className="w-full px-4 py-3 bg-black/40 border border-purple-500/30 rounded-lg text-purple-100 placeholder-purple-400/50 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
              rows={4}
            />
          </div>

          <div className="bg-gradient-to-br from-purple-900/40 to-pink-900/40 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 shadow-xl">
            <label className="block text-purple-100 font-semibold mb-3">Design Style</label>
            <div className="grid grid-cols-2 gap-3">
              {designs.map((design) => (
                <button
                  key={design.id}
                  onClick={() => setDesignStyle(design.id)}
                  className={`p-3 rounded-lg font-medium transition-all ${
                    designStyle === design.id
                      ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg'
                      : 'bg-purple-500/10 text-purple-300 border border-purple-500/30 hover:bg-purple-500/20'
                  }`}
                >
                  {design.name}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-900/40 to-pink-900/40 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 shadow-xl">
            <label className="block text-purple-100 font-semibold mb-3">Color Presets</label>
            <div className="grid grid-cols-3 gap-3">
              {colorPresets.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => {
                    setFgColor(preset.fg);
                    setBgColor(preset.bg);
                  }}
                  className="p-3 rounded-lg font-medium bg-purple-500/10 text-purple-300 border border-purple-500/30 hover:bg-purple-500/20 transition-all"
                >
                  {preset.name}
                </button>
              ))}
            </div>
            
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-purple-300 text-sm mb-2">Foreground</label>
                <input
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="w-full h-10 rounded-lg cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-purple-300 text-sm mb-2">Background</label>
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-full h-10 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </div>

          <button
            onClick={generateQR}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white py-4 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-700 transition-all shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 text-lg"
          >
            Generate QR Code
          </button>
        </div>

        <div className="bg-gradient-to-br from-purple-900/40 to-pink-900/40 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 shadow-xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-purple-100">Preview</h3>
            {generatedQR && (
              <button
                onClick={downloadQR}
                className="flex items-center gap-2 bg-purple-500/20 text-purple-300 px-4 py-2 rounded-lg hover:bg-purple-500/30 transition-all border border-purple-500/30"
              >
                <Download size={18} />
                Download
              </button>
            )}
          </div>
          <div className="bg-white rounded-lg p-8 flex items-center justify-center min-h-[400px]">
            <div ref={qrRef} className="flex items-center justify-center">
              {!generatedQR && (
                <div className="text-center text-gray-400">
                  <QrCode size={64} className="mx-auto mb-3 opacity-30" />
                  <p>Your QR code will appear here</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const HistoryPage = ({ setNotification }) => {
  const [historyType, setHistoryType] = useState('scans');
  const [scans, setScans] = useState([]);
  const [generations, setGenerations] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, [historyType]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const endpoint = historyType === 'scans' ? 'scans' : 'generations';
      const response = await fetch(`${API_BASE_URL}/qr/${endpoint}`);
      if (response.ok) {
        const data = await response.json();
        if (historyType === 'scans') {
          setScans(data);
        } else {
          setGenerations(data);
        }
      }
    } catch (error) {
      setNotification({ message: 'Failed to load history', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const deleteItem = async (id) => {
    try {
      const endpoint = historyType === 'scans' ? 'scan' : 'generation';
      const response = await fetch(`${API_BASE_URL}/qr/${endpoint}/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        setNotification({ message: 'Deleted successfully!', type: 'success' });
        fetchHistory();
      }
    } catch (error) {
      setNotification({ message: 'Failed to delete', type: 'error' });
    }
  };

  const copyContent = (content) => {
    navigator.clipboard.writeText(content);
    setNotification({ message: 'Copied to clipboard!', type: 'success' });
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400 mb-3">
          History
        </h2>
        <p className="text-green-300/70 text-lg">View your scan and generation history</p>
      </div>

      <div className="flex justify-center gap-4">
        <button
          onClick={() => setHistoryType('scans')}
          className={`px-6 py-3 rounded-lg font-semibold transition-all ${
            historyType === 'scans'
              ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg'
              : 'bg-green-500/10 text-green-300 border border-green-500/30 hover:bg-green-500/20'
          }`}
        >
          Scans
        </button>
        <button
          onClick={() => setHistoryType('generations')}
          className={`px-6 py-3 rounded-lg font-semibold transition-all ${
            historyType === 'generations'
              ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg'
              : 'bg-green-500/10 text-green-300 border border-green-500/30 hover:bg-green-500/20'
          }`}
        >
          Generations
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-400"></div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {historyType === 'scans' ? (
            scans.map((scan) => (
              <div key={scan.id} className="bg-gradient-to-br from-green-900/40 to-emerald-900/40 backdrop-blur-sm border border-green-500/30 rounded-xl p-5 shadow-xl hover:shadow-green-500/20 transition-all">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-semibold text-green-400 uppercase bg-green-500/20 px-2 py-1 rounded">
                    {scan.contentType}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => copyContent(scan.scannedContent)}
                      className="text-green-400 hover:text-green-300 transition-all"
                    >
                      <Copy size={16} />
                    </button>
                    <button
                      onClick={() => deleteItem(scan.id)}
                      className="text-red-400 hover:text-red-300 transition-all"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
                <p className="text-green-100 text-sm mb-3 break-all font-mono bg-black/30 p-3 rounded">
                  {scan.scannedContent}
                </p>
                <p className="text-green-400/60 text-xs">
                  {new Date(scan.scannedAt).toLocaleString()}
                </p>
              </div>
            ))
          ) : (
            generations.map((gen) => (
              <div key={gen.id} className="bg-gradient-to-br from-green-900/40 to-emerald-900/40 backdrop-blur-sm border border-green-500/30 rounded-xl p-5 shadow-xl hover:shadow-green-500/20 transition-all">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-semibold text-green-400 uppercase bg-green-500/20 px-2 py-1 rounded">
                    {gen.designStyle}
                  </span>
                  <button
                    onClick={() => deleteItem(gen.id)}
                    className="text-red-400 hover:text-red-300 transition-all"
                  >
                    <X size={16} />
                  </button>
                </div>
                <p className="text-green-100 text-sm mb-3 break-all font-mono bg-black/30 p-3 rounded">
                  {gen.content}
                </p>
                <div className="flex items-center justify-between text-xs">
                  <div className="flex gap-2">
                    <div className="w-4 h-4 rounded border border-green-500/30" style={{backgroundColor: gen.foregroundColor}}></div>
                    <div className="w-4 h-4 rounded border border-green-500/30" style={{backgroundColor: gen.backgroundColor}}></div>
                  </div>
                  <p className="text-green-400/60">
                    {new Date(gen.generatedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {!loading && ((historyType === 'scans' && scans.length === 0) || (historyType === 'generations' && generations.length === 0)) && (
        <div className="text-center py-12 bg-gradient-to-br from-green-900/20 to-emerald-900/20 backdrop-blur-sm border border-green-500/30 rounded-2xl">
          <History size={64} className="mx-auto mb-4 text-green-400/30" />
          <p className="text-green-300/70 text-lg">No history yet</p>
          <p className="text-green-400/50 text-sm">Start scanning or generating QR codes</p>
        </div>
      )}
    </div>
  );
};

const StatsPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/qr/stats`);
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400 mb-3">
          Statistics
        </h2>
        <p className="text-yellow-300/70 text-lg">Your QR activity overview</p>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div>
        </div>
      ) : stats ? (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-yellow-900/40 to-orange-900/40 backdrop-blur-sm border border-yellow-500/30 rounded-2xl p-8 shadow-xl hover:shadow-yellow-500/20 transition-all">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-bold text-yellow-100">Total Scans</h3>
              <Camera className="text-yellow-400" size={32} />
            </div>
            <p className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400 mb-2">
              {stats.totalScans}
            </p>
            <p className="text-yellow-400/60 text-sm">
              {stats.scansToday} scans today
            </p>
          </div>

          <div className="bg-gradient-to-br from-orange-900/40 to-red-900/40 backdrop-blur-sm border border-orange-500/30 rounded-2xl p-8 shadow-xl hover:shadow-orange-500/20 transition-all">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-bold text-orange-100">Total Generated</h3>
              <QrCode className="text-orange-400" size={32} />
            </div>
            <p className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-400 mb-2">
              {stats.totalGenerations}
            </p>
            <p className="text-orange-400/60 text-sm">
              {stats.generationsToday} generated today
            </p>
          </div>

          <div className="bg-gradient-to-br from-cyan-900/40 to-blue-900/40 backdrop-blur-sm border border-cyan-500/30 rounded-2xl p-8 shadow-xl hover:shadow-cyan-500/20 transition-all">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-bold text-cyan-100">Total Operations</h3>
              <BarChart3 className="text-cyan-400" size={32} />
            </div>
            <p className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">
              {stats.totalScans + stats.totalGenerations}
            </p>
          </div>

          <div className="bg-gradient-to-br from-purple-900/40 to-pink-900/40 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-8 shadow-xl hover:shadow-purple-500/20 transition-all">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-bold text-purple-100">Today's Activity</h3>
              <Palette className="text-purple-400" size={32} />
            </div>
            <p className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
              {stats.scansToday + stats.generationsToday}
            </p>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 bg-gradient-to-br from-yellow-900/20 to-orange-900/20 backdrop-blur-sm border border-yellow-500/30 rounded-2xl">
          <BarChart3 size={64} className="mx-auto mb-4 text-yellow-400/30" />
          <p className="text-yellow-300/70 text-lg">No statistics available</p>
        </div>
      )}
    </div>
  );
};

export default App;