'use client';

import { useRouter } from 'next/navigation';
import { useTheme } from '@/components/ThemeProvider';
import { getCharacters } from '@/lib/auth';

export default function Home() {
  const router = useRouter();
  const { theme, toggle } = useTheme();
  const characters = getCharacters();

  return (
    <div className="min-h-screen" style={{ background: 'var(--background)' }}>
      {/* Header */}
      <header className="glass border-b sticky top-0 z-50" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg"
              style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}
            >
              W
            </div>
            <div>
              <h1 className="font-bold text-lg" style={{ color: 'var(--foreground)' }}>WhatsUpFriend</h1>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Your characters, scenes, and library</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggle}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105"
              style={{ background: 'var(--surface-2)' }}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? '\u2600\uFE0F' : '\uD83C\uDF19'}
            </button>
            <button
              onClick={() => router.push('/login')}
              className="px-4 py-2 text-sm font-medium rounded-xl transition-all hover:opacity-80"
              style={{ color: 'var(--foreground)' }}
            >
              Log in
            </button>
            <button
              onClick={() => router.push('/register')}
              className="btn-primary px-5 py-2.5 text-sm"
            >
              Create my account
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-5xl mx-auto px-4 pt-20 pb-16 text-center">
        <div className="animate-fade-in-up">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-8"
            style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}
          >
            <span className="w-2 h-2 rounded-full" style={{ background: 'var(--primary)' }} />
            AI-powered character conversations
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight" style={{ color: 'var(--foreground)' }}>
            Create characters that<br />
            <span className="gradient-text">feel alive</span>
          </h1>
          <p className="text-xl mb-10 max-w-2xl mx-auto leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Define their voice, the chemistry between you, and the way they remember what you share.
            Your library, scenes, and chats all live under the same account.
          </p>
          <div className="flex gap-4 justify-center animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
            <button
              onClick={() => router.push('/register')}
              className="btn-primary px-8 py-3.5 text-lg"
            >
              Get started free
            </button>
            <button
              onClick={() => router.push('/login')}
              className="btn-secondary px-8 py-3.5 text-lg"
            >
              I have an account
            </button>
          </div>
        </div>
      </main>

      {/* Character Showcase */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-12 animate-fade-in-up">
          <h2 className="text-3xl font-bold mb-3" style={{ color: 'var(--foreground)' }}>
            Meet the cast
          </h2>
          <p style={{ color: 'var(--text-muted)' }}>Five unique characters, each with their own voice and story</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 stagger-children">
          {characters.map((char) => (
            <div
              key={char.id}
              className="card-hover rounded-2xl p-5 text-center cursor-pointer group"
              style={{
                background: 'var(--surface)',
                border: '1.5px solid var(--border)',
              }}
              onClick={() => router.push('/register')}
            >
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-3 transition-transform group-hover:scale-110"
                style={{ background: `${char.color}18` }}
              >
                {char.emoji}
              </div>
              <h3 className="font-bold text-sm mb-1" style={{ color: 'var(--foreground)' }}>{char.name}</h3>
              <p className="text-xs leading-snug" style={{ color: 'var(--text-muted)' }}>{char.desc}</p>
              <div
                className="h-1 rounded-full mt-3 transition-all group-hover:h-1.5"
                style={{ background: char.color }}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-4" style={{ color: 'var(--foreground)' }}>
          From first spark to the next return
        </h2>
        <p className="text-center mb-16" style={{ color: 'var(--text-muted)' }}>
          Three steps to immersive storytelling
        </p>
        <div className="grid md:grid-cols-3 gap-8 stagger-children">
          {[
            {
              num: '01',
              title: 'Design the chemistry',
              desc: 'Choose personality, voice, and relationship dynamic before you ever open the scene.',
              icon: '\uD83C\uDFA8'
            },
            {
              num: '02',
              title: 'Talk inside the scene',
              desc: 'Replies can carry action, intention, and spoken dialogue without slipping into assistant voice.',
              icon: '\uD83D\uDCAC'
            },
            {
              num: '03',
              title: 'Return to the thread',
              desc: 'Every chat stays under your account so the story can resume exactly where it left off.',
              icon: '\uD83D\uDD04'
            }
          ].map((f) => (
            <div
              key={f.num}
              className="card-hover rounded-2xl p-8"
              style={{
                background: 'var(--surface)',
                border: '1.5px solid var(--border)',
              }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-5"
                style={{ background: 'var(--primary-light)' }}
              >
                {f.icon}
              </div>
              <div className="text-sm font-bold mb-2" style={{ color: 'var(--primary)' }}>
                {f.num}
              </div>
              <h3 className="text-xl font-bold mb-3" style={{ color: 'var(--foreground)' }}>{f.title}</h3>
              <p className="leading-relaxed" style={{ color: 'var(--text-muted)' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-4 py-20">
        <div
          className="rounded-3xl p-12 text-center"
          style={{
            background: 'linear-gradient(135deg, #6366f1, #a855f7)',
          }}
        >
          <h2 className="text-3xl font-bold text-white mb-4">Ready to begin your story?</h2>
          <p className="text-indigo-100 mb-8 text-lg">Join and start chatting with characters that remember you.</p>
          <button
            onClick={() => router.push('/register')}
            className="px-8 py-3.5 bg-white text-indigo-600 rounded-xl font-semibold text-lg hover:bg-indigo-50 transition-all hover:scale-105"
          >
            Create my account
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border)', background: 'var(--surface)' }} className="py-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
          <p className="font-medium mb-1" style={{ color: 'var(--foreground)' }}>WhatsUpFriend</p>
          <p>Useful memory &middot; A cleaner library &middot; Different dynamics &middot; Two languages, one place</p>
        </div>
      </footer>
    </div>
  );
}
