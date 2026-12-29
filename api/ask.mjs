// 배포 사이트의 챗봇: 읽다가 모르는 것에 답하고 토론합니다. 열쇠는 Vercel 환경 변수에만 있어요
import { makeAsk } from '../lib/ask.mjs';
export const maxDuration = 120;
const ask = makeAsk({ id: process.env.CLOUDFLARE_ACCOUNT_ID, token: process.env.CLOUDFLARE_API_TOKEN, gemini: (process.env.GEMINI_API_KEY || '').trim(), openai: (process.env.OPENAI_API_KEY || '').trim() });
const json = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store' } });
export async function POST(req) {
  if (req.headers.get('sec-fetch-site') !== 'same-origin') return json({ error: '이 사이트에서만 쓸 수 있어요.' }, 403);
  let o; try { const t = await req.text(); if (t.length > 32000) return json({ error: '글이 너무 길어요.' }, 413); o = JSON.parse(t); } catch { return json({ error: '알 수 없는 부탁이에요.' }, 400); }
  try { const r = await ask(o, req.headers.get('x-real-ip') || ''); return json(r.body, r.status); } catch { return json({ error: '챗봇이 응답하지 않아요.' }, 502); }
}
