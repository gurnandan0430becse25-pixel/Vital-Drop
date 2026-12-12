'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, MicOff, HelpCircle, X, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { useStockStore } from '@/store/stockStore';
import { usePortfolio } from '@/hooks/usePortfolio';
import { INDIAN_STOCKS } from '@/lib/indianStocks';

const ROUTE_COMMANDS = [
  { patterns: [/\b(home|landing)\b/i], path: '/', label: 'Home' },
  { patterns: [/\b(dashboard|overview)\b/i], path: '/dashboard', label: 'Investment Dashboard' },
  { patterns: [/\b(markets?|stocks? directory)\b/i], path: '/market', label: 'Market Directory' },
  { patterns: [/\b(portfolio|holdings|my stocks)\b/i], path: '/portfolio', label: 'Portfolio' },
  { patterns: [/\b(recommender|insurance|mutual funds?)\b/i], path: '/recommender', label: 'Recommender' },
  { patterns: [/\b(what[\s-]?if|bot|assistant)\b/i], path: '/what-if-bot', label: 'What-If AI Bot' },
  { patterns: [/\b(risk analyzer|stress test)\b/i], path: '/risk-analyzer', label: 'Risk Analyzer' },
  { patterns: [/\b(risk sandbox|sandbox)\b/i], path: '/risk-sandbox', label: 'Risk Sandbox' },
  { patterns: [/\b(watchlist)\b/i], path: '/watchlist', label: 'Watchlist' },
  { patterns: [/\b(basket|thematic)\b/i], path: '/basket', label: 'Investment Basket' },
  { patterns: [/\b(leaderboard|rank)\b/i], path: '/leaderboard', label: 'Leaderboard' },
  { patterns: [/\b(profile|account)\b/i], path: '/profile', label: 'Profile' },
  { patterns: [/\b(settings|preferences)\b/i], path: '/settings', label: 'Settings' },
];

function findStockInSpeech(text) {
  const q = text.toLowerCase();
  for (const s of INDIAN_STOCKS) {
    const base = s.symbol.replace(/\.(NS|BO)$/i, '').toLowerCase();
    const firstWord = s.name.toLowerCase().split(' ')[0];
    if (
      new RegExp(`\\b${base}\\b`, 'i').test(q) ||
      (firstWord.length >= 4 && new RegExp(`\\b${firstWord}\\b`, 'i').test(q))
    ) {
      return s;
    }
  }
  return null;
}

export function GlobalVoiceAssistant() {
  const navigate = useNavigate();
  const {
    theme,
    selectedSymbol,
    setTheme,
    toggleTheme,
    setSelectedStock,
    addToWatchlist,
    removeFromWatchlist,
  } = useStockStore();
  const { balance, totalInvested, holdingsCount } = usePortfolio();
  const isDark = theme === 'dark';

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [feedback, setFeedback] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  const [voiceReply, setVoiceReply] = useState(true);
  const [processing, setProcessing] = useState(false);
  const recognitionRef = useRef(null);

  const speak = useCallback(
    (text) => {
      if (!voiceReply || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const clean = text.replace(/\*\*/g, '').replace(/`+/g, '').replace(/\n+/g, '. ');
        const utt = new SpeechSynthesisUtterance(clean);
        utt.lang = 'en-IN';
        utt.rate = 1.04;
        window.speechSynthesis.speak(utt);
      } catch {
        // ignore TTS errors
      }
    },
    [voiceReply]
  );

  const handleVoiceCommand = useCallback(
    async (rawText) => {
      const text = rawText.trim();
      if (!text) return;
      const lower = text.toLowerCase();

      // 1. Theme controls
      if (/\b(dark mode|dark theme)\b/i.test(lower)) {
        setTheme('dark');
        const msg = 'Switched to dark mode.';
        setFeedback(msg);
        speak(msg);
        return;
      }
      if (/\b(light mode|light theme)\b/i.test(lower)) {
        setTheme('light');
        const msg = 'Switched to light mode.';
        setFeedback(msg);
        speak(msg);
        return;
      }
      if (/\b(toggle theme|switch theme)\b/i.test(lower)) {
        toggleTheme();
        const msg = 'Toggled theme.';
        setFeedback(msg);
        speak(msg);
        return;
      }

      // 2. Scroll controls
      if (/\b(scroll down|page down)\b/i.test(lower)) {
        window.scrollBy({ top: 500, behavior: 'smooth' });
        setFeedback('Scrolled down.');
        return;
      }
      if (/\b(scroll up|page up)\b/i.test(lower)) {
        window.scrollBy({ top: -500, behavior: 'smooth' });
        setFeedback('Scrolled up.');
        return;
      }
      if (/\b(top of page|go to top|scroll to top)\b/i.test(lower)) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setFeedback('Scrolled to top.');
        return;
      }

      // 3. Watchlist add/remove
      const stockMatch = findStockInSpeech(lower);
      if (stockMatch && /\b(add|watch)\b/i.test(lower) && /\bwatchlist\b/i.test(lower)) {
        addToWatchlist({ symbol: stockMatch.symbol, shortName: stockMatch.name });
        const msg = `Added ${stockMatch.name} to your watchlist.`;
        setFeedback(msg);
        speak(msg);
        return;
      }
      if (stockMatch && /\b(remove|delete|unwatch)\b/i.test(lower) && /\bwatchlist\b/i.test(lower)) {
        removeFromWatchlist(stockMatch.symbol);
        const msg = `Removed ${stockMatch.name} from your watchlist.`;
        setFeedback(msg);
        speak(msg);
        return;
      }

      // 4. Buy / Sell modal trigger
      if (stockMatch && /\b(buy|sell|trade)\b/i.test(lower)) {
        const action = /\bsell\b/i.test(lower) ? 'SELL' : 'BUY';
        window.dispatchEvent(
          new CustomEvent('vitaldrop_open_trade', {
            detail: {
              stock: {
                symbol: stockMatch.symbol,
                name: stockMatch.name,
                exchange: stockMatch.exchange || 'NSE',
                price: 0,
              },
              initialAction: action,
            },
          })
        );
        const msg = `Opened ${action.toLowerCase()} order ticket for ${stockMatch.name}.`;
        setFeedback(msg);
        speak(msg);
        return;
      }

      // 5. Open / Show specific stock page
      if (stockMatch && /\b(show|open|view|check|go to|search)\b/i.test(lower) && !/\bwhat[\s-]?if\b/i.test(lower)) {
        setSelectedStock(stockMatch.symbol, stockMatch.name);
        navigate(`/stock/${encodeURIComponent(stockMatch.symbol)}`);
        const msg = `Opening ${stockMatch.name}.`;
        setFeedback(msg);
        speak(msg);
        return;
      }

      // 6. Route navigation commands
      if (/\b(go to|open|show|navigate|switch to)\b/i.test(lower)) {
        for (const route of ROUTE_COMMANDS) {
          if (route.patterns.some((p) => p.test(lower))) {
            navigate(route.path);
            const msg = `Opening ${route.label}.`;
            setFeedback(msg);
            speak(msg);
            return;
          }
        }
      }

      // 7. Fallback: Answer any question via What-If AI Bot API
      setProcessing(true);
      setFeedback('Thinking…');
      try {
        const res = await fetch('/api/whatif-bot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: text,
            context: {
              selectedSymbol,
              portfolio: { balance, totalInvested, holdingsCount },
            },
          }),
        });
        const data = await res.json();
        const answer = data?.answer || 'I could not process that question.';
        setFeedback(answer);
        speak(answer);
      } catch {
        setFeedback('Could not reach the assistant right now.');
      } finally {
        setProcessing(false);
      }
    },
    [
      addToWatchlist,
      balance,
      holdingsCount,
      navigate,
      removeFromWatchlist,
      selectedSymbol,
      setSelectedStock,
      setTheme,
      speak,
      toggleTheme,
      totalInvested,
    ]
  );

  const toggleListening = useCallback(() => {
    if (typeof window === 'undefined') return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setFeedback('Voice commands require a browser with Speech Recognition (Chrome / Edge).');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-IN';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      let finalSpoken = '';

      recognition.onstart = () => {
        setIsListening(true);
        setTranscript('');
        setFeedback('Listening… say a command or ask any question');
      };

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0].transcript;
          if (event.results[i].isFinal) finalSpoken += piece + ' ';
          else interim += piece;
        }
        setTranscript((finalSpoken + interim).trim());
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setFeedback('Microphone permission denied. Please allow mic access.');
        } else if (event.error !== 'aborted') {
          setFeedback(`Voice error: ${event.error}`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        const cmd = finalSpoken.trim();
        if (cmd) {
          handleVoiceCommand(cmd);
        }
      };

      recognition.start();
    } catch {
      setIsListening(false);
      setFeedback('Could not start microphone.');
    }
  }, [handleVoiceCommand, isListening]);

  // Keyboard shortcut: Alt + V to toggle voice command
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.altKey && e.key.toLowerCase() === 'v') {
        e.preventDefault();
        toggleListening();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleListening]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2.5 max-w-sm">
      {/* Help / Examples Popover */}
      {showHelp && (
        <div
          className={`rounded-2xl border p-4 text-xs shadow-2xl backdrop-blur-xl w-80 ${
            isDark
              ? 'bg-[#0d0d1a]/95 border-white/15 text-gray-200'
              : 'bg-white/95 border-gray-200 text-gray-800'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold flex items-center gap-1.5 text-violet-400">
              <Sparkles className="w-3.5 h-3.5" />
              Site-Wide Voice Commands (Alt+V)
            </span>
            <button onClick={() => setShowHelp(false)} className="text-gray-400 hover:text-white cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <ul className="space-y-1 text-[11px] text-gray-400">
            <li>• &ldquo;Open portfolio&rdquo; / &ldquo;Go to recommender&rdquo;</li>
            <li>• &ldquo;Show Reliance&rdquo; / &ldquo;Buy TCS&rdquo;</li>
            <li>• &ldquo;Add Infosys to watchlist&rdquo;</li>
            <li>• &ldquo;Switch to light mode&rdquo; / &ldquo;Scroll down&rdquo;</li>
            <li>• &ldquo;What if I invest 10k/month for 10 years?&rdquo;</li>
          </ul>
        </div>
      )}

      {/* Live Transcript / Response Card */}
      {(isListening || transcript || feedback) && (
        <div
          className={`rounded-2xl border p-3.5 text-xs shadow-2xl backdrop-blur-xl w-80 max-h-60 overflow-y-auto ${
            isDark
              ? 'bg-[#0d0d1a]/95 border-white/15 text-gray-200'
              : 'bg-white/95 border-gray-200 text-gray-800'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="font-semibold text-[11px] text-violet-400 flex items-center gap-1.5">
              {isListening && <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />}
              {isListening ? 'Listening…' : processing ? 'Processing…' : 'Voice Assistant'}
            </span>
            <button
              onClick={() => {
                setTranscript('');
                setFeedback('');
                if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                  window.speechSynthesis.cancel();
                }
              }}
              className="text-gray-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {transcript && (
            <p className="font-medium text-white/90 mb-1 italic">&ldquo;{transcript}&rdquo;</p>
          )}
          {feedback && (
            <p className={`whitespace-pre-line leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              {feedback.replace(/\*\*/g, '')}
            </p>
          )}
        </div>
      )}

      {/* Floating Control Dock */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            const next = !voiceReply;
            setVoiceReply(next);
            if (!next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
              window.speechSynthesis.cancel();
            }
          }}
          title={voiceReply ? 'Mute spoken replies' : 'Enable spoken replies'}
          className={`w-9 h-9 rounded-full border flex items-center justify-center shadow-lg transition-all cursor-pointer ${
            isDark
              ? 'bg-[#0d0d1a]/90 border-white/15 text-gray-300 hover:border-violet-500/50'
              : 'bg-white border-gray-200 text-gray-700 hover:border-violet-400'
          }`}
        >
          {voiceReply ? <Volume2 className="w-4 h-4 text-violet-400" /> : <VolumeX className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => setShowHelp((v) => !v)}
          title="Voice command examples"
          className={`w-9 h-9 rounded-full border flex items-center justify-center shadow-lg transition-all cursor-pointer ${
            isDark
              ? 'bg-[#0d0d1a]/90 border-white/15 text-gray-300 hover:border-violet-500/50'
              : 'bg-white border-gray-200 text-gray-700 hover:border-violet-400'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={toggleListening}
          title="Site-wide Voice Command (Alt+V)"
          className={`h-12 px-4 rounded-full flex items-center gap-2 font-semibold text-xs text-white shadow-xl transition-all cursor-pointer ${
            isListening
              ? 'bg-rose-600 hover:bg-rose-500 animate-pulse shadow-rose-500/30'
              : 'bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 shadow-violet-500/30'
          }`}
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          <span>{isListening ? 'Stop' : 'Voice'}</span>
        </button>
      </div>
    </div>
  );
}

export default GlobalVoiceAssistant;
