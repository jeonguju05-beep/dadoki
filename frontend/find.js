// 책 찾기: ① 책 검색 API(배포 사이트, 내 컴퓨터 서버) ② MCP 커넥터 "다독이 책장"(claude.ai) ③ 앱에 넣어 둔 책 목록
{
const flat = s => String(s || '').replace(/[^0-9a-zA-Z가-힣]/g, '').toLowerCase(), H = globalThis.location?.hostname || '';
const SITE = H.endsWith('.vercel.app') || ['127.0.0.1', 'localhost'].includes(H), SERVER = '다독이 책장';
const late = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(no, ms, Error('늦음')))]);
let off = false; const seen = new Map();
const viaApi = async q => { const r = await fetch('/api/book?' + new URLSearchParams({ q }), { signal: AbortSignal.timeout(20000) }); if (r.status === 503 || r.status === 404) { off = true; return null; } if (!r.ok) throw Error('책 검색 ' + r.status); return (await r.json()).items; };
const mcp = (async () => { try { return await window.claude?.use?.('mcp') || null; } catch { return null; } })();
const viaMcp = async q => {
  const m = await late(mcp, 5000).catch(() => null); if (!m) { off = true; return null; }
  try { const r = await late(m.callTool(SERVER, 'search_books', { query: q, cover: true }), 25000), p = r?.payload; return (typeof p === 'string' ? JSON.parse(p) : p)?.items || []; } catch (e) { off = true; return null; } // 커넥터를 연결하지 않았으면 다음 방법으로
};
// 출처: 책 정보를 준 곳, 소개만 다른 곳에서 왔으면 그곳도
const srcOf = b => [[b.link, `${b.from} 책 정보`], [b.aboutLink, `소개 출처: ${b.aboutFrom}`]].filter(([u]) => /^https:\/\//.test(u || '')).map(([url, title]) => ({ url, title }));
// 책 검색을 쓸 수 없으면 null, 쓸 수 있으면 찾은 책 목록
function search(q) {
  if (off || !SITE && !globalThis.window?.claude?.use) return Promise.resolve(null);
  const id = flat(q); if (!seen.has(id)) seen.set(id, (SITE ? viaApi(q) : viaMcp(q)).then(l => l && l.filter(b => b?.title).slice(0, 5).map(b => ({ title: String(b.title).slice(0, 80), by: String(b.by || ''), pub: String(b.pub || ''), kind: '', about: String(b.about || ''), topics: [], from: String(b.from || ''), pic: /^data:image\/(jpeg|png|webp|gif);base64,/.test(b.cover_data) ? b.cover_data : SITE && /^https:/.test(b.cover) ? b.cover : '', src: srcOf(b) }))).catch(() => { seen.delete(id); return null; }));
  return seen.get(id);
}
// 베스트셀러(YES24 종합 순위). 배포 사이트와 내 컴퓨터 서버에서만 가져올 수 있고, 못 가져오면 빈 목록
let hot; const best = () => hot ||= !SITE ? Promise.resolve([]) : fetch('/api/book?best=1', { signal: AbortSignal.timeout(20000) }).then(r => r.ok ? r.json() : { items: [] }).then(j => j.items.map(b => ({ title: b.title, by: b.by, pub: b.pub, about: b.about, kind: b.kind, rank: b.rank, top: b.top, fresh: b.fresh, topics: [], from: b.from, pic: /^https:/.test(b.cover) ? b.cover : '', src: srcOf(b) }))).catch(() => { hot = null; return []; });
// 책 소개가 필요할 때: 제목과 작가가 맞는 책의 소개와 출처. 없으면 null
async function intro(title, by) { const last = flat(String(by || '').split(/[,\s]+/).filter(x => x && x !== '외').at(-1)); return (await search(title))?.find(x => x.about && flat(x.title).startsWith(flat(title)) && (last ? flat(x.by).includes(last) : flat(x.title) === flat(title))) || null; }
// 표지만 필요할 때: 제목이 맞고 작가도 어긋나지 않는 책
// 실제로 출간된 책의 표지(Open Library). 검색 API 키가 없을 때 씁니다. 눈으로 확인한 것만 적었어요
const OL = { '폭풍의 언덕': 14840566, '오만과 편견': 14552693, '데미안': 13613996, '호밀밭의 파수꾼': 12809446, '노인과 바다': 12849385, '어린 왕자': 15278555, '위대한 개츠비': 7256502, '빨강 머리 앤': 14640170, '브람스를 좋아하세요...': 15145479, '제인 에어': 15133277, '작은 아씨들': 8775559, '프랑켄슈타인': 12356249, '레베카': 15204749, '이상한 나라의 앨리스': 10527843, '변신': 12820198, '이방인': 13151269, '드라큘라': 12216503, '셜록 홈즈의 모험': 6717853, '그리고 아무도 없었다': 12855114, '비밀의 화원': 12622062, '멋진 신세계': 8231823 };
const KO = ['폭풍의 언덕', '오만과 편견', '데미안', '호밀밭의 파수꾼', '노인과 바다', '어린 왕자', '위대한 개츠비', '빨강 머리 앤']; // 이 가운데 한국어판 표지
// 책이 많아도 네 권씩 차례로 찾아요
let going = 0; const line = [], turn = async f => { if (going >= 4) await new Promise(ok => line.push(ok)); going++; try { return await f(); } finally { going--; line.shift()?.(); } };
const cover = async (t, by) => await turn(() => shop(t, by)).catch(e => { if (!OL[t] && !off) throw e; return null; }) || (OL[t] ? { cover: `https://covers.openlibrary.org/b/id/${OL[t]}-L.jpg`, link: `https://covers.openlibrary.org/b/id/${OL[t]}-L.jpg`, from: 'Open Library' } : null);
async function shop(title, by) {
  let l = await search(title); if (l === null && !off) { await new Promise(ok => setTimeout(ok, 1500)); l = await search(title); } if (!l) throw Error('검색 못 함');
  const pick = l => match.choose(title, by, l.filter(x => x.pic)); let b = pick(l); const s = match.bare(title);
  if (!b && s && s !== title) b = pick(await search(s) || []); // 부제나 괄호를 떼고 한 번 더
  return b ? { cover: b.pic, link: b.src[0]?.url, from: b.from } : null; }
// 위키데이터(CC0)에서 모은 책 목록. 처음 찾을 때 한 번만 불러옵니다
let loading; const load = () => globalThis.BOOKS ? Promise.resolve() : loading ||= new Promise(ok => { const s = document.createElement('script'); s.src = 'books.js'; s.onload = s.onerror = () => ok(); document.head.append(s); });
const josa = t => { const c = t.charCodeAt(t.length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 ? '이' : '가'; };
const card = ([title, by, kind, y, page]) => ({ title, by, pub: y ? `${y < 0 ? '기원전 ' + -y : y}년 발표` : '', kind: kind && kind !== '시' ? '소설' : '', about: `${by}${josa(by)} 쓴 ${kind || '책'}이에요.`.replace(/([가-힣])이에요\.$/, (m, c) => (c.charCodeAt(0) - 0xAC00) % 28 ? m : c + '예요.'), topics: [], from: '위키데이터', src: [{ url: 'https://ko.wikipedia.org/wiki/' + encodeURIComponent(page || title), title: '위키백과에서 보기' }] });
async function catalog(q) {
  await load(); const all = globalThis.BOOKS || [], n = flat(q), words = String(q).split(/\s+/).map(flat).filter(Boolean); if (n.length < 2 && !all.some(b => flat(b[0]) === n)) return { exact: [], near: [] };
  const exact = all.filter(b => flat(b[0]) === n), near = exact.length ? [] : all.filter(b => { const t = flat(b[0]); return t.startsWith(n) || n.length > 3 && t.length > 3 && n.startsWith(t) || words.length > 1 && words.every(w => (t + flat(b[1])).includes(w)); }).sort((a, b) => a[0].length - b[0].length);
  return { exact: exact.slice(0, 4).map(card), near: near.slice(0, 4).map(card) };
}

// 신작: 2026-12-24에 기사에서 제목과 작가를 확인한 책만. [제목, 작가, 출판사, 한 줄 소개, 분야, 확인한 기사]
const A = 'https://www.newstap.co.kr/news/articleView.html?idxno=338713', B = 'https://www.fnnews.com/news/202612101243107226';
const NEW = [
  ['소설 보다: 겨울 2026', '김채원, 남의현, 현호정', '문학과지성사, 2026년 12월', '이번 겨울의 단편 세 편과 작가 인터뷰를 묶었어요.', '한국 소설', 'https://www.ksw-news.com/news/articleView.html?idxno=3072624'],
  ['가호', '무라카미 하루키', '문학동네, 2026년', '무라카미 하루키가 3년 만에 낸 장편소설이에요.', '소설', A],
  ['아코디언', '천명관', '2026년', '천명관이 10년 만에 낸 장편소설이에요.', '한국 소설', A],
  ['시간의 감촉', '은희경', '2026년', '은희경이 7년 만에 낸 장편소설이에요.', '한국 소설', A],
  ['투명한 나선', '히가시노 게이고', '2026년', '추리소설 작가 히가시노 게이고의 신작이에요.', '추리·스릴러', A],
  ['사고외주', '홍진기', '2026년', 'AI에게 생각을 맡기면서 스스로 묻고 판단하는 일이 줄어드는 문제를 다뤄요.', '인문·사회', A],
  ['서늘한 대화', '정재승', '어크로스, 2026년', '기술이 일과 교육을 어떻게 바꿀지 여러 사람과 나눈 대담이에요.', '인문·사회', A],
  ['공부의 종말', '로랑 알렉상드르, 올리비에 바보', '부키, 2026년', 'AI가 답을 주는 시대에 배움이 무엇인지 물어요.', '인문·사회', A],
  ['트렌드 코리아 2027', '김난도 외', '미래의창, 2026년', '2027년 한국의 소비 흐름을 내다본 책이에요.', '경제·투자', B],
].map(([title, by, pub, about, g, url]) => ({ title, by, pub, about, g, kind: /소설|추리/.test(g) ? '소설' : g === '경제·투자' ? g : '인문·사회', topics: [], src: [{ url, title: '출간 기사' }] }));
const fits = (g, kinds) => kinds.some(k => k === g || k === '한국 소설' && g === '한국 소설');
const MAX = 12;
// 기사로 확인한 신작 다음에, YES24에서 최근 석 달 안에 나온 인기 책을 이어요
const fresh = (me, hits = []) => { const by = (a, b) => fits(b.g || b.kind, me.kinds) - fits(a.g || a.kind, me.kinds); return [...[...NEW].sort(by), ...hits.filter(b => b.fresh && !NEW.some(n => flat(n.title) === flat(b.title))).sort(by)].slice(0, MAX); };
// 좋아할 책: 읽었던 책과 고른 분야에서 하나씩 번갈아 뽑고, 왜 골랐는지 밝힙니다
function likes(me, hits = []) {
  const pools = [...me.read.map(t => [talk.recommendOffline(t, me.read, MAX), `『${t}』와 분위기가 닮았어요`]), ...me.kinds.map(k => [[...talk.recommendOffline(k, me.read, MAX), ...NEW.filter(b => b.g === k), ...hits.filter(b => b.kind === k)], `${k}, 좋아한다고 했어요`])].filter(p => p[0].length), out = [];
  for (let i = 0; i < 40 && out.length < MAX; i++) for (const [l, why] of pools) { const b = l[i]; if (b && out.length < MAX && !out.some(x => flat(x.title) === flat(b.title)) && !me.read.includes(b.title)) out.push({ title: b.title, by: b.by, why }); }
  return out.sort((a, b) => KO.includes(b.title) - KO.includes(a.title));
}
// YES24 표지 주소에서 같은 책의 책등 사진 주소
const spineOf = u => { const m = /^https:\/\/image\.yes24\.com\/goods\/(\d+)\//.exec(u || ''); return m ? `https://image.yes24.com/goods/${m[1]}/SIDE/XL` : ''; };
// 함께 빌린 책(도서관 정보나루). 연결되지 않았거나 응답이 없으면 null
const ask = p => !SITE ? Promise.resolve(null) : fetch('/api/book?' + new URLSearchParams(p), { signal: AbortSignal.timeout(25000) }).then(r => r.ok ? r.json() : null).then(j => j && j.items).catch(() => null);
const together = titles => ask(titles.map(t => ['with', t]));
// 장르별로 오래 사랑받은 책, 읽은 책을 쓴 작가의 다른 책(둘 다 YES24)
const genre = g => ask([['genre', g]]), sameAuthor = titles => ask(titles.map(t => ['author', t]));
globalThis.bookdb = { together, genre, sameAuthor, spineOf, search, best, intro, cover, catalog, load, NEW, fresh, likes, SERVER, flat };
}
