// 배포 사이트의 Claude 대화. 키(ANTHROPIC_API_KEY)는 Vercel 환경 변수에만 있어요
import { makeClaude, MODEL } from '../lib/claude.mjs';
export const maxDuration = 120;
const ask = makeClaude({ key: process.env.ANTHROPIC_API_KEY, model: process.env.CLAUDE_MODEL || MODEL });
const json = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store' } });
export const GET = () => json({ on: !!process.env.ANTHROPIC_API_KEY });
export async function POST(req) {
  if (req.headers.get('sec-fetch-site') !== 'same-origin') return json({ error: '이 사이트에서만 쓸 수 있어요.' }, 403);
  let o; try { o = await req.json(); } catch { return json({ error: '알 수 없는 부탁이에요.' }, 400); }
  const r = await ask(o, req.headers.get('x-real-ip') || ''); return json(r.body, r.status);
}
