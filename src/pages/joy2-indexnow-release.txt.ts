// JOY2 V262: public build identifier, no credentials.
export const prerender = true;
export function GET() {
  const sha = process.env.CF_PAGES_COMMIT_SHA || process.env.WORKERS_CI_COMMIT_SHA || '';
  return new Response(/^[a-f0-9]{40}$/i.test(sha) ? sha : 'unknown', {headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
}
