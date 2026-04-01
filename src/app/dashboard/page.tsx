'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser, getCharacters, logout, getSavedScenes } from '@/lib/auth';

export default function DashboardPage() {
  const router = useRouter();
  const [characters, setCharacters] = useState<any[]>([]);
  const [scenes, setScenes] = useState<any[]>([]);
  const [currentLang, setCurrentLang] = useState('es');
  const currentUser = getCurrentUser();

  useEffect(() => {
    if (!currentUser) {
      router.push('/login');
      return;
    }
    setCharacters(getCharacters());
    const savedScenes = currentUser ? getSavedScenes(currentUser.id) : [];
    setScenes(savedScenes);
  }, [currentUser, router]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (!currentUser) return null;

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="text-3xl font-bold">W</div>
          <div>
            <h1 className="font-bold text-lg">WhatsUpFriend</h1>
            <p className="text-xs text-gray-600">
              Your characters, scenes, and library, all in one place
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <select
            className="px-3 py-1 rounded-lg border text-sm"
            value={currentLang}
            onChange={(e) => setCurrentLang(e.target.value)}
          >
            <option value="es">ES</option>
            <option value="en">EN</option>
          </select>
          <button onClick={handleLogout} className="text-sm text-gray-600 hover:text-red-500">
            Cerrar sesión
          </button>
          <div className="flex items-center gap-2 ml-4">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
              {currentUser?.name?.[0] || 'U'}
            </div>
            <span className="text-sm font-medium">{currentUser?.name || 'Usuario'}</span>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-6">
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-2">Mis personajes</h2>
            <p className="text-gray-600">Elige uno para comenzar una conversación</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {characters.map((char) => (
              <button
                key={char.id}
                onClick={() => router.push(`/chat/${char.id}`)}
                className="bg-white rounded-xl p-4 border border-gray-200 hover:shadow-md transition-shadow text-left"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="text-2xl">{char.emoji}</div>
                  <div className="rounded-lg p-2 font-medium bg-gray-100 flex-1">
                    <h3 className="font-bold">{char.name}</h3>
                    <p className="text-sm text-gray-500">{char.desc}</p>
                  </div>
                </div>
                <div className="h-1 rounded-full mt-2" style={{ backgroundColor: char.color }} />
              </button>
            ))}
          </div>

          {/* Scenes */}
          {scenes.length > 0 && (
            <div className="mt-8">
              <h3 className="text-xl font-bold mb-4">Escenas recientes</h3>
              <div className="grid gap-4 md:grid-cols-2">
                {scenes.map((scene) => (
                  <button
                    key={scene.id}
                    onClick={() => router.push(`/chat/${scene.characterId}?scene=${scene.id}`)}
                    className="bg-[#f8fafc] rounded-xl border p-4 border-gray-200 hover:shadow-md transition-shadow text-left"
                  >
                    <h4 className="font-medium mb-2">{scene.title}</h4>
                    <p className="text-sm text-gray-600">
                      {scene.messages?.length || 0} mensajes
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
