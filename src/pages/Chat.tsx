import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Send, Bot, User, ShieldCheck, Info } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { askWithYou } from '../lib/gemini';
import { cn } from '../lib/utils';

interface Message {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export default function Chat() {
  const { profile } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const isTamil = profile?.language === 'ta';

  useEffect(() => {
    // Initial greeting
    const greeting = isTamil 
      ? "வணக்கம்! நான் உங்கள் 'WITH YOU' பாதுகாப்பு உதவியாளர். நான் உங்களுக்கு எவ்வாறு உதவ முடியும்?"
      : "Hello! I am 'WITH YOU', your personal safety assistant. How can I help you today?";
    
    setMessages([{ role: 'model', parts: [{ text: greeting }] }]);
  }, [isTamil]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: Message = { role: 'user', parts: [{ text: input }] };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const history = messages.map(m => ({ role: m.role, parts: m.parts }));
    const response = await askWithYou(input, history);

    setMessages(prev => [...prev, { role: 'model', parts: [{ text: response }] }]);
    setIsTyping(false);
  };

  return (
    <div className="h-full flex flex-col bg-slate-950">
      {/* Chat header */}
      <div className="px-6 py-4 border-b border-slate-900 bg-slate-950/50 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <Bot size={24} />
          </div>
          <div>
            <h2 className="text-sm font-black italic tracking-tighter text-white uppercase">WITHYOU AI</h2>
            <div className="flex items-center gap-1.5">
               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
               <span className="text-[10px] font-mono text-emerald-500/70 uppercase">Online Assistant</span>
            </div>
          </div>
        </div>
        <button className="text-slate-500 hover:text-cyan-400 transition-colors">
          <Info size={18} />
        </button>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-6 py-6 space-y-6 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-[length:200px] bg-opacity-[0.03]"
      >
        <div className="glass-dark p-4 rounded-2xl border border-cyan-500/10 flex gap-4 items-start mb-8">
           <ShieldCheck className="text-cyan-500 shrink-0" size={20} />
           <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
             {isTamil 
               ? "எல்லா விவாதங்களும் தனிப்பட்டவை மற்றும் AES-256 உடன் குறியாக்கம் செய்யப்பட்டுள்ளன. நீங்கள் எப்போது வேண்டுமானாலும் சட்ட உதவி அல்லது பாதுகாப்பு ஆலோசனைகளை கேட்கலாம்."
               : "All discussions are private and encrypted with AES-256. Ask for legal help, safety navigation, or immediate advice."}
           </p>
        </div>

        {messages.map((msg, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={cn(
              "flex items-start gap-3",
              msg.role === 'user' ? "flex-row-reverse" : "flex-row"
            )}
          >
            <div className={cn(
              "w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border",
              msg.role === 'user' ? "bg-slate-800 border-slate-700" : "bg-cyan-950 border-cyan-800 text-cyan-400"
            )}>
              {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>
            <div className={cn(
              "px-4 py-3 rounded-3xl max-w-[85%] text-sm leading-relaxed font-medium",
              msg.role === 'user' 
                ? "bg-cyan-600 text-white rounded-tr-sm" 
                : "bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-sm"
            )}>
              {msg.parts[0].text}
            </div>
          </motion.div>
        ))}

        {isTyping && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-cyan-950 border border-cyan-800 text-cyan-400 flex items-center justify-center shrink-0">
               <Bot size={16} />
            </div>
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-3xl rounded-tl-sm flex gap-1.5">
               <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
               <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
               <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce" />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-6 bg-slate-950/80 backdrop-blur-md border-t border-slate-900">
        <div className="flex gap-3 max-w-4xl mx-auto">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder={isTamil ? "செய்தியை தட்டச்சு செய்க..." : "Ask WITHYOU anything..."}
            className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:border-cyan-500 transition-all font-medium text-slate-200"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="w-14 h-14 bg-cyan-500 text-slate-950 rounded-2xl flex items-center justify-center hover:bg-cyan-400 transition-all active:scale-[0.9] disabled:opacity-50 shadow-lg shadow-cyan-950/20"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
