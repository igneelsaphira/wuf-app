'use client';

import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="text-2xl font-bold">W</div>
            <div>
              <h1 className="font-semibold text-lg">WhatsUpFriend</h1>
              <p className="text-xs text-gray-500">Your characters, scenes, and library</p>
            </div>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => router.push('/login')}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-blue-600"
            >
              Log in
            </button>
            <button
              onClick={() => router.push('/register')}
              className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Create my account
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-4xl mx-auto px-4 py-24 text-center">
        <h1 className="text-4xl font-bold mb-6">
          Create characters that feel alive
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Define their voice, the chemistry between you, and the way they remember what you share. 
          Your library, scenes, and chats all live under the same account.
        </p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => router.push('/register')}
            className="px-8 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 text-lg"
          >
            Create my account
          </button>
          <button
            onClick={() => router.push('/login')}
            className="px-8 py-3 border-2 border-blue-600 text-blue-600 rounded-xl font-medium hover:bg-blue-50 text-lg"
          >
            I already have an account
          </button>
        </div>
      </main>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-24">
        <h2 className="text-3xl font-bold text-center mb-16">
          From first spark to the next return.
        </h2>
        <div className="grid md:grid-cols-3 gap-12">
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-600 mb-4">01</div>
            <h3 className="text-xl font-semibold mb-3">Design the chemistry</h3>
            <p className="text-gray-600">Choose personality, voice, and relationship dynamic before you ever open the scene.</p>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-600 mb-4">02</div>
            <h3 className="text-xl font-semibold mb-3">Talk inside the scene</h3>
            <p className="text-gray-600">Replies can carry action, intention, and spoken dialogue without slipping into assistant voice.</p>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-600 mb-4">03</div>
            <h3 className="text-xl font-semibold mb-3">Return to the thread</h3>
            <p className="text-gray-600">Every chat stays under your account so the story can resume exactly where it left off.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-gray-500 text-sm">
          <p>WhatsUpFriend</p>
          <p>Useful memory · A cleaner library · Different dynamics · Two languages, one place</p>
        </div>
      </footer>
    </div>
  );
}
