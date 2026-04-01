const GROQ_KEY = process.env.NEXT_PUBLIC_GROQ_KEY || '';

export async function sendMessage(char: any, history: string[]): Promise<string> {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: getSystemPrompt(char) },
        ...history.map((msg, i) => {
          const isEven = i % 2 === 0;
          return { role: isEven ? 'user' : 'assistant', content: msg };
        })
      ],
      temperature: 0.85,
      max_tokens: 250,
    }),
  });

  if (!res.ok) return '*El personaje no puede responder ahora*';

  const data = await res.json();
  return data.choices?.[0]?.message?.content || '*El personaje no puede responder ahora*';
}

const getSystemPrompt = (char: any) => {
  return char.personality || `Eres ${char.name}, un personaje único. Mantén siempre tu persona. NUNCA digas que eres IA. Responde en español.`;
};
