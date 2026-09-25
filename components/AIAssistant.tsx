import React, { useEffect, useRef, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { GEMINI_TEXT_MODEL, getGemini, hasGeminiKey } from '../services/aiClient';
import { liveService } from '../services/liveService';
import { ASSISTANT_SUGGESTIONS, localAssistantReply } from '../services/localAssistant';
import { buildFinancialSnapshot } from '../utils/analytics';

interface Message {
  role: 'user' | 'ai';
  text: string;
  /** Where the answer came from. */
  source: 'gemini' | 'local';
}

export const AIAssistant: React.FC = () => {
  const { transactions, invoices } = useFinance();

  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<'chat' | 'voice'>('chat');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isLoading]);

  // Stop a live session if the panel is closed mid-call.
  useEffect(() => {
    if (!isOpen && isListening) {
      liveService.stopSession();
      setIsListening(false);
    }
  }, [isOpen, isListening]);

  const answerLocally = (question: string): string =>
    localAssistantReply(question, transactions, invoices);

  const handleSend = async (raw?: string) => {
    const question = (raw ?? input).trim();
    if (!question || isLoading) return;

    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: question, source: 'local' }]);
    setIsLoading(true);

    const ai = getGemini();
    if (!ai) {
      // Offline mode — instant local answer from live data.
      setMessages((prev) => [...prev, { role: 'ai', text: answerLocally(question), source: 'local' }]);
      setIsLoading(false);
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: GEMINI_TEXT_MODEL,
        contents: question,
        config: {
          systemInstruction: `You are the built-in financial assistant of FinEdge Pro, an accounting app for an SME in Pakistan (currency PKR).
Answer concisely (under 120 words), always grounding your answer in this live snapshot of the user's books:

${buildFinancialSnapshot(transactions, invoices)}

If the question is a general accounting/tax question, answer it briefly and relate it to the data where possible.`,
        },
      });
      setMessages((prev) => [
        ...prev,
        { role: 'ai', text: response.text || 'I could not generate an answer for that.', source: 'gemini' },
      ]);
    } catch (e) {
      console.error(e);
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: `Gemini request failed, so here is the local answer instead:\n\n${answerLocally(question)}`,
          source: 'local',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleVoice = async () => {
    setVoiceError(null);
    if (isListening) {
      liveService.stopSession();
      setIsListening(false);
      return;
    }
    try {
      setIsListening(true);
      await liveService.startSession((transcription) => {
        setMessages((prev) => [...prev, { role: 'ai', text: transcription, source: 'gemini' }]);
      });
    } catch (e) {
      console.error(e);
      setIsListening(false);
      setVoiceError('Could not start the live session. Check microphone permissions and your API key.');
    }
  };

  return (
    <div className="fixed bottom-8 right-8 z-50">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="w-16 h-16 bg-blue-600 rounded-full shadow-2xl flex items-center justify-center hover:bg-blue-700 transition-transform hover:scale-110 group"
          aria-label="Open AI assistant"
        >
          <svg className="w-8 h-8 text-white group-hover:animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
        </button>
      ) : (
        <div className="w-[400px] max-w-[calc(100vw-2rem)] h-[600px] max-h-[calc(100vh-4rem)] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-slide-up">
          {/* Header */}
          <div className="p-4 bg-slate-900 text-white flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${hasGeminiKey ? 'bg-emerald-400' : 'bg-blue-400'} animate-pulse`}></div>
              <span className="font-bold">FinEdge Assistant</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {hasGeminiKey ? 'Gemini' : 'Local mode'}
              </span>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:text-slate-400" aria-label="Close assistant">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-slate-100 bg-slate-50 text-xs font-bold uppercase tracking-wider">
            <button
              onClick={() => setMode('chat')}
              className={`flex-1 py-3 transition-colors ${mode === 'chat' ? 'text-blue-600 border-b-2 border-blue-600 bg-white' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Chat
            </button>
            <button
              onClick={() => hasGeminiKey && setMode('voice')}
              disabled={!hasGeminiKey}
              title={hasGeminiKey ? 'Voice conversation (Gemini Live)' : 'Requires VITE_GEMINI_API_KEY'}
              className={`flex-1 py-3 transition-colors ${mode === 'voice' ? 'text-blue-600 border-b-2 border-blue-600 bg-white' : hasGeminiKey ? 'text-slate-400 hover:text-slate-600' : 'text-slate-300 cursor-not-allowed'}`}
            >
              Voice {!hasGeminiKey && '🔒'}
            </button>
          </div>

          {/* Content */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 slim-scroll">
            {mode === 'chat' && (
              <>
                {messages.length === 0 && (
                  <div className="text-center py-8 text-slate-400 space-y-6">
                    <p className="text-sm">
                      Ask me anything about your books —<br />
                      I answer from your <span className="font-semibold text-slate-600">live data</span>
                      {hasGeminiKey ? ' via Gemini.' : ' (offline mode).'}
                    </p>
                    <div className="flex flex-wrap justify-center gap-2 px-2">
                      {ASSISTANT_SUGGESTIONS.map((s) => (
                        <button
                          key={s}
                          onClick={() => handleSend(s)}
                          className="text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-100 rounded-full px-3 py-1.5 transition-colors"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-3 rounded-2xl text-sm whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-white shadow-sm border border-slate-200 rounded-bl-none text-slate-700'
                    }`}>
                      {m.text}
                      {m.role === 'ai' && (
                        <div className={`mt-1 text-[10px] font-semibold uppercase tracking-wide ${m.source === 'gemini' ? 'text-indigo-400' : 'text-slate-300'}`}>
                          {m.source === 'gemini' ? 'Gemini' : 'Local engine'}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {isLoading && <div className="text-slate-400 text-xs italic">Thinking…</div>}
              </>
            )}

            {mode === 'voice' && (
              <div className="flex flex-col items-center justify-center h-full space-y-6">
                <div className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-500 ${isListening ? 'bg-red-500 scale-110 shadow-red-200 shadow-2xl' : 'bg-blue-600 shadow-blue-200 shadow-xl'}`}>
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                </div>
                <p className="text-slate-500 font-medium text-center">
                  {isListening ? 'Listening… speak your financial command' : 'Start a live voice conversation'}
                </p>
                {voiceError && <p className="text-xs text-red-500 text-center px-6">{voiceError}</p>}
                <button
                  onClick={toggleVoice}
                  className={`px-8 py-3 rounded-full text-white font-bold transition-colors ${isListening ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}`}
                >
                  {isListening ? 'Stop Session' : 'Connect to Live AI'}
                </button>
              </div>
            )}
          </div>

          {/* Input */}
          {mode === 'chat' && (
            <div className="p-4 bg-white border-t border-slate-100">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask about balance, invoices, expenses…"
                  className="flex-1 bg-slate-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={isLoading || !input.trim()}
                  className="bg-blue-600 text-white w-12 h-12 rounded-xl flex items-center justify-center hover:bg-blue-700 disabled:opacity-50"
                  aria-label="Send message"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
