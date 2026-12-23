import React, { useEffect, useRef, useState } from 'react';
import { MessageSquareText, RotateCcw, Send } from 'lucide-react';
import { COACH_SUGGESTIONS, getCoachResponse } from '../data/coachData';
import { createId } from '../utils/format';

interface ChatMessage {
  id: string;
  sender: 'user' | 'coach';
  paragraphs: string[];
  timestamp: string;
}

const initialMessages = (): ChatMessage[] => [
  {
    id: 'welcome',
    sender: 'coach',
    paragraphs: [
      'Hi! I am your Demo Financial Coach. Ask me how to split pocket money, what a SIP is, or how students can build strong saving habits.',
      'Tap any suggested question below to explore prewritten educational answers.',
    ],
    timestamp: new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  },
];

export const Coach: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const now = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: ChatMessage = {
      id: createId('msg'),
      sender: 'user',
      paragraphs: [clean],
      timestamp: now,
    };
    const coachMsg: ChatMessage = {
      id: createId('msg'),
      sender: 'coach',
      paragraphs: getCoachResponse(clean),
      timestamp: now,
    };

    setMessages((prev) => [...prev, userMsg, coachMsg]);
    setInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="space-y-4 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#F8FAFC]">
            Financial Coach
          </h1>
          <p className="text-xs sm:text-sm text-amber-300/90 mt-0.5">
            Demo Financial Coach - AI provider not connected.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMessages(initialMessages())}
          className="self-start sm:self-auto min-h-[40px] px-3.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-xs font-medium text-[#CBD5E1] inline-flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Clear Chat
        </button>
      </div>

      {/* Suggested Questions */}
      <div className="flex flex-wrap gap-2">
        {COACH_SUGGESTIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => sendMessage(item.question)}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-[#38BDF8]/15 border border-white/[0.1] hover:border-[#38BDF8]/35 text-xs font-medium text-[#CBD5E1] hover:text-[#F8FAFC] transition-colors text-left"
          >
            {item.question}
          </button>
        ))}
      </div>

      {/* Chat Area */}
      <div className="glass-card flex flex-col h-[460px] sm:h-[520px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3 space-y-2 text-sm leading-relaxed ${
                    isUser
                      ? 'bg-[#38BDF8] text-[#071426] font-medium'
                      : 'bg-white/[0.07] border border-white/[0.1] text-[#E2E8F0]'
                  }`}
                >
                  {!isUser && (
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#2DD4BF]">
                      <MessageSquareText className="w-3.5 h-3.5" />
                      <span>Demo Coach</span>
                    </div>
                  )}
                  {msg.paragraphs.map((p, i) => (
                    <p key={i} className="whitespace-pre-line">
                      {p}
                    </p>
                  ))}
                  <p
                    className={`text-[10px] ${
                      isUser ? 'text-[#071426]/65 text-right' : 'text-[#94A3B8]'
                    }`}
                  >
                    {msg.timestamp}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-3 sm:p-4 border-t border-white/[0.1] flex items-center gap-2.5 bg-[#071426]/60"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a finance question..."
            className="flex-1 min-h-[44px] px-4 glass-input text-sm"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="min-h-[44px] min-w-[44px] px-4 rounded-xl bg-[#38BDF8] hover:bg-[#5ccbfa] text-[#071426] text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default Coach;
