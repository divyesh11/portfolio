import type { GitHubRepo, GitHubProfile } from './types';

const GITHUB_USERNAME = 'divyesh11';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry<unknown>>();

function getFromCache<T>(key: string): T | null {
  const entry = cache.get(key) as CacheEntry<T> | undefined;
  if (entry && Date.now() < entry.expiresAt) return entry.data;
  cache.delete(key);
  return null;
}

function setCache<T>(key: string, data: T): void {
  cache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

async function githubFetch<T>(url: string, token?: string): Promise<T> {
  const headers: Record<string, string> = {
    'Accept': 'application/vnd.github.v3+json',
    'User-Agent': 'divyesh-portfolio',
  };
  if (token) headers['Authorization'] = `token ${token}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`GitHub API error: ${res.status}`);
  return res.json() as Promise<T>;
}

export async function getGitHubRepos(token?: string): Promise<GitHubRepo[]> {
  const cacheKey = 'gh_repos';
  const cached = getFromCache<GitHubRepo[]>(cacheKey);
  if (cached) return cached;

  const repos = await githubFetch<GitHubRepo[]>(
    `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`,
    token
  );

  const filtered = repos
    .filter((r) => !r.fork)
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 12);

  setCache(cacheKey, filtered);
  return filtered;
}

export async function getGitHubProfile(token?: string): Promise<GitHubProfile> {
  const cacheKey = 'gh_profile';
  const cached = getFromCache<GitHubProfile>(cacheKey);
  if (cached) return cached;

  const profile = await githubFetch<GitHubProfile>(
    `https://api.github.com/users/${GITHUB_USERNAME}`,
    token
  );

  setCache(cacheKey, profile);
  return profile;
}
