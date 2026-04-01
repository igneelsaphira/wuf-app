'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  getCurrentUser,
  getCharacters,
  logout,
  getSavedScenes,
  deleteScene,
  renameScene,
  getSceneCountForCharacter,
  type Scene,
  type Character,
} from '@/lib/auth';
import { useTheme } from '@/components/ThemeProvider';

function SkeletonCard() {
  return (
    <div className="rounded-2xl p-5" style={{ background: 'var(--surface)', border: '1.5px solid var(--border)' }}>
      <div className="flex items-center gap-3 mb-3">
        <div className="skeleton w-14 h-14 rounded-xl" />
        <div className="flex-1">
          <div className="skeleton h-4 w-20 mb-2" />
          <div className="skeleton h-3 w-32" />
        </div>
      </div>
      <div className="skeleton h-1 rounded-full mt-2" />
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const { theme, toggle } = useTheme();
  const [characters, setCharacters] = useState<Character[]>([]);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingScene, setEditingScene] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const currentUser = getCurrentUser();

  useEffect(() => {
    if (!currentUser) {
      router.push('/login');
      return;
    }
    setCharacters(getCharacters());
    setScenes(getSavedScenes(currentUser.id));
    // Simulate loading for skeleton effect
    const t = setTimeout(() => setIsLoading(false), 400);
    return () => clearTimeout(t);
  }, [currentUser, router]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const handleDeleteScene = (sceneId: string) => {
    if (!currentUser) return;
    deleteScene(currentUser.id, sceneId);
    setScenes(getSavedScenes(currentUser.id));
  };

  const handleRenameScene = (sceneId: string) => {
    if (!currentUser || !editTitle.trim()) return;
    renameScene(currentUser.id, sceneId, editTitle.trim());
    setScenes(getSavedScenes(currentUser.id));
    setEditingScene(null);
    setEditTitle('');
  };

  const filteredScenes = scenes.filter(s =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCharacterForScene = (scene: Scene): Character | undefined => {
    return characters.find(c => c.id === scene.characterId);
  };

  if (!currentUser) return null;

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--background)' }}>
      {/* Header */}
      <header
        className="glass border-b sticky top-0 z-50 px-4 md:px-6 py-3"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold"
              style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}
            >
              W
            </div>
            <div className="hidden sm:block">
              <h1 className="font-bold text-lg" style={{ color: 'var(--foreground)' }}>WhatsUpFriend</h1>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Your characters, scenes, and library
              </p>
            </div>
          </div>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={toggle}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105"
              style={{ background: 'var(--surface-2)' }}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? '\u2600\uFE0F' : '\uD83C\uDF19'}
            </button>
            <button
              onClick={handleLogout}
              className="px-3 py-2 text-sm rounded-xl transition-colors"
              style={{ color: 'var(--text-muted)' }}
            >
              Cerrar sesion
            </button>
            <div className="flex items-center gap-2 ml-2">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm"
                style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}
              >
                {currentUser?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <span className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>
                {currentUser?.name || 'Usuario'}
              </span>
            </div>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'var(--surface-2)' }}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {mobileMenuOpen ? (
                <path d="M18 6L6 18M6 6l12 12" />
              ) : (
                <>
                  <path d="M3 6h18M3 12h18M3 18h18" />
                </>
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div
            className="md:hidden mt-3 rounded-xl p-4 animate-scale-in"
            style={{ background: 'var(--surface)', border: '1.5px solid var(--border)' }}
          >
            <div className="flex items-center gap-3 mb-4 pb-4" style={{ borderBottom: '1px solid var(--border)' }}>
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold"
                style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}
              >
                {currentUser?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div>
                <p className="font-medium text-sm" style={{ color: 'var(--foreground)' }}>{currentUser?.name}</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{currentUser?.email}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={toggle}
                className="flex-1 py-2.5 text-sm rounded-xl font-medium"
                style={{ background: 'var(--surface-2)', color: 'var(--foreground)' }}
              >
                {theme === 'dark' ? '\u2600\uFE0F Light' : '\uD83C\uDF19 Dark'}
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 py-2.5 text-sm rounded-xl font-medium"
                style={{ background: '#fef2f2', color: '#dc2626' }}
              >
                Cerrar sesion
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-4 md:p-6">
          {/* Welcome */}
          <div className="mb-8 animate-fade-in-up">
            <h2 className="text-2xl md:text-3xl font-bold mb-1" style={{ color: 'var(--foreground)' }}>
              Hola, {currentUser?.name?.split(' ')[0]} \uD83D\uDC4B
            </h2>
            <p style={{ color: 'var(--text-muted)' }}>Elige un personaje para comenzar una conversacion</p>
          </div>

          {/* Characters */}
          <div className="mb-10">
            <h3 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--text-muted)' }}>
              Mis personajes
            </h3>
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 stagger-children">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)
              ) : (
                characters.map((char) => {
                  const sceneCount = currentUser ? getSceneCountForCharacter(currentUser.id, char.id) : 0;
                  return (
                    <button
                      key={char.id}
                      onClick={() => router.push(`/chat/${char.id}`)}
                      className="card-hover rounded-2xl p-5 text-left group"
                      style={{
                        background: 'var(--surface)',
                        border: '1.5px solid var(--border)',
                      }}
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl shrink-0 transition-transform group-hover:scale-110"
                          style={{ background: `${char.color}18` }}
                        >
                          {char.emoji}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-base mb-0.5" style={{ color: 'var(--foreground)' }}>
                            {char.name}
                          </h3>
                          <p className="text-sm mb-2" style={{ color: 'var(--text-muted)' }}>{char.desc}</p>
                          {sceneCount > 0 && (
                            <span
                              className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full"
                              style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}
                            >
                              {sceneCount} {sceneCount === 1 ? 'escena' : 'escenas'}
                            </span>
                          )}
                        </div>
                        <svg
                          className="w-5 h-5 shrink-0 mt-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          style={{ color: 'var(--text-muted)' }}
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                      <div
                        className="h-1 rounded-full mt-4 transition-all group-hover:h-1.5"
                        style={{ background: `linear-gradient(90deg, ${char.color}, ${char.color}66)` }}
                      />
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Scenes */}
          {scenes.length > 0 && (
            <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Escenas recientes ({scenes.length})
                </h3>
                <div className="relative">
                  <svg
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                    style={{ color: 'var(--text-subtle)' }}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.35-4.35" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Buscar escenas..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="input-base pl-9 py-2 text-sm"
                    style={{ maxWidth: '240px' }}
                  />
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {filteredScenes.map((scene) => {
                  const sceneChar = getCharacterForScene(scene);
                  return (
                    <div
                      key={scene.id}
                      className="card-hover rounded-2xl p-4 group"
                      style={{ background: 'var(--surface)', border: '1.5px solid var(--border)' }}
                    >
                      <div className="flex items-start gap-3">
                        {sceneChar && (
                          <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center text-lg shrink-0"
                            style={{ background: `${sceneChar.color}18` }}
                          >
                            {sceneChar.emoji}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          {editingScene === scene.id ? (
                            <form
                              onSubmit={(e) => { e.preventDefault(); handleRenameScene(scene.id); }}
                              className="flex gap-2"
                            >
                              <input
                                type="text"
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                className="input-base py-1 text-sm flex-1"
                                autoFocus
                                onBlur={() => setEditingScene(null)}
                              />
                              <button
                                type="submit"
                                className="px-3 py-1 text-xs rounded-lg font-medium"
                                style={{ background: 'var(--primary)', color: 'white' }}
                              >
                                Save
                              </button>
                            </form>
                          ) : (
                            <button
                              onClick={() => router.push(`/chat/${scene.characterId}?scene=${scene.id}`)}
                              className="block text-left w-full"
                            >
                              <h4 className="font-semibold text-sm mb-1 truncate" style={{ color: 'var(--foreground)' }}>
                                {scene.title}
                              </h4>
                              <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                                <span>{scene.messages?.length || 0} mensajes</span>
                                <span>&middot;</span>
                                <span>{new Date(scene.updatedAt).toLocaleDateString()}</span>
                              </div>
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                          <button
                            onClick={() => { setEditingScene(scene.id); setEditTitle(scene.title); }}
                            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                            style={{ color: 'var(--text-muted)' }}
                            title="Rename"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDeleteScene(scene.id)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:text-red-500"
                            style={{ color: 'var(--text-muted)' }}
                            title="Delete"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredScenes.length === 0 && searchQuery && (
                <div className="text-center py-8" style={{ color: 'var(--text-muted)' }}>
                  No scenes found matching &quot;{searchQuery}&quot;
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
