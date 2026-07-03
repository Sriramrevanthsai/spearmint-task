import { useEffect, useRef, useState } from 'react';

export default function SearchBar({ value, onChange, onSubmit, disabled }) {
  const [listening, setListening] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;

    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) onChange(transcript);
    };

    rec.onend = () => setListening(false);

    (window.__aipr_rec ||= rec);
  }, [onChange]);

  const startVoice = () => {
    const rec = window.__aipr_rec;
    if (!rec) return;
    setListening(true);
    rec.start();
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-3 shadow-sm">
      <form
        className="flex flex-col gap-3 md:flex-row md:items-center"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <div className="flex-1">
          <label className="sr-only">Search</label>
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            placeholder="I want a gaming phone under $500 with good camera"
            className="w-full bg-transparent px-4 py-3 text-white placeholder:text-white/40 outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={startVoice}
            disabled={disabled}
            className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3 text-sm font-semibold text-white/80 transition hover:bg-white/10 disabled:opacity-50"
          >
            {listening ? 'Listening…' : '🎤 Voice'}
          </button>
          <button
            type="submit"
            disabled={disabled}
            className="rounded-2xl bg-fuchsia-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-fuchsia-400 disabled:opacity-50"
          >
            {disabled ? 'Recommending…' : 'Recommend'}
          </button>
        </div>
      </form>
    </div>
  );
}

