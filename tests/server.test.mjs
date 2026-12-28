import test from 'node:test'; import assert from 'node:assert/strict'; import http from 'node:http'; import { makeServer, MODEL, DAY_MAX, PIXAI, CIVITAI, EDIT, GEMINI, GPT } from '../server.mjs';
const run = async (opt, fn) => { const s = makeServer(opt); await new Promise(r => s.listen(0, '127.0.0.1', r)); const port = s.address().port; try { await fn((p, h = {}) => new Promise((ok, no) => http.get({ port, host: '127.0.0.1', path: p, headers: { host: '127.0.0.1:' + port, 'sec-fetch-site': 'same-origin', ...h } }, r => { const b = []; r.on('data', d => b.push(d)); r.on('end', () => ok({ code: r.statusCode, h: r.headers, body: Buffer.concat(b).toString() })); }).on('error', no))); } finally { s.close(); } };
const Q = '/draw?who=heath&style=semi&seed=7';
test('화면은 열리고 폴더 밖과 다른 주소는 막힌다', () => run({}, async get => {
  assert.equal((await get('/')).code, 200); for (const p of ['/..%2f.env', '/%2e%2e/server.mjs', '/..%5cREADME.md']) assert.equal((await get(p)).code, 404, p);
  assert.equal((await get('/', { host: 'evil.test' })).code, 403); assert.equal((await get(Q, { 'sec-fetch-site': 'cross-site' })).code, 403);
}));
test('키가 없으면 무료 서비스로 넘긴다', () => run({}, async get => { const r = await get(Q); assert.equal(r.code, 302); assert.match(r.h.location, /^https:\/\/image\.pollinations\.ai\//); }));
test('키가 있으면 학습한 그림체로 요청하고 키는 화면에 안 나간다', async () => { const calls = [];
  const fake = async (u, o) => { calls.push([String(u), o]); return calls.length % 2 ? Response.json({ images: [{ url: 'https://v3b.fal.media/a.jpg' }] }) : new Response('그림'); };
  await run({ key: '비밀', lora: 'https://v3b.fal.media/l.safetensors', trigger: 'tt', fetch: fake }, async get => { const r = await get(Q); assert.equal(r.code, 200); assert.equal(r.h['x-drawn-by'], 'fal-style'); assert.ok(!JSON.stringify(r).includes('비밀'));
    assert.equal(calls[0][0], 'https://fal.run/' + MODEL); const b = JSON.parse(calls[0][1].body); assert.equal(b.loras.length, 1); assert.match(b.prompt, /^tt, semi-realistic digital illustration, detailed face, painterly shading, waist-up/); assert.equal(calls[1][1].headers, undefined); }); });
test('직접 만든 인물 문구는 안전한 글자만 받는다', () => run({}, async get => {
  const q = l => '/draw?style=semi&seed=7&look=' + encodeURIComponent(l); assert.equal((await get(q('close-up of a adult woman, long black hair'))).code, 302);
  for (const l of ['adult woman, long black hair', 'close-up of a <script>alert(1)</script>', 'close-up of ' + 'a'.repeat(700)]) assert.equal((await get(q(l))).code, 400, l); }));
test('모르는 설정, 이상한 그림 주소, 하루 한도를 막는다', async () => {
  await run({ key: 'k', fetch: async () => Response.json({ images: [{ url: 'http://127.0.0.1/x' }] }) }, async get => { assert.equal((await get('/draw?who=__proto__&style=web&seed=1')).code, 400); assert.equal((await get(Q)).code, 502); for (let i = 1; i < DAY_MAX; i++) await get(Q); assert.equal((await get(Q)).code, 429); }); });

test('적은 모습을 그림 문구로 바꾼다', async () => { globalThis.live = {}; await import('../frontend/make.js');
  assert.equal(make.offline('짧은 갈색 머리의 슬픈 청년').look, 'portrait of an adult man, brown hair, short hair, melancholic expression'); assert.match(make.offline('긴 검은 머리의 차가운 여자').look, /adult woman, black hair, long hair, cold/);
  assert.equal(make.offline('예쁜 사람'), null); assert.equal(make.clean('close-up of <b>한글</b> x;'), 'close-up of b b x'); });

test('PixAI 키가 있으면 고른 그림체로 그리고, 기다렸다 받고, 키를 밖으로 내보내지 않는다', async () => { const calls = []; let n = 0;
  const fake = async (u, o = {}) => { calls.push([String(u), o]); if (String(u).endsWith('image/create')) return Response.json({ id: 'T', status: 'waiting' }); if (String(u).includes('/task/')) return n++ ? Response.json({ id: 'T', status: 'completed', outputs: { mediaUrls: ['https://images-ng.pixai.art/a'] } }) : new Response('', { status: 404 }); return new Response('그림', { headers: { 'content-type': 'image/webp' } }); };
  await run({ pixai: '비밀', wait: 1, fetch: fake }, async get => { const r = await get(Q.replace("semi", "webtoon")); assert.equal(r.code, 200); assert.equal(r.h['x-drawn-by'], 'pixai'); assert.ok(!JSON.stringify(r).includes('비밀')); const b = JSON.parse(calls[0][1].body); assert.equal(calls[0][0], PIXAI + 'image/create'); assert.equal(b.style.key, 'korean-style'); assert.equal(b.seed, 7); assert.equal(calls.at(-1)[1].headers, undefined); }); });
test('PixAI가 거절하거나 낯선 주소를 주면 막는다', async () => {
  await run({ pixai: 'k', wait: 1, fetch: async () => new Response('', { status: 401 }) }, async get => { const r = await get(Q); assert.equal(r.code, 502); assert.match(r.body, /키/); });
  await run({ pixai: 'k', wait: 1, fetch: async () => Response.json({ id: 'T', status: 'completed', outputs: { mediaUrls: ['https://evil.test/a'] } }) }, async get => assert.equal((await get(Q)).code, 502)); });
test('Civitai 키가 있으면 그림을 받아오고 키를 밖으로 내보내지 않는다', async () => { const calls = []; const fake = async (u, o = {}) => { calls.push([String(u), o]); if (o.method === 'POST') return Response.json({ id: 'w1', status: 'processing', steps: [{}] }); if (String(u).startsWith(CIVITAI)) return Response.json({ id: 'w1', status: 'succeeded', steps: [{ output: { images: [{ url: 'https://orchestration-new.civitai.com/v2/consumer/blobs/a' }] } }] }); return new Response('그림', { headers: { 'content-type': 'image/jpeg' } }); };
  await run({ civitai: '비밀', wait: 1, fetch: fake }, async get => { const r = await get(Q); assert.equal(r.code, 200); assert.equal(r.h['x-drawn-by'], 'civitai'); assert.ok(!JSON.stringify(r).includes('비밀')); assert.match(JSON.parse(calls[0][1].body).steps[0].input.prompt, /1boy, solo, adult man/); assert.equal(calls.at(-1)[1].headers, undefined); });
  await run({ civitai: 'k', wait: 1, fetch: async () => new Response('', { status: 401 }) }, async get => assert.match((await get(Q)).body, /Civitai 키/)); });
test('fal 키만 있으면 기준 그림을 같이 보내 같은 얼굴로 그린다', async () => { const calls = []; const fake = async (u, o = {}) => { calls.push([String(u), o]); return o.method === 'POST' ? Response.json({ images: [{ url: 'https://v3b.fal.media/a.jpg' }] }) : new Response('그림', { headers: { 'content-type': 'image/jpeg' } }); };
  await run({ key: '비밀', fetch: fake }, async get => { const r = await get(Q); assert.equal(r.code, 200); assert.equal(r.h['x-drawn-by'], 'fal-same'); assert.ok(!JSON.stringify(r).includes('비밀')); assert.equal(calls[0][0], 'https://fal.run/' + EDIT); const b = JSON.parse(calls[0][1].body); assert.match(b.image_urls[0], /^data:image\/jpeg;base64,.{1000}/); assert.match(b.prompt, /same person/); assert.equal(calls[1][1].headers, undefined); }); });
test('그림체 문구가 맨 앞에 오고 인물 묘사는 그림체가 바뀌어도 같다', async () => { const vm = await import('node:vm'), fs = await import('node:fs'), c = vm.createContext({ encodeURIComponent }); vm.runInContext(fs.readFileSync(new URL('../frontend/cast.js', import.meta.url), 'utf8'), c); const { art } = c, st = art.OPT.style[1];
  assert.deepEqual(Object.values(st).map(x => x[0]), ['한국 웹툰', '일본 만화(흑백)', '일본 애니', '실사', '반실사', '3D 애니메이션']);
  for (const id of Object.keys(art.LOOK)) { assert.match(art.LOOK[id], /aged \d\d/); for (const k of Object.keys(st)) { const p = art.prompt(id, { style: k }); assert.ok(p.startsWith(st[k][1] + ', ' + art.LOOK[id].replace('close-up of', 'waist-up medium shot of'))); } } });
test('Gemini와 GPT 키로 기준 그림을 보내 그리고 키를 밖으로 내보내지 않는다', async () => { const pic = Buffer.from('그림').toString('base64');
  for (const [opt, url, by, reply] of [[{ gemini: '비밀' }, GEMINI, 'gemini', { steps: [{ type: 'thought' }, { type: 'model_output', content: [{ type: 'image', data: pic }] }] }], [{ openai: '비밀' }, GPT + 'edits', 'gpt', { data: [{ b64_json: pic }] }]]) {
    const calls = []; await run({ ...opt, fetch: async (u, o) => { calls.push([String(u), o]); return Response.json(reply); } }, async get => { const r = await get(Q); assert.equal(r.code, 200); assert.equal(r.body, '그림'); assert.equal(r.h['x-drawn-by'], by); assert.ok(!JSON.stringify(r).includes('비밀')); assert.equal(calls[0][0], url); assert.match(calls[0][1].body, /same person/); assert.ok(calls[0][1].body.length > 10000); assert.equal(JSON.parse(calls[0][1].body).store, false); });
    await run({ ...opt, fetch: async () => new Response('', { status: 401 }) }, async get => assert.match((await get(Q)).body, /키나 결제/)); } });

test('책 검색 API: 제목이 맞는 책만, 이상한 주소는 빼고, 키는 숨기고, 같은 책은 다시 묻지 않는다', async () => { const calls = [], it = (title, author, more) => ({ title, author, adultYn: 'N', cover: 'https://image.yes24.com/goods/1/L', link: 'https://www.yes24.com/product/goods/1', ...more });
  const fake = async (u, o) => { calls.push([String(u), o]); return Response.json({ success: true, data: { items: [it('데미안 컬러링북', '다른 사람'), it('데미안 (양장)', '헤르만 헤세 저'), it('데미안', '헤르만 헤세 저', { cover: 'https://evil.test/a' }), it('싯다르타', '헤르만 헤세 저')] } }); }, Q2 = '/api/book?' + new URLSearchParams({ q: '데미안' });
  await run({ yes24: '비밀', fetch: fake }, async get => { const r = await get(Q2); assert.equal(r.code, 200); const l = JSON.parse(r.body).items; assert.deepEqual(l.map(b => b.title), ['데미안', '데미안 컬러링북', '데미안 (양장)']); assert.equal(l[0].cover, ''); assert.equal(l[0].from, 'YES24'); assert.ok(!JSON.stringify(r).includes('비밀')); assert.equal(calls[0][1].headers['X-Api-Key'], '비밀'); await get(Q2); assert.equal(calls.length, 1);
    assert.equal((await get(Q2, { 'sec-fetch-site': 'cross-site' })).code, 403); });
  await run({}, async get => assert.equal((await get(Q2)).code, 503)); await run({ yes24: 'k', fetch: async () => new Response('', { status: 401 }) }, async get => assert.equal((await get('/api/book?q=' + encodeURIComponent('다른 책'))).code, 502)); });
test('책 검색: YES24에 없으면 카카오에서 찾는다', async () => { const { searchBooks } = await import('../lib/books.mjs');
  const l = await searchBooks('없던 책', { yes24: 'a', kakao: 'b' }, async (u, o) => String(u).includes('yes24') ? new Response('', { status: 404 }) : (assert.equal(o.headers.Authorization, 'KakaoAK b'), Response.json({ documents: [{ title: '없던 책', authors: ['누구'], publisher: '출판', datetime: '2026-12-01T00:00:00', contents: '소개', url: 'https://search.daum.net/x', thumbnail: 'http://search1.kakaocdn.net/a' }] })));
  assert.equal(l[0].from, '다음 책'); assert.match(l[0].cover, /^https:/); assert.equal(l[0].pub, '출판, 2026'); assert.equal(await searchBooks('x책', {}), null); });
test('MCP 서버: 도구 목록과 책 찾기', async () => { const { POST } = await import('../api/mcp.mjs'), ask = async o => { const r = await POST(new Request('http://x/', { method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', ...o }) })); return r.status === 202 ? 202 : r.json(); };
  assert.equal((await ask({ id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } })).result.protocolVersion, '2025-06-18'); assert.equal(await ask({ method: 'notifications/initialized' }), 202);
  assert.equal((await ask({ id: 2, method: 'tools/list' })).result.tools[0].name, 'search_books'); const r = await ask({ id: 3, method: 'tools/call', params: { name: 'search_books', arguments: { query: '소년이 온다', cover: true } } }); assert.equal(JSON.parse(r.result.content[0].text).items[0].by, '한강'); assert.equal((await ask({ id: 4, method: 'x' })).error.code, -32601); });
test('.env에서 숫자가 든 이름(YES24_API_KEY)도 읽는다', async () => { const fs = await import('node:fs'), os = await import('node:os'), path = await import('node:path'), { env } = await import('../server.mjs'); const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'dadoki-')), 'x.env'); fs.writeFileSync(f, '# 설명\r\nYES24_API_KEY=abc\r\nGEMINI_API_KEY=\r\n'); assert.deepEqual(env(f), { YES24_API_KEY: 'abc' }); });

test('베스트셀러: 수험서와 어린이책은 빼고 실제 순위를 그대로, 한 시간은 다시 묻지 않는다', async () => { const { bestBooks } = await import('../lib/books.mjs'); let n = 0; const it = (sortOrder, title, k, more) => ({ sortOrder, title, author: '헤르만 헤세 저/박병덕 역', goodsSortNm: '국내도서-' + k, adultYn: 'N', cover: 'https://image.yes24.com/goods/1/L', link: 'https://www.yes24.com/product/goods/1', ...more });
  assert.equal(await bestBooks({}), null); await assert.rejects(bestBooks({ yes24: 'k' }, async () => new Response('', { status: 429 })));
  const get = async () => { n++; return Response.json({ data: { items: [it(1, '한국사 시험', '수험서 자격증'), it(2, '그림책', '어린이'), it(3, '성인', '인문', { adultYn: 'Y' }), it(4, '싯다르타', '소설/시/희곡'), it(5, '돈', '경제 경영')] } }); };
  const l = await bestBooks({ yes24: 'k' }, get); assert.deepEqual(l.map(b => [b.rank, b.title, b.by, b.kind]), [[4, '싯다르타', '헤르만 헤세', '소설'], [5, '돈', '헤르만 헤세', '경제·투자']]); await bestBooks({ yes24: 'k' }, get); assert.equal(n, 1); });

test('Claude: 키가 없으면 꺼지고, 책 밖의 입력은 막고, 검색 결과와 출처를 돌려준다', async () => { const { makeClaude, makeLimit } = await import('../lib/claude.mjs'), U = t => [{ role: 'user', content: t }];
  assert.equal((await makeClaude()({ messages: U('안녕') })).status, 503);
  const calls = [], says = [], client = { beta: { messages: { create: async q => { calls.push(q); return says.shift(); } } } }, ask = makeClaude({ client }), end = (content, stop_reason = 'end_turn') => ({ content, stop_reason, usage: {} });
  for (const messages of [null, [], [{ role: 'system', content: 'x' }], [{ role: 'user', content: [{ type: 'image' }] }], [{ role: 'assistant', content: 'x' }]]) assert.equal((await ask({ messages })).status, 400);
  assert.equal((await ask({ messages: U('가'.repeat(60001)) })).status, 413); assert.equal(calls.length, 0);
  says.push(end([{ type: 'server_tool_use' }], 'pause_turn'), end([{ type: 'text', text: '찾아볼게요' }, { type: 'web_search_tool_result', content: [{ type: 'web_search_result', url: 'https://a.kr', title: 'A' }] }, { type: 'text', text: '{"ok":1}' }]));
  const w = await ask({ messages: U('책'), web: true, model: 'x', system: 'x', max_tokens: 1e6 }); assert.deepEqual(w.body, { stop: 'end', text: '{"ok":1}', sources: [{ url: 'https://a.kr', title: 'A' }] });
  assert.equal(calls[0].model, 'claude-opus-5-6'); assert.equal(calls[0].max_tokens, 8000); assert.notEqual(calls[0].system, 'x'); assert.equal(calls[0].tools[0].name, 'web_search'); assert.equal(calls[1].messages.length, 2);
  says.push(end([{ type: 'tool_use', id: '1', name: 'search_book', input: {} }], 'tool_use')); assert.equal((await ask({ messages: U('책'), book: true })).body.stop, 'tool_use');
  for (const s of ['refusal', 'max_tokens']) { says.push(end([], s)); assert.equal((await ask({ messages: U('책') })).status, 502); }
  let t = 0; const lim = makeLimit(() => t); for (let i = 0; i < 20; i++) assert.ok(lim('a')); assert.ok(!lim('a')); assert.ok(lim('b')); t = 61000; assert.ok(lim('a')); });
test('책 소개: YES24에 소개가 없으면 제목과 작가가 같은 다음 책 소개로 채우고 출처를 남긴다', async () => { const { searchBooks } = await import('../lib/books.mjs');
  const y = { data: { items: [{ title: '빈 소개 책', author: '김작가 저', publisher: '가나', adultYn: 'N', link: 'https://www.yes24.com/product/goods/9' }] } }, d = (authors, contents, publisher) => ({ title: '빈 소개 책', authors, contents, publisher, url: 'https://search.daum.net/x' });
  const get = docs => async u => Response.json(String(u).includes('yes24') ? y : { documents: docs });
  const [a] = await searchBooks('빈 소개 책', { yes24: 'k', kakao: 'k' }, get([d(['남작가'], '다른 책이다.', '가나'), d(['김작가'], '다른 판이다.', '다라'), d(['김작가'], '맞는 소개다.', '가나')]));
  assert.deepEqual([a.about, a.from, a.aboutFrom], ['맞는 소개다.', 'YES24', '다음 책']);
  const [b] = await searchBooks('빈 소개', { yes24: 'k', kakao: 'k' }, get([d(['남작가'], '다른 책이다.', '가나')])); assert.deepEqual([b.about, b.aboutFrom], ['', undefined]); });

test('함께 빌린 책: 여러 권과 겹친 책이 먼저, 읽은 책은 빼고, 키가 없거나 틀리면 지어내지 않는다', async () => {
  const { borrowedTogether } = await import('../lib/books.mjs'); const calls = [], isbn = { 데미안: '9788937460449', '어린 왕자': '9788932917245' }, B = (bookname, authors) => ({ book: { bookname, authors, publisher: '출판', publication_year: '2020' } });
  const get = async u => { u = new URL(u); calls.push(u.host); if (u.host === 'apis.yes24.com') { const t = u.searchParams.get('query'); return Response.json({ data: { items: [{ title: t + ' 해설', isbn13: '9780000000000' }, { title: t, isbn13: isbn[t] }] } }); }
    return Response.json({ response: { coLoanBooks: u.searchParams.get('isbn13') === isbn.데미안 ? [B('싯다르타 :장편소설', '지은이: 헤르만 헤세 ;옮긴이: 가'), B('이방인', '알베르 카뮈 지음')] : [B('데미안', '헤세'), B('이방인', '카뮈')] } }); };
  const l = await borrowedTogether(['데미안', '어린 왕자'], { yes24: 'a', library: 'b' }, get); assert.deepEqual(l.map(b => [b.title, b.by, b.with]), [['이방인', '알베르 카뮈', ['데미안', '어린 왕자']], ['싯다르타', '헤르만 헤세', ['데미안']]]);
  const n = calls.length; await borrowedTogether(['데미안'], { yes24: 'a', library: 'b' }, get); assert.equal(calls.length, n);
  assert.equal(await borrowedTogether(['데미안'], { yes24: 'a' }, get), null); await assert.rejects(borrowedTogether(['모순'], { yes24: 'a', library: 'x' }, async u => String(u).includes('yes24') ? Response.json({ data: { items: [{ title: '모순', isbn13: '9788998441012' }] } }) : Response.json({ response: { errCode: 'authErr', error: '틀림' } })));
});

test('장르별 책: 장르소설을 소개 글로 가르고, 세트와 예약 책, 뒤 권은 빼고, 쪽수를 남긴다', async () => {
  const { genreBooks, sameAuthor } = await import('../lib/books.mjs'), x = (title, bookIntroduction, o = {}) => ({ title, author: '김작가 저/이역 역', publisher: '출판', publishDate: '20200101', adultYn: 'N', goodsSortNm: '국내도서-소설/시/희곡', cover: 'https://image.yes24.com/goods/1/L', link: 'https://www.yes24.com/Product/Goods/1', pages: 200, contentDetail: { bookIntroduction }, ...o });
  const get = async () => Response.json({ data: { items: [x('[리커버] 밤의 탐정 (10만 부 기념판)', '탐정이 범인을 쫓는다.'), x('밤의 탐정', '탐정 이야기.'), x('별나라', '우주로 떠난다.'), x('살인 세트', '살인 사건.'), x('수사 2', '형사 이야기.'), x('내일 책', '형사 이야기.', { publishDate: '29990101' })] } });
  assert.deepEqual((await genreBooks('추리·스릴러', { yes24: 'k' }, get)).map(b => [b.title, b.by, b.pages, b.tags]), [['밤의 탐정', '김작가', 200, ['짧은']]]);
  assert.equal(await genreBooks('고전', {}), null); assert.deepEqual(await genreBooks('constructor', { yes24: 'k' }, get), []);
  const find = async u => Response.json({ data: { items: new URL(u).searchParams.get('query') === '첫 책' ? [x('첫 책 해설', '', { author: '박해설 저' }), x('첫 책', '')] : [x('첫 책', ''), x('둘째 책', ''), x('남의 책', '', { author: '김작가팬 저' })] } });
  assert.deepEqual((await sameAuthor(['첫 책'], { yes24: 'k' }, find)).map(b => [b.title, b.with]), [['둘째 책', '첫 책']]);
});
test('묘사를 빠짐없이 옮기고, 이름과 제목은 보내지 않는다', async () => { await import('../frontend/scan.js'); const old = globalThis.fetch, sent = [];
  globalThis.fetch = async u => { sent.push(new URL(u).searchParams.get('q')); return Response.json({ responseStatus: 200, responseData: { translatedText: 'waist-length silver hair, purple eyes, a scar on the left cheek' } }); };
  try { const o = await make.fromText('리제는 허리까지 오는 은발에 보라색 눈, 왼쪽 뺨에 흉터가 있는 여기사', ['리제', '어느 책'], () => {}); assert.ok(!sent.join().includes('리제')); assert.equal(o.look, 'portrait of an adult woman, waist-length silver hair, purple eyes, a scar on the left cheek');
    const p = art.say(o.look, { style: 'webtoon' }); assert.match(p, /purple eyes, a scar/); assert.doesNotMatch(p, /sleek modern black outfit|almond eyes/); // 그림체가 묘사를 덮지 않아요
    globalThis.fetch = async () => { throw Error('끊김'); }; const f = await make.fromText('보라색 눈에 붉은 망토를 걸친 여자', [], () => {}); assert.match(f.look, /red cloak, purple eyes/); } finally { globalThis.fetch = old; } });
test('책 문단에서 생김새 문장만 고르고, 그릴 수 없는 부탁은 거른다', () => { const t = '그는 키 큰 사내였다. 짙은 눈썹 아래 잿빛 눈은 웃지 않았다. 비가 그친 지 한참이 지났다.'; assert.equal(scan.looks(t), '그는 키 큰 사내였다. 짙은 눈썹 아래 잿빛 눈은 웃지 않았다.');
  assert.equal(scan.join('검은 머리카락이\n이마를 덮은 사람이 서 있었지\n만 웃지 않았다.\n12'), '검은 머리카락이 이마를 덮은 사람이 서 있었지만 웃지 않았다.'); assert.ok(make.unfit('배우 누구처럼')); assert.ok(make.unfit('속옷 차림')); assert.equal(make.unfit('검은 갑옷을 입은 여기사'), ''); });
test('그림 열쇠는 서버에만 있고, 이상한 문구는 거절한다', async () => { const { makeDraw } = await import('../lib/draw.mjs'); let got; const d = makeDraw({ id: 'a', token: '비밀', fetch: async (u, o) => { got = [u, o]; return Response.json({ result: { image: Buffer.from('그림').toString('base64') } }); } }), q = l => new URLSearchParams({ look: l, style: 'anime', seed: 3 });
  const r = await d(q('portrait of an adult woman, purple eyes')); assert.equal(r.status, 200); assert.equal(r.body.toString(), '그림'); assert.ok(!JSON.stringify(r).includes('비밀')); assert.match(JSON.parse(got[1].body).prompt, /purple eyes/); assert.equal((await d(q('<script>'))).status, 400); assert.equal((await makeDraw({})(q('portrait of an adult woman'))).status, 503); });
