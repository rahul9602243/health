import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Mic, MicOff, Send, Volume2, ArrowRight } from 'lucide-react';
import { apiFetch } from '../lib/api';

const STARTERS = [
  'Mujhe cramps ho rahe hain',
  'Show me the stretches',
  'Best iron-rich food for Day 2',
  'PCOD diet guidance in Hindi',
];

export default function AssistantPage() {
  const [language, setLanguage] = useState('hinglish');
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello, I am Nari Vita Cycle Care. Ask me in English, Hindi, or Hinglish about cramps relief, gentle stretches, phase-wise diet, or nearby 24/7 pharmacies.',
      action: { label: 'Open Cramp Relief Routine', route: '/dashboard' },
    },
  ]);

  const recognitionRef = useRef(null);

  const speak = (text, langCode = 'en-IN') => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = langCode;
    utter.rate = 0.96;
    window.speechSynthesis.speak(utter);
  };

  const sendMessage = async (rawText) => {
    const text = (rawText ?? input).trim();
    if (!text) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text }]);
    setBusy(true);

    try {
      const res = await apiFetch('/api/assistant/chat', {
        method: 'POST',
        body: JSON.stringify({ message: text, language }),
      });
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: res.reply, action: res.suggestedAction, lang: res.spokenLang },
      ]);
      speak(res.reply, res.spokenLang);
    } catch {
      const lower = text.toLowerCase();
      const fallbackReply = lower.includes('cramp') || lower.includes('dard')
        ? 'Try a warm compress across your lower abdomen for 15 minutes and 5 minutes of gentle stretching. Ask "Show me the stretches" for step-by-step poses.'
        : lower.includes('stretch')
        ? 'Start with Supported Child’s Pose (2 min), gentle Cat-Cow mobility (10 breaths), and Reclined Butterfly with a warm compress (3 min).'
        : 'I can help with cramp relief, gentle stretching routines, iron-rich diet tips, PCOD/PCOS guidance, or launching 24/7 Emergency SOS.';
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: fallbackReply,
          action: { label: 'Open Dashboard Routine', route: '/dashboard' },
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const toggleMic = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Voice input is not supported in this browser. Please type your question below.' },
      ]);
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) sendMessage(transcript);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-clinical">AI Cycle Care</p>
          <h1 className="text-3xl font-bold tracking-tight text-ink mt-1">
            Hindi &amp; English Voice Assistant
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Speak or type naturally. Responses link directly to cramp-relief routines and phase diet charts.
          </p>
        </div>

        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="px-3 py-2 text-sm border border-surface-line rounded-md bg-white font-medium"
        >
          <option value="hinglish">Hinglish (Hindi + English)</option>
          <option value="hi">Hindi (hi-IN)</option>
          <option value="en">English (en-IN)</option>
        </select>
      </div>

      <div className="flex flex-wrap gap-2">
        {STARTERS.map((s) => (
          <button
            key={s}
            onClick={() => sendMessage(s)}
            className="text-xs font-medium px-3 py-1.5 rounded-md bg-white border border-surface-line hover:border-ink/40 text-ink"
          >
            {s}
          </button>
        ))}
      </div>

      <div className="bg-white border border-surface-line rounded-xl flex flex-col h-[460px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-lg px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-ink text-white'
                    : 'bg-surface-paper border border-surface-line text-ink'
                }`}
              >
                <p>{m.text}</p>
                {m.role === 'assistant' && (
                  <div className="mt-2.5 pt-2 border-t border-surface-line flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => speak(m.text, m.lang || 'en-IN')}
                      className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Replay audio</span>
                    </button>
                    {m.action && (
                      <Link
                        to={m.action.route}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                      >
                        <span>{m.action.label}</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
          {busy && <div className="text-xs text-ink-muted">Preparing response...</div>}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="border-t border-surface-line p-3 flex items-center gap-2"
        >
          <button
            type="button"
            onClick={toggleMic}
            title="Speak using Web Speech API"
            className={`p-2.5 rounded-md border transition-colors ${
              listening
                ? 'bg-brand text-white border-brand'
                : 'bg-surface-paper text-ink border-surface-line hover:border-ink/40'
            }`}
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <input
            type="text"
            placeholder={language === 'en' ? 'Ask about cramps, stretches, or diet...' : 'Hindi ya English mein poochein...'}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 px-3 py-2 text-sm border border-surface-line rounded-md focus:outline-none focus:border-ink"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-md bg-brand text-white hover:bg-brand-dark disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
