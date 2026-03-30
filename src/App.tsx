import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Image as ImageIcon, 
  Type, 
  Sparkles, 
  History, 
  Settings, 
  Copy, 
  Check, 
  Download, 
  Trash2,
  Cpu,
  Zap,
  Info,
  AlertCircle,
  Loader2,
  ChevronRight,
  Maximize2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  model?: string;
}

interface GeneratedImage {
  id: string;
  prompt: string;
  url: string;
  timestamp: Date;
  model: string;
}

const TEXT_MODELS = [
  { id: 'openai/gpt-4o', name: 'GPT-4o', provider: 'OpenAI' },
  { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'Anthropic' },
  { id: 'google/gemini-pro-1.5', name: 'Gemini Pro 1.5', provider: 'Google' },
  { id: 'meta-llama/llama-3-70b-instruct', name: 'Llama 3 70B', provider: 'Meta' },
  { id: 'mistralai/mistral-large', name: 'Mistral Large', provider: 'Mistral' },
];

const IMAGE_MODELS = [
  { id: 'stabilityai/stable-diffusion-xl', name: 'Stable Diffusion XL', provider: 'Stability' },
  { id: 'google/imagen-3', name: 'Imagen 3', provider: 'Google' },
  { id: 'openai/dall-e-3', name: 'DALL-E 3', provider: 'OpenAI' },
];

// --- Components ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'text' | 'image'>('text');
  const [textPrompt, setTextPrompt] = useState('');
  const [imagePrompt, setImagePrompt] = useState('');
  const [selectedTextModel, setSelectedTextModel] = useState(TEXT_MODELS[0].id);
  const [selectedImageModel, setSelectedImageModel] = useState(IMAGE_MODELS[0].id);
  const [isGenerating, setIsGenerating] = useState(false);
  const [textHistory, setTextHistory] = useState<Message[]>([]);
  const [imageHistory, setImageHistory] = useState<GeneratedImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showRightSidebar, setShowRightSidebar] = useState(true);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [textHistory]);

  const handleGenerateText = async () => {
    if (!textPrompt.trim() || isGenerating) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: textPrompt,
      timestamp: new Date(),
    };

    setTextHistory(prev => [...prev, userMessage]);
    setTextPrompt('');
    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch('/api/generate-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: textPrompt, model: selectedTextModel }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || 'Failed to generate text');

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.choices[0].message.content,
        timestamp: new Date(),
        model: selectedTextModel,
      };

      setTextHistory(prev => [...prev, assistantMessage]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!imagePrompt.trim() || isGenerating) return;

    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: imagePrompt, model: selectedImageModel }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || 'Failed to generate image');

      let imageUrl = '';
      const content = data.choices[0].message.content;
      
      const urlMatch = content.match(/https?:\/\/[^\s)]+/);
      if (urlMatch) {
        imageUrl = urlMatch[0];
      } else if (content.includes('data:image')) {
        const base64Match = content.match(/data:image\/[a-zA-Z]+;base64,[^\s)]+/);
        if (base64Match) imageUrl = base64Match[0];
      }

      if (!imageUrl) {
        imageUrl = data.choices[0].message.content;
      }

      const newImage: GeneratedImage = {
        id: Date.now().toString(),
        prompt: imagePrompt,
        url: imageUrl,
        timestamp: new Date(),
        model: selectedImageModel,
      };

      setImageHistory(prev => [newImage, ...prev]);
      setImagePrompt('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearHistory = () => {
    if (activeTab === 'text') setTextHistory([]);
    else setImageHistory([]);
  };

  return (
    <div className="flex h-screen bg-[#050505] text-[#E0E0E0] font-sans overflow-hidden">
      {/* Left Navigation Sidebar */}
      <aside className="w-20 border-r border-[#1A1A1A] flex flex-col items-center py-8 bg-[#0A0A0A] z-20">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center mb-12 shadow-[0_0_20px_rgba(79,70,229,0.3)]">
          <Sparkles size={20} className="text-white" />
        </div>

        <nav className="flex-1 flex flex-col gap-6">
          <button 
            onClick={() => setActiveTab('text')}
            className={`p-3 rounded-xl transition-all relative group ${activeTab === 'text' ? 'bg-[#1A1A1A] text-indigo-400' : 'text-[#444] hover:text-[#888]'}`}
          >
            <Type size={24} />
            <span className="absolute left-full ml-4 px-2 py-1 bg-[#1A1A1A] text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">Text Generation</span>
            {activeTab === 'text' && <motion.div layoutId="nav-indicator" className="absolute -right-[1px] top-1/4 bottom-1/4 w-[2px] bg-indigo-500" />}
          </button>
          <button 
            onClick={() => setActiveTab('image')}
            className={`p-3 rounded-xl transition-all relative group ${activeTab === 'image' ? 'bg-[#1A1A1A] text-indigo-400' : 'text-[#444] hover:text-[#888]'}`}
          >
            <ImageIcon size={24} />
            <span className="absolute left-full ml-4 px-2 py-1 bg-[#1A1A1A] text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">Image Generation</span>
            {activeTab === 'image' && <motion.div layoutId="nav-indicator" className="absolute -right-[1px] top-1/4 bottom-1/4 w-[2px] bg-indigo-500" />}
          </button>
          <button className="p-3 rounded-xl text-[#444] hover:text-[#888] transition-all relative group">
            <History size={24} />
            <span className="absolute left-full ml-4 px-2 py-1 bg-[#1A1A1A] text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">History</span>
          </button>
        </nav>

        <div className="mt-auto flex flex-col gap-6">
          <button className="p-3 rounded-xl text-[#444] hover:text-[#888] transition-all">
            <Settings size={24} />
          </button>
          <div className="w-8 h-8 rounded-full bg-[#1A1A1A] border border-[#262626] flex items-center justify-center overflow-hidden">
            <img src="https://picsum.photos/seed/user/100/100" alt="User" className="w-full h-full object-cover opacity-50" referrerPolicy="no-referrer" />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col bg-[#050505] relative">
        {/* Top Header */}
        <header className="h-16 border-b border-[#1A1A1A] flex items-center justify-between px-8 bg-[#0A0A0A]/50 backdrop-blur-xl z-10">
          <div className="flex items-center gap-6">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">
              {activeTab === 'text' ? 'Neural Chat' : 'Visual Synthesis'}
            </h2>
            <div className="flex items-center gap-3 bg-[#111] border border-[#1A1A1A] rounded-full px-4 py-1.5">
              <span className="text-[10px] text-[#444] font-mono">MODEL:</span>
              <select 
                value={activeTab === 'text' ? selectedTextModel : selectedImageModel}
                onChange={(e) => activeTab === 'text' ? setSelectedTextModel(e.target.value) : setSelectedImageModel(e.target.value)}
                className="bg-transparent border-none text-[11px] font-bold text-indigo-400 focus:ring-0 cursor-pointer p-0"
              >
                {(activeTab === 'text' ? TEXT_MODELS : IMAGE_MODELS).map(m => (
                  <option key={m.id} value={m.id} className="bg-[#0A0A0A] text-white">
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 bg-[#111] border border-[#1A1A1A] rounded-lg">
              <Zap size={12} className="text-amber-500" />
              <span className="text-[10px] font-mono text-[#888]">LATENCY: <span className="text-white">124ms</span></span>
            </div>
            <button 
              onClick={() => setShowRightSidebar(!showRightSidebar)}
              className={`p-2 rounded-lg transition-colors ${showRightSidebar ? 'text-indigo-400 bg-indigo-500/10' : 'text-[#444] hover:text-[#888]'}`}
            >
              <Maximize2 size={18} />
            </button>
          </div>
        </header>

        {/* Workspace */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {activeTab === 'text' ? (
            <>
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth">
                {textHistory.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto text-center space-y-8">
                    <div className="w-20 h-20 bg-[#0A0A0A] border border-[#1A1A1A] rounded-3xl flex items-center justify-center shadow-2xl">
                      <Sparkles size={40} strokeWidth={1} className="text-indigo-500/50" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-serif italic text-white">How can I assist you today?</h3>
                      <p className="text-sm text-[#666] leading-relaxed">
                        Access the world's most powerful AI models through a unified interface. 
                        Generate code, write content, or solve complex problems.
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 w-full">
                      {[
                        "Explain quantum computing in simple terms",
                        "Write a React hook for local storage",
                        "Draft a professional email to a client",
                        "Generate a travel itinerary for Tokyo"
                      ].map(suggestion => (
                        <button 
                          key={suggestion}
                          onClick={() => setTextPrompt(suggestion)}
                          className="p-4 bg-[#0A0A0A] border border-[#1A1A1A] rounded-2xl text-left text-xs text-[#888] hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all group"
                        >
                          <span className="group-hover:text-white transition-colors">{suggestion}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="max-w-4xl mx-auto space-y-8">
                    {textHistory.map((msg) => (
                      <motion.div 
                        key={msg.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`group flex gap-6 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                      >
                        <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center border ${
                          msg.role === 'user' 
                            ? 'bg-indigo-600 border-indigo-500' 
                            : 'bg-[#0A0A0A] border-[#1A1A1A]'
                        }`}>
                          {msg.role === 'user' ? <img src="https://picsum.photos/seed/user/100/100" className="w-full h-full object-cover rounded-xl opacity-80" referrerPolicy="no-referrer" /> : <Cpu size={20} className="text-indigo-500" />}
                        </div>
                        <div className={`flex-1 space-y-2 ${msg.role === 'user' ? 'text-right' : ''}`}>
                          <div className={`flex items-center gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                            <span className="text-[10px] uppercase font-mono tracking-widest text-[#444]">
                              {msg.role === 'user' ? 'Authorized User' : msg.model}
                            </span>
                            <button 
                              onClick={() => copyToClipboard(msg.content, msg.id)}
                              className="opacity-0 group-hover:opacity-100 p-1 text-[#444] hover:text-white transition-all"
                            >
                              {copiedId === msg.id ? <Check size={12} /> : <Copy size={12} />}
                            </button>
                          </div>
                          <div className={`inline-block text-sm leading-relaxed p-5 rounded-2xl ${
                            msg.role === 'user' 
                              ? 'bg-[#111] border border-[#1A1A1A] text-white rounded-tr-none' 
                              : 'bg-[#0A0A0A] border border-[#1A1A1A] text-[#CCC] rounded-tl-none'
                          }`}>
                            {msg.content}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
                {isGenerating && (
                  <div className="max-w-4xl mx-auto flex gap-6">
                    <div className="w-10 h-10 rounded-xl bg-[#0A0A0A] border border-[#1A1A1A] flex items-center justify-center">
                      <Loader2 size={20} className="animate-spin text-indigo-500" />
                    </div>
                    <div className="flex-1 pt-2">
                      <div className="flex gap-1">
                        <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                        <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                        <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-8 bg-gradient-to-t from-[#050505] to-transparent">
                <div className="max-w-4xl mx-auto relative group">
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl blur opacity-20 group-focus-within:opacity-40 transition-opacity" />
                  <div className="relative bg-[#0A0A0A] border border-[#1A1A1A] rounded-3xl p-2 flex items-end gap-2">
                    <textarea 
                      value={textPrompt}
                      onChange={(e) => setTextPrompt(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleGenerateText())}
                      placeholder="Message AI Hub..."
                      className="flex-1 bg-transparent border-none text-sm focus:ring-0 p-4 min-h-[56px] max-h-48 resize-none"
                    />
                    <button 
                      onClick={handleGenerateText}
                      disabled={!textPrompt.trim() || isGenerating}
                      className="p-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-500 disabled:opacity-30 transition-all m-1 shadow-lg"
                    >
                      <Send size={20} />
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 overflow-y-auto p-8">
              <div className="max-w-6xl mx-auto space-y-12">
                {/* Image Input Header */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif italic text-2xl">Visual Studio</h3>
                    <div className="flex items-center gap-2 text-[10px] uppercase font-mono text-[#444]">
                      <Info size={12} />
                      <span>High-fidelity synthesis enabled</span>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-1 relative group">
                      <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl blur opacity-10 group-focus-within:opacity-30 transition-opacity" />
                      <input 
                        type="text"
                        value={imagePrompt}
                        onChange={(e) => setImagePrompt(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleGenerateImage()}
                        placeholder="Describe your vision..."
                        className="relative w-full bg-[#0A0A0A] border border-[#1A1A1A] rounded-2xl p-5 text-sm focus:ring-0 focus:border-indigo-500 transition-all"
                      />
                    </div>
                    <button 
                      onClick={handleGenerateImage}
                      disabled={!imagePrompt.trim() || isGenerating}
                      className="px-8 bg-indigo-600 text-white rounded-2xl font-bold uppercase tracking-[0.2em] text-[10px] hover:bg-indigo-500 disabled:opacity-30 transition-all flex items-center gap-3 shadow-xl"
                    >
                      {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                      {isGenerating ? 'Synthesizing' : 'Generate'}
                    </button>
                  </div>
                </div>

                {/* Image Grid */}
                {imageHistory.length === 0 ? (
                  <div className="aspect-[21/9] border border-[#1A1A1A] border-dashed rounded-3xl flex flex-col items-center justify-center text-center p-12 space-y-4 opacity-20">
                    <ImageIcon size={64} strokeWidth={1} />
                    <p className="text-sm font-serif italic">Your visual creations will appear here.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {imageHistory.map((img) => (
                      <motion.div 
                        key={img.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="group relative bg-[#0A0A0A] border border-[#1A1A1A] rounded-3xl overflow-hidden shadow-2xl"
                      >
                        <div className="aspect-square relative overflow-hidden">
                          <img 
                            src={img.url} 
                            alt={img.prompt}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-6 space-y-4">
                            <p className="text-xs text-white/80 line-clamp-2 italic">"{img.prompt}"</p>
                            <div className="flex gap-2">
                              <button className="flex-1 py-2 bg-white/10 hover:bg-white/20 rounded-xl backdrop-blur-md text-[10px] font-bold uppercase tracking-widest transition-all">
                                View Full
                              </button>
                              <a href={img.url} download className="p-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-all">
                                <Download size={16} />
                              </a>
                            </div>
                          </div>
                        </div>
                        <div className="p-4 flex items-center justify-between border-t border-[#1A1A1A]">
                          <span className="text-[9px] uppercase font-mono text-[#444]">{img.model}</span>
                          <div className="flex gap-1">
                            <div className="w-1 h-1 bg-indigo-500 rounded-full" />
                            <div className="w-1 h-1 bg-[#222] rounded-full" />
                            <div className="w-1 h-1 bg-[#222] rounded-full" />
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Right Sidebar: Stats & History */}
      <AnimatePresence>
        {showRightSidebar && (
          <motion.aside 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="border-l border-[#1A1A1A] bg-[#0A0A0A] flex flex-col overflow-hidden z-20"
          >
            <div className="p-6 border-b border-[#1A1A1A] flex items-center justify-between">
              <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#666]">Analytics</h3>
              <button onClick={() => setShowRightSidebar(false)} className="text-[#444] hover:text-white">
                <ChevronRight size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Stats Widgets */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-[#111] border border-[#1A1A1A] rounded-2xl space-y-1">
                  <span className="text-[9px] uppercase font-mono text-[#444]">Tokens</span>
                  <p className="text-xl font-bold text-white">12.4k</p>
                </div>
                <div className="p-4 bg-[#111] border border-[#1A1A1A] rounded-2xl space-y-1">
                  <span className="text-[9px] uppercase font-mono text-[#444]">Uptime</span>
                  <p className="text-xl font-bold text-emerald-500">99.9%</p>
                </div>
              </div>

              {/* Usage Chart Mockup */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#444]">Activity</span>
                  <span className="text-[9px] text-indigo-400">Last 24h</span>
                </div>
                <div className="h-24 flex items-end gap-1 px-2">
                  {[40, 70, 45, 90, 65, 80, 30, 50, 85, 60, 75, 40].map((h, i) => (
                    <motion.div 
                      key={i}
                      initial={{ height: 0 }}
                      animate={{ height: `${h}%` }}
                      className="flex-1 bg-indigo-500/20 border-t border-indigo-500/40 rounded-t-sm"
                    />
                  ))}
                </div>
              </div>

              {/* Recent Generations */}
              <div className="space-y-4">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#444]">Recent Logs</span>
                <div className="space-y-3">
                  {(activeTab === 'text' ? textHistory : imageHistory).slice(0, 5).map((item: any) => (
                    <div key={item.id} className="flex items-start gap-3 group cursor-pointer">
                      <div className="w-8 h-8 rounded-lg bg-[#111] border border-[#1A1A1A] flex items-center justify-center flex-shrink-0 group-hover:border-indigo-500/30 transition-colors">
                        {activeTab === 'text' ? <Type size={14} className="text-[#444]" /> : <ImageIcon size={14} className="text-[#444]" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] text-[#888] truncate group-hover:text-white transition-colors">
                          {activeTab === 'text' ? item.content : item.prompt}
                        </p>
                        <span className="text-[9px] font-mono text-[#333]">{item.timestamp.toLocaleTimeString()}</span>
                      </div>
                    </div>
                  ))}
                  {(activeTab === 'text' ? textHistory : imageHistory).length === 0 && (
                    <p className="text-[10px] text-[#333] italic">No recent activity detected.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Credits */}
            <div className="p-6 border-t border-[#1A1A1A] bg-[#080808]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-[#444]">API QUOTA</span>
                <span className="text-[10px] font-mono text-white">84%</span>
              </div>
              <div className="h-1 bg-[#111] rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '84%' }}
                  className="h-full bg-indigo-600"
                />
              </div>
              <p className="text-[9px] text-[#333] mt-4 leading-relaxed">
                OpenRouter AI Hub v1.0.4<br />
                Secure End-to-End Encryption Enabled
              </p>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Error Toast */}
      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 50, x: '-50%' }}
            className="absolute bottom-12 left-1/2 bg-red-950 border border-red-500/50 text-red-200 px-6 py-4 rounded-2xl flex items-center gap-4 shadow-2xl backdrop-blur-xl z-50 min-w-[320px]"
          >
            <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
              <AlertCircle size={20} className="text-red-500" />
            </div>
            <div className="flex-1">
              <p className="text-[10px] font-bold uppercase tracking-widest text-red-500">System Error</p>
              <p className="text-xs opacity-80">{error}</p>
            </div>
            <button onClick={() => setError(null)} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
              <Trash2 size={16} className="opacity-50" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
