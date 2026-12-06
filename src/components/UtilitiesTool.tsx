import React, { useMemo, useState } from 'react';
import { Check, Copy, RefreshCw } from 'lucide-react';

export const UtilitiesTool: React.FC = () => {
  const [mode, setMode] = useState<'password' | 'text'>('password');

  // Password generator state
  const [length, setLength] = useState(14);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [copiedPwd, setCopiedPwd] = useState(false);

  // Text utility state
  const [text, setText] = useState('');
  const [copiedText, setCopiedText] = useState(false);

  const generatePassword = () => {
    let charset = '';
    if (useUpper) charset += 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    if (useLower) charset += 'abcdefghijkmnopqrstuvwxyz';
    if (useNumbers) charset += '23456789';
    if (useSymbols) charset += '!@#$%^&*()-_=+';
    if (!charset) charset = 'abcdefghijkmnopqrstuvwxyz23456789';

    const bytes = new Uint32Array(length);
    if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < length; i += 1) {
        bytes[i] = Math.floor(Math.random() * 4294967295);
      }
    }

    let out = '';
    for (let i = 0; i < length; i += 1) {
      out += charset[bytes[i] % charset.length];
    }
    setGeneratedPassword(out);
    setCopiedPwd(false);
  };

  const handleCopyPassword = async () => {
    if (!generatedPassword) return;
    try {
      await navigator.clipboard.writeText(generatedPassword);
      setCopiedPwd(true);
      setTimeout(() => setCopiedPwd(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const textStats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, '').length;
    const sentences = trimmed ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length : 0;
    return { words, chars, charsNoSpaces, sentences };
  }, [text]);

  const toTitleCase = () => {
    setText((prev) =>
      prev.toLowerCase().replace(/\b\w/g, (ch) => ch.toUpperCase())
    );
  };

  const handleCopyText = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-1 p-1 bg-white border border-slate-200/80 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setMode('password')}
          className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            mode === 'password'
              ? 'bg-[#2E1AA6] text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          Password Generator
        </button>
        <button
          type="button"
          onClick={() => setMode('text')}
          className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            mode === 'text'
              ? 'bg-[#2E1AA6] text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          Word Counter & Case
        </button>
      </div>

      {mode === 'password' ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 max-w-2xl space-y-6">
          <div className="rounded-2xl bg-slate-900 text-white p-5 flex items-center justify-between gap-3">
            <span className="font-mono text-lg sm:text-xl break-all tracking-wide">
              {generatedPassword || 'Tap Generate Password below'}
            </span>
            {generatedPassword && (
              <button
                type="button"
                onClick={handleCopyPassword}
                className="min-h-[40px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0"
              >
                {copiedPwd ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                {copiedPwd ? 'Copied' : 'Copy'}
              </button>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                <label htmlFor="pwd-length">Password Length</label>
                <span className="font-mono tabular-nums">{length} characters</span>
              </div>
              <input
                id="pwd-length"
                type="range"
                min={8}
                max={32}
                value={length}
                onChange={(e) => setLength(Number(e.target.value))}
                className="w-full accent-[#2E1AA6]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Uppercase (A–Z)', checked: useUpper, toggle: () => setUseUpper((v) => !v) },
                { label: 'Lowercase (a–z)', checked: useLower, toggle: () => setUseLower((v) => !v) },
                { label: 'Numbers (0–9)', checked: useNumbers, toggle: () => setUseNumbers((v) => !v) },
                { label: 'Symbols (!@#$)', checked: useSymbols, toggle: () => setUseSymbols((v) => !v) },
              ].map((opt) => (
                <label
                  key={opt.label}
                  className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={opt.checked}
                    onChange={opt.toggle}
                    className="w-4 h-4 accent-[#2E1AA6]"
                  />
                  <span className="text-xs font-semibold text-slate-800">{opt.label}</span>
                </label>
              ))}
            </div>

            <button
              type="button"
              onClick={generatePassword}
              className="w-full h-12 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] text-white text-sm font-semibold flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Generate Password
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 max-w-3xl space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
              <p className="text-xs text-slate-500">Words</p>
              <p className="text-xl font-display font-bold text-slate-900 tabular-nums">{textStats.words}</p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
              <p className="text-xs text-slate-500">Characters</p>
              <p className="text-xl font-display font-bold text-slate-900 tabular-nums">{textStats.chars}</p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
              <p className="text-xs text-slate-500">No Spaces</p>
              <p className="text-xl font-display font-bold text-slate-900 tabular-nums">
                {textStats.charsNoSpaces}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
              <p className="text-xs text-slate-500">Sentences</p>
              <p className="text-xl font-display font-bold text-slate-900 tabular-nums">
                {textStats.sentences}
              </p>
            </div>
          </div>

          <textarea
            rows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste or type your text here..."
            className="w-full p-4 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 resize-y"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setText((t) => t.toUpperCase())}
              className="min-h-[38px] px-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              UPPERCASE
            </button>
            <button
              type="button"
              onClick={() => setText((t) => t.toLowerCase())}
              className="min-h-[38px] px-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              lowercase
            </button>
            <button
              type="button"
              onClick={toTitleCase}
              className="min-h-[38px] px-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              Title Case
            </button>
            <button
              type="button"
              onClick={() => setText((t) => t.replace(/\s+/g, ' ').trim())}
              className="min-h-[38px] px-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              Remove Extra Spaces
            </button>
            <button
              type="button"
              onClick={handleCopyText}
              disabled={!text}
              className="min-h-[38px] px-3.5 rounded-xl bg-[#2E1AA6] hover:bg-[#231285] disabled:opacity-50 text-xs font-semibold text-white flex items-center gap-1.5"
            >
              {copiedText ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedText ? 'Copied' : 'Copy Text'}
            </button>
            {text && (
              <button
                type="button"
                onClick={() => setText('')}
                className="min-h-[38px] px-3.5 rounded-xl border border-slate-200 hover:bg-rose-50 hover:text-rose-700 text-xs font-semibold text-slate-600"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
