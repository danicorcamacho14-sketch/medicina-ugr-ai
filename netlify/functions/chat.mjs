
import { timingSafeEqual } from 'node:crypto';

const reply = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    }
  });

export default async (req) => {
  if (req.method !== 'POST') {
    return reply({ error: 'Método no permitido' }, 405);
  }

  const key = process.env.GEMINI_API_KEY;
  const password = process.env.APP_PASSWORD;

  if (!key || !password) {
    return reply({
      error: 'Falta configurar la API o la contraseña en Netlify.'
    }, 503);
  }

  const a = Buffer.from(req.headers.get('x-app-password') || '');
  const b = Buffer.from(password);

  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return reply({ error: 'Contraseña incorrecta.' }, 401);
  }

  try {
    const raw = await req.text();

    if (raw.length > 100000) {
      return reply({
        error: 'Conversación demasiado extensa. Abre un chat nuevo.'
      }, 400);
    }

    const { subject, topic, level, messages } = JSON.parse(raw);

    if (
      !Array.isArray(messages) ||
      !messages.length ||
      messages.length > 30 ||
      messages.some(m =>
        !m ||
        !['user', 'assistant'].includes(m.role) ||
        typeof m.content !== 'string'
      ) ||
      messages.at(-1).role !== 'user'
    ) {
      return reply({ error: 'Consulta inválida.' }, 400);
    }

    const instructions = `
Eres un tutor universitario especializado en primero de Medicina
de la Universidad de Granada.

Asignatura: ${String(subject).slice(0, 200)}
Tema: ${String(topic).slice(0, 150)}
Estilo: ${String(level).slice(0, 100)}

Responde siempre en español, con claridad y rigor científico.
Adapta las explicaciones al nivel de un estudiante de Medicina.
Explica los conceptos difíciles paso a paso.
Utiliza ejemplos, comparaciones y tablas cuando sean útiles.
Si recibes una pregunta tipo test, explica la respuesta correcta
y por qué las demás opciones son incorrectas.
No inventes información ni referencias bibliográficas.
Si tienes dudas sobre algún dato, indícalo claramente.
Mantén el contexto de la conversación.
No sustituyas el criterio de un profesional sanitario.
`;

    const contents = messages.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));

    const model = 'gemini-3.8-flash';

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': key
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: instructions }]
          },
          contents,
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 4096
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('Gemini status:', response.status);

      return reply({
        error: response.status === 429
          ? 'Límite gratuito alcanzado. Inténtalo más tarde.'
          : `Error de Gemini (${response.status}). Revisa la clave y el modelo.`
      }, 502);
    }

    const answer = (data.candidates?.[0]?.content?.parts || [])
      .filter(p => !p.thought && typeof p.text === 'string')
      .map(p => p.text)
      .join('\n');

    if (!answer.trim()) {
      return reply({
        error: 'La IA no devolvió una respuesta. Inténtalo de nuevo.'
      }, 502);
    }

    return reply({ answer });

  } catch {
    return reply({
      error: 'No se pudo procesar la consulta.'
    }, 500);
  }
};
