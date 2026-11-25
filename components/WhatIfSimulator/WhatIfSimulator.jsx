'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Bot,
  User,
  Trash2,
  TrendingUp,
  Wallet,
  PiggyBank,
  Wand2,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { usePortfolio } from '@/hooks/usePortfolio';
import { useStockStore } from '@/store/stockStore';

function formatINR(v) {
  if (!Number.isFinite(v)) return '₹0';
  if (v >= 10_000_000) return `₹${(v / 10_000_000).toFixed(2)} Cr`;
  if (v >= 100_000) return `₹${(v / 100_000).toFixed(2)} L`;
  return `₹${Math.round(v).toLocaleString('en-IN')}`;
}

const SUGGESTED_QUESTIONS = [
  'What if I invest ₹10,000/month for 10 years at 12%?',
  'What if RELIANCE.NS drops 20%?',
  'What if the market crashes 35% — how long to recover?',
  'Term life vs ULIP — which is better?',
  'How does Section 80C & LTCG tax work in India?',
  'How is my portfolio doing?',
];

function renderFormattedText(text) {
  // Simple, safe inline bold & line-break rendering without dangerouslySetInnerHTML
  return text.split('\n').map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={i} className={line.trim() === '' ? 'h-2' : 'leading-relaxed'}>
        {parts.map((part, j) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={j} className="font-semibold">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <span key={j}>{part}</span>;
        })}
      </p>
    );
  });
}

export function WhatIfSimulator({ isDark: propIsDark } = {}) {
  const { theme, selectedSymbol } = useStockStore();
  const isDark = propIsDark !== undefined ? propIsDark : theme === 'dark';
  const { balance, totalInvested, holdingsCount } = usePortfolio();

  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hi! I am the **Vital Drop What-If AI Bot**. Ask me any question — SIP & lumpsum projections, live NSE/BSE stock crash scenarios, market recovery math, insurance, tax rules, or your portfolio!',
      source: 'quant-engine',
    },
  ]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const bottomRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakText = (rawText) => {
    if (!voiceOutputEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const clean = rawText
        .replace(/\*\*/g, '')
        .replace(/`+/g, '')
        .replace(/•/g, '')
        .replace(/\n+/g, '. ');
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = 'en-IN';
      utterance.rate = 1.02;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore speech synthesis errors
    }
  };

  const askBot = async (questionText = query) => {
    const clean = questionText.trim();
    if (!clean || loading) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: clean,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setQuery('');
    setLoading(true);

    try {
      const res = await fetch('/api/whatif-bot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: clean,
          history: nextMessages.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
          context: {
            selectedSymbol,
            portfolio: { balance, totalInvested, holdingsCount },
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to get response');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.answer,
          source: data.source,
          mathResult: data.mathResult,
          liveQuote: data.liveQuote,
        },
      ]);
      speakText(data.answer);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content: `Sorry, I couldn't process that right now (${err.message}). Please try again.`,
          source: 'error',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content:
          'Chat cleared! Ask me any What-If scenario, live stock question, SIP projection, or investing question.',
        source: 'quant-engine',
      },
    ]);
  };

  const toggleVoiceInput = () => {
    setVoiceError('');
    if (typeof window === 'undefined') return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceError('Voice recognition is not supported in this browser. Try Chrome or Edge.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-IN';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      let finalTranscript = '';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          } else {
            interim += transcript;
          }
        }
        setQuery((finalTranscript + interim).trim());
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setVoiceError('Microphone access denied. Please allow microphone permissions.');
        } else if (event.error !== 'aborted') {
          setVoiceError(`Voice input error: ${event.error}`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        const spoken = finalTranscript.trim();
        if (spoken) {
          askBot(spoken);
        }
      };

      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceError('Could not start voice recognition.');
    }
  };

  const cardBg = isDark
    ? 'bg-[#111318] border-white/10 text-white'
    : 'bg-white border-gray-200 text-gray-900 shadow-sm';

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-500 to-violet-600 flex items-center justify-center shadow-lg shadow-fuchsia-500/25">
            <Wand2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                What-If AI Bot
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-fuchsia-500/15 text-fuchsia-400 border border-fuchsia-500/30">
                LIVE Q&amp;A
              </span>
            </div>
            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Ask any financial, market, SIP, crash-scenario, or stock question
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !voiceOutputEnabled;
              setVoiceOutputEnabled(next);
              if (!next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
              }
            }}
            title={voiceOutputEnabled ? 'Mute voice replies' : 'Read replies aloud'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
              voiceOutputEnabled
                ? 'border-fuchsia-500/40 bg-fuchsia-500/15 text-fuchsia-400'
                : isDark
                ? 'border-white/10 bg-white/5 text-gray-300 hover:bg-white/10'
                : 'border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            {voiceOutputEnabled ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">{voiceOutputEnabled ? 'Voice On' : 'Voice Off'}</span>
          </button>

          <button
            onClick={clearChat}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
              isDark
                ? 'border-white/10 bg-white/5 text-gray-300 hover:bg-white/10'
                : 'border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>
      </div>

      {/* Chat Container */}
      <div className={`rounded-2xl border overflow-hidden flex flex-col ${cardBg}`}>
        {/* Messages */}
        <div className="p-5 space-y-4 max-h-[480px] overflow-y-auto">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    isUser
                      ? 'bg-violet-600 text-white'
                      : 'bg-gradient-to-br from-fuchsia-500/20 to-violet-500/20 border border-fuchsia-500/30 text-fuchsia-400'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm space-y-2.5 ${
                    isUser
                      ? 'bg-violet-600 text-white'
                      : isDark
                      ? 'bg-white/[0.04] border border-white/10 text-gray-200'
                      : 'bg-gray-50 border border-gray-200 text-gray-800'
                  }`}
                >
                  <div className="space-y-1">{renderFormattedText(msg.content)}</div>

                  {/* Inline SIP / Lumpsum Cards */}
                  {msg.mathResult && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                      <div
                        className={`rounded-xl p-2.5 border ${
                          isDark ? 'bg-black/30 border-white/10' : 'bg-white border-gray-200'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-[10px] uppercase text-gray-400">
                          <Wallet className="w-3 h-3 text-blue-400" />
                          Invested
                        </div>
                        <div className="text-sm font-bold mt-0.5">
                          {formatINR(msg.mathResult.totalInvested)}
                        </div>
                      </div>
                      <div
                        className={`rounded-xl p-2.5 border ${
                          isDark ? 'bg-black/30 border-white/10' : 'bg-white border-gray-200'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-[10px] uppercase text-gray-400">
                          <TrendingUp className="w-3 h-3 text-emerald-400" />
                          Est. Profit
                        </div>
                        <div className="text-sm font-bold text-emerald-400 mt-0.5">
                          +{formatINR(msg.mathResult.profit)}
                        </div>
                      </div>
                      <div
                        className={`rounded-xl p-2.5 border ${
                          isDark ? 'bg-black/30 border-white/10' : 'bg-white border-gray-200'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-[10px] uppercase text-gray-400">
                          <PiggyBank className="w-3 h-3 text-fuchsia-400" />
                          Final Value
                        </div>
                        <div className="text-sm font-bold text-fuchsia-400 mt-0.5">
                          {formatINR(msg.mathResult.finalValue)}
                        </div>
                      </div>
                    </div>
                  )}

                  {!isUser && msg.source && msg.source !== 'error' && (
                    <div className="flex items-center gap-1.5 text-[10px] text-gray-400 pt-1">
                      <Sparkles className="w-3 h-3 text-fuchsia-400" />
                      <span>
                        {msg.source === 'live-market-engine'
                          ? 'Live Yahoo Finance + Quant Engine'
                          : 'Vital Drop Quant Engine'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-fuchsia-500/20 border border-fuchsia-500/30 flex items-center justify-center text-fuchsia-400">
                <Bot className="w-4 h-4 animate-pulse" />
              </div>
              <div
                className={`rounded-2xl px-4 py-3 text-xs ${
                  isDark
                    ? 'bg-white/[0.04] border border-white/10 text-gray-400'
                    : 'bg-gray-50 border border-gray-200 text-gray-500'
                }`}
              >
                Thinking &amp; running numbers…
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggested Prompts */}
        <div
          className={`px-5 py-3 border-t flex flex-wrap gap-2 ${
            isDark ? 'border-white/10 bg-white/[0.02]' : 'border-gray-100 bg-gray-50/70'
          }`}
        >
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => askBot(q)}
              disabled={loading}
              className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all cursor-pointer disabled:opacity-40 ${
                isDark
                  ? 'bg-white/5 border-white/10 text-gray-300 hover:border-fuchsia-500/40 hover:text-fuchsia-300'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-fuchsia-300 hover:text-fuchsia-600'
              }`}
            >
              {q}
            </button>
          ))}
        </div>

        {(isListening || voiceError) && (
          <div
            className={`px-5 py-2 border-t text-xs flex items-center justify-between ${
              voiceError
                ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                : 'bg-fuchsia-500/10 border-fuchsia-500/20 text-fuchsia-300'
            }`}
          >
            <span className="flex items-center gap-2">
              {isListening && <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />}
              {voiceError || 'Listening… speak your What-If question (stops automatically when done).'}
            </span>
          </div>
        )}

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            askBot();
          }}
          className={`p-4 border-t flex items-center gap-2.5 ${
            isDark ? 'border-white/10' : 'border-gray-200'
          }`}
        >
          <button
            type="button"
            onClick={toggleVoiceInput}
            disabled={loading}
            title={isListening ? 'Stop listening' : 'Ask using voice'}
            className={`p-3 rounded-xl border transition-all cursor-pointer disabled:opacity-40 ${
              isListening
                ? 'bg-rose-500/20 border-rose-500 text-rose-400 animate-pulse shadow-lg shadow-rose-500/20'
                : isDark
                ? 'bg-white/5 border-white/10 text-gray-300 hover:border-fuchsia-500/40 hover:text-fuchsia-300'
                : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-fuchsia-400 hover:text-fuchsia-600'
            }`}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isListening
                ? 'Listening… speak now'
                : "Ask anything — e.g. 'What if TCS.NS drops 15%?' or tap the mic"
            }
            className={`flex-1 rounded-xl border px-4 py-3 text-sm outline-none transition-all focus:ring-2 ${
              isDark
                ? 'bg-white/5 border-white/10 text-white placeholder-gray-500 focus:ring-fuchsia-500/40 focus:border-fuchsia-500/50'
                : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-fuchsia-400/30 focus:border-fuchsia-400'
            }`}
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-fuchsia-600 to-violet-600 text-white hover:from-fuchsia-500 hover:to-violet-500 transition-all shadow-lg shadow-fuchsia-500/20 disabled:opacity-40 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Ask Bot</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export default WhatIfSimulator;
