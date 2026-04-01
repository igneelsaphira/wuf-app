'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { login } from '@/lib/auth';
import { useTheme } from '@/components/ThemeProvider';

export default function LoginPage() {
  const router = useRouter();
  const { theme, toggle } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!email || !password) {
      setError('Complete todos los campos');
      setLoading(false);
      return;
    }

    const success = login(email, password);
    setLoading(false);

    if (!success) {
      setError('Email o contrasena incorrectos');
      return;
    }

    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--background)' }}>
      {/* Top bar */}
      <div className="flex justify-between items-center px-6 py-4">
        <button
          onClick={() => router.push('/')}
          className="flex items-center gap-2 text-sm font-medium transition-colors"
          style={{ color: 'var(--text-muted)' }}
        >
          <span>\u2190</span> Back
        </button>
        <button
          onClick={toggle}
          className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: 'var(--surface-2)' }}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? '\u2600\uFE0F' : '\uD83C\uDF19'}
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-4 pb-12">
        <div className="w-full max-w-md animate-fade-in-up">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-bold text-xl mx-auto mb-6"
            style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}
          >
            W
          </div>
          <h1 className="text-3xl font-bold mb-2 text-center" style={{ color: 'var(--foreground)' }}>
            Welcome back
          </h1>
          <p className="text-center mb-8" style={{ color: 'var(--text-muted)' }}>
            Your library is still waiting where you left it.
          </p>

          <div
            className="rounded-2xl p-8"
            style={{ background: 'var(--surface)', border: '1.5px solid var(--border)', boxShadow: 'var(--shadow-lg)' }}
          >
            <h2 className="text-lg font-semibold mb-6" style={{ color: 'var(--foreground)' }}>
              Return to your characters
            </h2>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--foreground)' }}>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-base"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--foreground)' }}>
                  Contrasena
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="input-base"
                  required
                />
              </div>

              {error && (
                <div
                  className="text-sm p-3 rounded-xl animate-scale-in flex items-center gap-2"
                  style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}
                >
                  <span>&#9888;</span> {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3.5 text-base disabled:opacity-50 disabled:hover:transform-none"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Iniciando...
                  </span>
                ) : (
                  'Log in'
                )}
              </button>
            </form>
          </div>

          <p className="text-center mt-6" style={{ color: 'var(--text-muted)' }}>
            New here?{' '}
            <button
              onClick={() => router.push('/register')}
              className="font-semibold hover:underline"
              style={{ color: 'var(--primary)' }}
            >
              Create an account
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
