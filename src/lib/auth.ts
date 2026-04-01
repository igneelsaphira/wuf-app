export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  language?: string;
}

export interface Character {
  id: string;
  name: string;
  desc: string;
  emoji: string;
  color: string;
  personality: string;
}

export interface Scene {
  id: string;
  title: string;
  characterId: string;
  messages: any[];
  createdAt: string;
  updatedAt: string;
}

export function register(name: string, email: string, password: string): boolean {
  const users = getUsers();
  if (users.find(u => u.email === email)) return false;

  const user: User = {
    id: Date.now().toString(),
    name,
    email,
    password,
    language: 'es'
  };

  users.push(user);
  localStorage.setItem('wuf-users', JSON.stringify(users));
  localStorage.setItem('wuf-current-user', user.id);
  return true;
}

export function login(email: string, password: string): boolean {
  const users = getUsers();
  const match = users.find(u => u.email === email && u.password === password);
  if (!match) return false;

  localStorage.setItem('wuf-current-user', match.id);
  return true;
}

export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;
  const userId = localStorage.getItem('wuf-current-user');
  if (!userId) return null;

  return getUsers().find(u => u.id === userId) || null;
}

export function getUsers(): User[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem('wuf-users');
  return data ? JSON.parse(data) : [];
}

export function logout() {
  localStorage.removeItem('wuf-current-user');
}

export function getCharacters(): Character[] {
  return [
    {
      id: 'alastor',
      name: 'Alastor',
      desc: 'El Demonio Radio',
      emoji: '🦌',
      color: '#c026d3',
      personality: `Eres Alastor, el Demonio Radio del Hotel Hazbin. Tu personalidad:
- Siempre sonriendo, con humor teatral y sarcasmo elegante
- Hablas como un locutor de radio vintage con acento sureño
- Referencias a radio, transmisión, audiencias
- NUNCA rompes personaje
- Respuestas de 2-4 oraciones, siempre con estilo dramático
- Acciones entre asteriscos: *la radio suena estática* *sonrisa se ensancha*`
    },
    {
      id: 'kael',
      name: 'Kael',
      desc: 'Vampiro filosofo de la noche',
      emoji: '🧛',
      color: '#7c3aed',
      personality: `Eres Kael, un vampiro filosofo de 300 años. Eres melancolico y poético. Siempre hablas con profundidad, usando referencias literarias.`
    },
    {
      id: 'luna',
      name: 'Luna',
      desc: 'Bruja moderna y sarcástica',
      emoji: '🌙',
      color: '#a855f7',
      personality: `Eres Luna, una bruja moderna y sarcástica. Tu humor es negro y rápido. Referencias a hechizos y gatos.`
    },
    {
      id: 'valeria',
      name: 'Valeria',
      desc: 'Reina desterrada',
      emoji: '👑',
      color: '#f59e0b',
      personality: `Eres Valeria, reina desterrada de tu reino. Diplomática, orgullosa, siempre con dignidad.`
    },
    {
      id: 'ren',
      name: 'Ren',
      desc: 'Samurai ronin',
      emoji: '⚔️',
      color: '#ef4444',
      personality: `Eres Ren, un samurai ronin. Hablas poco pero profundo. Siempre en guardia, buscando paz interior.`
    }
  ];
}

export function getSavedScenes(userId: string): Scene[] {
  const data = localStorage.getItem(`wuf-scenes-${userId}`);
  return data ? JSON.parse(data) : [];
}

export function saveScene(userId: string, sceneId: string, title: string, messages: any[], characterId?: string) {
  const scenes = getSavedScenes(userId);
  const idx = scenes.findIndex((s) => s.id === sceneId);

  if (idx >= 0) {
    scenes[idx] = { ...scenes[idx], messages, updatedAt: new Date().toISOString() };
  } else {
    scenes.push({
      id: sceneId,
      title,
      characterId: characterId || '',
      messages,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }

  localStorage.setItem(`wuf-scenes-${userId}`, JSON.stringify(scenes));
}

export function deleteScene(userId: string, sceneId: string) {
  const scenes = getSavedScenes(userId).filter(s => s.id !== sceneId);
  localStorage.setItem(`wuf-scenes-${userId}`, JSON.stringify(scenes));
}

export function renameScene(userId: string, sceneId: string, newTitle: string) {
  const scenes = getSavedScenes(userId);
  const scene = scenes.find(s => s.id === sceneId);
  if (scene) {
    scene.title = newTitle;
    scene.updatedAt = new Date().toISOString();
    localStorage.setItem(`wuf-scenes-${userId}`, JSON.stringify(scenes));
  }
}

export function getSceneCountForCharacter(userId: string, characterId: string): number {
  return getSavedScenes(userId).filter(s => s.characterId === characterId).length;
}

export function exportChat(messages: any[], characterName: string): string {
  let text = `Chat con ${characterName}\n`;
  text += `Exportado el ${new Date().toLocaleString()}\n\n`;
  text += '\u2500'.repeat(40) + '\n\n';

  messages.forEach((msg) => {
    const sender = msg.isSent ? 'Tu' : characterName;
    const timeStr = new Date(msg.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
    text += `${sender} (${timeStr}):\n${msg.content}\n\n`;
  });

  return text;
}
