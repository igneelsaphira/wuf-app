'use client';

import { useState, useEffect, useRef, use } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser, getCharacters, saveScene, exportChat } from '@/lib/auth';
import { sendMessage as sendToGroq } from '@/lib/groq';
import { useTheme } from '@/components/ThemeProvider';

export default function ChatPage({ params }: { params: Promise<{ charId: string }> }) {
  const { charId } = use(params);
  const router = useRouter();
  const { theme, toggle } = useTheme();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [characters] = useState(getCharacters());
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const currentUser = getCurrentUser();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const char = characters.find((c) => c.id === charId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 100);
    };
    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async () => {
    if (!input.trim() || !char || isTyping) return;

    const userMsg = {
      id: Date.now(),
      content: input,
      isSent: true,
      timestamp: new Date().toISOString()
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsTyping(true);
    inputRef.current?.focus();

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
      if (currentUser) {
        saveScene(currentUser.id, `scene_${charId}`, char.name, newMessages, charId);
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

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!char) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: 'var(--background)', color: 'var(--foreground)' }}
      >
        <div className="text-center animate-fade-in">
          <p className="text-4xl mb-4">&#128566;</p>
          <p className="text-lg font-medium mb-4">Personaje no encontrado</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="btn-primary px-6 py-2.5"
          >
            Volver al dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col" style={{ background: 'var(--background)' }}>
      {/* Header */}
      <header
        className="glass border-b px-4 py-3 flex items-center justify-between shrink-0 z-10"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/dashboard')}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105"
            style={{ background: 'var(--surface-2)', color: 'var(--foreground)' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-xl"
              style={{ background: `${char.color}18` }}
            >
              {char.emoji}
            </div>
            <div>
              <h2 className="font-bold text-sm md:text-base" style={{ color: 'var(--foreground)' }}>
                {char.name}
              </h2>
              <div className="flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ background: '#22c55e' }}
                />
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{char.desc}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105"
            style={{ background: 'var(--surface-2)' }}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? '\u2600\uFE0F' : '\uD83C\uDF19'}
          </button>
          <button
            onClick={handleExport}
            disabled={messages.length === 0}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105 disabled:opacity-30"
            style={{ background: 'var(--surface-2)', color: 'var(--foreground)' }}
            title="Export chat"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
            </svg>
          </button>
        </div>
      </header>

      {/* Messages */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto relative">
        <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
          {/* Welcome message */}
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 animate-fade-in-up">
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl mb-4 animate-float"
                style={{ background: `${char.color}18` }}
              >
                {char.emoji}
              </div>
              <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--foreground)' }}>
                {char.name}
              </h3>
              <p className="text-center max-w-sm" style={{ color: 'var(--text-muted)' }}>
                {char.desc}. Inicia una conversacion para comenzar la escena.
              </p>
              <div
                className="mt-6 px-4 py-2 rounded-xl text-sm"
                style={{ background: 'var(--surface-2)', color: 'var(--text-muted)' }}
              >
                Escribe un mensaje para empezar...
              </div>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.isSent ? 'justify-end' : 'justify-start'}`}
              style={{
                animation: `${msg.isSent ? 'slideInRight' : 'slideInLeft'} 0.3s ease-out both`,
                animationDelay: `${Math.min(idx * 0.05, 0.3)}s`,
              }}
            >
              {/* Character avatar */}
              {!msg.isSent && (
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0 mt-1"
                  style={{ background: `${char.color}18` }}
                >
                  {char.emoji}
                </div>
              )}

              <div
                className="max-w-[75%] md:max-w-[65%] rounded-2xl px-4 py-3"
                style={
                  msg.isSent
                    ? {
                        background: 'var(--primary)',
                        color: 'white',
                        borderBottomRightRadius: '6px',
                      }
                    : {
                        background: 'var(--surface)',
                        color: 'var(--foreground)',
                        border: '1px solid var(--border)',
                        borderBottomLeftRadius: '6px',
                      }
                }
              >
                <p className="whitespace-pre-wrap text-sm md:text-base leading-relaxed">{msg.content}</p>
                <p
                  className="text-xs mt-2 text-right"
                  style={{
                    color: msg.isSent ? 'rgba(255,255,255,0.6)' : 'var(--text-subtle)',
                  }}
                >
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>

              {/* User avatar */}
              {msg.isSent && (
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0 mt-1"
                  style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}
                >
                  {currentUser?.name?.[0]?.toUpperCase() || 'U'}
                </div>
              )}
            </div>
          ))}

          {/* Typing indicator */}
          {isTyping && (
            <div className="flex gap-3 animate-fade-in">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0"
                style={{ background: `${char.color}18` }}
              >
                {char.emoji}
              </div>
              <div
                className="rounded-2xl px-5 py-3.5"
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderBottomLeftRadius: '6px',
                }}
              >
                <div className="flex items-center gap-1.5">
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Scroll to bottom button */}
        {showScrollBtn && (
          <button
            onClick={scrollToBottom}
            className="fixed bottom-24 right-6 w-10 h-10 rounded-full flex items-center justify-center animate-scale-in z-20"
            style={{
              background: 'var(--surface)',
              border: '1.5px solid var(--border)',
              boxShadow: 'var(--shadow-lg)',
              color: 'var(--foreground)',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        )}
      </div>

      {/* Input */}
      <div
        className="shrink-0 border-t px-4 py-3"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="max-w-3xl mx-auto flex gap-2 items-end"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Escribe a ${char.name}...`}
            disabled={isTyping}
            className="input-base flex-1 py-3 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="btn-primary w-11 h-11 flex items-center justify-center shrink-0 disabled:opacity-30 disabled:hover:transform-none disabled:hover:shadow-none"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 2L11 13M22 2l-7 20-4-9-9-4z" />
            </svg>
          </button>
        </form>
        <p className="text-center text-xs mt-2 max-w-3xl mx-auto" style={{ color: 'var(--text-subtle)' }}>
          {char.name} is an AI character. Messages are not stored on any server.
        </p>
      </div>
    </div>
  );
}
