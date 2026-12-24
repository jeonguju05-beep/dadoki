// 배포 사이트의 책 검색: /api/book?q=제목. 키는 Vercel 환경 변수에만 있어요
import { searchBooks, keysOf } from '../lib/books.mjs';
const json = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': status === 200 ? 'public, s-maxage=3600' : 'no-store' } });
export async function GET(req) {
  if (req.headers.get('sec-fetch-site') !== 'same-origin') return json({ error: '이 사이트에서만 찾을 수 있어요.' }, 403);
  try { const items = await searchBooks(new URL(req.url).searchParams.get('q'), keysOf(process.env)); return items ? json({ items }) : json({ off: true, items: [] }, 503); } catch { return json({ error: '책 검색이 응답하지 않아요.', items: [] }, 502); }
}
