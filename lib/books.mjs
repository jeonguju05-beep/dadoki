import '../frontend/match.js';
// 책 정보와 표지 찾기: YES24 Open API, 없으면 카카오(다음) 책 검색. 둘 다 무료 키가 필요해요
export const YES24 = 'https://apis.yes24.com/v1/goods/itemList', KAKAO = 'https://dapi.kakao.com/v3/search/book';
export const flat = s => String(s || '').replace(/<[^>]*>|[^0-9a-zA-Z가-힣]/g, '').toLowerCase();
const plain = s => String(s || '').replace(/<[^>]*>/g, ' ').replace(/&(nbsp|amp|lt|gt|quot|#39);/g, ' ').replace(/\s+/g, ' ').trim();
// 책 소개는 앞부분만. 문장 중간에서 끊기면 마지막 문장까지만 보여줘요
const short = s => { const t = plain(s); if (t.length <= 300 && (!t || /[.!?…”’"'』」)]$/.test(t))) return t; const c = t.slice(0, 300), i = c.lastIndexOf('. '); return i > 40 ? c.slice(0, i + 1) : c + '…'; };
const host = (u, re) => { try { const x = new URL(String(u).replace(/^http:/, 'https:')); return x.protocol === 'https:' && re.test(x.hostname) ? x.href : ''; } catch { return ''; } };
const year = s => String(s || '').slice(0, 4).match(/^\d{4}$/)?.[0] || '';
const FROM = {
  yes24: { name: 'YES24', ask: (q, key) => [YES24 + '?' + new URLSearchParams({ query: q, category: 'BOOK', pageSize: 40 }), { 'X-Api-Key': key }],
    read: j => (j.data?.items || []).filter(x => x.adultYn !== 'Y').map(x => ({ title: plain(x.title), by: plain(x.author), pub: [plain(x.publisher), year(x.publishDate)].filter(Boolean).join(', '), about: short(x.contentDetail?.bookIntroduction), cover: host(x.cover, /^image\.yes24\.com$/), link: host(x.link, /^(www|m)\.yes24\.com$/) })) },
  kakao: { name: '다음 책', ask: (q, key) => [KAKAO + '?' + new URLSearchParams({ query: q, size: 50 }), { Authorization: 'KakaoAK ' + key }],
    read: j => (j.documents || []).map(x => ({ title: plain(x.title), by: (x.authors || []).map(plain).join(', '), pub: [plain(x.publisher), year(x.datetime)].filter(Boolean).join(', '), about: short(x.contents), cover: host(x.thumbnail, /(^|\.)(kakaocdn|daumcdn)\.net$/), link: host(x.url, /(^|\.)daum\.net$/) })) },
};
const memo = new Map(); // 약관에 맞게 파일로 저장하지 않고 한 시간만 기억
// 소개가 비어 있는 책은 다음 책에서 제목과 작가가 같은 책을 찾아 채우고, 어디서 왔는지 남겨요. 같은 출판사 책을 먼저 봐요
const who = s => flat(String(s || '').split(/[\/,]/)[0].replace(/\s*(원저|저|글|편)$/, ''));
async function fillAbout(items, key, get) {
  if (!key) return items; const asks = new Map();
  return Promise.all(items.map(async b => {
    if (b.about) return b; const t = b.title.replace(/\s*[(:].*$/, '') || b.title;
    if (!asks.has(t)) asks.set(t, (async () => { try { const [url, headers] = FROM.kakao.ask(t, key), r = await get(url, { headers, signal: AbortSignal.timeout(4000) }); return r.ok ? FROM.kakao.read(await r.json()) : []; } catch (e) { console.error('책 소개 채우기 오류', e.message); return []; } })());
    const same = (await asks.get(t)).filter(x => x.about && x.link && flat(x.title.replace(/\s*[(:].*$/, '')) === flat(b.title) && who(b.by) && flat(x.by).includes(who(b.by))), pub = x => flat(x.pub.split(',')[0]);
    const x = same.find(x => pub(x) === pub(b)) || same[0]; return x ? { ...b, about: x.about, aboutFrom: FROM.kakao.name, aboutLink: x.link } : b;
  }));
}
// 돌려주는 값: 키가 하나도 없으면 null, 있으면 가장 가까운 책 최대 5권
export async function searchBooks(q, keys = {}, get = fetch) {
  q = String(q || '').trim().slice(0, 60); const use = Object.keys(FROM).filter(k => keys[k]); if (!q || !use.length) return null;
  const id = use + '|' + flat(q), old = memo.get(id); if (old && Date.now() - old.t < 36e5) return old.items;
  let failed = null, asked = 0, spare = null; const near = b => match.score(q, '', b);
  for (const k of use) {
    let list; try { const [url, headers] = FROM[k].ask(q, keys[k]), go = () => get(url, { headers, signal: AbortSignal.timeout(8000) }); let r = await go(); if (r.status === 429 && k === use.at(-1)) { await new Promise(ok => setTimeout(ok, 1200)); r = await go(); } if (r.status === 404) list = []; else if (!r.ok) throw Error(`${FROM[k].name} ${r.status}`); else list = FROM[k].read(await r.json()); asked++; } catch (e) { failed = e; console.error('책 검색 오류', e.message); continue; }
    const words = q.split(/\s+/).map(flat).filter(Boolean), name = flat(q), seen = new Set();
    let items = list.filter(b => b.title && b.link && words.every(w => flat(b.title + b.by).includes(w))).sort((a, b) => near(b) - near(a) || flat(b.title).startsWith(name) - flat(a.title).startsWith(name))
      .filter(b => { const x = flat(b.title) + flat(b.by).slice(0, 3); return !seen.has(x) && seen.add(x); }).slice(0, 5).map(b => ({ ...b, from: FROM[k].name }));
    if (items.length && k !== 'kakao') items = await fillAbout(items, keys.kakao, get);
    // 딱 맞는 책이 없으면 다음 서점도 찾아보고, 거기도 없으면 처음 찾은 것을 보여줘요
    if (items.length && !items.some(b => near(b) >= 60)) { spare ||= items; if (k !== use.at(-1)) continue; items = spare; }
    if (items.length) { if (memo.size > 300) memo.clear(); memo.set(id, { t: Date.now(), items }); return items; }
  }
  if (!asked) throw failed; return spare || [];
}
// 베스트셀러: YES24 종합 순위에서 읽고 이야기하기 좋은 분야만. 순위 숫자는 YES24 것 그대로예요
const BEST = 'https://apis.yes24.com/v1/category/bestseller?categoryId=001&pageSize=100', GOOD = /-(소설|에세이|인문|역사|사회|경제|자기계발|자연과학|예술|종교|청소년)/;
let best; // 한 시간만 기억
export async function bestBooks({ yes24, kakao } = {}, get = fetch) {
  if (!yes24) return null; if (best && Date.now() - best.t < 36e5) return best.items;
  const r = await get(BEST, { headers: { 'X-Api-Key': yes24 }, signal: AbortSignal.timeout(8000) }); if (!r.ok) throw Error('YES24 베스트셀러 ' + r.status);
  const isNew = d => { const t = Date.parse(String(d || '').replace(/^(\d{4})(\d\d)(\d\d)$/, '$1-$2-$3')); return t <= Date.now() && Date.now() - t < 92 * 864e5; }; // 최근 석 달
  const raw = ((await r.json()).data?.items || []).filter(x => x.adultYn !== 'Y' && GOOD.test(x.goodsSortNm)), list = []; let top = 0, news = 0;
  // 순위 12권에, 그 아래에서 최근에 나온 책 12권까지 더해요
  for (const x of raw) { const rec = isNew(x.publishDate); if (top >= 12 && (!rec || news >= 12)) continue; const [b] = FROM.yes24.read({ data: { items: [x] } }); if (b.title && b.link && b.cover && !list.some(y => y.title === b.title)) list.push({ ...b, ...(top < 12 ? { top: !!++top } : { fresh: !!++news }), by: b.by.split('/')[0].replace(/\s*(원저|저|글|편)$/, ''), rank: +x.sortOrder, kind: ({ 소설: '소설', 에세이: '에세이', 경제: '경제·투자', 인문: '인문·사회', 사회: '인문·사회', 역사: '인문·사회', 자기: '자기계발', 자연: '과학·기술' })[x.goodsSortNm.match(/-(소설|에세이|경제|인문|사회|역사|자기|자연)/)?.[1]] || '', from: 'YES24' }); }
  const items = await fillAbout(list, kakao, get);
  if (items.length) best = { t: Date.now(), items }; return items;
}
// 함께 빌린 책: 읽은 책의 ISBN을 찾아, 도서관 정보나루에서 최근 36개월 동안 같이 대출된 책(책마다 10권까지)을 받아요
const LIB = 'https://data4library.kr/api/usageAnalysisList', main = s => plain(s).split(/\s*[:=\/(]/)[0].trim(), person = s => plain(s).split(/[;,]/)[0].replace(/^[^:]*:\s*/, '').replace(/\s*(지음|저|글|원작|지은이)$/, '').trim(), loans = new Map();
async function isbnOf(t, keys, get) {
  const same = (l, f) => l.find(x => flat(main(x.title)) === flat(main(t)) && f(x));
  if (keys.yes24) try { const [u, headers] = FROM.yes24.ask(t, keys.yes24), r = await get(u, { headers, signal: AbortSignal.timeout(8000) }); if (r.ok) { const x = same((await r.json()).data?.items || [], x => /^97[89]\d{10}$/.test(x.isbn13)); if (x) return x.isbn13; } } catch {}
  if (keys.kakao) try { const [u, headers] = FROM.kakao.ask(t, keys.kakao), r = await get(u, { headers, signal: AbortSignal.timeout(6000) }); if (r.ok) { const x = same((await r.json()).documents || [], x => /97[89]\d{10}/.test(x.isbn)); if (x) return x.isbn.match(/97[89]\d{10}/)[0]; } } catch {}
  return '';
}
async function loanedWith(t, keys, get) {
  const id = flat(t), old = loans.get(id); if (old && Date.now() - old.t < 864e5) return old.l; // 하루에 부를 수 있는 횟수가 정해져 있어 하루 동안 기억
  const isbn13 = await isbnOf(t, keys, get); if (!isbn13) return [];
  const r = await get(LIB + '?' + new URLSearchParams({ authKey: keys.library, isbn13, format: 'json' }), { signal: AbortSignal.timeout(10000) }); if (!r.ok) throw Error('정보나루 ' + r.status);
  const j = (await r.json()).response || {}; if (j.error || j.errCode) throw Error('정보나루 ' + (j.errCode || j.error));
  const l = [j.coLoanBooks || []].flat().map(x => x.book || x).filter(b => b?.bookname).map(b => ({ title: main(b.bookname), by: person(b.authors), pub: [plain(b.publisher), year(b.publication_year)].filter(Boolean).join(', ') }));
  if (loans.size > 500) loans.clear(); loans.set(id, { t: Date.now(), l }); return l;
}
// 읽은 책 여러 권과 겹쳐 빌린 책을 먼저, 그다음은 함께 많이 빌린 차례로. 키가 없으면 null
export async function borrowedTogether(titles, keys = {}, get = fetch) {
  if (!keys.library) return null; titles = [...new Set(titles.map(t => String(t).trim().slice(0, 60)).filter(Boolean))].slice(0, 5); if (!titles.length) return [];
  const got = await Promise.allSettled(titles.map(t => loanedWith(t, keys, get))), ok = got.filter(x => x.status === 'fulfilled'); if (!ok.length) { console.error('함께 빌린 책 오류', got[0].reason?.message); throw got[0].reason; }
  const own = new Set(titles.map(t => flat(main(t)))), sum = new Map();
  got.forEach((x, i) => x.value?.forEach((b, n) => { const k = flat(b.title); if (!k || own.has(k)) return; const o = sum.get(k) || { ...b, with: [], no: 0 }; if (!o.with.includes(titles[i])) { o.with.push(titles[i]); o.no += n; } sum.set(k, o); }));
  return [...sum.values()].sort((a, b) => b.with.length - a.with.length || a.no / a.with.length - b.no / b.with.length).slice(0, 20).map(({ no, ...b }) => b);
}
// 장르별로 오래 사랑받은 책: YES24 스테디셀러. 장르소설은 한데 섞여 있어서 책 소개에 나온 말로 갈라요
const N = '001001046', SPLIT = { '추리·스릴러': /추리|미스터리|스릴러|살인|범인|탐정|형사/, 'SF·판타지': /SF|우주|외계|행성|로봇|판타지|마법|시간 ?여행/, 로맨스: /로맨스|연애|첫사랑|사랑에 빠/ };
const SHELF = { 로맨스: [N + '011', N + '001'], '추리·스릴러': [N + '011'], 'SF·판타지': [N + '011'], '한국 소설': [N + '001'], 고전: [N + '013'], 소설: [N], 에세이: ['001001047'], '인문·사회': ['001001019', '001001022'], '경제·투자': ['001001025'], 자기계발: ['001001026'], '과학·기술': ['001001002'] };
const FEEL = { 따뜻: /따뜻|따스|위로|다정/, 유쾌: /유쾌|웃음|코믹|익살/, 무서운: /공포|오싹|섬뜩|소름|살인/, 어두운: /비극|상실|절망|죽음|참혹|학살|어둠|5·18|폭력|고통|슬픔/, 여운: /먹먹|여운|눈물|뭉클|애틋/, 생각: /철학|사유|성찰|질문을 던|묻는다/, 사랑: /사랑(?!받|을 (많이 )?받|을 한 ?몸)|연애/, 성장: /성장/, 가족: /가족|엄마|아버지|어머니/ };
const tidy = s => plain(s).replace(/^\s*\[[^\]]*\]\s*/, '').replace(/^초판본\s+/, '').replace(/\s*\([^)]*(판|부|에디션|커버|기념|세트)[^)]*\)\s*$/, '').trim(), notBook = /세트|달력|다이어리|미니북|필사|워크북|굿즈/, KIDS = /어린이|유아|만화|청소년|수험서|참고서|잡지/;
const card = x => { const [b] = FROM.yes24.read({ data: { items: [x] } }), intro = plain(x.contentDetail?.bookIntroduction), pages = +x.pages || 0; return b && { ...b, title: tidy(b.title), by: b.by.split('/')[0].replace(/\s*(원저|공저|등저|저|글|편)$/, ''), about: b.about, pages, tags: [...Object.keys(FEEL).filter(k => FEEL[k].test(intro)), ...(pages && pages <= 220 ? ['짧은'] : [])], from: FROM.yes24.name }; };
const today = () => new Date(Date.now() + 324e5).toISOString().slice(0, 10).replace(/-/g, ''), fine = x => x.adultYn !== 'Y' && !notBook.test(x.title) && !KIDS.test(x.goodsSortNm) && String(x.publishDate) <= today();
const shelves = new Map();
export async function genreBooks(genre, { yes24 } = {}, get = fetch) {
  if (!yes24) return null; if (!Object.hasOwn(SHELF, genre)) return []; const old = shelves.get(genre); if (old && Date.now() - old.t < 36e5) return old.l;
  const got = await Promise.allSettled(SHELF[genre].map(async id => { const r = await get('https://apis.yes24.com/v1/category/bestsellerSteady?' + new URLSearchParams({ categoryId: id, pageSize: 100, detail: 'Y' }), { headers: { 'X-Api-Key': yes24 }, signal: AbortSignal.timeout(8000) }); if (!r.ok) throw Error('YES24 스테디셀러 ' + r.status); return (await r.json()).data?.items || []; }));
  if (got.every(x => x.status === 'rejected')) throw got[0].reason;
  const seen = new Set(), l = got.flatMap(x => x.value || []).filter(x => fine(x) && !/(\s|Vol\.)([2-9]|\d\d)$/i.test(tidy(x.title)) && (!SPLIT[genre] || SPLIT[genre].test(x.title + ' ' + plain(x.contentDetail?.bookIntroduction)))).map(card).filter(b => b?.title && b.link && b.cover && !seen.has(flat(b.title)) && seen.add(flat(b.title))).slice(0, 60).map(b => ({ ...b, g: genre }));
  if (l.length && got.every(x => x.status === 'fulfilled')) shelves.set(genre, { t: Date.now(), l }); return l;
}
// 읽은 책을 쓴 작가의 다른 책. 작가 이름이 똑같은 책만
export async function sameAuthor(titles, { yes24 } = {}, get = fetch) {
  if (!yes24) return null; titles = [...new Set(titles.map(t => String(t).trim().slice(0, 60)).filter(Boolean))].slice(0, 5); const own = new Set(titles.map(t => flat(main(t))));
  const ask = async (q, detail) => { const r = await get(YES24 + '?' + new URLSearchParams({ query: q, category: 'BOOK', pageSize: 40, detail }), { headers: { 'X-Api-Key': yes24 }, signal: AbortSignal.timeout(8000) }); if (r.status === 404) return []; if (!r.ok) throw Error('YES24 ' + r.status); return (await r.json()).data?.items || []; }, writer = x => person(String(x.author || '').split('/')[0]);
  const got = await Promise.allSettled(titles.map(async t => { const b = (await ask(t, 'N')).find(x => flat(main(tidy(x.title))) === flat(main(t))), name = b && writer(b); if (!name) return []; const seen = new Set();
    return (await ask(name, 'Y')).filter(x => fine(x) && writer(x) === name).map(card).filter(x => { const k = flat(main(x?.title || '')); return k && x.link && !own.has(k) && !seen.has(k) && seen.add(k); }).slice(0, 4).map(x => ({ ...x, with: t })); }));
  if (got.length && got.every(x => x.status === 'rejected')) throw got[0].reason;
  const L = got.map(x => x.value || []), out = []; for (let i = 0; i < 4; i++) for (const l of L) if (l[i] && !out.some(o => flat(o.title) === flat(l[i].title))) out.push(l[i]); return out;
}
// 주소에 적힌 부탁을 보고 알맞은 것을 찾아요. 배포 사이트와 내 컴퓨터 서버가 같이 써요
export const lookup = (p, keys, get = fetch) => p.has('with') ? borrowedTogether(p.getAll('with'), keys, get) : p.has('author') ? sameAuthor(p.getAll('author'), keys, get) : p.has('genre') ? genreBooks(p.get('genre'), keys, get) : p.has('best') ? bestBooks(keys, get) : searchBooks(p.get('q'), keys, get);
export const keysOf = e => ({ yes24: e.YES24_API_KEY, kakao: e.KAKAO_REST_API_KEY, library: e.LIBRARY_API_KEY });
