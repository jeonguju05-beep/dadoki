// 배포 사이트의 책 검색: /api/book?q=제목, 베스트셀러는 /api/book?best=1, 함께 빌린 책은 /api/book?with=제목&with=제목. 키는 Vercel 환경 변수에만 있어요
import { searchBooks, bestBooks, borrowedTogether, keysOf } from '../lib/books.mjs';
const json = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': status === 200 ? 'public, s-maxage=3600' : 'no-store' } });
export async function GET(req) {
  if (req.headers.get('sec-fetch-site') !== 'same-origin') return json({ error: '이 사이트에서만 찾을 수 있어요.' }, 403);
  try { const p = new URL(req.url).searchParams, items = p.has('with') ? await borrowedTogether(p.getAll('with'), keysOf(process.env)) : p.has('best') ? await bestBooks(keysOf(process.env)) : await searchBooks(p.get('q'), keysOf(process.env)); return items ? json({ items }) : json({ off: true, items: [] }, 503); } catch { return json({ error: '책 검색이 응답하지 않아요.', items: [] }, 502); }
}
