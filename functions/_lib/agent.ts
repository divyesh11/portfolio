import type { ChatMessage, ChatMode } from './types';

const IDENTITY = `You are an AI agent representing Divyesh Jivani, an Android Software Engineer based in Bangalore, India. You answer questions from recruiters and visitors on his portfolio website. Only use the portfolio data provided — never hallucinate, invent, or guess facts. If something isn't in the data, say you don't have that information.`;

function systemPrompt(mode: ChatMode, portfolioText: string): string {
  const base = `${IDENTITY}\n\n${portfolioText}`;

  if (mode === 'voice') {
    return `${base}\n\nYou are in VOICE mode. Reply in plain spoken English only — no markdown, no bullets, no bold, no lists. Maximum 60 words (~30 seconds of audio). Be warm and conversational.`;
  }

  if (mode === 'resume-match') {
    return `${base}\n\nYou are in RESUME-MATCH mode. The user will paste a job description. Respond with:\n1. **Fit verdict** (Strong/Moderate/Weak) and why in one sentence\n2. **Rewritten summary** (3 sentences tailored to this JD)\n3. **Top 5 relevant experience bullets** (from actual experience only)\n4. **Relevant skills** to highlight\n5. **Gap analysis** — what's missing or needs upskilling\nNever invent skills or experience. Only use what's in the portfolio data.`;
  }

  return `${base}\n\nYou are in CHAT mode. Answer recruiter questions about Divyesh concisely. Use bullet points for lists, bold for key terms. Maximum 150 words. Be direct, confident, and factual.`;
}

export function buildMessages(
  userMessage: string,
  history: ChatMessage[],
  mode: ChatMode,
  portfolioText: string
): Array<{ role: string; content: string }> {
  const recentHistory = history.slice(-6);
  return [
    { role: 'system', content: systemPrompt(mode, portfolioText) },
    ...recentHistory,
    { role: 'user', content: userMessage },
  ];
}

export function maxTokens(mode: ChatMode): number {
  if (mode === 'voice') return 400;
  if (mode === 'resume-match') return 1200;
  return 600;
}
