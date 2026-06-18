import Groq from 'groq-sdk';
import type { Env, ChatRequest } from '../_lib/types';
import { buildMessages, maxTokens } from '../_lib/agent';
import { getPortfolioText } from '../_lib/portfolio';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: CORS_HEADERS });
  }
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  try {
    const body = (await request.json()) as ChatRequest;
    const { message, history = [], mode = 'chat' } = body;

    if (!message?.trim()) {
      return new Response('data: {"error":"Message required"}\n\n', {
        headers: { ...CORS_HEADERS, 'Content-Type': 'text/event-stream' },
      });
    }

    const groq = new Groq({ apiKey: env.GROQ_API_KEY });
    const messages = buildMessages(message, history, mode, getPortfolioText());

    const stream = await groq.chat.completions.create({
      model: env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      messages: messages as Groq.Chat.ChatCompletionMessageParam[],
      max_tokens: maxTokens(mode),
      temperature: 0.3,
      stream: true,
    });

    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    const encoder = new TextEncoder();

    (async () => {
      try {
        for await (const chunk of stream) {
          const token = chunk.choices[0]?.delta?.content ?? '';
          if (token) {
            await writer.write(encoder.encode(`data: ${JSON.stringify({ token })}\n\n`));
          }
        }
        await writer.write(encoder.encode('data: [DONE]\n\n'));
      } finally {
        await writer.close();
      }
    })();

    return new Response(readable, {
      headers: {
        ...CORS_HEADERS,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'X-Accel-Buffering': 'no',
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    return new Response(`data: ${JSON.stringify({ error: msg })}\n\n`, {
      headers: { ...CORS_HEADERS, 'Content-Type': 'text/event-stream' },
    });
  }
};
