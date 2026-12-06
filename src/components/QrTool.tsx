import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, QrCode, RotateCcw } from 'lucide-react';

interface QrToolProps {
  currencySymbol: string;
}

export const QrTool: React.FC<QrToolProps> = ({ currencySymbol }) => {
  const [mode, setMode] = useState<'text' | 'upi' | 'wifi'>('text');

  // Text / Link
  const [textInput, setTextInput] = useState('');

  // UPI QR
  const [upiId, setUpiId] = useState('');
  const [payeeName, setPayeeName] = useState('');
  const [upiAmount, setUpiAmount] = useState('');

  // Wi-Fi QR
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [wifiType, setWifiType] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');

  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const payload = (() => {
    if (mode === 'text') return textInput.trim();
    if (mode === 'upi') {
      const pa = upiId.trim();
      if (!pa) return '';
      const params = new URLSearchParams();
      params.set('pa', pa);
      if (payeeName.trim()) params.set('pn', payeeName.trim());
      if (upiAmount.trim() && Number(upiAmount) > 0) params.set('am', Number(upiAmount).toFixed(2));
      params.set('cu', 'INR');
      return `upi://pay?${params.toString()}`;
    }
    if (!wifiSsid.trim()) return '';
    return `WIFI:T:${wifiType};S:${wifiSsid.trim()};P:${wifiPass};;`;
  })();

  useEffect(() => {
    let active = true;
    if (!payload) {
      setQrDataUrl('');
      return;
    }
    QRCode.toDataURL(payload, {
      width: 320,
      margin: 2,
      color: { dark: '#1E1068', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [payload]);

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `daily-buddy-qr-${mode}.png`;
    link.click();
  };

  const handleClear = () => {
    setTextInput('');
    setUpiId('');
    setPayeeName('');
    setUpiAmount('');
    setWifiSsid('');
    setWifiPass('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200/80 rounded-xl w-fit">
        {[
          { id: 'text', label: 'Text / Link' },
          { id: 'upi', label: 'UPI Payment QR' },
          { id: 'wifi', label: 'Wi-Fi QR' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMode(tab.id as typeof mode)}
            className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === tab.id
                ? 'bg-[#2E1AA6] text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-display font-bold text-slate-900">QR Content</h2>
            {payload && (
              <button
                type="button"
                onClick={handleClear}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>

          {mode === 'text' && (
            <div>
              <label htmlFor="qr-text" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Text, Phone Number, or Website URL
              </label>
              <textarea
                id="qr-text"
                rows={4}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Enter text or link to generate QR code"
                className="w-full p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 resize-y"
              />
            </div>
          )}

          {mode === 'upi' && (
            <div className="space-y-4">
              <div>
                <label htmlFor="qr-upi-id" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  UPI ID (VPA)
                </label>
                <input
                  id="qr-upi-id"
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="Enter your UPI ID"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
                />
              </div>
              <div>
                <label htmlFor="qr-upi-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Account Holder / Shop Name (optional)
                </label>
                <input
                  id="qr-upi-name"
                  type="text"
                  value={payeeName}
                  onChange={(e) => setPayeeName(e.target.value)}
                  placeholder="Enter name"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
                />
              </div>
              <div>
                <label htmlFor="qr-upi-amt" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Fixed Amount ({currencySymbol}, optional)
                </label>
                <input
                  id="qr-upi-amt"
                  type="number"
                  min={0}
                  step="0.01"
                  value={upiAmount}
                  onChange={(e) => setUpiAmount(e.target.value)}
                  placeholder="Leave blank for any amount"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
                />
              </div>
            </div>
          )}

          {mode === 'wifi' && (
            <div className="space-y-4">
              <div>
                <label htmlFor="qr-ssid" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Wi-Fi Network Name (SSID)
                </label>
                <input
                  id="qr-ssid"
                  type="text"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  placeholder="Enter Wi-Fi name"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
                />
              </div>
              <div>
                <label htmlFor="qr-wifi-pass" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Wi-Fi Password
                </label>
                <input
                  id="qr-wifi-pass"
                  type="text"
                  value={wifiPass}
                  onChange={(e) => setWifiPass(e.target.value)}
                  placeholder="Enter Wi-Fi password"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
                />
              </div>
              <div>
                <label htmlFor="qr-wifi-sec" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Security Type
                </label>
                <select
                  id="qr-wifi-sec"
                  value={wifiType}
                  onChange={(e) => setWifiType(e.target.value as typeof wifiType)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500"
                >
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">Open (No Password)</option>
                </select>
              </div>
            </div>
          )}
        </section>

        <section className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col items-center justify-center text-center space-y-5 min-h-[320px]">
          {!qrDataUrl ? (
            <div className="space-y-2 py-8">
              <QrCode className="w-12 h-12 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">Your QR code will appear here</p>
              <p className="text-xs text-slate-500">
                Enter your text, UPI ID, or Wi-Fi details on the left.
              </p>
            </div>
          ) : (
            <>
              <div className="p-4 rounded-2xl border border-slate-200 bg-white">
                <img
                  src={qrDataUrl}
                  alt="Generated QR code"
                  referrerPolicy="no-referrer"
                  className="w-56 h-56 object-contain"
                />
              </div>
              <button
                type="button"
                onClick={handleDownload}
                className="min-h-[44px] px-5 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white text-sm font-semibold flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download QR PNG
              </button>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
