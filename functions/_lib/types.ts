export interface Env {
  GROQ_API_KEY: string;
  GROQ_MODEL?: string;
  GITHUB_TOKEN?: string;
}

export type ChatMode = 'chat' | 'voice' | 'resume-match';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  message: string;
  history?: ChatMessage[];
  mode?: ChatMode;
  portfolioData?: string;
}

export interface GitHubRepo {
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  topics: string[];
  updated_at: string;
  fork: boolean;
}

export interface GitHubProfile {
  login: string;
  name: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  avatar_url: string;
}
