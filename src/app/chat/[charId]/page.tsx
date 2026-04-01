'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser, getCharacters, saveScene, exportChat } from '@/lib/auth';
import { sendMessage as sendToGroq } from '@/lib/groq';

export default function ChatPage({ params }: { params: { charId: string } }) {
  const router = useRouter();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [characters] = useState(getCharacters());
  const [darkMode, setDarkMode] = useState(false);
  const currentUser = getCurrentUser();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const char = characters.find((c) => c.id === params.charId);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !char) return;

    const userMsg = {
      id: Date.now(),
      content: input,
      isSent: true,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const history = messages.map(m => m.content);
      const reply = await sendToGroq(char, [...history, input]);

      const charMsg = {
        id: Date.now() + 1,
        content: reply,
        isSent: false,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, charMsg]);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setIsTyping(false);
      // Auto-save scene
      if (currentUser) {
        saveScene(currentUser.id, `scene_${params.charId}`, char.name, [...messages, userMsg]);
      }
    }
  };

  const handleExport = () => {
    if (!char || messages.length === 0) return;
    
    const text = exportChat(messages, char.name);
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-${char.name}-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!char) return <div className="p-8 text-center">Personaje no encontrado</div>;

  return (
    <div className={`min-h-screen flex flex-col ${darkMode ? 'bg-[#0f1721]' : 'bg-[#f8fafc]'}`}>
      <header className={`px-4 py-3 flex items-center justify-between ${darkMode ? 'bg-[#1a2332] text-white' : 'bg-white'}`}>
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/dashboard')}
            className="text-gray-600 hover:text-blue-600"
          >
            ← Volver
          </button>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-xl">
              {char.emoji}
            </div>
            <div>
              <h2 className="font-bold">{char.name}</h2>
              <p className="text-xs text-gray-600">{char.desc}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="px-3 py-1 text-sm rounded-lg bg-gray-100 hover:bg-gray-200"
          >
            {darkMode ? '☀️ Claro' : '🌙 Oscuro'}
          </button>
          <button
            onClick={handleExport}
            className="px-3 py-1 text-sm rounded-lg bg-gray-100 hover:bg-gray-200"
          >
            📥 Exportar
          </button>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`max-w-[70%] rounded-xl p-3 ${
              msg.isSent
                ? 'bg-blue-600 text-white ml-auto'
                : `${darkMode ? 'bg-[#2d3748]' : 'bg-white shadow-sm'}`
            }`}
          >
            <p className="whitespace-pre-wrap">{msg.content}</p>
            <p className={`text-xs mt-1 ${msg.isSent ? 'text-blue-200' : 'text-gray-500'}`}>
              {new Date(msg.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
            </p>
          </div>
        ))}
        
        {isTyping && (
          <div className="bg-gray-200 text-gray-500 rounded-xl p-3 w-fit">
            <div className="flex items-center gap-2">
              <span className="animate-bounce">●</span>
              <span className="animate-bounce" style={{ animationDelay: '0.2s' }}>●</span>
              <span className="animate-bounce" style={{ animationDelay: '0.4s' }}>●</span>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className={`p-4 border-t ${darkMode ? 'bg-[#1a2332]' : 'bg-white'}`}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Escribe a ${char.name}...`}
            className="flex-1 px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
          >
            Enviar
          </button>
        </form>
      </div>
    </div>
  );
}
