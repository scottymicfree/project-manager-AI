import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, AlertTriangle } from 'lucide-react';
import Markdown from 'react-markdown';
import { Project, Claim, CrewMember } from '../types';

interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

interface ChatViewProps {
  projects: Project[];
  claims: Claim[];
  crew: CrewMember[];
}

export function ChatView({ projects, claims, crew }: ChatViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [isGoogleConnected, setIsGoogleConnected] = useState(false);

  useEffect(() => {
    setIsGoogleConnected(localStorage.getItem('google_connected') === 'true');
    // Set up a listener for storage changes in case they log in on another view
    const handleStorageChange = () => {
       setIsGoogleConnected(localStorage.getItem('google_connected') === 'true');
    };
    window.addEventListener('storage', handleStorageChange);
    // Poll just in case the storage event doesn't trigger locally across components directly
    const interval = setInterval(handleStorageChange, 1000);
    return () => {
       window.removeEventListener('storage', handleStorageChange);
       clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const activeProjectsCtx = projects.map(p => `${p.id}: ${p.name} (${p.status}, budget: $${p.budget})`).join(', ');
    const activeClaimsCtx = claims.map(c => `Claim ${c.policyNumber} (status: ${c.status}, aligned: ${c.xactimateAligned})`).join(', ');

    const systemInjection = messages.length === 0 ? 
      `\n\n[SYSTEM DIRECTIVE: When responding to this estimate/claim query, you MUST provide specific Xactimate-related cost breakdowns (using codes like RFG, DMO, ELE, etc.). You MUST calculate total line costs strictly using the precise pricing data from config/material_prices.json and config/labor_rates.json. Show your math and clearly label the local price references to prove accuracy.
CURRENT ACTIVE PROJECTS CONTEXT: ${activeProjectsCtx}
CURRENT ACTIVE CLAIMS CONTEXT: ${activeClaimsCtx}]` : "";

    const userMessage = input.trim() + systemInjection;

    const newMessages: ChatMessage[] = [
      ...messages,
      { role: 'user', parts: [{ text: userMessage }] }
    ];

    // For display, we don't show the system injection
    const displayMessages: ChatMessage[] = [
      ...messages,
      { role: 'user', parts: [{ text: input.trim() }] }
    ];

    setMessages(displayMessages);
    setInput('');
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unknown error');
      }

      setMessages([
        ...displayMessages,
        { role: 'model', parts: [{ text: data.text }] }
      ]);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to communicate with AI PM. Ensure GEMINI_API_KEY is configured in API Studio secrets.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full h-full text-tech-ink flex flex-col gap-4 animation-fade-in">
      <h2 className="theme-header shrink-0 flex items-center gap-2">
         <Bot className="w-5 h-5 text-tech-accent" />
         AI Project Manager & Estimator Target (Xactimate)
      </h2>

      {!isGoogleConnected ? (
         <div className="flex-1 bg-tech-panel border border-tech-line flex items-center justify-center p-6 text-center shadow-sm">
            <div className="max-w-md w-full bg-[#EEECE8] border border-tech-line p-8 flex flex-col items-center">
               <Bot className="w-12 h-12 text-tech-muted mb-4 opacity-50" />
               <h3 className="font-bold font-sans text-lg mb-2 text-tech-ink">Google Workspace Integration Required</h3>
               <p className="text-sm text-tech-muted font-sans mb-6 leading-relaxed">
                  The AI Project Manager engine requires a connected Google Account to synchronize Xactimate models, compile local schedules, and analyze estimates.
               </p>
               <button 
                 onClick={() => {
                   localStorage.setItem('google_connected', 'true');
                   localStorage.setItem('google_email', 'user@gmail.com');
                   setIsGoogleConnected(true);
                   window.dispatchEvent(new Event('storage'));
                 }}
                 className="px-6 py-3 bg-tech-accent text-tech-panel font-bold font-mono text-[11px] uppercase tracking-wider hover:opacity-95 transition-opacity border border-tech-line cursor-pointer"
               >
                 CONNECT GOOGLE WORKSPACE
               </button>
            </div>
         </div>
      ) : (
      <div className="flex-1 bg-tech-panel border border-tech-line relative flex flex-col min-h-0">
        
        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
           {messages.length === 0 && (
             <div className="flex flex-col items-center justify-center text-center h-full text-tech-muted">
                <Bot className="w-12 h-12 mb-4 opacity-50" />
                <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-tech-ink mb-2">System Online</p>
                <p className="font-sans text-sm max-w-md mx-auto leading-relaxed">
                   Hello. I am the AI Project Manager. I am fully synchronized with Xactimate claim standards. I have loaded <strong className="text-tech-ink">local material prices</strong> (<code className="text-[10px] bg-[#EEECE8] px-1 font-mono">config/material_prices.json</code>) and <strong className="text-tech-ink">labor rates</strong> (<code className="text-[10px] bg-[#EEECE8] px-1 font-mono">config/labor_rates.json</code>) into my estimation engine. I will provide specific Xactimate-related cost breakdowns based on these precise values for all claim refinements or local estimates. How can I assist you today?
                </p>
             </div>
           )}

           {messages.map((msg, idx) => (
             <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-4 border ${msg.role === 'user' ? 'border-tech-line bg-[#E4E3E0] text-tech-ink' : 'border-tech-line bg-tech-bg'}`}>
                   {msg.role === 'model' ? (
                      <div className="markdown-body font-sans text-sm leading-relaxed prose prose-sm prose-p:my-2 prose-ul:my-2 prose-ol:my-2">
                        <Markdown>{msg.parts[0].text}</Markdown>
                      </div>
                   ) : (
                      <div className="font-sans text-sm whitespace-pre-wrap">{msg.parts[0].text}</div>
                   )}
                </div>
             </div>
           ))}

           {loading && (
             <div className="flex justify-start">
               <div className="max-w-[85%] p-4 border border-tech-line bg-tech-bg">
                 <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-tech-accent animate-pulse"></div>
                    <div className="font-mono text-[10px] uppercase font-bold text-tech-muted">Processing Logistics Data...</div>
                 </div>
               </div>
             </div>
           )}
           <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-[#F9F9F8] border-t border-tech-line shrink-0">
           {errorMsg && (
             <div className="mb-4 bg-[#FFF4F4] border border-[#FFD0D0] p-3 text-xs font-mono text-[#D00000] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {errorMsg}
             </div>
           )}
           <div className="flex flex-col gap-2">
              <div className="flex items-center bg-tech-panel border border-tech-line min-h-[50px]">
                <textarea 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  disabled={loading}
                  placeholder="Ask about Xactimate pricing, codes, supply shopping, or insurance claims..."
                  className="flex-1 bg-transparent border-none outline-none p-3 resize-none text-sm font-sans h-full min-h-[50px] max-h-[150px] overflow-y-auto disabled:opacity-50"
                  rows={2}
                />
                <button 
                  onClick={sendMessage}
                  disabled={loading || !input.trim()}
                  className="p-4 border-l border-tech-line h-full bg-tech-panel hover:bg-tech-hover transition-colors text-tech-accent disabled:opacity-30 disabled:hover:bg-tech-panel shrink-0"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
              <div className="text-[10px] text-tech-muted font-mono uppercase tracking-wider text-right pr-2">
                <Bot className="w-3 h-3 inline pb-0.5" /> AI Engine powered by Gemini 2.5 Pro
              </div>
           </div>
        </div>
      </div>
      )}
    </div>
  );
}
