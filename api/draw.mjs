// 배포 사이트의 인물 그리기: /api/draw?look=영어 묘사&style=그림체&seed=숫자
import { makeDraw } from '../lib/draw.mjs';
const draw = makeDraw({ id: process.env.CLOUDFLARE_ACCOUNT_ID, token: process.env.CLOUDFLARE_API_TOKEN });
export async function GET(req) {
  if (req.headers.get('sec-fetch-site') !== 'same-origin') return new Response('이 사이트에서만 그릴 수 있어요.', { status: 403 });
  let r; try { r = await draw(new URL(req.url).searchParams); } catch { r = { status: 502, text: '그림 서비스가 응답하지 않아요.' }; }
  return new Response(r.body || r.text, { status: r.status, headers: { 'content-type': r.body ? 'image/jpeg' : 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
}
