
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, GenerateContentResponse } from '@google/genai';
import { liveService } from '../services/liveService';

export const AIAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<'chat' | 'voice' | 'image' | 'video'>('chat');
  const [messages, setMessages] = useState<{role: 'user' | 'ai', text: string}[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  // Image Generation States
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [imageSize, setImageSize] = useState('1K');
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);

  const aiRef = useRef<any>(null);

  useEffect(() => {
    // Initialize AI client only when needed for standard tasks
    if (!aiRef.current) {
        aiRef.current = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    }
  }, []);

  const handleSendMessage = async () => {
    if (!input.trim()) return;
    
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: userMsg,
        config: {
            systemInstruction: "You are a senior financial analyst and accounting expert for FinEdge Pro. Provide concise, expert advice on cash flow, tax, and accounting. If the query is complex, use your thinking budget.",
            thinkingConfig: { thinkingBudget: 32768 }
        }
      });
      
      setMessages(prev => [...prev, { role: 'ai', text: response.text || 'Sorry, I encountered an error.' }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'ai', text: 'Error connecting to Gemini API.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!input.trim()) return;
    setIsLoading(true);
    setGeneratedImageUrl(null);

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-image-preview',
            contents: { parts: [{ text: `A professional financial infographic about: ${input}` }] },
            config: {
                imageConfig: {
                    aspectRatio: aspectRatio as any,
                    imageSize: imageSize as any
                }
            }
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                setGeneratedImageUrl(`data:image/png;base64,${part.inlineData.data}`);
                break;
            }
        }
    } catch (error) {
        console.error("Image generation failed", error);
    } finally {
        setIsLoading(false);
    }
  };

  const toggleVoice = async () => {
    if (!isListening) {
      setIsListening(true);
      await liveService.startSession((transcription) => {
        setMessages(prev => [...prev, { role: 'ai', text: `Voice response active... ${transcription}` }]);
      });
    } else {
      liveService.stopSession();
      setIsListening(false);
    }
  };

  return (
    <div className="fixed bottom-8 right-8 z-50">
      {!isOpen ? (
        <button 
          onClick={() => setIsOpen(true)}
          className="w-16 h-16 bg-blue-600 rounded-full shadow-2xl flex items-center justify-center hover:bg-blue-700 transition-transform hover:scale-110 group"
        >
          <svg className="w-8 h-8 text-white group-hover:animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
        </button>
      ) : (
        <div className="w-[400px] h-[600px] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-300">
          {/* Header */}
          <div className="p-4 bg-slate-900 text-white flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></div>
              <span className="font-bold">FinEdge AI Assistant</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:text-slate-400">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-slate-100 bg-slate-50 text-xs font-bold uppercase tracking-wider">
            {(['chat', 'voice', 'image', 'video'] as const).map(t => (
              <button 
                key={t}
                onClick={() => setMode(t)}
                className={`flex-1 py-3 transition-colors ${mode === t ? 'text-blue-600 border-b-2 border-blue-600 bg-white' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
            {mode === 'chat' && (
              <>
                {messages.length === 0 && (
                  <div className="text-center py-12 text-slate-400">
                    <p>Ask me anything about your finances,</p>
                    <p>tax calculations, or cash flow.</p>
                  </div>
                )}
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${m.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white shadow-sm border border-slate-200 rounded-bl-none text-slate-700'}`}>
                      {m.text}
                    </div>
                  </div>
                ))}
                {isLoading && <div className="text-slate-400 text-xs italic">Thinking...</div>}
              </>
            )}

            {mode === 'image' && (
              <div className="space-y-4">
                <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <p className="text-xs font-bold text-slate-500 uppercase">Image Settings</p>
                  <div className="flex gap-2">
                    <select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value)} className="flex-1 text-sm border p-2 rounded-lg bg-slate-50">
                      <option>1:1</option><option>16:9</option><option>9:16</option><option>4:3</option>
                    </select>
                    <select value={imageSize} onChange={(e) => setImageSize(e.target.value)} className="flex-1 text-sm border p-2 rounded-lg bg-slate-50">
                        <option>1K</option><option>2K</option><option>4K</option>
                    </select>
                  </div>
                </div>
                {generatedImageUrl && (
                    <img src={generatedImageUrl} alt="Generated" className="rounded-2xl w-full shadow-lg border border-slate-200" />
                )}
              </div>
            )}

            {mode === 'voice' && (
                <div className="flex flex-col items-center justify-center h-full space-y-6">
                    <div className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-500 ${isListening ? 'bg-red-500 scale-110 shadow-red-200 shadow-2xl' : 'bg-blue-600 shadow-blue-200 shadow-xl'}`}>
                        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                    </div>
                    <p className="text-slate-500 font-medium">{isListening ? 'Listening for financial commands...' : 'Start voice conversation'}</p>
                    <button 
                        onClick={toggleVoice}
                        className={`px-8 py-3 rounded-full text-white font-bold transition-colors ${isListening ? 'bg-red-600' : 'bg-blue-600 hover:bg-blue-700'}`}
                    >
                        {isListening ? 'Stop' : 'Connect to Live AI'}
                    </button>
                </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-slate-100">
            <div className="flex gap-2">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (mode === 'image' ? handleGenerateImage() : handleSendMessage())}
                placeholder={mode === 'image' ? "Describe the report visual..." : "Type a command or question..."}
                className="flex-1 bg-slate-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button 
                onClick={mode === 'image' ? handleGenerateImage : handleSendMessage}
                disabled={isLoading}
                className="bg-blue-600 text-white w-12 h-12 rounded-xl flex items-center justify-center hover:bg-blue-700 disabled:opacity-50"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
