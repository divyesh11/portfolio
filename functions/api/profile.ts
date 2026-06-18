import type { Env } from '../_lib/types';
import { portfolioData } from '../_lib/portfolio';
import { getGitHubRepos, getGitHubProfile } from '../_lib/github';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Content-Type': 'application/json',
};

export const onRequest: PagesFunction<Env> = async ({ env }) => {
  try {
    const [repos, ghProfile] = await Promise.allSettled([
      getGitHubRepos(env.GITHUB_TOKEN),
      getGitHubProfile(env.GITHUB_TOKEN),
    ]);

    return new Response(
      JSON.stringify({
        portfolio: portfolioData,
        github: {
          repos: repos.status === 'fulfilled' ? repos.value : [],
          profile: ghProfile.status === 'fulfilled' ? ghProfile.value : null,
        },
      }),
      { headers: CORS }
    );
  } catch {
    return new Response(
      JSON.stringify({ portfolio: portfolioData, github: { repos: [], profile: null } }),
      { headers: CORS }
    );
  }
};
