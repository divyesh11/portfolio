import type { Env } from '../_lib/types';

export const onRequest: PagesFunction<Env> = async () => {
  return new Response(JSON.stringify({ status: 'ok', ts: Date.now() }), {
    headers: { 'Content-Type': 'application/json' },
  });
};
