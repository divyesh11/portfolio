import Groq from 'groq-sdk';
import type { Env, ChatRequest } from '../_lib/types';
import { buildMessages, maxTokens } from '../_lib/agent';
import { getPortfolioText } from '../_lib/portfolio';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Content-Type': 'application/json',
};

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: { ...CORS, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' } });
  }
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: CORS });
  }

  try {
    const body = (await request.json()) as ChatRequest;
    const { message, history = [], mode = 'chat' } = body;

    if (!message?.trim()) {
      return new Response(JSON.stringify({ error: 'Message is required' }), { status: 400, headers: CORS });
    }

    const groq = new Groq({ apiKey: env.GROQ_API_KEY });
    const messages = buildMessages(message, history, mode, getPortfolioText());

    const completion = await groq.chat.completions.create({
      model: env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      messages: messages as Groq.Chat.ChatCompletionMessageParam[],
      max_tokens: maxTokens(mode),
      temperature: 0.3,
    });

    const reply = completion.choices[0]?.message?.content ?? '';
    return new Response(JSON.stringify({ reply }), { headers: CORS });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    return new Response(JSON.stringify({ error: msg }), { status: 500, headers: CORS });
  }
};
