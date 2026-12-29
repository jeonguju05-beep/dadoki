{
const $ = s => document.querySelector(s), phone = $('#phone'), KEY = 'reading-mate-demo-v1', DIR = 'assets/wuthering/';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const fresh = () => ({ view: 'hello', me: { step: 0, name: '', stuck: [], kinds: [], style: [], read: [], mins: 0, goal: 0, done: false }, find: null, dd: { step: 'book', msgs: [] }, thoughts: [], q: '', mins: 30, ch: 1, page: 0, total: 0, pageForm: false, pageErr: '', who: 'heath', sess: null, confirm: false, notice: '', chat: [], shelf: null, tab: '지도', scene: 0, step: 0, place: '', person: 'heath', noteTab: 'ask', pick: [0, 0, 0], a: ['', '', ''], text: '', saved: false, made: null, open: false, picked: false, meet: '', art: {}, opt: { style: 'webtoon' }, seed: 7, talkBook: '', talks: {}, deep: {}, side: 'pro', done: {}, rc: null, rev: null, essay: null, ps: null, pchats: {}, reviews: [], log: [], quotes: [], lib: [], keep: [], libSel: '', room: { wall: '', floor: '', off: [] }, roomOpen: false, roomSeen: 0, run: null, rec: null, calM: 0, calDay: '', mine: [], mk: null, v: 3 });
let S = fresh(), busy = false, wake = null, slide = false;
try { const old = JSON.parse(localStorage.getItem(KEY)); S = { ...S, ...old, ...(old?.v === 3 ? {} : { ch: 1, v: 3 }), ...(old && !old.me ? { view: 'hello', dd: { step: 'book', msgs: [] } } : {}) }; } catch {}
S.opt = { style: Object.hasOwn(art.OPT.style[1], S.opt?.style) ? S.opt.style : 'webtoon' }; // 없어진 그림체와 항목은 정리
for (const k of Object.keys(S.art || {})) if (!art.has(S.art[k]?.src)) delete S.art[k]; // 없어진 그림은 비우기
S.me = { ...fresh().me, ...S.me };
if (['rec', 'recs'].includes(S.dd?.step)) S.dd.step = 'book';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { return false; } };
const set = o => { Object.assign(S, o); roomSync(); save(); render(); };

// 직접 만든 그림이 있으면 그것을 먼저 씁니다.
const bg = k => S.art[k] ? `style="background-image:url(${S.art[k].src})"` : ''; // 인물을 구현하기 전에는 책 표지 그림

// 타이머: 1초씩 빼지 않고 시각 차이로 계산
const elapsed = () => { const s = S.sess; return s ? (s.pausedAt || Date.now()) - s.start - s.paused : 0; };
const left = () => Math.max(0, Math.ceil((S.sess.total - S.sess.skip - elapsed()) / 1000));
const clock = n => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
let atHome = false;
const WEB = document.body.classList.contains('web'), wide = WEB ? { matches: false, addEventListener() {} } : matchMedia('(min-width:1000px)'); // 웹사이트(index.html)에는 폰 틀과 홈 화면이 없어요
const pause = () => { if (S.sess && !S.sess.pausedAt) { S.sess.pausedAt = Date.now(); save(); } };
const resume = () => { const s = S.sess; if (s?.pausedAt) { s.paused += Date.now() - s.pausedAt; s.pausedAt = 0; save(); } };
async function keepAwake() { try { wake = await navigator.wakeLock?.request('screen'); } catch {} }
function start() {
  S.sess = { start: Date.now(), paused: 0, pausedAt: 0, total: S.mins * 60000, skip: 0, mode: S.mins ? 'lock' : 'free' };
  keepAwake(); if (matchMedia('(pointer:coarse)').matches) document.documentElement.requestFullscreen?.().catch(() => {});
  set({ view: 'read', confirm: false, notice: '', chat: [], a: ['', '', ''], text: '', pick: [0, 0, 0], saved: false, made: null, open: false });
}
function finish() {
  const s = S.sess, sec = Math.round((elapsed() + s.skip) / 1000), sh = S.shelf || { sec: 0, skipped: false };
  wake?.release?.().catch(() => {}); if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  set({ sess: null, view: 'shelf', confirm: false, shelf: { sec: sh.sec + (s.mode === 'free' ? sec : Math.min(sec, s.total / 1000)), skipped: sh.skipped || s.skip > 0 } }); prepareNotes();
}
function tick() {
  $('#skip').disabled = !(S.sess?.mode === 'lock' && left() > 5 && !atHome);
  if (S.sess?.mode !== 'lock' || document.hidden || atHome) return;
  if (left() <= 0) return finish();
  const b = $('#big'); if (b) b.textContent = clock(left());
}
setInterval(tick, 250);
document.addEventListener('visibilitychange', () => {
  if (!S.sess || S.sess.mode === 'open') return;
  if (document.hidden) pause(); else if (!atHome) { resume(); keepAwake(); if (S.view === 'read') { S.notice = '자리를 비운 동안 멈췄어요'; const n = $('#status'); if (n) n.textContent = S.notice; } }
});

const nav = v => `data-go="${v}"`;
const TABS = [['home', '책 고르기', '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>'], ['dadok', '독서중', '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M4 3l4 2h8l4-2v10a8 8 0 0 1-16 0zM8.500 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm7 0a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 13l-1.500 2 1.500 2 1.500-2z"/></svg>'], ['talk', '독서토론', '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h13v9H9l-4 4v-4H3zM18 8h3v9h-2v4l-4-4h-4v-2h7z"/></svg>'], ['pick', '책 추천', '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.500 6 6.500.5-5 4.200 1.600 6.300-5.600-3.500L6.400 20 8 13.700 3 9.500 9.500 9z"/></svg>'], ['shelf', '내 책장', '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4v16H5zM10 4h4v16h-4zM15.500 5l3.500-1 3 15-3.500 1z"/></svg>']];
const tabbar = on => `<nav class="tabbar">${TABS.map(([v, t, svg]) => `<button ${v === 'home' ? 'data-do="home"' : `data-go="${v}"`} aria-pressed="${on === v}">${svg}${t}</button>`).join('')}</nav>`;
const tagCover = (t, by) => `data-cover="${esc(t)}" data-by="${esc(by || '')}"`; // 서버로 열면 여기에 실제 표지를 붙여요
const TINT = ['#3d6f67', '#7a5a68', '#4d6485', '#8a6a45', '#5d6b4a', '#6a5b86', '#94604f'];
const plainCover = (t, by, cls = '') => `<span class="bookcover ${cls}" ${tagCover(t, by)} style="background:${TINT[[...t].reduce((n, c) => n + c.charCodeAt(0), 0) % TINT.length]}"><b>${esc(t)}</b><small>${esc(by || '')}</small></span>`;
const veil = (t, by) => `<span class="veil" aria-hidden="true" ${tagCover(t, by)}></span>`; // 유리판 뒤로 흐릿하게 비치는 표지
const anyCover = (t, by, cls) => COVER[t] ? cover(t, cls) : plainCover(t, by, cls);
// 찜한 책: 관심 있는 책을 담아두면 내 책장에 모여요
const kept = t => S.keep.some(x => bookdb.flat(x.t) === bookdb.flat(t));
const keepBtn = (t, by, word) => { const on = kept(t); return `<button type="button" class="keep ${word ? 'word' : ''}" data-keep="${esc(t)}" data-by="${esc(by || '')}" aria-pressed="${on}" aria-label="『${esc(t)}』 찜하기"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500C5.500 16 3 12.600 3 9a4.800 4.800 0 0 1 9-2.400A4.800 4.800 0 0 1 21 9c0 3.600-2.500 7-9 11.500z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>${word ? `<span>${on ? '찜했어요' : '찜하기'}</span>` : ''}</button>`; };
const keepToggle = d => { const t = d.keep, on = !kept(t); S.keep = on ? [{ t, by: d.by, d: logs.key() }, ...S.keep] : S.keep.filter(x => bookdb.flat(x.t) !== bookdb.flat(t)); save();
  if (S.view === 'shelf') return keepAt({}, '.keeps h2'); // 다른 화면에서는 보던 자리를 그대로 두고 단추만 바꿔요
  phone.querySelectorAll('[data-keep]').forEach(b => { if (bookdb.flat(b.dataset.keep) !== bookdb.flat(t)) return; b.setAttribute('aria-pressed', on); const s = b.querySelector('span'); if (s) s.textContent = on ? '찜했어요' : '찜하기'; }); };
const keeps = () => { const read = new Set(readBooks().map(bookdb.flat)), L = S.keep.filter(x => !read.has(bookdb.flat(x.t)));
  return `<section class="keeps recs2"><div class="pad"><h2 tabindex="-1">찜한 책${L.length ? ` ${L.length}권` : ''}</h2></div>${L.length ? rowbox(`<div class="covers recrow">${L.map(x => `<div class="bk"><button data-keepopen="${esc(x.t)}">${anyCover(x.t, x.by)}<b>${esc(x.t)}</b><small>${esc(x.by)}</small></button>${keepBtn(x.t, x.by)}</div>`).join('')}</div>`) : '<p class="pad small">궁금한 책의 하트를 누르면 여기에 모아둘 수 있어요.</p>'}</section>`; };
const detailView = () => { const F = S.find, o = F.info; return `<div class="view detail"><div class="fill scroll"><div class="dhero">${veil(o.title, o.by)}<button class="round" ${F.from ? `data-go="${F.from}" aria-label="돌아가기"` : 'data-do="home" aria-label="다른 책 보기"'}><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${anyCover(o.title, o.by)}</div>
  <article class="dsheet"><h1>${esc(o.title)}</h1><p class="dby">${esc(o.by)}</p><ul class="facts">${[o.pub, o.kind].filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="bookintro"><h2>책 소개</h2><p>${F.wait ? '소개를 불러오는 중이에요…' : esc(o.about) || '아직 소개 글을 찾지 못했어요.'}</p>${srcHtml(o)}</div><div class="dgo"><button class="main" data-do="choose">이 책 읽고 있어요</button>${keepBtn(o.title, o.by, 1)}</div></article></div></div>`; };
const findCard = () => {
  const F = S.find, o = F?.info; if (!F) return '';
  if (busy === 'find') return '<div class="pad"><p role="status">어떤 책인지 찾아보는 중이에요…</p></div>';
  if (!o && F.list?.length) return `<div class="foundlist"><p>${F.near ? '똑같은 제목은 없었어요. 혹시 이 책인가요?' : '어떤 책인가요?'}</p>${F.list.map((b, i) => `<button data-pickfound="${i}">${plainCover(b.title, b.by, 'mini')}<span><b>${esc(b.title)}</b>${[b.by, b.pub].filter(Boolean).map(esc).join('<br>')}<small>${esc(b.from)}</small></span></button>`).join('')}<button class="link" data-do="choose">모두 아니에요. 『${esc(F.q)}』 그대로 시작하기</button></div>`;
  return o ? '' // 찾은 책은 detailView가 보여줘요
    : `<article class="found2 none"><p>${F.web ? '찾아봤지만 확실한 정보가 없었어요. 작가 이름도 함께 적어보세요.' : '책 목록에서 찾지 못했어요. 제목을 짧게 줄이거나 작가 이름으로 찾아보세요.'}</p><button data-do="choose">『${esc(F.q)}』 그대로 시작하기</button></article>`;
};
// 메인 화면 추천: 취향에 맞는 책과 신작
let hits = [];
// 책 줄: 옆으로 넘기고, 양옆의 둥근 단추로도 넘겨요
const arrow = (d, t, p) => `<button type="button" class="round go ${d > 0 ? 'next' : 'prev'}" data-slide="${d}" aria-label="${t}" hidden><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
const rowbox = html => `<div class="rowbox">${html}${arrow(-1, '앞의 책 보기', 'M15 5l-7 7 7 7')}${arrow(1, '책 더 보기', 'M9 5l7 7-7 7')}</div>`;
const arrows = () => phone.querySelectorAll('.rowbox').forEach(r => { const l = r.firstElementChild; r.querySelector('.prev').hidden = l.scrollLeft < 8; r.querySelector('.next').hidden = l.scrollLeft + l.clientWidth > l.scrollWidth - 8; });
const pickOf = b => { const i = hits.indexOf(hits.find(h => h.title === b.title && h.by === b.by)); return i >= 0 ? `data-best="${i}"` : `data-intro="${esc(b.title)}" data-by="${esc(b.by)}"`; };
const recRow = l => rowbox(`<div class="covers recrow">${l.map(b => `<div class="bk"><button ${pickOf(b)}>${COVER[b.title] ? cover(b.title) : plainCover(b.title, b.by)}<b>${esc(b.title)}</b><small>${esc(b.by)}</small></button>${keepBtn(b.title, b.by)}<p>${esc(b.why || b.about)}</p>${b.src ? srcHtml(b) : ''}</div>`).join('')}</div>`);
const TILES = [['dadok', '독서중', '시간을 재고, 모르는 말을 찾고, 인물과 배경을 그려요.'], ['talk', '독서토론', '내 의견을 말하면 다독이가 반대편에도 서줘요.'], ['pick', '책 추천', '취향을 들려주면 잘 맞는 책을 같이 찾아요.']];
const tiles = () => `<div class="tiles">${TILES.map(([v, t, d]) => `<button data-go="${v}"><img class="tico" src="assets/hotel/i-${v === 'dadok' ? 'read' : v}.webp" alt=""><b>${t}</b><span>${d}</span></button>`).join('')}</div>`;
const feat = () => `<section class="recs2"><div class="pad"><h2>다독이가 고른 신작</h2></div>${rowbox(`<div class="feat">${bookdb.fresh(S.me, hits).map(b => `<button ${pickOf(b)}>${veil(b.title, b.by)}<span class="ft"><b>${esc(b.title)}</b><small>${esc(b.by)}</small><i>${esc(b.about)}</i></span>${anyCover(b.title, b.by)}</button>`).join('')}</div>`)}<p class="pad small" style="padding-top:0">기사나 YES24 출간일로 확인한 새 책이에요.</p></section>`;
const drawCta = () => '<section class="drawcta"><img src="assets/hotel/i-draw.webp" alt=""><div><h2>책 속 묘사로 등장인물 그리기</h2><p>생김새를 글로 적거나 책 페이지를 찍으면 그대로 그려드려요.</p></div><button class="main" data-go="people">인물 그리기</button></section>';
const homeRecs = () => { const L = bookdb.likes(S.me, hits); return `${feat()}<section class="recs2 like ${L.length && L.length < 4 ? 'few' : ''}"><div class="pad"><h2>${S.me.name ? esc(S.me.name) + '님이' : '내가'} 좋아할 책</h2></div>${L.length ? recRow(L) : '<div class="pad"><p>좋아하는 분야나 읽었던 책을 알려주시면 골라드릴게요.</p><button data-do="meedit">취향 알려주기</button></div>'}<div class="more"><p>어떤 책이 끌리는지 이야기해 주시면 더 잘 맞는 책을 찾아볼게요.</p><button data-go="pick">더 추천받기</button></div></section><section class="recs2 best">${bestHtml()}</section>`; };
// 지금 많이 읽는 책: YES24 종합 순위. 못 가져오면 자리를 비워 둬요
const bestHtml = () => hits.length ? `<div class="pad"><h2>지금 베스트셀러</h2></div>${rowbox(`<div class="ranks">${hits.filter(b => b.top).map((b, i) => `<button data-best="${i}"><em>${b.rank}</em>${plainCover(b.title, b.by, 'mini')}<span><b>${esc(b.title)}</b><small>${esc(b.by)}</small></span></button>`).join('')}</div>`)}<p class="pad small">YES24 종합 순위에서 소설, 에세이, 인문처럼 이야기 나누기 좋은 책만 골랐어요. 숫자는 종합 순위예요.</p>` : '';
bookdb.best().then(l => { hits = l; for (const b of l) found24.set(b.title + '|' + b.by, Promise.resolve({ cover: b.pic, link: b.src[0].url, from: b.from })); const e = phone.querySelector('.homerecs'); if (e && l.length) { e.innerHTML = homeRecs(); const w = phone.querySelector('.hall .scene'); if (w) { w.innerHTML = hallArts(); hall.draw(); } realCovers(); arrows(); } if (S.view === 'pick') sideDraw(); });
// 메인 화면의 다독이: 숨 쉬고 눈을 깜빡이고, 누르면 반응하고, 내가 들려준 생각을 먹고 조금씩 자랍니다
const fed = () => [...Object.values(S.talks), ...Object.values(S.pchats)].flat().filter(m => m.me).length + S.thoughts.reduce((n, t) => n + t.list.length, 0) + S.reviews.length + S.log.filter(x => x.note).length + S.quotes.filter(x => x.why).length;
const GROW = [[0, '아기 다독이', .82], [3, '호기심 다독이', .9], [10, '생각쟁이 다독이', 1], [25, '책 박사 다독이', 1.08]], grown = n => GROW.findLast(g => n >= g[0]);
// 3D 다독이(design/blender/dadok.py로 렌더링한 그림을 이어 붙인 것). 걷다가 멈춰서 생각하거나 책을 읽어요
const PETSAY = ['오늘은 몇 쪽까지 읽었어요?', '책 넘기는 소리가 좋아요!', '어떤 장면이 제일 오래 남았어요?', '저랑 책 이야기 할래요?', '답보다 질문이 더 맛있어요!'];
const PETDO = { idle: [20, 105, ['무슨 책 읽고 있어요?', '여기 있어요!']], walk: [12, 70, ['']], think: [20, 115, ['음… 주인공은 왜 그랬을까?', '나라면 어떻게 했을까…', '이 문장, 무슨 뜻일까?']], read: [24, 115, ['쉿, 지금 재밌는 부분이에요', '한 장만 더…']], hop: [12, 60, PETSAY] };
for (const k of Object.keys(PETDO)) new Image().src = `assets/hotel/${k}.webp`;
const pet = { act: 'idle', f: 0, x: .5, dir: 1, left: 1, say: '', n: 0 }, still = matchMedia('(prefers-reduced-motion:reduce)');
// 다독이의 방: 올해 다 읽은 책 한 권이 가구 하나예요. 해가 바뀌면 새 주제의 빈 방에서 다시 시작하고, 지난 방은 남겨둬요
const THEMES = [['', '숲속 서재', 'leaf', 'oak', {}], ['sea', '바닷가 서재', 'wave', 'sand', { window: '바다 창문', rug: '줄무늬 러그', armchair: '해변 의자', table: '등대 조명', bookcase: '돛단배 책장', fireplace: '물고기 어항', pendant: '유리 부표 조명', moon: '불가사리 장식', bear: '고래 인형', cat: '하얀 고양이' }], ['night', '별밤 서재', 'night', 'bone', { window: '밤하늘 창문', rug: '별 러그', armchair: '달걀 의자', table: '보름달 조명', bookcase: '별 책장', fireplace: '별 난로', garland: '별 가랜드', pendant: '행성 조명', moon: '토성 장식', bear: '토끼 인형', cat: '보랏빛 고양이' }]];
const themeOf = y => THEMES[(((y - 2026) % THEMES.length) + THEMES.length) % THEMES.length];
const ROOM = [['window', '창문'], ['rug', '둥근 러그'], ['armchair', '안락의자'], ['plant', '화분'], ['frame', '다독이 액자'], ['table', '협탁과 조명'], ['bookcase', '책꽂이'], ['cat', '낮잠 자는 고양이'], ['pouf', '폭신한 방석'], ['fireplace', '벽난로'], ['garland', '가랜드'], ['candle', '촛불', 'fireplace'], ['pendant', '천장 조명'], ['shelf', '벽 선반'], ['basket', '털실 바구니'], ['globe', '지구본', 'fireplace'], ['pile', '책 더미와 커피'], ['clock', '탁상시계', 'fireplace'], ['tea', '찻상'], ['moon', '달 장식'], ['gramophone', '축음기'], ['telescope', '망원경'], ['bear', '곰 인형', 'armchair'], ['trophy', '완독 트로피', 'shelf']]; // [이름표, 이름, 올려둘 가구]
const WALLS = [['leaf', '잎사귀'], ['stripe', '살구 줄무늬'], ['wave', '물결'], ['night', '밤하늘'], ['plain', '무늬 없음']], FLOORS = [['oak', '나무 마루'], ['sand', '모래빛 마루'], ['check', '체크'], ['bone', '헤링본'], ['plain', '무늬 없음']];
const thisYear = () => +logs.key().slice(0, 4), newRoom = y => ({ y, wall: '', floor: '', off: [] });
// 읽은 책과 해를 맞춰요. 해가 바뀌었으면 지난 방을 보관하고 새 방을 열어요
const roomSync = () => {
  const y = thisYear(), ends = {}, first = !S.got; for (const x of S.log) if (x.end) ends[x.book] = Math.max(ends[x.book] || 0, +x.d.slice(0, 4));
  if (S.dd.pos === 'done' && S.dd.book && S.done[S.dd.book] === undefined) S.done = { ...S.done, [S.dd.book]: true };
  S.got = logs.tally(S.got, readBooks(), { ends, past: S.me.read, year: y, first });
  if (!S.room.y) S.room = { ...newRoom(y), ...S.room, y }; else if (S.room.y !== y) { S.rooms = { ...S.rooms, [S.room.y]: S.room }; S.room = newRoom(y); S.roomSeen = 0; S.roomY = 0; }
};
const roomYear = () => S.roomY || S.room.y, roomAt = y => y === S.room.y ? S.room : S.rooms?.[y] || newRoom(y), roomBooks = y => S.got.filter(x => x.y === y).map(x => x.t);
const roomName = (r, y) => themeOf(y)[4][r[0]] || r[1], roomPic = (id, y) => `assets/room/${themeOf(y)[0] ? themeOf(y)[0] + '/' : ''}${id}.webp`;
const roomOf = (k, y = roomYear()) => roomAt(y)[k] || themeOf(y)[k === 'wall' ? 2 : 3];
const roomHtml = () => { const y = roomYear(), off = roomAt(y).off, L = ROOM.slice(0, roomBooks(y).length).filter(r => !off.includes(r[0])), on = new Set(L.map(r => r[0])); return `<div class="rwall w-${roomOf('wall')}"></div><div class="rfloor"><i class="f-${roomOf('floor')}"></i></div>${L.filter(r => !r[2] || on.has(r[2])).map(r => `<img class="r-${r[0]} ${themeOf(y)[0]}" src="${roomPic(r[0], y)}" alt="">`).join('')}`; };
const nBooks = () => roomBooks(S.room.y).length, roomNew = () => nBooks() > S.roomSeen ? ROOM[Math.min(nBooks(), ROOM.length) - 1] : null;
const roomPanel = () => { const y = roomYear(), now = y === S.room.y, B = roomBooks(y), off = roomAt(y).off, years = [...new Set([S.room.y, ...S.got.map(x => x.y)])].filter(Boolean).sort((a, b) => b - a);
  const sw = (k, l) => `<div class="rchips">${l.map(([id, name]) => `<button type="button" data-room="${k}:${id}" aria-pressed="${roomOf(k) === id}"><i class="sw ${k[0]}-${id}"></i><span>${name}</span></button>`).join('')}</div>`;
  const item = (r, i) => i < B.length ? `<button type="button" data-room="item:${r[0]}" aria-pressed="${!off.includes(r[0])}"><img src="${roomPic(r[0], y)}" alt=""><span>${roomName(r, y)}<small>『${esc(B[i])}』</small></span></button>` : now ? `<button type="button" disabled><img src="${roomPic(r[0], y)}" alt=""><span>${roomName(r, y)}<small>${i + 1}권째에 생겨요</small></span></button>` : '';
  return `<div class="roompanel">${years.length > 1 ? `<div class="chips">${years.map(v => `<button type="button" data-room="year:${v}" aria-pressed="${v === y}">${v}년 ${themeOf(v)[1]}</button>`).join('')}</div>` : ''}<h3>가구 ${Math.min(B.length, ROOM.length)} / ${ROOM.length}</h3><div class="rchips items">${ROOM.map(item).join('')}</div>${B.length > ROOM.length ? `<p class="small">가구를 다 채우고도 ${B.length - ROOM.length}권을 더 읽었어요!</p>` : ''}<h3>벽지</h3>${sw('wall', WALLS)}<h3>바닥</h3>${sw('floor', FLOORS)}
  <p class="small">올해 다 읽은 책 한 권이 가구 하나가 돼요. 해가 바뀌면 새 주제의 빈 방이 열리고, 지난 방은 여기에서 다시 볼 수 있어요. 내년은 ${themeOf(S.room.y + 1)[1]}예요.</p><button type="button" data-do="roomadd">다 읽은 책 꽂으러 가기</button></div>`; };
const roomLine = () => { const y = roomYear(), n = nBooks(), w = roomNew(); return y !== S.room.y ? `<b>${y}년 ${themeOf(y)[1]}</b>, ${roomBooks(y).length}권을 읽은 해예요` : w ? `<b>${roomName(w, y)}</b>, 방에 새로 생겼어요!` : `${y}년 ${themeOf(y)[1]} · ${ROOM[n] ? `한 권 더 읽으면 <b>${roomName(ROOM[n], y)}</b>` : '올해 방을 다 채웠어요!'}`; };
const petHtml = () => { const n = fed(), g = grown(n), next = GROW[GROW.indexOf(g) + 1]; pet.say ||= n ? '왔군요! 기다리고 있었어요.' : '안녕하세요! 저는 생각을 먹고 자라요.'; return `<section class="petbox"><div class="ground room">${roomHtml()}<p class="petsay">${esc(pet.say)}</p><button type="button" class="pet" data-pet aria-label="다독이 쓰다듬기" style="--grow:${g[2]}"><i class="shade"></i><i class="sprite"></i></button></div>
  <p class="petgrow"><b>${g[1]}</b> ${n ? `생각 ${n}개를 먹었어요.` : '아직 배고파요.'} ${next ? `${next[0] - n}개 더 들려주면 자라요` : '다 자랐어요!'}</p><div class="roombar"><p>${roomLine()}</p><button type="button" data-do="roomform" aria-expanded="${!!S.roomOpen}">${S.roomOpen ? '닫기' : '방 꾸미기'}</button></div>${S.roomOpen ? roomPanel() : ''}</section>`; };
const petDraw = () => { const p = phone.querySelector('.pet'); if (!p) return; const i = p.querySelector('.sprite'), W = p.parentElement.clientWidth, x = pet.x * (W - p.offsetWidth), b = phone.querySelector('.petsay'), rows = Math.ceil(PETDO[pet.act][0] / 4);
  i.style.cssText = `background-image:url(assets/hotel/${pet.act}.webp);background-size:400% ${rows * 100}%;background-position:${pet.f % 4 / 3 * 100}% ${Math.floor(pet.f / 4) / (rows - 1) * 100}%;transform:scale(var(--grow))${pet.act === 'walk' && pet.dir < 0 ? ' scaleX(-1)' : ''}`;
  p.style.transform = `translateX(${x}px)`; if (b.textContent !== pet.say) b.textContent = pet.say; b.hidden = !pet.say; b.classList.toggle('dream', pet.act === 'think'); // 말주머니는 다독이 머리 바로 위에서 따라다니고, 꼬리는 늘 다독이를 가리켜요
  const mid = x + p.offsetWidth / 2, bx = Math.max(6, Math.min(W - b.offsetWidth - 6, mid - b.offsetWidth / 2)), grow = parseFloat(p.style.getPropertyValue('--grow')) || 1, head = .18 + ((pet.act === 'hop' ? .92 : .87) - .18) * grow;
  b.style.transform = `translateX(${bx}px)`; b.style.bottom = `${p.parentElement.clientHeight - p.offsetTop - p.offsetHeight * (1 - head) + (pet.act === 'think' ? 22 : 9)}px`; b.style.setProperty('--tail', `${Math.max(20, Math.min(b.offsetWidth - 20, mid - bx))}px`); };
const petAct = (act, left) => { const L = PETDO[act][2]; Object.assign(pet, { act, left, f: 0, say: L[pet.n++ % L.length] }); if (act === 'walk') pet.dir = pet.x > .85 ? -1 : pet.x < .15 ? 1 : Math.random() < .5 ? -1 : 1; petDraw(); };
// 걸을 때 몸은 땅을 디딘 발이 밀어낸 만큼만 나아가요(발이 미끄러지지 않게). 값은 dadok.py의 보폭 .26 × sin52° ÷ 화면 너비
globalThis.stride = f => .0477 * Math.abs(Math.cos(Math.PI * f / 6) - Math.cos(Math.PI * (f + 1) / 6));
const petStep = () => { const p = phone.querySelector('.pet'); if (document.hidden || !p) return setTimeout(petStep, 500); if (still.matches) return petDraw();
  if (pet.act === 'walk') { pet.x += pet.dir * stride(pet.f) * p.offsetWidth * parseFloat(p.style.getPropertyValue('--grow')) / Math.max(1, p.parentElement.clientWidth - p.offsetWidth); if (pet.x <= 0 || pet.x >= 1) { pet.x = Math.max(0, Math.min(1, pet.x)); pet.dir *= -1; } }
  if (++pet.f >= PETDO[pet.act][0]) { pet.f = 0; if (--pet.left <= 0) pet.act === 'walk' ? petAct(['think', 'read', 'idle'][pet.turn = ((pet.turn ?? -1) + 1) % 3], 2) : petAct('walk', 3 + Math.floor(Math.random() * 3)); }
  petDraw(); setTimeout(petStep, PETDO[pet.act][1]); };
const petPat = p => { petAct('hop', 2); for (let i = 0; i < 3; i++) { const h = document.createElement('i'); h.className = 'heart'; h.textContent = '♥'; h.style.cssText = `left:${32 + i * 16}%;animation-delay:${i * .15}s`; p.append(h); setTimeout(() => h.remove(), 1500); } };
petStep();
const contBar = () => { if (S.run && !S.find && !S.q) return `<button class="cont" data-go="log">${plainCover(S.run.book, byOf(S.run.book), 'mini')}<span><small>${S.run.at ? '지금 읽는 중' : '잠깐 멈춤'} · <span data-clock>${logs.clock(logs.spent(S.run))}</span></small><b>${esc(S.run.book)}</b></span><em>보기</em></button>`; const t = S.dd.book; return t && !S.find && !S.q ? `<button class="cont" data-go="dadok">${plainCover(t, byOf(t), 'mini')}<span><small>읽고 있는 책</small><b>${esc(t)}</b></span><em>이어서</em></button>` : ''; };
// 첫 화면 갤러리에 거는 책: 신작, 좋아할 책, 베스트셀러
const hallArts = () => hall.hang([['다독이가 고른 신작', bookdb.fresh(S.me, hits)], ['좋아할 만한 책', bookdb.likes(S.me, hits)], ['지금 베스트셀러', hits.filter(b => b.top)]], b => anyCover(b.title, b.by), pickOf, esc);
const homeView = () => {
  if (S.find?.info && busy !== 'find') return detailView();
  return `<div class="view homev float"><div class="fill scroll"><div class="top">${S.q || S.find ? '' : petHtml()}<div class="ask1 ${S.q || S.find ? '' : 'firstask'}">${S.q || S.find ? '' : hall.html(hallArts(), S.hallList)}<header class="pad">${S.q || S.find ? '' : '<p class="hallsay">지금 지나는 곳 <b class="hallnow"></b></p>'}<h1>${S.me.name ? esc(S.me.name) + '님, ' : ''}지금 어떤 책을 <br>읽고 있나요?</h1></header><form class="send" data-form="find"><input id="q" type="text" maxlength="60" aria-label="읽고 있는 책 제목" placeholder="책 제목을 적어주세요" value="${esc(S.q)}" autocomplete="off"><button>찾기</button></form>${S.q || S.find ? '' : '<button type="button" class="godown" data-do="godown">다독이 방 보러 가기<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>' + hall.guide(S.hallList)}</div>${S.q || S.find ? '' : `<div class="side1">${drawCta()}${tiles()}</div>`}</div>${findCard()}
  ${S.q || S.find ? '' : `<div class="homerecs">${homeRecs()}</div>`}
  </div>${contBar()}${tabbar('home')}</div>`;
};
const slim = b => { const { pic, ...o } = b; return o; }; // 표지 그림은 저장하지 않고 그때그때 불러와요
async function findBook(q) {
  const t = dadok.titleOf(q); if (!t || busy) return; S.find = { q: t, info: dadok.infoOf(t), web: false }; S.q = t; if (S.find.info) return openBook(S.find.info);
  const F = S.find; busy = 'find'; render(); logStart(t);
  try { const r = await dadok.resolve(t, logStep); F.web = r.web; F.near = r.near; if (r.list.length === 1 && !r.near) F.info = r.list[0]; else F.list = r.list; } catch { logStep({ name: '책 정보 찾기 실패', detail: '제목만으로 이어갈게요' }); } finally { busy = false; }
  if (F.info) F.info = slim(F.info); if (F.list) F.list = F.list.map(slim); if (S.find === F) save(); if (S.view === 'book') render();
}
// 책을 고르면 먼저 소개를 보여줘요. 앱에 적어 둔 한 줄뿐이면 서점 소개로 바꾸고, 못 찾으면 그대로 둬요
async function openBook(o, from = '') {
  const F = S.find = { from, q: o.title, info: slim(o), web: false, wait: !o.from }; set({ view: 'book', picked: false, q: o.title }); showFound(); if (!F.wait) return;
  const b = await bookdb.intro(o.title, o.by).catch(() => null); F.wait = false;
  if (b) F.info = { ...F.info, by: F.info.by || b.by, about: b.about, src: [...(F.info.src || []), ...b.src] };
  if (S.find !== F) return; save(); if (S.view === 'book') { render(); showFound(); }
}
const showFound = () => phone.querySelector('.detail .scroll')?.scrollTo(0, 0);
function chooseBook() {
  const { q, info } = S.find, t = info?.title || q; Object.assign(S, { find: null, q: '', view: 'dadok' });
  S.dd = { step: 'pos', book: t, info: info || null, kind: info?.kind || dadok.guessKind(t), page: 0, pos: '', msgs: [{ me: 1, t: `『${t}』 읽고 있어요` }] }; afterBook();
}
// 취향 묻기: 다독이가 한 번에 하나씩 묻고, 답은 앱 곳곳에서 씁니다
const ASKS = [
  { k: 'kinds', many: 1, q: () => '안녕하세요, 저는 다독이예요. 잘 맞는 책을 함께 찾고 싶어요. 어떤 책을 좋아하나요?', list: dadok.GENRES },
  { k: 'style', many: 1, q: () => '좋아요. 책은 주로 어떤 스타일로 읽나요?', list: ['한 권을 끝까지', '여러 권을 번갈아', '조금씩 천천히', '한 번에 몰아서', '밑줄 긋고 메모하며'] },
  { k: 'read', q: () => '그동안 읽은 책 가운데 기억에 남는 책을 알려주세요. 추천할 때 참고할게요.' },
  { k: 'mins', q: () => '하루에 얼마나 읽고 싶나요? 집중 타이머를 여기에 맞춰둘게요.', list: ['15분', '30분', '60분'] },
  { k: 'goal', q: () => '마지막이에요. 한 달에 몇 권을 읽고 싶나요?', list: ['1권', '2권', '3권', '4권 이상'] }];
const meText = k => { const v = S.me[k]; return Array.isArray(v) ? v.join(', ') || '건너뛰기' : k === 'mins' ? `${v}분` : k === 'goal' ? (v === 4 ? '4권 이상' : `${v}권`) : v; };
const helloView = () => {
  const M = S.me, n = M.step, A = ASKS[n];
  return `<div class="view dadok hello ${n ? '' : 'first'}"><header><img src="${OWL}" alt="다독이"><div><h1>다독이</h1><p>${n ? '독서 취향을 알아가는 중' : '많이 읽도록, 곁에서 다독다독'}</p></div>${n ? '<button class="link" data-do="meback">이전</button>' : ''}</header><div class="prog" role="progressbar" aria-label="취향 묻기 진행" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${n}"><i style="width:${n * 20}%"></i></div>
  <div id="dadok" class="fill scroll" aria-live="polite">${ASKS.slice(0, n).map(x => `<div class="mate">${esc(x.q())}</div><div class="me">${esc(meText(x.k))}</div>`).join('')}${A ? `<div class="mate">${esc(A.q())}</div>` : `<div class="mate">다 됐어요! 말씀해 주신 취향을 기억해 둘게요. 이제 읽고 있는 책을 알려주세요.</div>`}</div>
  ${!A ? '<div class="pad"><button class="main" data-do="medone">읽고 있는 책 고르기</button></div>' : A.k === 'read' ? `<form class="send" data-form="myread"><input id="myread" type="text" maxlength="200" aria-label="읽었던 책" placeholder="예: 데미안, 어린 왕자" value="${esc(M.read.join(', '))}" autocomplete="off"><button>다음</button></form><div class="answers"><button data-do="noread">잘 떠오르지 않아요</button></div><p class="pad small" style="padding-top:0">답은 이 브라우저에만 저장돼요. 취향과 읽었던 책은 질문과 추천을 만들 때 Claude에게 전해요.</p>`
    : `<div class="answers">${A.list.map(x => `<button data-me="${x}" aria-pressed="${A.many ? M[A.k].includes(x) : meText(A.k) === x}">${x}</button>`).join('')}${A.many ? `<button class="main" data-do="menext">${M[A.k].length ? '다음' : '건너뛰기'}</button>` : ''}</div>`}</div>`;
};
const meStep = d => set({ me: { ...S.me, step: Math.max(0, S.me.step + d) } });
const pickMe = x => { const A = ASKS[S.me.step], v = S.me[A.k]; if (A.many) return set({ me: { ...S.me, [A.k]: v.includes(x) ? v.filter(y => y !== x) : [...v, x] } }); S.me[A.k] = parseInt(x); if (A.k === 'mins') S.mins = S.me.mins; meStep(1); };
const book = () => !S.picked ? homeView() : `<div class="view home found"><div class="pic fill"><button class="backbtn" data-do="home">‹ 다른 책</button>${cover('폭풍의 언덕', 'big')}</div>
  <div class="sheet stack"><strong>얼마 동안 읽을까요?</strong><div class="row">${[15, 30, 60].map(m => `<button data-min="${m}" aria-pressed="${S.mins === m}">${m}분</button>`).join('')}</div>
  <button data-min="0" aria-pressed="${!S.mins}">타이머 없이 편하게 읽기</button><button class="main" data-do="start">${S.mins ? S.mins + '분 집중해서 읽기' : '편하게 읽기 시작'}</button>
  <button data-meet="폭풍의 언덕">등장인물 구현하기</button><button class="link" ${nav('world')}>지도와 장면 미리 보기</button></div></div>`;

// 쪽수는 적고 싶을 때만: 낱말과 배경 질문에는 필요 없어요
const pageBar = () => S.pageForm ? `<form class="pagebar" data-form="page"><label>읽은 쪽 <input id="pg" type="number" inputmode="numeric" min="1" value="${S.page || ''}"></label><label>전체 쪽 <input id="tot" type="number" inputmode="numeric" min="1" value="${S.total || ''}"></label><button>저장</button>${S.pageErr ? `<p role="alert">${S.pageErr}</p>` : ''}</form>`
  : `<button class="pageline" data-do="pageform">${S.page && S.total ? `${S.page}쪽까지 읽은 줄거리로 보여드려요 <u>고치기</u>` : '줄거리도 이야기하려면 <u>읽은 쪽수 적기</u>'}</button>`;
const setPage = (page, total) => { const ok = page >= 1 && total >= 20 && page <= total; set(ok ? { page, total, ch: pageToCh(page, total), pageForm: false, pageErr: '', scene: 0 } : { page, total, pageForm: true, pageErr: page > total && total ? '읽은 쪽이 전체 쪽보다 커요.' : '읽은 쪽과 책의 전체 쪽수를 적어주세요.' }); };
const hearPage = q => { const p = readPage(q); if (p && S.total >= p) { S.page = p; S.ch = pageToCh(p, S.total); } else if (p && /읽|까지|인데/.test(q)) { S.page = p; S.pageForm = true; S.pageErr = '책의 전체 쪽수도 적어주세요.'; } const c = readPos(q); if (c) S.ch = c; return p || c; };
const mateHtml = m => `<div class="me">${esc(m.q)}</div><div class="mate">${m.r ? `<div class="steps">${m.r.steps.map(s => s.name).join(' → ')}</div>${esc(m.r.answer)}${m.r.label ? `<div class="tag">${m.r.label}</div>` : ''}
  ${m.r.evidence ? `<details><summary>원문 보기</summary><blockquote lang="en">${esc(m.r.evidence.en)}</blockquote>${m.r.evidence.ko ? `${esc(m.r.evidence.ko)} <span class="tag">AI 번역</span>` : ''}</details>` : ''}` : '살펴보는 중이에요…'}</div>`;
const read = () => {
  const s = S.sess, free = s.mode === 'free', open = s.mode === 'open';
  return `<div class="view reading ${S.open ? 'open' : ''} ${slide ? 'slide' : ''}"><header class="hero ${S.who} ${S.art[S.who] ? '' : 'bare'}" ${bg(S.who)}>${S.art[S.who] ? '' : cover('폭풍의 언덕', 'big')}<div class="info"><span id="status">${S.notice || (free ? '타이머 없이' : '집중 중이에요')}</span><span id="big" class="big ${free ? 'word' : ''}">${free ? '편하게<br>읽는 중' : clock(left())}</span><b>폭풍의 언덕</b><br><span style="font-size:14px">에밀리 브론테</span></div>
  <div class="acts"><button class="ghost" data-do="swap">${S.who === 'heath' ? '캐서린과' : '히스클리프와'} 읽기</button><button class="ghost" data-go="world">지도</button><button data-do="${s.mode === 'lock' ? 'confirm' : 'finish'}">${s.mode === 'lock' ? '비상 해제' : open ? '책장에 꽂기' : '오늘 독서 마치기'}</button></div>
  ${S.confirm ? '<div class="ask"><h2>급한 일이 생겼나요?</h2><p>지금 풀어도 읽은 시간은 남아요.</p><div class="row"><button data-do="keep">계속 읽기</button><button class="ghost" data-do="unlock">바로 풀기</button></div></div>' : ''}</header>
  ${!S.open ? '<button class="peek" data-do="open"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="9" r="6"/><path d="M14 14l4 4"/></svg>다독이에게 모르는 말 물어보기</button></div>' : `<section class="chatbox"><div class="where"><h2>모르는 게 나왔나요?</h2><button class="link" data-do="close">접기</button></div>${pageBar()}
  <div id="chat" class="fill scroll">${S.chat.map(mateHtml).join('')}</div>
  <form class="send"><input id="draft" type="text" maxlength="500" aria-label="모르는 점 물어보기" placeholder="모르는 말이나 어려운 문장" autocomplete="off"><button>질문</button></form></section></div>`}`;
};
const chatHtml = () => S.chat.map(mateHtml).join('') || '<div class="mate">읽다가 막힌 말이나 어려운 문장을 적어주세요. 바로 쉽게 설명할게요.</div>';
const drawChat = () => { const c = $('#chat'); if (c) { c.innerHTML = chatHtml(); c.scrollTop = 1e6; } };
const wait = ms => new Promise(r => setTimeout(r, ms));
async function ask(q) {
  q = q.trim(); if (!q || busy) return; busy = true; const before = pageBar(); hearPage(q); if (pageBar() !== before) render();
  const m = { q }, past = S.chat.filter(x => x.r), ch = S.ch; S.chat.push(m); drawChat();
  $('#log').innerHTML = `<div class="q">“${esc(q)}”</div>`;
  const show = s => $('#log').insertAdjacentHTML('beforeend', `<div class="${s.name === '답변 보류' ? 'hold' : ''}"><b>${esc(s.name)}</b>${esc(s.detail)}</div>`);
  let r = null;
  try {
    const sample = await live.getSample();
    if (sample) try { r = await live.askLive(sample, q, ch, past, show, S.page > 0 || ch > 1); } catch (e) {
      show({ name: 'Claude 연결 안 됨', detail: e?.code === 'rate_limited' ? '지금은 사용량이 많아요. 준비된 답으로 대신할게요.' : '준비된 답으로 대신할게요.' });
    }
    if (!r) { r = askMate(q, ch); if (r.type === '흐름' && !r.evidence && !(S.page && S.total)) r.answer = '줄거리는 읽은 쪽수를 알아야 뒷이야기를 빼고 답할 수 있어요. 위에서 쪽수를 적고 다시 물어봐 주세요.'; for (const s of r.steps) { await wait(450); show(s); } await wait(250); }
  } finally { busy = false; }
  if (S.chat.includes(m)) { m.r = r; save(); drawChat(); }
}
async function prepareNotes() {
  const chat = S.chat.slice(), sample = await live.getSample(); if (!sample) return;
  try { const q = await live.makeQuestions(sample, chat, S.ch); if (q && !S.sess && !S.a.some(x => x)) { S.made = q; save(); if (S.view === 'note') render(); } } catch {}
}

// 관계도: [이름, 설명, x, y, 처음 나오는 장]
const NODES = [['록우드', '새 세입자', 70, 60, 1], ['히스클리프', '집주인', 200, 150, 1], ['조지프', '하인', 330, 60, 1], ['헤어턴', '언쇼 집안', 335, 150, 2], ['캐서린', '일기의 주인', 110, 255, 3], ['힌들리', '캐서린의 오빠', 290, 255, 3], ['넬리', '이야기꾼', 60, 150, 4], ['언쇼 씨', '남매의 아버지', 200, 345, 4], ['에드거', '그레인지의 아들', 70, 345, 6], ['이사벨라', '에드거의 동생', 335, 345, 6]];
const EDGES = [[0, 1, '세입자', 1], [2, 1, '하인', 1], [3, 1, '한집에 삶', 2], [4, 5, '남매', 3], [4, 1, '어린 시절 친구', 3], [6, 0, '들려줌', 4], [7, 4, '딸', 4], [7, 5, '아들', 4], [8, 4, '부부', 9]];
const graph = () => `<svg viewBox="0 0 400 390" role="img" aria-label="지금까지 나온 인물 관계도" font-family="Gowun Dodum,sans-serif" text-anchor="middle"><path d="M0 0H400V390H0z" fill="#e8eee8"/>${EDGES.filter(e => e[3] <= S.ch).map(([a, b, t]) => { const [, , x, y] = NODES[a], [, , X, Y] = NODES[b], mx = (x + X) / 2, my = (y + Y) / 2; return `<path d="M${x} ${y}L${X} ${Y}" stroke="#3d6f67" stroke-width="2"/><rect x="${mx - t.length * 6.5 - 5}" y="${my - 11}" width="${t.length * 13 + 10}" height="22" rx="11" fill="#ffffff"/><text x="${mx}" y="${my + 5}" font-size="13" fill="#3d6f67">${t}</text>`; }).join('')}${NODES.filter(n => n[4] <= S.ch).map(([n, d, x, y]) => `<rect x="${x - 52}" y="${y - 24}" width="104" height="48" rx="24" fill="${n === '히스클리프' ? '#2a3835' : n === '캐서린' ? '#3d6f67' : '#fff'}" stroke="#2a3835"/><g fill="${/히스|캐서/.test(n) ? '#fff' : '#2a3835'}"><text x="${x}" y="${y - 2}" font-size="16" font-weight="700">${n}</text><text x="${x}" y="${y + 15}" font-size="12">${d}</text></g>`).join('')}</svg>`;
const cite = o => o.ko ? `<div class="quote"><b>본문에서 찾은 문장</b>${o.ko} <span class="small">AI 번역</span></div>` : '';
// 배경 보는 방식: 다독이가 어울리는 쪽을 추천해 먼저 보여주고, 바꾸면 그 선택을 따라요
const ROOMS = ['iso', '방과 집의 구조가 한눈에 보여서 장면을 따라가기 쉬워요.'];
const viewOf = () => places.VIEW[S.bgView] ? S.bgView : ROOMS[0];
const viewOfP = p => p.view || (p.iso ? 'iso' : p.src ? 'flat' : places.best(p)[0]);
const viewPick = (now, [best, why]) => `<div class="viewpick"><div class="seg" role="group" aria-label="배경 보는 방식">${Object.entries(places.VIEW).map(([k, [t]]) => `<button type="button" data-bgview="${k}" aria-pressed="${now === k}">${t}${k === best ? '<em>추천</em>' : ''}</button>`).join('')}</div><p class="small"><b>다독이 추천은 ${places.VIEW[best][0]}이에요.</b> ${why}${now === best ? '' : ` <button type="button" class="link" data-bgview="${best}">추천으로 보기</button>`}</p></div>`;
const map = () => {
  const list = moveMap.open(S.ch), n = Math.min(S.scene, list.length - 1), sc = list[n], p = S.place && moveMap.PLACES[S.place];
  return moveMap.scene(S.ch, n) + (p ? `<div class="pad stack placecard">${p.img ? `${viewPick(viewOf(), ROOMS)}<img class="${viewOf()}" src="${DIR + (viewOf() === 'iso' ? p.img : p.flat)}" alt="${p.name}">` : ''}<h2>${p.name}</h2><p>${p.text}</p>${p.ch <= S.ch ? cite(p) : ''}<button data-do="closeplace">이동 장면으로 돌아가기</button></div>`
    : `<div class="scenebar"><button data-do="prevscene" aria-label="이전 장면" ${n ? '' : 'disabled'}>‹</button><div><small>${sc.old ? '넬리가 들려주는 옛이야기' : '록우드가 겪는 지금'} · ${n + 1}/${list.length}</small><b>${sc.title}</b></div><button data-do="nextscene" aria-label="다음 장면" ${n < list.length - 1 ? '' : 'disabled'}>›</button></div>
    <p id="say" class="say" aria-live="polite">${sc.go[0][2]}</p><div class="pad stack" style="padding-top:0"><button data-do="replay">다시 움직여 보기</button>${cite(sc)}<p class="small">집이나 마을을 누르면 풍경이 나와요. 거리는 본문에서, 방향과 길 모양은 상상으로 그렸어요.${list.length < moveMap.SCENES.length ? ' 읽은 쪽수를 적으면 다음 장면이 열려요.' : ''}</p></div>`);
};
const VIEWS_BG = () => [{ name: '바람 부는 언덕', src: DIR + (viewOf() === 'iso' ? 'cube_moor.webp' : 'place_moor.jpg'), ko: '좁은 창문은 벽 깊숙이 박혀 있고, 모서리는 튀어나온 큰 돌들이 지켜준다.', text: '1801년, 영국 북부의 황야예요.' }, ...['heights', 'gate', 'grange'].map(k => moveMap.PLACES[k]).filter(p => p.ch <= S.ch).map(p => ({ name: { '워더링 하이츠': '워더링 하이츠의 거실', '저택 대문': '눈 덮인 저택 대문', ...(viewOf() === 'iso' ? { '스러시크로스 그레인지': '그레인지의 방' } : {}) }[p.name] || p.name, src: DIR + (viewOf() === 'iso' ? p.img : p.flat), ko: p.ko, text: p.text }))];
const sights = () => `<div class="pad">${viewPick(viewOf(), ROOMS)}</div><div class="sights ${viewOf()}">${VIEWS_BG().map(v => `<figure><img src="${v.src}" alt=""><figcaption><h2>${v.name}</h2><p>${v.text}</p>${cite(v)}</figcaption></figure>`).join('')}<p class="small">${viewOf() === 'iso' ? '가구 배치와 색은 원문을 참고한 상상이에요. 방은 블렌더로 만든 3D 그림이에요.' : 'AI로 그린 상상 풍경이에요. 책 속 모습과 다를 수 있어요.'}</p></div>`;
const roomText = () => { const s = room.STEPS[S.step], n = room.STEPS.length; return `<div class="scenebar"><button data-do="prevstep" aria-label="이전 동작" ${S.step ? '' : 'disabled'}>‹</button><div><small>거실에서 벌어진 소동 · ${S.step + 1}/${n}</small><b>${s.t}</b></div><button data-do="nextstep" aria-label="다음 동작" ${S.step < n - 1 ? '' : 'disabled'}>›</button></div><p class="say" aria-live="polite">${s.say}</p><div class="pad stack" style="padding-top:0">${cite(s)}<p class="small">가구와 동작은 본문에서 찾았고, 정확한 자리는 상상으로 놓았어요.</p></div>`; };
const roomView = () => room.svg() + `<div id="roomtext">${roomText()}</div>`;
const goStep = d => { S.step = Math.max(0, Math.min(room.STEPS.length - 1, S.step + d)); save(); room.go(S.step); $('#roomtext').innerHTML = roomText(); };
const PEOPLE = { heath: { name: '히스클리프', role: '워더링 하이츠의 주인', who: '말수가 적고 쉽게 곁을 내주지 않아요.', ch: 1, en: 'black eyes withdraw so suspiciously under their brows', ko: '검은 눈이 눈썹 아래로 의심스럽게 물러났다.' }, cathy: { name: '캐서린', role: '낡은 책에 남은 이름', who: '일기를 남긴 사람. 이야기의 문을 여는 이름이에요.', ch: 3, en: '“Catherine Earnshaw, her book,”', ko: '“캐서린 언쇼의 책”', ch2: 5, en2: 'she had the bonniest eye, the sweetest smile, and lightest foot in the parish', ko2: '마을에서 눈이 가장 곱고, 미소가 가장 달콤하고, 발걸음이 가장 가벼웠다.' }, ...WH_CAST };
// 인물 카드: 누르면 크게 펼쳐지고 원문 묘사가 나와요
const castCards = (list, on) => { const cur = list.find(p => p.id === on) || list[0], busyNow = drawing === cur.id; return `<article class="star ${cur.src ? '' : 'blank'} ${busyNow ? 'busy' : ''}">${cur.src ? `<img src="${cur.src}" alt="${cur.name} 상상화">` : cover('폭풍의 언덕', 'big')}<div><small>${cur.role}</small><h2>${cur.name}</h2><p>${busyNow ? '원문 묘사를 떠올리며 그리는 중이에요…' : cur.who}</p></div></article><div class="castrow">${list.map(p => `<button data-person="${p.id}" aria-pressed="${p === cur}">${p.src ? `<img src="${p.src}" alt="">` : `<i class="noface">${p.name[0]}</i>`}<span>${p.name}</span></button>`).join('')}</div><div class="pad stack"><button data-draw="${cur.id}" ${drawing ? 'disabled' : ''}>${busyNow ? '그리는 중…' : cur.src ? '다시 하기' : '등장인물 구현하기'}</button>${drawMsg ? `<p class="small" role="status">${drawMsg}</p>` : ''}<button class="main" data-talkid="${cur.id}">${cur.name}${josa(cur.name) === '을' ? '과' : '와'} 대화해보기</button>${cite(cur)}</div>`; };
const cover = (t, cls = '') => plainCover(t, CAST[t]?.by || '', cls); // 실제 표지는 realCovers가 붙여요
// 등장인물 구현하기: 파일로 열면 새로 그리고, 링크로 열면 미리 만든 그림을 보여줍니다
const LIMIT = 46000; let drawing = '', drawMsg = '', lastDraw = 0; try { lastDraw = +localStorage.getItem('reading-mate-draw') || 0; } catch {} // 저장을 막은 창에서도 동작
const drawn = () => { lastDraw = Date.now(); try { localStorage.setItem('reading-mate-draw', lastDraw); } catch {} };
const useArt = (id, src, by) => { const art = { ...S.art, [id]: { src, by } }; S.art = art; save(); };
const redraw = async id => {
  if (drawing) return; const o = S.opt, list = art.ready(id, o), cur = S.art[id]?.src;
  if (!art.canDraw) { const n = list[(list.indexOf(cur) + 1) % list.length]; if (n) { useArt(id, n, '미리 만든 그림이에요.'); render(); } return; }
  drawing = id; drawMsg = ''; render();
  try {
    const seed = Math.floor(Math.random() * 1e6), { blob: b, by } = await brush(faceJob(art.LOOK[id], o, seed, { who: id })), src = await new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(b); });
    useArt(id, src, by === 'fal-style' ? '학습한 그림체로 방금 그렸어요.' : by === 'flux' ? '방금 새로 그린 그림이에요.' : by === 'gemini' ? 'Gemini로 방금 그렸어요.' : by === 'gpt' ? 'GPT로 방금 그렸어요.' : by === 'fal-same' ? '같은 얼굴로 방금 다시 그렸어요. (fal.ai)' : by === 'civitai' ? 'Civitai로 방금 그렸어요.' : by === 'pixai' ? 'PixAI로 방금 그렸어요.' : by ? 'fal.ai로 방금 그렸어요.' : '방금 새로 그린 그림이에요.');
  } catch (e) { const n = list.find(x => x !== cur) || list[0]; if (n) useArt(id, n, '지금은 새로 그릴 수 없어 미리 만든 그림을 가져왔어요.'); else drawMsg = e > 0 ? `무료 그림 서비스라 ${e}초 뒤에 다시 그릴 수 있어요.` : '지금은 그릴 수 없어요. 1분쯤 뒤에 다시 눌러주세요.'; }
  drawing = ''; render();
};
const meet = () => {
  const B = CAST[S.meet], P = B.people.find(p => p.img === S.person) || B.people[0], id = P.img, got = S.art[id], o = S.opt, list = art.ready(id, o), wh = S.meet === '폭풍의 언덕';
  const fresh = !art.canDraw && (!list.length || list.length === 1 && got?.src === list[0]);
  const label = got ? '다시 하기' : '등장인물 구현하기';
  return `<div class="view world"><header class="pad" style="padding-top:22px"><button class="link" data-do="leave">‹ ${wh ? '책으로' : castOf(S.dd.book) === S.meet ? '독서중' : '다른 책'}</button><h1 style="font-size:27px">${S.meet}</h1></header><main class="fill scroll">
  <article class="star ${got ? '' : 'blank'} ${drawing === id ? 'busy' : ''}">${got ? `<img src="${got.src}" alt="${P.name} 상상화">` : cover(S.meet, 'big')}<div><small>${P.role}</small><h2>${P.name}</h2><p>${drawing === id ? B.free ? '인물의 모습을 상상하며 그리는 중이에요…' : '원문 묘사를 떠올리며 그리는 중이에요…' : P.who}</p></div></article>
  <div class="pad stack drawbox"><div class="row">${B.people.map(p => `<button data-person="${p.img}" aria-pressed="${p === P}">${p.name}</button>`).join('')}</div>
  ${fresh ? `<a class="main" target="_blank" rel="noopener noreferrer" href="${art.url(id, o, S.seed)}">새 창에서 ${got ? '다시 ' : ''}그리기</a><p class="small">이 설정으로 미리 만든 그림이 없어서 그림 서비스(Pollinations.ai)에서 바로 그려요.</p>` : `<button class="main" data-draw="${id}" ${drawing ? 'disabled' : ''}>${drawing === id ? '그리는 중…' : label}</button>`}
  ${drawMsg ? `<p class="small" role="status">${drawMsg}</p>` : got ? `<p class="small" role="status">${got.by}</p>` : ''}
  <button data-do="psmeet">${P.name}${josa(P.name) === '을' ? '과' : '와'} 대화해보기</button>
  ${wh && got ? '<button data-do="usebook">이 모습으로 함께 읽기</button>' : ''}${castOf(S.dd.book) === S.meet ? '<button data-go="people">글로 묘사해서 그리기</button>' : ''}${!wh ? `<button data-readbook="${esc(S.meet)}">다독이와 이 책 이야기하기</button><button data-map="${esc(S.meet)}">지도와 배경 만들기</button>` : ''}
  <h2 style="font-size:20px;margin-top:10px">나만의 그림체</h2>${optHtml()}
  ${cite(P)}<p>${B.about}</p><p class="small">${B.note ? B.note + ' ' : ''}${B.free ? '책 소개에 나온 나이와 직업만 참고했고 생김새는 모두 상상이에요.' : '생김새는 원문을 참고했고 나머지는 상상이에요.'} AI로 만든 그림이에요.</p></div></main></div>`;
};
const world = () => {
  const body = { 인물: () => { const L = Object.entries(PEOPLE).filter(([, P]) => P.ch <= S.ch); return castCards(L.map(([k, P]) => ({ ...P, src: S.art[k]?.src, id: k, ...(P.ch2 <= S.ch ? { ko: P.ko2 } : {}) })), S.person) + `<p class="pad small">${L.length < Object.keys(PEOPLE).length ? '더 읽으면 새 인물이 나타나요. ' : ''}얼굴과 옷차림은 상상이에요. 그림은 Pollinations.ai로 만들었어요.</p>`; },
    지도: map,
    장면: roomView,
    배경: sights,
    관계도: () => graph() + `<div class="pad"><p>지금까지 나온 관계만 보여드려요. 읽은 쪽수를 적으면 더 열려요.</p></div>` }[S.tab]();
  return `<div class="view world"><header class="pad stack" style="padding-top:26px"><div><h1 style="font-size:27px">폭풍의 언덕</h1>${pageBar()}</div><div class="tabs">${['지도', '장면', '배경', '인물', '관계도'].map(t => `<button data-tab="${t}" aria-pressed="${S.tab === t}">${t}</button>`).join('')}</div></header><main class="fill scroll">${body}</main><div class="pad"><button class="main" ${nav(S.sess ? 'read' : 'book')}>${S.sess ? '읽기로 돌아가기' : '이제 읽으러 가기'}</button></div></div>`;
};

const mins = s => s < 60 ? `${s}초` : `${Math.floor(s / 60)}분`;
const byOf = t => (S.dd.book === t && S.dd.info?.by) || S.infos?.[t]?.by || dadok.infoOf(t)?.by || '';
const shelfBooks = () => [...new Set([S.dd.book, ...S.lib.map(x => x.t), S.run?.book, S.shelf && '폭풍의 언덕', ...S.log.map(x => x.book), ...S.quotes.map(x => x.book), ...Object.keys(S.talks), ...S.thoughts.map(t => t.book), ...S.reviews.map(t => t.book)].filter(Boolean))];
// 서재: 다 읽은 책이 앞표지로 꽂히고, 권수가 늘면 장식이 하나씩 놓여요. 책등은 YES24 사진, 없으면 제목으로 만들어요
const readBooks = () => [...new Set([...S.lib.map(x => x.t), ...S.log.filter(x => x.end).map(x => x.book), ...Object.keys(S.done).filter(b => S.done[b]), S.dd.pos === 'done' && S.dd.book, ...S.reviews.map(x => x.book), S.shelf && '폭풍의 언덕', ...S.me.read].filter(Boolean))].filter(b => !(S.unlib || []).includes(b));
const DECO = [[1, 'plant', '화분'], [3, 'candle', '촛불'], [5, 'frame', '다독이 액자'], [8, 'gramophone', '축음기'], [12, 'globe', '지구본'], [16, 'clock', '탁상시계']];
const faceOut = b => `<button class="spine2 face" data-spine="${esc(b)}" aria-pressed="${S.libSel === b}" aria-label="${esc(b)}">${anyCover(b, byOf(b))}</button>`; // 표지가 보이게 세운 책
const library = () => {
  const L = readBooks(), wide = innerWidth >= 800, per = !wide ? 3 : innerWidth < 1100 ? 5 : 7, D = DECO.filter(d => L.length >= d[0]), next = DECO.find(d => L.length < d[0]), rows = Math.max(wide ? 2 : 3, Math.ceil(L.length / per)), sel = L.includes(S.libSel) ? S.libSel : '';
  const deco = d => d ? `<img class="deco" src="assets/room/${d[1]}.webp" alt="${d[2]}">` : '';
  // 장식은 줄마다 번갈아 왼쪽과 오른쪽 끝에 놓아요
  const boards = Array.from({ length: rows }, (_, i) => { const l = L.slice(i * per, i * per + per), a = D.filter((_, k) => k % rows === i); return `<div class="board ${i % 2 ? 'flip' : ''}"><div class="spines">${l.map(faceOut).join('') || (L.length || i ? '' : '<p>첫 책을 기다리는 자리예요</p>')}</div><div class="decos">${a.map(deco).join('')}</div></div>`; }).join('');
  const q = S.quotes.filter(x => x.book === sel), r = S.reviews.filter(x => x.book === sel), n = S.log.filter(x => x.book === sel && x.note);
  return `<section class="library"><header><div><h2>나의 서재</h2><p>${L.length ? `다 읽은 책 ${L.length}권` : '다 읽은 책이 여기에 꽂혀요'}${next ? ` · ${next[0] - L.length}권 더 꽂으면 <b>${next[2]}</b>` : ' · 장식을 모두 모았어요'}</p></div><button data-do="libform">${S.libOpen ? '닫기' : '읽은 책 꽂기'}</button></header>
  ${S.libOpen ? `<form class="libadd" data-form="lib"><label for="libt">읽은 책 제목</label><textarea id="libt" rows="4" maxlength="4000" placeholder="한 줄에 한 권씩 적거나 붙여넣어 주세요"></textarea><label class="tick"><input type="checkbox" id="libnow" checked>올해 다 읽은 책이에요 <small>(다독이 방에 가구가 생겨요)</small></label><p class="small">책 목록은 이 기기에만 저장되고, 표지를 찾을 때 제목만 책 검색에 쓰여요.</p><button class="main">서재에 꽂기</button></form>` : ''}
  <div class="case"><i class="libowl" aria-hidden="true"></i>${boards}</div>
  ${sel ? `<article class="thought libcard">${anyCover(sel, byOf(sel))}<div><h3>${esc(sel)}</h3><small>${esc(byOf(sel))}</small>${[...q.map(x => `<p class="qt">${esc(x.text)}</p>${x.why ? `<p>${esc(x.why)}</p>` : ''}`), ...n.map(x => `<p>${esc(x.note)}</p>`), ...r.flatMap(x => x.items.map(i => `<p><b>${esc(i.q)}</b><br>${esc(i.a)}</p>`))].slice(0, 4).join('') || '<p>아직 남긴 문장이나 생각이 없어요. 지금 떠오르는 장면이 있나요?</p>'}<div class="acts2"><button data-talk="${esc(sel)}" data-go2="talk">이 책으로 토론하기</button><button data-quote="${esc(sel)}">문장 모으기</button><button class="link" data-unlib="${esc(sel)}">서재에서 빼기</button></div></div></article>` : L.length ? '<p class="small">표지를 누르면 그 책에 남긴 문장과 생각이 나와요.</p>' : ''}</section>`;
};
const addLib = () => { const have = new Set(readBooks().map(bookdb.flat)), l = $('#libt').value.split(/[\n,]/).map(x => x.replace(/^[\s\-•*\d.)]+(?=\D)|[『』《》〈〉"]/g, '').trim().slice(0, 60)).filter(x => bookdb.flat(x)), add = []; for (const t of l) { const f = bookdb.flat(t); if (!have.has(f)) { have.add(f); add.push({ t }); } }
  if (!l.length) return $('#libt').focus(); const y = $('#libnow').checked ? thisYear() : 0, fresh2 = new Set(add.map(x => x.t)); S.got = [...S.got.filter(x => !fresh2.has(x.t)), ...add.map(({ t }) => ({ t, y }))]; const back = new Set(l.map(bookdb.flat)); set({ lib: [...S.lib, ...add].slice(0, 300), unlib: (S.unlib || []).filter(b => !back.has(bookdb.flat(b))), libOpen: false }); };
// 독서 기록: 달력에는 그날 읽은 책 표지가 붙고, 날을 누르면 그날의 기록이 나와요
const dayName = k => logs.dayOf(k).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' });
const delBtn = id => `<button class="link" data-dellog="${id}">${S.del === id ? '정말 지울까요?' : '지우기'}</button>`;
const logCard = x => `<article class="thought"><small>${[esc(x.book), x.min && logs.mins(x.min), x.to && x.to + '쪽까지', x.end && '다 읽음'].filter(Boolean).join(' · ')}</small>${x.note ? `<p>${esc(x.note)}</p>` : ''}<div class="acts2">${x.note ? `<button data-chat="${x.id}">이 생각으로 토론하기</button>` : ''}${delBtn(x.id)}</div></article>`;
const quoteCard = x => `<article class="thought qcard"><p class="qt">${esc(x.text)}</p><small>${esc(x.book)}${x.page ? ` · ${x.page}쪽` : ''}</small>${x.why ? `<p>${esc(x.why)}</p>` : ''}<div class="acts2"><button data-chat="${x.id}">이 문장으로 토론하기</button>${delBtn(x.id)}</div></article>`;
const diary = () => { const M = logs.month(S.calM), today = logs.key(), by = Object.groupBy ? Object.groupBy(S.log, x => x.d) : S.log.reduce((o, x) => ((o[x.d] ||= []).push(x), o), {}), sel = S.calDay || today, L = by[sel] || [];
  return `<div class="diary"><section class="cal" aria-label="독서 달력"><header><button class="round" data-cal="-1" aria-label="지난달"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/></svg></button><h2>${M.name}</h2><button class="round" data-cal="1" aria-label="다음 달" ${S.calM >= 0 ? 'disabled' : ''}><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/></svg></button></header>
  <div class="days">${[...'일월화수목금토'].map(d => `<i>${d}</i>`).join('')}${M.cells.map(k => { if (!k) return '<span></span>'; const l = by[k], n = +k.slice(8); return l ? `<button data-day="${k}" class="day read" aria-pressed="${sel === k}" aria-label="${dayName(k)}, ${esc(l[0].book)} 읽음">${anyCover(l[0].book, byOf(l[0].book), 'tiny')}<b>${n}</b></button>` : `<span class="day ${k === today ? 'today0' : ''}">${n}</span>`; }).join('')}</div></section>
  <section class="dayrec"><h2>${sel === today ? '오늘의 독서' : dayName(sel)}</h2>${L.map(logCard).join('') || '<p class="none">아직 기록이 없어요. 한 쪽만 읽어도 괜찮아요.</p>'}<div class="row"><button class="main" data-go="log">${S.run ? '읽던 화면으로' : '읽기 시작'}</button><button data-quote="">문장 모으기</button></div></section></div>`; };
// 읽는 시간을 재고, 끝나면 쪽수와 떠오른 생각을 적어요
const HOME = '<button class="link" data-go="shelf">‹ 책장으로</button>';
const logView = () => {
  const R = S.run, F = S.rec;
  if (F && (F.q || !R)) { const last = S.log.find(x => x.book === F.book && x.to); return `<div class="view logv"><header class="pad">${HOME}<h1>${F.q ? '문장 모으기' : '오늘 읽은 기록'}</h1></header><form class="fill scroll pad stack" data-form="log">
  ${F.q ? `<div><label for="lb">책</label><select id="lb" data-rec="book">${shelfBooks().map(b => `<option ${b === F.book ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select></div>` : `<div class="logbook">${anyCover(F.book, byOf(F.book), 'mini')}<b>${esc(F.book)}</b></div><div class="two"><div><label for="lm">읽은 시간(분)</label><input id="lm" data-rec="min" type="number" inputmode="numeric" min="0" max="1440" value="${F.min ?? ''}"></div><div><label for="lp">어디까지(쪽)</label><input id="lp" data-rec="to" type="number" inputmode="numeric" min="1" max="9999" placeholder="${last ? `지난번 ${last.to}쪽` : '안 적어도 돼요'}" value="${F.to ?? ''}"></div></div>
  <div><label for="ln">${esc(F.ask)}</label><textarea id="ln" data-rec="note" rows="4" maxlength="1000" placeholder="한 줄도 좋아요. 비워둬도 저장돼요.">${esc(F.note || '')}</textarea></div>`}
  <div><label for="lt">${F.q ? '마음에 남은 문장' : '모으고 싶은 문장'}</label><textarea id="lt" data-rec="text" rows="3" maxlength="300" placeholder="책에서 옮겨 적어보세요">${esc(F.text || '')}</textarea></div>
  ${F.q ? `<div><label for="lw">왜 이 문장에서 멈췄나요?</label><textarea id="lw" data-rec="why" rows="3" maxlength="1000" placeholder="떠오른 대로 적어보세요">${esc(F.why || '')}</textarea></div><div><label for="lq">쪽</label><input id="lq" data-rec="page" type="number" inputmode="numeric" min="1" max="9999" placeholder="안 적어도 돼요" value="${F.page ?? ''}"></div>` : `<label class="check"><input type="checkbox" data-rec="end" ${F.end ? 'checked' : ''}> 이 책을 끝까지 읽었어요</label>`}
  <p class="small" role="status">${esc(F.err || '기록은 이 기기에만 저장돼요.')}</p><button class="main">저장하기</button><button type="button" class="link" data-do="recdrop">저장하지 않기</button></form></div>`; }
  if (R) return `<div class="view logv"><header class="pad">${HOME}<h1>${R.at ? '지금 읽는 중' : '잠깐 멈췄어요'}</h1></header><div class="fill scroll"><div class="timer">${veil(R.book, byOf(R.book))}<div class="tcard">${anyCover(R.book, byOf(R.book))}<b>${esc(R.book)}</b><p class="tclock" role="timer" data-clock>${logs.clock(logs.spent(R))}</p></div></div><div class="pad stack"><button class="main" data-do="runend">오늘은 여기까지</button><div class="row"><button data-do="runhold">${R.at ? '잠깐 멈추기' : '이어 읽기'}</button><button data-quote="${esc(R.book)}">문장 모으기</button></div><button class="link" data-do="rundrop">기록하지 않고 끝내기</button></div></div></div>`;
  const B = shelfBooks(); return `<div class="view logv"><header class="pad">${HOME}<h1>어떤 책을 읽을까요?</h1></header><div class="fill scroll">${B.length ? `<div class="rack">${B.map(b => `<button data-timer="${esc(b)}">${anyCover(b, byOf(b))}<b>${esc(b)}</b></button>`).join('')}</div>` : ''}<div class="pad"><button data-do="home">다른 책 찾기</button></div></div></div>`;
};
const openQuote = b => { const B = shelfBooks(), book = b || S.dd.book || B[0]; if (!book) return DO.home(); set({ rec: { q: 1, book, held: S.rec && !S.rec.q ? S.rec : null }, view: 'log' }); };
const startRun = book => S.rec && !S.rec.q ? set({ view: 'log' }) : set({ rec: null, run: S.run || { book, at: Date.now(), ms: 0 }, view: 'log' });
const saveLog = () => {
  const F = S.rec, num = (v, max) => { const n = Math.round(+v); return v !== '' && v != null && n > 0 && n <= max ? n : 0; }, d = logs.key(), id = Date.now(), text = (F.text || '').trim(), note = (F.note || '').trim(), day = logs.dayOf(d).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' });
  if (F.q && !text) { S.rec.err = '모으고 싶은 문장을 적어주세요.'; render(); return $('#lt').focus(); }
  const quotes = text ? [{ id: id + 1, book: F.book, d, day, text, why: F.q ? (F.why || '').trim() : '', page: num(F.q ? F.page : F.to, 9999) }, ...S.quotes] : S.quotes;
  if (F.q) return set({ quotes, rec: F.held || null, view: S.run || F.held ? 'log' : 'shelf' });
  const to = num(F.to, 9999), end = !!F.end; if (S.dd.book === F.book && S.dd.pos && F.book !== '폭풍의 언덕') { if (end) S.dd.pos = 'done'; else if (to && S.dd.pos !== 'done') Object.assign(S.dd, { pos: 'mid', page: to }); }
  set({ log: [{ id, book: F.book, d, min: num(F.min, 1440), to, note, end }, ...S.log], quotes, rec: null, calM: 0, calDay: '', view: 'shelf', ...(end && F.book !== '폭풍의 언덕' ? { done: { ...S.done, [F.book]: true } } : {}) });
};
// 적어둔 생각이나 문장을 토론 입력칸에 옮겨만 두고, 보낼지는 독자가 정해요
const chatFrom = id => { const q = S.quotes.find(x => x.id === id), l = S.log.find(x => x.id === id), x = q || l; if (!x) return; set({ view: 'talk', talkBook: x.book }); const i = $('#say2'); i.value = q ? `“${q.text}” 이 문장이 마음에 남았어요.${q.why ? ' ' + q.why : ''}` : l.note; i.focus(); };
setInterval(() => { if (S.run?.at && !document.hidden) phone.querySelectorAll('[data-clock]').forEach(e => e.textContent = logs.clock(logs.spent(S.run))); }, 1000);
const shelf = () => {
  const c = S.chat.filter(m => m.r), said = Object.values(S.talks).flat().filter(m => m.me).length + S.thoughts.reduce((n, t) => n + t.list.length, 0) + c.length + S.log.filter(x => x.note).length + S.quotes.filter(x => x.why).length;
  const books = shelfBooks(), now = S.log.filter(x => x.d.startsWith(logs.month().id)), fin = new Set(now.filter(x => x.end).map(x => x.book)).size;
  const state = b => b === '폭풍의 언덕' && S.shelf ? `${mins(S.shelf.sec)} 읽음${S.shelf.skipped ? ' (시연)' : ''}` : S.reviews.some(r => r.book === b) ? '독후감 씀' : S.done[b] || S.lib.some(x => x.t === b) || S.dd.book === b && S.dd.pos === 'done' ? '다 읽음' : S.dd.book === b || S.run?.book === b || S.log.some(x => x.book === b) ? '읽는 중' : S.talks[b] || S.thoughts.some(x => x.book === b) ? '이야기함' : '문장 모음';
  const isDone = b => /씀|읽음/.test(state(b)), lists = { all: ['전체', books], now: ['읽는 중', books.filter(b => !isDone(b))], done: ['다 읽음', books.filter(isDone)] }, tab = lists[S.shelfTab] ? S.shelfTab : 'all';
  const row = b => { const o = { ...dadok.infoOf(b), ...S.infos?.[b] }; if (!(o.about?.length > 40)) learn(b, o.by || byOf(b)); const n = [...(S.talks[b] || []), ...(S.dd.book === b ? S.dd.msgs : [])].filter(m => m.me).length; return `<button ${b === '폭풍의 언덕' && S.shelf ? 'data-go="note" aria-label="폭풍의 언덕 독후감 쓰기"' : `data-shelf="${esc(b)}"`}>${anyCover(b, byOf(b))}<span><b>${esc(b)}</b><small>${esc(byOf(b))}</small>${o.about ? `<i>${esc(o.about)}</i>` : ''}<span class="tagsv">${[state(b), n && `나눈 말 ${n}개`].filter(Boolean).map(x => `<em>${esc(x)}</em>`).join('')}</span></span></button>`; };
  return `<div class="view shelf float"><div class="fill scroll"><header class="pad"><h1>${S.me.name ? esc(S.me.name) + '님의' : '내'} 책장</h1><button class="link" data-do="meedit">내 정보 고치기</button></header>
  <div class="stats">${[['이번 달 독서', logs.mins(now.reduce((n, x) => n + x.min, 0))], ['이어 읽은 날', logs.streak(S.log.map(x => x.d)) + '일'], ['떠올린 생각', said + '개'], ['이번 달 완독', S.me.goal ? `${fin}/${S.me.goal}권` : `${fin}권`]].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>
  ${library()}${keeps()}${books.length ? diary() : ''}${books.length ? `<div class="seg three" role="group" aria-label="책장 나눠 보기">${Object.entries(lists).map(([k, [t, l]]) => `<button type="button" data-shelftab="${k}" aria-pressed="${tab === k}">${t} ${l.length}</button>`).join('')}</div><div class="books">${lists[tab][1].map(row).join('') || '<p class="none">여기에는 아직 책이 없어요.</p>'}</div>${S.shelf ? `<div class="pad">${pageBar()}</div>` : ''}` : `<div class="empty"><img src="${OWL}" alt=""><div><h2>아직 꽂힌 책이 없어요</h2><p>읽고 있는 책을 골라 이야기를 나누면 여기에 표지가 한 권씩 꽂혀요.</p><button class="main" data-do="home">첫 책 고르기</button></div></div>`}
  <div class="records"><section><h2>모은 문장</h2>${S.quotes.map(quoteCard).join('') || '<p class="none">책에서 멈춰 선 문장과 그 까닭을 모아요.</p>'}</section><section><h2>내가 쓴 독후감</h2>${S.reviews.length ? S.reviews.map(t => `<article class="thought"><small>${esc(t.book)} · ${t.day}</small>${t.items.map(x => `<p><b>${esc(x.q)}</b><br>${esc(x.a)}</p>`).join('')}</article>`).join('') : '<p class="none">독서토론을 마치면 나눈 말을 모아 독후감을 쓸 수 있어요.</p>'}</section>
  <section><h2>내가 남긴 생각</h2>${S.thoughts.length ? S.thoughts.map(t => `<article class="thought"><small>${esc(t.book)} · ${t.day}</small>${t.list.map(x => `<p>${esc(x)}</p>`).join('')}</article>`).join('') : '<p class="none">독서중에 물어본 것과 남긴 생각이 여기에 모여요.</p>'}</section></div></div>
  ${tabbar('shelf')}</div>`;
};
// 넓은 화면의 왼쪽 판: 지금 이야기하는 책이나 내 취향을 곁에 보여줘요
const side = $('#side'), asked = new Set();
const sideBook = () => S.view === 'talk' || S.view === 'essay' ? S.talkBook : S.view === 'persona' ? S.ps.book : S.view === 'read' ? '폭풍의 언덕' : S.view === 'places' ? S.mapBook : S.view === 'log' ? S.rec?.book || S.run?.book || S.dd.book : S.dd.book;
// 소개가 없는 책은 한 번만 찾아보고, 보고 있는 책장이나 왼쪽 판을 채워요
const learn = (t, by) => { if (asked.has(t)) return; asked.add(t); bookdb.intro(t, by).then(b => { if (!b) return; S.infos = { ...S.infos, [t]: { by: by || b.by, pub: b.pub, about: b.about, src: b.src } }; save(); if (S.view === 'shelf') { const at = phone.querySelector('.scroll').scrollTop; render(); phone.querySelector('.scroll').scrollTop = at; } else sideDraw(); }).catch(() => {}); };
const sideHtml = () => {
  if (S.view === 'pick') return `<section><h2>내 취향</h2>${S.me.kinds.length || S.me.read.length ? `<div class="tagsv">${[...S.me.kinds, ...S.me.read.map(t => `『${t}』`)].map(x => `<span>${esc(x)}</span>`).join('')}</div>` : '<p>아직 알려주신 취향이 없어요.</p>'}<button data-do="meedit">취향 고치기</button></section>${hits.length ? `<section><h2>지금 베스트셀러</h2>${hits.slice(0, 3).map((b, i) => `<button class="mini3" data-best="${i}">${plainCover(b.title, b.by, 'mini')}<span><b>${esc(b.title)}</b>${esc(b.by)}</span></button>`).join('')}</section>` : ''}`;
  const t = sideBook(); if (!t) return `<section><h2>이야기할 책</h2><p>읽고 있는 책을 고르면 표지와 소개를 여기에 두고 이야기할 수 있어요.</p><button data-do="home">책 고르기</button></section>`;
  const o = S.dd.book === t && S.dd.info?.about?.length > 40 ? S.dd.info : { ...dadok.infoOf(t), ...S.infos?.[t] }, n = [...(S.talks[t] || []), ...(S.dd.book === t ? S.dd.msgs : [])].filter(m => m.me).length;
  if (!(o.about?.length > 40)) learn(t, o.by);
  return `<section class="sbook">${COVER[t] ? cover(t) : plainCover(t, o.by)}<h2>${esc(t)}</h2><p class="small">${esc([o.by, o.pub].filter(Boolean).join(' · '))}</p>${o.about ? `<p class="about">${esc(o.about)}</p>` : ''}${srcHtml(o)}${n ? `<p class="said">나눈 말 <b>${n}개</b></p>` : ''}</section>`;
};
const sideDraw = () => { if (side) { side.innerHTML = sideHtml(); realCovers(side); } };
// 왼쪽 판의 단추는 본 화면의 같은 단추를 누른 것처럼 처리해요
side?.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || busy) return; const c = b.cloneNode(); c.hidden = true; phone.append(c); c.click(); c.remove(); });

const pools = () => {
  const mine = [...new Set(S.chat.filter(m => m.r?.note).map(m => m.r.note))].reverse(), c = S.ch;
  const base = [mine.length ? mine : ['책을 펼치기 전에 상상한 분위기와 실제로 읽은 느낌은 어떻게 달랐나요?', '더 알고 싶은 인물은 누구이고, 무엇이 궁금한가요?'],
    [c >= 3 ? '록우드가 폭풍 속에서 보낸 밤 가운데 어떤 장면이 가장 오래 남나요?' : '록우드를 대하는 히스클리프의 태도에서 어떤 마음이 느껴졌나요?', '지금까지 만난 인물 가운데 누구의 말이 가장 마음에 걸리나요?'],
    ['누군가의 첫인상이 나중에 달라진 적이 있나요? 히스클리프를 보며 떠오른 사람이 있다면 적어보세요.', '나에게도 폭풍을 맞는 집처럼 거칠지만 마음이 가는 곳이 있나요?']];
  return S.made ? base.map((p, i) => [S.made[i], ...p]) : base;
};
const note = () => `<div class="view note"><header><button class="link" ${nav('shelf')}>책장으로 돌아가기</button><h1>폭풍의 언덕 독후감</h1><div class="row"><button data-note="ask" aria-pressed="${S.noteTab === 'ask'}">질문 3개로 쓰기</button><button data-note="free" aria-pressed="${S.noteTab === 'free'}">자유롭게 쓰기</button></div></header>
  <main class="fill scroll pad stack">${S.noteTab === 'ask' ? pools().map((p, i) => `<div><label for="a${i}">${esc(p[S.pick[i] % p.length])}</label><textarea id="a${i}" data-a="${i}" rows="2" placeholder="한 문장도 괜찮아요">${esc(S.a[i])}</textarea>${p.length > 1 ? `<button class="link" style="font-size:14px" data-swapq="${i}">다른 질문으로 바꾸기</button>` : ''}</div>`).join('') + `<p class="small">${S.made ? '읽는 동안 나눈 대화를 바탕으로 Claude가 만든 질문이에요.' : '시연용으로 준비한 질문 가운데, 읽는 동안 물어본 내용에 맞는 것을 골랐어요.'}</p>` : `<textarea id="free" aria-label="자유 독후감" rows="13" placeholder="떠오르는 대로 적어보세요">${esc(S.text)}</textarea>`}</main>
  <div class="pad"><button class="main" data-do="savenote">책장에 저장하기</button></div></div>`;

// 독서토론
const doneOf = b => b === '폭풍의 언덕' ? S.ch >= 34 : !!S.done[b];
const msgsOf = b => S.talks[b] || [{ t: talk.TOPICS[b] && !doneOf(b) ? talk.TOPICS[b][0] : deep.open(b, doneOf(b)), tag: '' }];
const talkBooks = () => [...new Set([S.talkBook, S.dd.book, ...Object.keys(S.talks), '폭풍의 언덕'].filter(Boolean))].slice(0, 6);
const mapHtml = () => { const m = S.deep[S.talkBook]?.map; return m ? `<details class="mind"><summary>내 생각의 흐름</summary>${m.first !== m.claim ? `<p><b>처음</b>${esc(m.first)}</p>` : ''}<p><b>지금</b>${esc(m.claim)}</p>${m.tension ? `<p><b>부딪히는 점</b>${esc(m.tension)}</p>` : ''}${m.open ? `<p><b>남은 물음</b>${esc(m.open)}</p>` : ''}<p class="small">다독이가 대화를 정리한 것이에요.</p></details>` : ''; };
// 토론에서 내 생각을 두 번 이상 말하면 독후감을 써달라고 할 수 있어요
const essayBtn = () => { const b = S.talkBook; return msgsOf(b).filter(m => m.me).length < 2 ? '' : `<div class="quick essaygo">${S.essay?.book === b ? '<button data-go="essay">쓰던 독후감 고치기</button>' : ''}<button class="main" data-do="essay">${S.essay?.book === b ? '독후감 새로 써줘' : '이 대화로 독후감 써줘'}</button></div>`; };
const essayView = () => { const E = S.essay; if (!E) return talkView(); return `<div class="view note essay"><header><button class="link" data-do="essayback">토론으로 돌아가기</button><h1>${esc(E.book)} 독후감</h1></header>
  <main class="fill scroll pad stack"><p class="small">${esc(E.tag)}. 마음에 안 드는 곳은 바로 고쳐 쓰세요.</p><div><label for="et">제목</label><input id="et" data-es="title" maxlength="80" value="${esc(E.title)}"></div><div><label for="ex">내용</label><textarea id="ex" data-es="text" rows="16">${esc(E.text)}</textarea></div>${E.look === null ? '<div class="offnote">지어낸 문장이 없는지 검사하지 못했어요. 직접 한 번 읽어봐 주세요.</div>' : ''}${E.look?.length ? `<div class="offnote">하신 말에 없는 내용일 수 있어요. 확인해 주세요.<br>${E.look.map(x => `“${esc(x)}”`).join('<br>')}</div>` : ''}${E.ask ? `<div class="mate">${esc(E.ask)}</div>` : ''}</main>
  <div class="pad"><button class="main" data-do="saveessay">책장에 저장하기</button></div></div>`; };
async function writeEssay() {
  if (busy) return; const book = S.talkBook, msgs = msgsOf(book); busy = 'essay'; drawTalk(); logStart('이 대화로 독후감 써줘'); let r = null;
  try {
    const sample = await live.getSample();
    if (sample) try { r = await deep.essay(sample, { book, msgs }, logStep); } catch { logStep({ name: 'Claude 연결 안 됨', detail: '내가 한 말을 순서대로 모을게요.' }); }
    if (!r) { r = await deep.essayFree({ book, msgs }).catch(() => null); if (r) logStep({ name: '초안 쓰기', detail: r.look === null ? '검사는 하지 못했어요' : r.look?.length ? `확인할 문장 ${r.look.length}개를 표시했어요` : '하지 않은 말이 없는지 검사했어요' }); }
    if (!r) { await wait(400); r = deep.essayOffline({ book, msgs }); logStep({ name: '내 말 모으기', detail: `내가 한 말 ${msgs.filter(m => m.me).length}개를 순서대로 옮겼어요` }); }
  } finally { busy = false; }
  if (S.talks[book] !== msgs) return render();
  S.essay = { book, ...r }; save(); if (S.view === 'talk') { if (S.talkBook === book) set({ view: 'essay' }); else render(); }
}
const hi = s => `<div class="hi"><img src="${OWL}" alt=""><p>${s}</p></div>`; // 대화가 아직 짧을 때 빈자리를 채우는 인사
const talkHtml = () => (msgsOf(S.talkBook).length < 2 && busy !== 'talk' ? hi('정답은 없어요.<br>떠오른 생각부터 편하게 적어보세요.') : '') + msgsOf(S.talkBook).map(m => `<div class="${m.me ? 'me' : 'mate'}">${esc(m.t)}${m.tag ? `<div class="tag">${esc(m.tag)}</div>` : ''}${srcHtml(m)}</div>`).join('') + (busy === 'talk' ? `<div class="mate">${online && !S.deep[S.talkBook]?.facts && S.talkBook !== '폭풍의 언덕' ? '책의 사실을 먼저 찾아볼게요. 처음 한 번은 1~2분 걸려요…' : '말씀을 곱씹는 중이에요. 10초쯤 걸려요…'}</div>` : busy === 'essay' ? '<div class="mate">나눈 이야기를 다시 읽으며 독후감을 쓰고 있어요. 30초쯤 걸려요…</div>' : essayBtn());
let online = false; // Claude가 연결됐는지
const aiNote = () => online ? '<p class="ainote">답은 AI(Claude)가 만들어 틀릴 수 있어요. 이름이나 연락처는 적지 마세요.</p>' : '';
const offNote = () => online ? '' : '<p class="offnote">AI가 하신 말을 듣고 생각을 넓히는 질문을 해요. 틀릴 수 있으니 이름이나 연락처는 적지 마세요.</p>';
const SPENT = '오늘 무료 AI 사용량을 다 썼어요. 매일 오전 9시에 다시 채워져요. 그때까지는 준비된 질문과 백과사전으로 도와드릴게요.';
const offAsk = () => online ? '' : globalThis.aiSpent ? `<p class="offnote">${SPENT}</p>` : '<p class="offnote">낱말, 약자, 배경, 개념은 AI가 답해요. 틀릴 수 있고, 줄거리 질문은 다 읽은 뒤에 답해요. 답을 만들려고 적은 글을 AI 회사(OpenAI 등)로 보내니, 이름이나 연락처는 적지 마세요.</p>';
const talkView = () => { const b = S.talkBook ||= S.dd.book || '폭풍의 언덕', wh = b === '폭풍의 언덕'; return `<div class="view talk"><header class="pad stack"><h1>독서토론</h1><div class="chips">${talkBooks().map(x => `<button data-talk="${esc(x)}" aria-pressed="${x === b}">${esc(x)}</button>`).join('')}</div>
  ${wh ? pageBar() : ''}<div class="row">${wh ? '' : `<button data-read="${doneOf(b) ? '' : 1}" aria-pressed="${doneOf(b)}">다 읽었어요</button>`}<button data-side="${S.side === 'con' ? 'pro' : 'con'}" aria-pressed="${S.side === 'con'}">반대편에 서주기</button></div>${mapHtml()}</header>
  <div id="talk" class="fill scroll" aria-live="polite">${talkHtml()}</div><form class="send" data-form="talk"><textarea id="say2" rows="2" maxlength="1500" aria-label="내 의견" placeholder="이해가 안 된 점, 반박도 좋아요"></textarea><button>보내기</button></form>${online ? aiNote() : globalThis.aiSpent ? `<p class="offnote">${SPENT}</p>` : '<p class="ainote">AI가 하신 말을 듣고 되물어요. 틀릴 수 있어요. 토론과 독후감을 만들려고 적은 글을 AI 회사(OpenAI 등)로 보내니, 이름이나 연락처는 적지 마세요.</p>'}${tabbar('talk')}</div>`; };
const drawTalk = () => { const c = $('#talk'); if (c) { c.innerHTML = talkHtml(); c.scrollTop = 1e6; } };
const logStart = q => { $('#log').innerHTML = `<div class="q">“${esc(q)}”</div>`; };
const logStep = s => $('#log').insertAdjacentHTML('beforeend', `<div><b>${esc(s.name)}</b>${esc(s.detail)}</div>`);
async function sayTalk(q) {
  q = q.trim(); if (!q || busy) return; if (/독후감.{0,8}(써|쓰|작성|정리|만들)/.test(q) && q.length < 30 && msgsOf(S.talkBook).filter(m => m.me).length > 1) return writeEssay();
  const book = S.talkBook, wh = book === '폭풍의 언덕', pos = wh ? hearPage(q) : readPos(q); busy = 'talk';
  if (!wh && pos === 34) S.done = { ...S.done, [book]: true };
  S.talkBook = book; const list = [...msgsOf(book), { me: 1, t: q }]; S.talks = { ...S.talks, [book]: list }; save(); if (S.pageForm) render(); else drawTalk(); logStart(q);
  const D = S.deep[book] || {}, info = S.dd.book === book ? S.dd.info : dadok.infoOf(book); let r = null;
  try {
    const sample = await live.getSample();
    if (sample) try { r = await deep.discuss(sample, { book, info, ch: S.ch, done: doneOf(book), side: S.side, msgs: list, facts: D.facts, map: D.map }, logStep); } catch { logStep({ name: 'Claude 연결 안 됨', detail: '준비된 토론 질문으로 이어갈게요.' }); }
    if (!r) { r = await deep.free({ book, info, done: doneOf(book) || wh && S.ch >= 34, side: S.side, msgs: list }).catch(() => null); if (r) logStep({ name: '챗봇과 토론하기', detail: '지어낸 책 내용이 없는지 검사했어요' }); }
    if (!r) { await wait(400); r = deep.offline(list); logStep({ name: '토론 질문 고르기', detail: '미리 준비한 질문을 꺼냈어요' }); }
  } finally { busy = false; }
  if (S.talks[book] === list) { const { facts, map, ...m } = r; if (facts && facts !== D.facts) m.src = facts.src; S.talks = { ...S.talks, [book]: [...list, m] }; S.deep = { ...S.deep, [book]: { facts: facts || D.facts, map: map || D.map } }; save(); }
  if (S.view === 'talk') render();
}
// 책 추천: 취향을 하나씩 자세히 묻기(talk.ASK) → 그 답에 맞는 책
const rcNew = () => ({ step: 'genre', genre: '', loved: [], a: {}, past: [], seen: [], msgs: [{ t: talk.ASK[0].q() }] });
const rcSay = (o, ...msgs) => { S.rc = { ...S.rc, ...o, msgs: [...S.rc.msgs, ...msgs] }; save(); if (S.view === 'pick') render(); };
const recCard = b => `<article class="rec">${COVER[b.title] ? cover(b.title, 'mini') : plainCover(b.title, b.by, 'mini')}<div><h2>${esc(b.title)}</h2><small>${esc(b.by)}</small>${b.line ? `<p>${esc(b.line)}</p>` : ''}${b.why ? `<p class="why2">${esc(b.why)}</p>` : ''}${b.src ? `<div class="src"><a href="${esc(b.src.url)}" target="_blank" rel="noopener noreferrer">${esc(b.basis)} · ${esc(b.src.title)}</a></div>` : ''}<div class="recgo"><button data-readbook="${esc(b.title)}">이 책 읽을래요</button>${keepBtn(b.title, b.by, 1)}</div></div></article>`;
const askOf = r => talk.ASK.find(x => x.k === r.step);
// 책 소개는 문장이 끝나는 곳까지만 짧게
const brief = s => { s = String(s || ''); if (s.length <= 90) return s; const c = s.slice(0, 90), i = Math.max(...['. ', '? ', '! ', '.” ', '!” ', '?” '].map(e => { const k = c.lastIndexOf(e); return k < 0 ? -1 : k + e.length - 1; })); return i > 25 ? c.slice(0, i) : c.slice(0, c.lastIndexOf(' ')) + '…'; };
const readChip = () => readBooks().length ? [['read', '읽은 책으로 추천받기']] : [];
const RCHIPS = r => { const A = askOf(r); return A ? [...(A.k === 'genre' ? readChip() : []), ...(A.k === 'genre' && (S.me.kinds.length || S.me.read.length) ? [['mine', '알려준 취향으로 시작하기']] : []), ...(A.chips?.() || []).map(t => ['ans', t]), ...(A.skip ? [['skip', A.skip]] : [])] : [['more', '다른 책 더 보기'], ['light', '더 가벼운 책으로'], ['deep', '더 깊은 책으로'], ...readChip(), ['reset', '처음부터 다시']]; };
const rcBar = r => { const L = talk.asks(r), i = L.findIndex(x => x.k === r.step); return i < 0 ? '' : `<div class="rcbar"><span>질문 ${i + 1} / ${L.length}</span><i role="presentation"><b style="width:${(i + 1) / L.length * 100}%"></b></i></div>`; };
const rcMore = r => { const A = askOf(r); return !A || !r.past.length ? '' : `<div class="rcmore">${A.note ? `<p class="small">${A.note}</p>` : ''}<button type="button" class="link" data-rc="back">앞 질문으로</button>${r.past.length > 1 ? '<button type="button" class="link" data-rc="enough">여기까지만 듣고 찾아주세요</button>' : ''}</div>`; };
const pickHtml = () => { const r = S.rc; return (r.msgs.length < 2 ? hi('재밌게 읽은 책 이야기를 들려주세요.<br>닮은 책을 같이 찾아볼게요.') : '') + r.msgs.map(m => m.items ? `<div class="mate recs">${m.items.map(recCard).join('')}<div class="tag">${esc(m.tag)}</div></div>` : `<div class="${m.me ? 'me' : 'mate'}">${esc(m.t)}</div>`).join('') + (busy === 'rec' ? '<div class="mate">들려주신 이야기에 맞는 책을 찾는 중이에요…</div>' : `<div class="quick">${RCHIPS(r).map(([k, t]) => `<button data-rc="${k}">${t}</button>`).join('')}</div>${rcMore(r)}`); };
const pickView = () => { S.rc ||= rcNew(); S.rc.a ||= {}; S.rc.past ||= []; return `<div class="view dadok"><header><img src="${OWL}" alt="동그란 안경을 쓴 부엉이 다독이"><div><h1>책 추천</h1><p>취향을 자세히 듣고 고르는 책</p></div></header>${rcBar(S.rc)}
  <div id="pick" class="fill scroll" aria-live="polite">${pickHtml()}</div><form class="send" data-form="rec"><input id="want" type="text" maxlength="200" aria-label="다독이에게 말하기" placeholder="${askOf(S.rc)?.hint || '바라는 점이나 다른 장르, 책 제목'}" autocomplete="off"><button>보내기</button></form>${tabbar('pick')}</div>`; };
const drawPick = () => { const c = $('#pick'), last = c?.lastElementChild?.previousElementSibling; if (!c) return; c.scrollTop = last?.classList.contains('recs') && busy !== 'rec' ? last.offsetTop - c.offsetTop - 8 : 1e6; };
async function hearPick(key, text) {
  text = text.trim(); if (!text || busy) return; const r = S.rc;
  if (key === 'reset') return set({ rc: rcNew() });
  if (key === 'read') return fromRead(text);
  const { step, genre, loved, a } = r, next = o => { const n = { ...r, ...o }, A = talk.nextAsk(n, o.at || step), past = [...r.past, { step, genre, loved, a, len: r.msgs.length }]; return A ? rcSay({ genre: n.genre, loved: n.loved, a: n.a, step: A.k, past }, { me: 1, t: text }, { t: A.q(n) }) : findTogether({ genre: n.genre, loved: n.loved, a: n.a, past }, text); };
  if (key === 'back') { const p = r.past.at(-1); if (!p) return; const { len, ...o } = p; S.rc = { ...r, ...o, past: r.past.slice(0, -1), msgs: r.msgs.slice(0, len) }; save(); return render(); }
  if (key === 'enough') return findTogether({}, text);
  if (key === 'mine') return next({ genre: S.me.kinds.join(', '), loved: S.me.read.slice(0, 5), at: S.me.read.length ? 'loved' : 'genre' });
  if (step === 'genre') return next({ genre: text });
  if (step === 'loved') return next({ loved: key === 'skip' ? [] : dadok.titlesOf(text) });
  if (step !== 'recs') return next({ a: { ...a, [step]: key === 'skip' ? '' : text.slice(0, 200) } });
  if (key === 'more') return findTogether({}, text);
  if (key === 'light') return findTogether({ a: { ...a, mood: '가볍고 유쾌한', level: '쉬운 책이 좋아요' } }, text);
  if (key === 'deep') return findTogether({ a: { ...a, mood: '생각할 거리가 많은', level: '어려운 책에 도전하고 싶어요' } }, text);
  const g = dadok.GENRES.find(x => x.split('·').some(w => text.includes(w))); // 추천을 본 뒤에는 장르인지 책인지 알아듣고 이어서 찾기
  if (!g && /말고|빼고|싫/.test(text)) return findTogether({ a: { ...a, avoid: [a.avoid, text].filter(Boolean).join(', ').slice(-200) } }, text);
  if (!g && /싶|느낌|분위기|(^|\s)(더|덜|좀)\s/.test(text)) return findTogether({ a: { ...a, mood: text.slice(0, 200) } }, text);
  return findTogether(g ? { genre: text } : { loved: [...new Set([...r.loved, ...dadok.titlesOf(text)])].slice(-5) }, text);
}
async function findTogether(o, text) {
  busy = 'rec'; rcSay({ ...o, step: 'recs' }, { me: 1, t: text }); logStart('책 추천'); const r = S.rc; let out = null, web = false;
  const heard = talk.told(r); logStep({ name: '취향 듣기', detail: `답 ${heard.length}가지: ${heard.map(([k]) => k).join(', ') || '없음'}` });
  const q = heard.map(x => x.join(': ')).join(' / '), skip = [...new Set([...r.loved, ...r.seen, ...readBooks()])];
  try {
    const sample = await live.getSample(); web = await dadok.canSearch(sample);
    if (web) try { out = await dadok.together(sample, { ...r, seen: skip.filter(t => !r.loved.includes(t)) }, logStep); out.web = true; } catch { logStep({ name: '함께 읽은 책 찾기 실패', detail: '확인된 출처가 없었어요' }); }
    if (!out && sample) try { out = await talk.recommend(sample, q, skip, logStep, S.me.kinds); out.label = 'Claude가 분위기를 보고 고른 책'; } catch {}
    if (!out) { const src = b => b.src?.[0], names = talk.genresIn(r.genre).slice(0, 3), pools = await Promise.all(names.map(g => bookdb.genre(g))), long = pools.flatMap(l => l || []).map(b => ({ title: b.title, by: b.by, line: brief(b.about), g: b.g, tags: b.tags, pages: b.pages, basis: '오래 사랑받은 책', src: { url: b.link, title: 'YES24 책 정보' } })); if (names.length) logStep({ name: '장르별 책 가져오기', detail: long.length ? `YES24 스테디셀러 · ${names.join(', ')} ${long.length}권` : '지금 받아오지 못했어요' }); const more = [...bookdb.NEW.map(b => ({ ...b, basis: '신작' })), ...(await bookdb.best()).map(b => ({ ...b, basis: '베스트셀러' }))].map(b => ({ title: b.title, by: b.by, line: brief(b.about), g: b.g, kind: b.kind, basis: b.basis, src: src(b) })); out = { items: talk.pick(r, skip, [...long, ...more]), label: 'AI 없이 답과 맞춰 고른 책', plain: true }; logStep({ name: '답과 맞춰 보기', detail: `장르별 책과 신작, 베스트셀러 가운데 ${out.items.length}권` }); }
  } finally { busy = false; }
  if (S.rc !== r) { if (S.view === 'pick') render(); return; }
  if (!out.items.length) return rcSay({}, { t: '들려주신 답에 모두 맞는 책을 찾지 못했어요. 다른 장르를 적거나 처음부터 다시 골라주세요.' });
  const found = !!out.web;
  rcSay({ seen: [...r.seen, ...out.items.map(b => b.title)].slice(-30) }, { t: found ? (r.loved.length ? `『${r.loved.join('』, 『')}』${josa(r.loved.at(-1))} 읽은 분들이 함께 많이 찾은 책이에요. 어디서 확인했는지도 적어둘게요.` : `${r.genre} 독자들이 많이 찾은 책이에요. 어디서 확인했는지도 적어둘게요.`) : `들려주신 답에 맞춰 골랐어요.\n${heard.map(([k, v]) => `· ${k}: ${v}`).join('\n')}${out.plain ? `\n장르와 책 소개에 나온 말${r.a.size ? ', 쪽수' : ''}로 맞췄어요.${r.a.level ? ' 읽기 쉬운지는 확인하지 못했으니 책 소개를 한번 봐주세요.' : ''}` : ''}` }, { items: out.items, tag: out.label });
}
// 읽은 책으로 추천: ① 서점에서 함께 산 책(Claude 웹 검색) ② 도서관에서 함께 빌린 책(정보나루) ③ 분위기가 닮은 책. 무엇으로 골랐는지 그대로 밝혀요
async function fromRead(text) {
  const all = readBooks(), mine = all.slice(-5), skip = [...new Set([...all, ...S.rc.seen])], had = new Set(skip.map(bookdb.flat)); busy = 'rec'; rcSay({ step: 'recs', loved: mine, past: [] }, { me: 1, t: text }); logStart('읽은 책으로 추천');
  const r = S.rc; let out = null, say = ''; logStep({ name: '읽은 책 보기', detail: mine.join(', ') });
  try {
    const sample = await live.getSample().catch(() => null);
    if (sample && await dadok.canSearch(sample)) try { out = await dadok.together(sample, { genre: r.genre, loved: mine, seen: skip.filter(t => !mine.includes(t)), a: r.a }, logStep); say = '읽은 책과 함께 많이 찾은 책을 조사했어요. 어디서 확인했는지도 적어둘게요.'; } catch { logStep({ name: '함께 산 책 찾기 실패', detail: '확인된 출처가 없었어요' }); }
    if (!out) { const l = await bookdb.together(mine), items = (l || []).filter(b => !had.has(bookdb.flat(b.title))).slice(0, 5); logStep({ name: '함께 빌린 책 찾기', detail: l ? `도서관 정보나루 · ${l.length}권` : '아직 연결되지 않았어요' });
      if (items.length) { out = { items: items.map(b => ({ title: b.title, by: b.by, line: b.pub, why: `『${b.with.join('』, 『')}』${josa(b.with.at(-1))} 빌린 사람들이 함께 빌렸어요.`, basis: '함께 빌린 책', src: { url: 'https://www.data4library.kr/', title: '도서관 정보나루' } })), label: '도서관 정보나루 · 최근 36개월 대출' }; say = '전국 도서관에서 읽은 책과 함께 많이 빌린 책이에요.'; } }
    if (!out) { const l = await bookdb.sameAuthor(mine), items = (l || []).filter(b => !had.has(bookdb.flat(b.title))).slice(0, 5); logStep({ name: '같은 작가의 책 찾기', detail: l ? `YES24 · ${l.length}권` : '지금 받아오지 못했어요' });
      if (items.length) { out = { items: items.map(b => ({ title: b.title, by: b.by, line: brief(b.about), why: `『${b.with}』${josa(b.with)} 쓴 작가의 다른 책이에요.`, basis: '같은 작가', src: { url: b.link, title: 'YES24 책 정보' } })), label: 'AI 없이 작가로 고른 책' }; say = '함께 사거나 빌린 기록은 지금 확인하지 못했어요. 대신 읽은 책을 쓴 작가의 다른 책을 찾았어요.'; } }
    if (!out) { out = { items: talk.pick({ genre: '', loved: mine, a: {} }, skip), label: 'AI 없이 분위기로 고른 책' }; say = '함께 사거나 빌린 기록은 지금 확인하지 못했어요. 대신 읽은 책과 분위기가 닮은 책을 골랐어요.'; }
  } finally { busy = false; }
  if (S.rc !== r) { if (S.view === 'pick') render(); return; }
  if (!out.items.length) return rcSay({}, { t: '함께 사거나 빌린 기록을 지금 확인하지 못했고, 읽은 책과 닮은 책도 찾지 못했어요. 질문에 답해 주시면 취향에 맞춰 찾아볼게요. "처음부터 다시"를 눌러주세요.' });
  rcSay({ seen: [...r.seen, ...out.items.map(b => b.title)].slice(-30) }, { t: say }, { items: out.items, tag: out.label });
}
const josa = t => { const c = t.charCodeAt(t.length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 ? '을' : '를'; };
// 다독이: 시작 화면. 필요한 것만 하나씩 묻고, 그다음부터는 생각을 묻습니다
const OWL = 'assets/hotel/owl.webp', HELLO = () => `${S.dd.book && S.me.name ? S.me.name + '님, ' : ''}읽다가 궁금한 것을 물어보면 답해드릴게요.${S.dd.book ? '' : ' 지금 어떤 책을 읽고 있나요?'}`;
const CHIPS = d => ({ book: [['none', '아직 없어요, 추천해 주세요']], check: [['ok', '이 책이 맞아요'], ['wrong', '다른 책이에요']], kind: dadok.KINDS.map(k => ['kind:' + k, k]), pos: [['pos:start', '이제 시작해요'], ['pos:mid', '읽는 중이에요'], ['pos:done', '다 읽었어요']],
  talk: d.msgs.some(m => m.th) ? [['end', '오늘은 여기까지']] : [], end: [['review', '독후감 쓰기'], ['more', '더 물어보기'], ['new', '다른 책 읽기']] }[d.step === 'angle' ? 'talk' : d.step]);
const srcHtml = m => m.src?.length ? `<div class="src">${m.src.map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a>`).join('')}</div>` : '';
const dadokHtml = () => { const d = S.dd; return `<div class="mate">${esc(HELLO())}</div>` + d.msgs.map(m => m.list ? `<article class="thought"><small>${esc(d.book)} · 물어본 것과 남긴 생각이에요</small>${m.list.map(x => `<p>${esc(x)}</p>`).join('')}</article>` : `<div class="${m.me ? 'me' : 'mate'}">${esc(m.t)}${m.tag ? `<div class="tag">${[m.kind, m.tag].filter(Boolean).map(esc).join(' · ')}</div>` : ''}${srcHtml(m)}</div>`).join('') + (busy === 'dadok' ? `<div class="mate">${S.dd.wait || '답을 찾고 있어요…'}</div>` : `<div class="quick">${CHIPS(d).map(([k, t]) => `<button data-dd="${esc(k)}">${esc(t)}</button>`).join('')}${d.step === 'end' ? '<button data-go="shelf">내 책장에서 보기</button>' : ''}</div>`); };
// 독서중: 책을 펴 놓고 쓰는 화면. 시간 재기, 모르는 말 찾기, 인물과 배경 그리기, 다독이의 질문이 한곳에 있어요
const today0 = b => S.log.filter(x => x.d === logs.key() && x.book === b).reduce((n, x) => n + (x.min || 0), 0);
const timerCard = b => { const R = S.run, other = R && R.book !== b, n = today0(b); return `<section class="ncard ntime ${R?.at ? 'on' : ''}"><h2>독서 시간</h2><p class="nclock" role="timer" data-clock>${logs.clock(R ? logs.spent(R) : 0)}</p><p class="small">${R ? `${other ? `『${esc(R.book)}』 ` : ''}${R.at ? '읽는 중이에요' : '잠깐 멈췄어요'}` : n ? `오늘 ${logs.mins(n)} 읽었어요` : '펼치면서 시작을 눌러주세요'}</p>${R ? `<div class="row"><button data-do="runhold">${R.at ? '잠깐 멈추기' : '이어 읽기'}</button><button class="main" data-do="runend">여기까지</button></div>` : '<button class="main" data-do="runhere">시작</button>'}</section>`; };
const wordCard = (b, wide) => { const L = (S.words || []).filter(w => w.book === b), W = S.wordNow; return `<section class="ncard nword ${wide ? 'wide' : ''}"><h2>모르는 것 찾기</h2><form class="send" data-form="word"><input id="word" type="text" maxlength="60" aria-label="모르는 것 찾기" placeholder="예: 책에 나온 낱말이나 약자" autocomplete="off" ${busy === 'word' ? 'disabled' : ''}><button ${busy === 'word' ? 'disabled' : ''}>찾기</button></form><div class="nans" aria-live="polite">${busy === 'word' ? '<p>찾아보는 중이에요…</p>' : W?.book === b ? `${W.msg ? `<p>${esc(W.msg)}</p>` : ''}${W.ai ? `<p class="nai">${esc(W.ai)}</p>${srcHtml(W)}<p class="small">${esc(W.tag)}</p>` : ''}${(W.list || []).map((x, i) => `<details ${i ? '' : 'open'}><summary>${esc(x.title)}</summary><p>${esc(x.text)}</p><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">위키백과에서 더 보기</a></details>`).join('')}${W.t && !W.think ? `<a href="${wiki.more(W.t)}" target="_blank" rel="noopener noreferrer">국어사전에서 ‘${esc(W.t)}’ 찾기</a>` : ''}` : ''}</div>${L.length ? `<div class="nseen"><b>찾아본 말</b>${L.slice(0, 8).map(w => `<button data-word="${esc(w.t)}">${esc(w.t)}</button>`).join('')}</div>` : ''}</section>`; };
const makeCards = b => { const n = S.mine.filter(m => m.book === b), M = S.maps?.[b]?.list || [], pic = M.map(p => p.src || p.iso).filter(Boolean).at(-1); return `<div class="nmake"><button data-go="people">${n[0] ? `<img src="${n[0].src}" alt="">` : '<svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.500"/><path d="M3.500 21c.6-5 4-7.500 8.500-7.500s7.900 2.500 8.500 7.500z"/></svg>'}<b>등장인물 만들기</b><span>${n.length ? `만든 인물 ${n.length}명` : '생김새 묘사를 적거나 찍으면 그려요'}</span></button><button data-map="${esc(b)}">${pic ? `<img src="${pic}" alt="">` : '<svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><circle cx="17.500" cy="6" r="2.500"/><path d="M1.500 20L9 7.500l4.500 7 2.500-3.500 6.500 9z"/></svg>'}<b>배경 그리기</b><span>${M.length ? `그린 곳과 적은 곳 ${M.length}군데` : '장소 묘사를 적거나 찍으면 그려요'}</span></button></div>`; };
const dadokView = () => { const d = S.dd, b = d.book || '', wh = b === '폭풍의 언덕', on = b && !['book', 'check', 'kind'].includes(d.step), at = d.pos === 'done' ? '다 읽었어요' : wh && S.page ? `${S.page}쪽까지 읽었어요` : d.page ? `${d.page}쪽까지 읽었어요` : '';
  const chat = `<section class="ncard ntalk"><h2>${on ? '다독이에게 물어보기' : b ? '책 확인하기' : '어떤 책을 읽고 있나요?'}</h2>${on ? offAsk() : ''}<div id="dadok" aria-live="polite">${dadokHtml()}</div><form class="send" data-form="dadok"><input id="say3" type="text" maxlength="500" aria-label="다독이에게 말하기" placeholder="${({ book: '책 제목을 적어주세요', pos: '예: 120쪽까지 읽었어요' })[d.step] || '궁금한 것을 물어보세요'}" autocomplete="off"><button>보내기</button></form>${on ? '<button class="link" data-deep="1">이 책으로 토론하기</button>' : ''}${aiNote()}</section>`;
  return `<div class="view dadok nowv"><div class="fill scroll"><header>${b ? anyCover(b, byOf(b), 'mini') : `<img src="${OWL}" alt="동그란 안경을 쓴 부엉이 다독이">`}<div><small>독서중</small><h1>${b ? esc(b) : '책을 펴고 시작해요'}</h1>${at ? `<p>${at}</p>` : ''}</div>${b ? '<button class="link" data-do="ddnew">책 바꾸기</button>' : ''}</header>
  <div class="ngrid">${on ? '' : chat}${on ? timerCard(b) : ''}${wordCard(b, !on)}${!b || !d.kind || fiction() ? makeCards(b) : ''}${wh ? `<section class="ncard nmore">${pageBar()}${S.pageForm ? '' : '<div class="row"><button data-go="world">지도와 장면</button><button data-do="pickbook">집중 읽기</button></div>'}</section>` : ''}${on ? chat : ''}</div></div>${tabbar('dadok')}</div>`; };
async function findWord(q) {
  q = q.trim(); if (!q || busy) return; const book = S.dd.book || ''; const put = o => { S.wordNow = { book, q, ...o }; save(); if (S.view === 'dadok') { render(); $('#word')?.focus({ preventScroll: true }); } };
  busy = 'word'; render(); logStart(q); const d = { ...S.dd, book }, t = wiki.term(q); let a = null, r = null;
  try {
    // 책을 아는 AI가 먼저 답하고, 안 될 때만 백과사전에서 찾아요
    const sample = book ? await live.getSample() : null;
    if (sample) try { a = await dadok.answer(sample, { ...d, msgs: [{ me: 1, talk: 1, t: q }] }, S.ch, logStep); } catch {}
    if (!a) a = await dadok.free(d, q).catch(() => null);
    if (a) logStep({ name: '챗봇이 답하기', detail: a.kind || '설명' }); else if (!wiki.think(q)) { r = await wiki.find(q, book); logStep({ name: '위키백과 찾기', detail: r.list.length ? `${r.list.length}개의 설명을 찾았어요` : '맞는 설명이 없었어요' }); }
  } catch { logStep({ name: '찾기 실패', detail: '연결이 안 됐어요' }); } finally { busy = false; }
  const seen = a ? a.sure !== false : r?.list.length; if (seen && t.length <= 20) S.words = [{ book, t }, ...(S.words || []).filter(w => w.book !== book || w.t !== t)].slice(0, 60);
  if (a) return put({ t: t.length <= 20 ? t : '', ai: a.t, tag: a.sure === false && a.kind !== '지어내지 않기' ? 'AI도 확실하지 않아요' : 'AI가 쓴 답이라 틀릴 수 있어요', src: a.src });
  if (wiki.think(q)) return put({ think: 1, msg: '지금은 AI가 바빠서 답하기 어려워요. 잠시 뒤에 다시 물어봐 주세요.' });
  if (!r) return put({ t, msg: '지금은 찾아볼 수 없어요. 잠시 뒤에 다시 해주세요.' });
  put({ t: r.t, list: r.list, msg: r.list.length ? `백과사전에서 찾은 뜻이에요. ${book ? `『${book}』에서 쓰인 뜻과 다를 수 있어요.` : ''}` : r.hid ? '이 책의 줄거리가 담긴 설명뿐이라 보여드리지 않을게요.' : '맞는 설명을 찾지 못했어요. 책에만 나오는 인물이나 낱말일 수 있어요.' });
}
const drawDadok = () => { const c = $('#dadok'); if (c) { c.innerHTML = dadokHtml(); c.scrollTop = S.dd.msgs.length ? 1e6 : 0; } };
const ddSay = (o, ...msgs) => { S.dd = { ...S.dd, ...o, msgs: [...S.dd.msgs, ...msgs] }; save(); if (S.view === 'dadok') render(); };
const bot = (t, more) => ({ t, ...more });
const askPos = () => ddSay({ step: 'pos' }, bot(`『${S.dd.book}』, 어디까지 읽으셨어요? 읽은 만큼만 이야기할게요.`));
const askReady = t => { S.dd = { ...S.dd, id: S.dd.id || Date.now() }; ddSay({ step: 'talk' }, bot(`${t} 읽다가 궁금한 것이 생기면 무엇이든 물어보세요.`)); };
const infoText = o => [`『${o.title}』`, o.by, o.pub].filter(Boolean).join('\n') + (o.about ? `\n\n${o.about}` : '') + (o.topics.length ? `\n다루는 주제: ${o.topics.join(', ')}` : '');
const afterBook = () => S.dd.kind ? askPos() : ddSay({ step: 'kind' }, bot('어떤 종류의 책인가요?'));
async function setBook(t) {
  const info = dadok.infoOf(t); S.dd = { ...S.dd, book: info?.title || t, info, kind: info?.kind || dadok.guessKind(t), page: 0, pos: '' };
  if (info) { if (info.topics.length) ddSay({}, bot(infoText(info), { tag: '미리 확인한 책 정보', src: info.src })); return afterBook(); }
  busy = 'dadok'; S.dd.wait = '어떤 책인지 찾아보는 중이에요…'; render(); logStart(t); const mine = S.dd.msgs; let o = null, web = false;
  try { const r = await dadok.resolve(t, logStep); web = r.web; if (!r.near && r.list[0]) o = slim(r.list[0]); } catch { logStep({ name: '책 정보 찾기 실패', detail: '정보 없이 이어갈게요' }); } finally { busy = false; }
  if (S.dd.msgs !== mine) { if (S.view === 'dadok') render(); return; } S.dd.wait = '';
  if (o) return ddSay({ step: 'check', info: o, kind: o.kind || S.dd.kind, book: o.title }, bot(`이 책이 맞나요?\n\n${infoText(o)}`, { tag: o.from, src: o.src }));
  if (S.dd.kind) return askPos();
  ddSay({ step: 'kind' }, bot(`『${t}』, ${web ? '찾아봤지만 확실한 정보가 없었어요' : '저는 아직 잘 모르는 책이에요'}. 어떤 종류인가요?`));
}
const setPos = (pos, q = '') => {
  const wh = S.dd.book === '폭풍의 언덕', p = readPage(q); S.dd.pos = pos; S.dd.page = p;
  if (wh) { if (pos === 'done') S.ch = 34; else if (pos === 'start') Object.assign(S, { ch: 1, page: 0, pageForm: false, scene: 0 }); else if (p) hearPage(q); else if (!S.page || !S.total) S.pageForm = true; }
  askReady(pos === 'done' ? '끝까지 읽으셨군요.' : pos === 'start' ? '설레는 때네요.' : wh && S.pageForm ? '위에 쪽수를 적어주시면 거기까지만 이야기할게요.' : '좋아요, 거기까지만 이야기할게요.');
};
async function askDadok(q) {
  const mine = S.dd; busy = 'dadok'; if (S.view === 'dadok') render(); let r = null; const d = S.dd; logStart(q);
  try {
    const sample = await live.getSample();
    if (sample) try { r = await dadok.answer(sample, d, S.ch, logStep); } catch { logStep({ name: 'Claude 연결 안 됨', detail: '백과사전에서 찾아볼게요' }); }
    if (!r && !dadok.isMeta(q) && !(d.book === '폭풍의 언덕' && askMate(q, S.ch).label)) { r = await dadok.free(d, q, d.msgs.filter(m => m.talk).slice(-5, -1)).catch(() => null); if (r) logStep({ name: '챗봇이 답하기', detail: r.kind || '설명' }); }
    if (!r) { r = await dadok.offline(d, q, S.ch); if (globalThis.aiSpent && /모르면/.test(r.kind || '')) r = { t: '오늘 무료 AI 사용량을 다 써서 지금은 답하지 못했어요. 질문이 잘못된 게 아니에요. 매일 오전 9시에 다시 채워지니 그때 다시 물어봐 주세요.', kind: '오늘 사용량 끝', tag: '안내' }; logStep({ name: '답하기', detail: r.kind }); }
  } finally { busy = false; }
  if (S.dd.msgs === mine.msgs) ddSay({}, bot(r.t, { kind: r.kind, tag: r.tag, src: r.src, talk: 1 })); else if (S.view === 'dadok') render();
}
const goPick = () => set({ rc: rcNew(), view: 'pick' });
function hearDadok(key, text) {
  text = text.trim(); if (!text || busy) return; const [k, ...v] = key.split(':'), val = v.join(':'), d = S.dd;
  if (key === 'new') return DO.ddnew();
  if (key === 'end') { const list = d.msgs.filter(m => m.th).map(m => m.t); S.thoughts = [{ book: d.book, id: d.id, day: new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }), list }, ...S.thoughts.filter(t => t.id !== d.id)]; return ddSay({ step: 'end' }, { me: 1, t: text }, bot('오늘 물어본 것과 남긴 생각을 책장에 모아뒀어요. 쓰신 말 그대로예요.'), { list }); }
  if (key === 'review') return startReview();
  if (key === 'more') return ddSay({ step: 'talk' }, { me: 1, t: text }, bot('좋아요. 또 궁금한 것을 물어보세요.', { talk: 1 }));
  const inTalk = d.step === 'talk' || d.step === 'end';
  ddSay({}, { me: 1, t: text, ...(inTalk ? { talk: 1, th: !key && dadok.isNote(text) } : {}) });
  if (k === 'none') return goPick();
  if (k === 'book') return setBook(val);
  if (k === 'ok') return afterBook();
  if (k === 'wrong') return ddSay({ step: 'book', book: '', info: null, kind: '' }, bot('제목과 작가를 함께 적어주시면 다시 찾아볼게요.'));
  if (k === 'kind') { S.dd.kind = val; return askPos(); }
  if (k === 'pos') return setPos(val);
  // 직접 적은 말
  if (d.step === 'book') { if (/없|추천/.test(text)) return goPick(); const t = dadok.titleOf(text); return !t || dadok.isAsk(text) ? ddSay({}, bot('먼저 읽고 있는 책 제목을 알려주시면, 그 책에 맞춰 이야기할게요.')) : setBook(t); }
  if (d.step === 'check') return /^(네|응|맞|예|그래)/.test(text) ? afterBook() : setBook(dadok.titleOf(text));
  if (d.step === 'kind') { S.dd.kind = dadok.KINDS.find(x => x.split('·').some(w => text.includes(w))) || '인문·사회'; return askPos(); }
  if (d.step === 'pos') return setPos(readPos(text) === 34 ? 'done' : /시작|아직|처음|안 읽/.test(text) ? 'start' : 'mid', text);
  if (d.book === '폭풍의 언덕') { hearPage(text); if (S.ch === 34) S.dd.pos = 'done'; } else if (readPos(text) === 34) S.dd.pos = 'done';
  S.dd = { ...S.dd, step: 'talk', id: S.dd.id || Date.now() }; askDadok(text);
}
async function startReview() {
  const d = S.dd, R = { book: d.book, qs: null, a: ['', '', ''] }; busy = 'review'; set({ rev: R, view: 'review' }); logStart('독후감 질문 고르기'); let q = null;
  try { const sample = await live.getSample(); if (sample) try { q = await dadok.pickQuestions(sample, d, S.ch, logStep); R.by = '다독이가 책과 내 생각을 보고 고른 질문이에요.'; } catch { logStep({ name: '질문 고르기 실패', detail: '준비된 질문을 꺼낼게요.' }); } if (!q) { q = dadok.reviewOffline(d); R.by = '책의 종류에 맞춰 준비된 질문이에요.'; } } finally { busy = false; }
  R.qs = q; save(); if (S.view === 'review' && S.rev === R) render();
}
const reviewView = () => { const R = S.rev; return `<div class="view note"><header><button class="link" data-go="dadok">다독이에게 돌아가기</button><h1>${esc(R.book)}</h1><p>질문은 다독이가, 답은 내가 직접 써요.</p></header><main class="fill scroll pad stack">${!R.qs ? '<p role="status">내 생각을 다시 읽고 질문을 고르는 중이에요…</p>' : R.qs.map((x, i) => `<div><label for="r${i}">${esc(x.q)}</label>${x.why ? `<p class="small" style="margin-bottom:6px">${esc(x.why)}</p>` : ''}<textarea id="r${i}" data-r="${i}" rows="3" placeholder="한 문장도 괜찮아요">${esc(R.a[i])}</textarea></div>`).join('') + `<p class="small">${R.by}</p>`}</main><div class="pad"><button class="main" data-do="savereview" ${R.qs ? '' : 'disabled'}>책장에 저장하기</button></div></div>`; };
// 등장인물과 대화하기
const psKey = () => S.ps.book + '|' + S.ps.name, psDone = () => S.ps.book === '폭풍의 언덕' ? S.ch >= 34 : !!S.done[S.ps.book] || S.dd.book === S.ps.book && S.dd.pos === 'done';
const psFace = () => { const p = S.ps, m = S.mine.find(x => x.book === p.book && x.name === p.name); return m?.src || S.art[p.id]?.src || ''; }; // 구현하기 전에는 얼굴 대신 첫 글자
const psMsgs = () => S.pchats[psKey()] || [persona.hello(S.ps)];
const psHtml = () => psMsgs().map(m => `<div class="${m.me ? 'me' : 'mate' + (m.owl ? ' owl' : '')}">${esc(m.t)}${m.value ? `<div class="value">${esc(m.value)}</div>` : ''}${m.basis ? `<details><summary>왜 이렇게 말했을까?</summary>${esc(m.basis)}</details>` : ''}${m.tag ? `<div class="tag">${esc(m.tag)}</div>` : ''}</div>`).join('') + (busy === 'persona' ? `<div class="mate">${esc(S.ps.name)}의 마음을 헤아리는 중이에요…</div>` : '');
const personaView = () => { const P = S.ps, f = psFace(), wh = P.book === '폭풍의 언덕'; return `<div class="view dadok persona"><header><button class="link" data-do="psback">‹</button>${f ? `<img src="${f}" alt="${esc(P.name)} 상상화">` : `<i class="noface">${esc(P.name[0])}</i>`}<div><h1>${esc(P.name)}</h1><p>${esc([P.book, P.role].filter(Boolean).join(' · '))}</p></div>${wh ? '' : `<button class="link" data-read2="${psDone() ? '' : 1}">${psDone() ? '다 읽음 ✓' : '다 읽었어요'}</button>`}</header>${wh ? `<div class="pad" style="padding-bottom:0">${pageBar()}</div>` : ''}
  <div id="dadok" class="fill scroll" aria-live="polite">${psHtml()}</div><form class="send" data-form="persona"><input id="say4" type="text" maxlength="500" aria-label="${esc(P.name)}에게 묻기" placeholder="왜 그런 선택을 했나요?" autocomplete="off"><button>보내기</button></form><p class="pad small" style="padding-top:0">인물의 말은 책을 바탕으로 AI가 상상한 것이에요.</p></div>`; };
const openPersona = (book, P) => set({ ps: { book, id: P.img || P.id || '', name: P.name, role: P.role || '', who: P.who || P.ko || '', from: S.view }, view: 'persona' });
const psDraw = () => { if (S.view !== 'persona') return; const c = $('#dadok'); c.innerHTML = psHtml(); c.scrollTop = 1e6; };
async function sayPersona(q) {
  q = q.trim(); if (!q || busy) return; const P = S.ps, k = psKey(), wh = P.book === '폭풍의 언덕'; if (wh) hearPage(q); else if (readPos(q) === 34) S.done = { ...S.done, [P.book]: true };
  const list = [...psMsgs(), { me: 1, t: q }]; S.pchats = { ...S.pchats, [k]: list }; busy = 'persona'; save(); psDraw(); logStart(q); let r = null; const D = S.deep[P.book] || {};
  try { const sample = await live.getSample(); if (sample) try { r = await persona.reply(sample, { book: P.book, info: S.dd.book === P.book ? S.dd.info : dadok.infoOf(P.book), P, ch: S.ch, done: psDone(), msgs: list, facts: D.facts }, logStep); } catch { logStep({ name: 'Claude 연결 안 됨', detail: '인물의 대답을 지어내지 않아요' }); } if (!r) { await wait(300); r = persona.offline(P); } } finally { busy = false; }
  if (S.pchats[k] === list) { const { facts, ...m } = r; S.pchats = { ...S.pchats, [k]: [...list, m].slice(-40) }; if (facts) S.deep = { ...S.deep, [P.book]: { ...S.deep[P.book], facts } }; save(); }
  psDraw();
}
// 지금 읽는 책의 인물 만들기
const castOf = t => Object.keys(CAST).find(k => bookdb.flat(k) === bookdb.flat(String(t || '').replace(/\(.*?\)/g, ''))); // 인물 카드가 준비된 책
const fiction = () => S.dd.kind === '소설' || !!castOf(S.dd.book); // 인물 만들기와 대화는 이야기책에서만
const optHtml = () => `<div class="opt"><div>${Object.entries(art.OPT.style[1]).map(([x, [t]]) => `<button type="button" data-opt="style:${x}" aria-pressed="${S.opt.style === x}">${t}</button>`).join('')}</div></div>`;
const peopleView = () => {
  const b = S.dd.book || '', L = S.mine.filter(m => m.book === b), K = S.mk?.book === b ? S.mk : { name: '', desc: '' }, on = busy === 'make';
  return `<div class="view people"><header class="pad"><button class="link" data-do="mkback">‹ ${b ? '독서중' : '책 고르기'}</button><h1>글로 묘사하면 그려드려요</h1><p>${b ? esc(b) : '책에 나온 생김새를 그대로 옮겨 적어도 좋아요.'}</p></header><main class="fill scroll">
  ${castOf(b) ? `<div class="pad"><button data-meet="${castOf(b)}">준비된 인물 먼저 보기</button></div>` : ''}${L.length ? `<div class="made">${L.map(m => `<article><img src="${m.src}" alt="${esc(m.name)} 상상화"><div><h2>${esc(m.name)}</h2><p>${esc(m.ko)}</p><small>${esc(m.by)}</small></div><button data-again="${m.id}" ${on ? 'disabled' : ''}>다시 하기</button></article><div class="row"><button data-mkedit="${m.id}" ${on ? 'disabled' : ''}>묘사 고쳐 그리기</button>${b ? `<button data-talkto="${m.id}">${esc(m.name)}${josa(m.name) === '을' ? '과' : '와'} 대화해보기</button>` : ''}</div>`).join('')}</div>` : ''}
  <form class="pad stack mkform" data-form="make"><label for="mkdesc">생김새 묘사</label><textarea id="mkdesc" data-mk="desc" rows="6" maxlength="1200" placeholder="예: 허리까지 오는 은발에 보라색 눈, 왼쪽 뺨에 흉터가 있는 서른 살쯤 된 여기사. 검은 갑옷에 붉은 망토를 걸치고 있다.">${esc(K.desc)}</textarea>
  <label class="filebtn">${on ? '잠시만 기다려주세요' : '책 페이지 찍어서 글자 읽기'}<input type="file" accept="image/*" data-scan ${on ? 'disabled' : ''}></label>${K.raw && K.raw !== K.desc ? '<button type="button" class="link" data-do="mkall">읽은 글 전부 넣기</button>' : ''}
  <label for="mkname">인물 이름</label><input id="mkname" data-mk="name" type="text" maxlength="30" placeholder="몰라도 괜찮아요" value="${esc(K.name)}" autocomplete="off">
  <b class="lab">나만의 그림체</b>${optHtml()}
  ${K.look && !art.canDraw && !on ? `<div class="ready"><p><b>${esc(K.name)}</b> ${esc(K.ko)}</p><a class="main" target="_blank" rel="noopener noreferrer" href="${art.free(K.look, S.opt, K.seed)}">새 창에서 그리기</a><p class="small">그림을 저장한 뒤 가져오면 이 책의 인물로 남아요.</p><label class="filebtn">저장한 그림 가져오기<input type="file" accept="image/*" data-file></label></div>` : ''}
  <button class="main" ${on ? 'disabled' : ''}>${on ? '잠시만 기다려주세요…' : '이 묘사대로 그리기'}</button><p class="small" role="status">${esc(K.msg || '')}</p>
  <p class="small">사진은 이 기기 안에서만 읽어요. 생김새 문장은 번역 서비스(MyMemory)를 거쳐 그림 서비스로 가고, 위에 적은 인물 이름과 책 제목은 빼고 보내요. AI 그림이라 묘사와 조금 다를 수 있어요.</p></form></main></div>`;
};
const mkSay = msg => { if (S.mk) S.mk.msg = msg; if (S.view === 'people') render(); };
const keepArt = (K, src) => { const old = S.mine, m = { id: K.id || Date.now(), book: K.book, name: K.name, ko: K.ko, by: K.by, look: K.look, desc: K.desc, src }; S.mine = [m, ...old.filter(x => x.id !== m.id)].slice(0, 12); S.mk = null; if (!save()) { S.mine = old; S.mk = K; save(); mkSay('저장 공간이 부족해서 그림을 남기지 못했어요.'); return; } if (S.view === 'people') { render(); phone.querySelector('.people .scroll').scrollTop = 0; } };
// 묘사를 잘 따르는 모델부터 차례로 부탁하고, 모두 안 되면 기다릴 시간을 알려줘요
let fluxOff = 0;
async function brush({ prompt, w, h, seed, url, server, free }) {
  if (art.local && url) { const r = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(120000) }).catch(() => null); if (r?.ok) return { blob: await r.blob(), by: r.headers.get('x-drawn-by') }; }
  if (location.protocol !== 'file:') { const r = await fetch('/api/draw?' + server, { signal: AbortSignal.timeout(60000) }).catch(() => null); if (r?.ok) return { blob: await r.blob(), by: 'flux' }; }
  if (Date.now() > fluxOff) try { return { blob: await art.flux(prompt, seed, w, h), by: 'flux' }; } catch (e) { if (e.message === '몫 끝') fluxOff = Date.now() + 36e5; }
  const left = Math.ceil((LIMIT - (Date.now() - lastDraw)) / 1000); if (left > 0) throw left; drawn();
  const r = await fetch(free, { signal: AbortSignal.timeout(120000) }); if (!r.ok) { const n = +((await r.text()).match(/Retry after (\d+)s/)?.[1] || 0); if (n) lastDraw = Date.now() - LIMIT + (n + 1) * 1000; throw n; }
  return { blob: await r.blob(), by: '' };
}
const faceJob = (look, o, seed, q) => { const s = new URLSearchParams({ ...q, style: o.style, seed }); return { prompt: art.say(look, o), seed, url: '/draw?' + s, server: s, free: art.free(look, o, seed) }; };
async function paint(K) {
  if (!art.canDraw) return mkSay('');
  busy = 'make'; mkSay('묘사를 보며 그리는 중이에요. 10초에서 1분쯤 걸려요.'); logStep({ name: '그림 그리기', detail: '생김새 문구만 그림 서비스에 보냈어요' });
  let src = '', sec = 0, by = ''; try { const r = await brush(faceJob(K.look, S.opt, K.seed, { look: K.look })); by = r.by; src = await make.shrink(r.blob); } catch (e) { sec = e > 0 ? e : 0; logStep({ name: '그림 그리기 실패', detail: '그림 서비스가 바빠요' }); } finally { busy = false; }
  if (!src) return mkSay(sec ? `그림 서비스가 쉬는 중이에요. ${sec}초 뒤에 다시 눌러주세요.` : '그림 서비스가 바빠요. 1분쯤 뒤에 다시 눌러주세요.');
  if (!by) K.by = '오늘은 가벼운 모델로 그려서 묘사 일부가 빠졌을 수 있어요'; keepArt(K, src);
}
async function makeOne() {
  const K = S.mk = { ...S.mk, book: S.dd.book || '', name: (S.mk?.name || '').trim(), desc: (S.mk?.desc || '').trim(), look: '', id: S.mk?.id || 0, msg: '', seed: Math.floor(Math.random() * 1e6) }, sample = await live.getSample().catch(() => null);
  if (!K.desc && !(sample && K.name && K.book)) { mkSay('생김새를 글로 적거나, 책 페이지를 찍어주세요.'); return $('#mkdesc').focus(); }
  const no = make.unfit(K.desc); if (no) { mkSay(no); return $('#mkdesc').focus(); }
  const name = K.name; K.name ||= '이름 모를 인물'; const text = K.desc.length > 140 ? scan.looks(K.desc) : K.desc;
  busy = 'make'; mkSay('묘사를 꼼꼼히 읽는 중이에요.'); logStart(K.name); let o = null;
  try {
    if (sample) try { o = await make.design(sample, S.dd, K.name, text, logStep); } catch { logStep({ name: '생김새 찾기 실패', detail: '적어준 묘사로 그려요' }); }
    if (!o && text) o = await make.fromText(text, [name, K.book], logStep);
  } finally { busy = false; }
  if (o?.bad) { K.name = name; return mkSay(o.bad); }
  if (o?.no) { K.name = name; return mkSay(K.desc ? '실제 사람을 닮게 그리는 건 할 수 없어요. 생김새를 직접 묘사해 주세요.' : '이 책의 인물인지 확인하지 못했어요. 이름을 다시 확인해 주세요.'); }
  if (!o) { K.name = name; return mkSay('묘사를 읽지 못했어요. 머리, 눈, 옷처럼 눈에 보이는 모습을 적어주세요.'); }
  if (S.mk !== K) return; Object.assign(K, { ...o, ko: K.desc ? scan.looks(K.desc).slice(0, 110) : o.ko }); save(); return paint(K);
}
// 책 페이지 사진에서 생김새 문장만 골라 묘사 칸에 넣어요
async function scanPage(file) {
  if (busy) return; const b = S.dd.book || '', K = S.mk = { name: '', desc: '', ...(S.mk?.book === b ? S.mk : {}), book: b }; busy = 'make'; let t = '';
  const say = m => { K.msg = m; const p = S.view === 'people' && phone.querySelector('.mkform [role=status]'); if (p) p.textContent = m; }; mkSay('사진을 여는 중이에요.'); logStart('책 페이지'); logStep({ name: '글자 읽기', detail: '사진은 이 기기 안에서만 읽어요' });
  try { t = (await scan.read(file, say)).slice(0, 1200); } catch { K.msg = '글자 읽는 도구를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.'; busy = false; return S.view === 'people' && render(); } finally { busy = false; }
  if (t.length < 10) return mkSay('글자를 찾지 못했어요. 밝은 곳에서 책을 펴고 가까이 찍어주세요.');
  K.raw = t; K.desc = scan.looks(t); save(); mkSay('생김새가 나오는 문장을 골랐어요. 틀린 글자나 다른 인물 이야기는 고친 뒤 그려주세요.'); $('#mkdesc')?.focus();
}
// 책마다 지도와 배경 만들기
const mapOf = () => ({ list: [], sel: 0, time: 'day', sky: 'clear', msg: '', ...S.maps?.[S.mapBook] });
const putMap = o => { const old = S.maps; S.maps = { ...S.maps, [S.mapBook]: { ...mapOf(), ...o } }; const ok = save(); if (!ok) S.maps = { ...old, [S.mapBook]: { ...mapOf(), ...o, msg: '저장 공간이 부족해서 이 화면을 닫으면 그림이 사라져요.' } }; if (S.view === 'places') { const c = phone.querySelector('.places .scroll'), y = c?.scrollTop; render(); if (y) phone.querySelector('.places .scroll').scrollTop = y; } };
const placesView = () => { const M = mapOf(), P = M.list.find(p => p.id === M.sel), on = busy === 'place', V = P && viewOfP(P), pic = P?.[places.VIEW[V][1]], pick = (k, o) => Object.entries(o).map(([v, [t]]) => `<button type="button" data-mapset="${k}:${v}" aria-pressed="${M[k] === v}">${t}</button>`).join('');
  return `<div class="view people places"><header class="pad"><button class="link" data-do="mapback">‹ 돌아가기</button><h1>배경과 이야기 지도</h1><p>${esc(S.mapBook || '책을 고르지 않아도 그릴 수 있어요.')}</p></header><main class="fill scroll">
  ${M.list.length ? places.svg(M.list, M.sel) : '<p class="pad">책에 나온 풍경을 옮겨 적으면 그대로 그려드려요. 적은 차례대로 이야기 지도가 이어져요.</p>'}
  ${P ? `<div class="pad stack spot"><h2>${esc(P.name)}</h2>${P.desc ? `<p class="small">${esc(P.desc.slice(0, 120))}</p>` : ''}${viewPick(V, places.best(P))}${pic ? `<img class="${V}" src="${pic}" alt="${esc(P.name)} 상상 배경, ${places.VIEW[V][0]}">` : `<p class="noimg">${V === 'iso' ? '비스듬히 위에서 내려다본 작은 모형처럼 그려요.' : '눈높이에서 바라본 풍경으로 그려요.'}</p>`}<div class="opt"><div>${pick('time', places.TIME)}</div></div><div class="opt"><div>${pick('sky', places.SKY)}</div></div>${optHtml()}
  ${art.canDraw ? `<button class="main" data-do="mapdraw" ${on ? 'disabled' : ''}>${on ? '배경을 그리는 중…' : pic ? '배경 다시 그리기' : `${places.VIEW[V][0]}으로 그리기`}</button>` : `<a class="main" target="_blank" rel="noopener noreferrer" href="${places.url(P, S.opt.style, M.time, M.sky, S.seed || 1, V)}">새 창에서 배경 그리기</a>`}<button class="link" data-do="mapdel">이 장소 지우기</button></div>` : ''}
  <form class="pad stack mkform" data-form="place">${M.list.length < places.MAX ? `<label for="spotdesc">배경 묘사</label><textarea id="spotdesc" data-spotdesc rows="5" maxlength="1200" placeholder="예: 안개가 깔린 언덕 위에 돌로 지은 낡은 집이 서 있다. 창문 하나에만 노란 불빛이 새어 나온다." ${on ? 'disabled' : ''}>${esc(M.desc || '')}</textarea>
  <label class="filebtn">${on ? '잠시만 기다려주세요' : '책 페이지 찍어서 글자 읽기'}<input type="file" accept="image/*" data-scanplace ${on ? 'disabled' : ''}></label>
  <label for="spot">장소 이름</label><input id="spot" type="text" maxlength="20" placeholder="예: 바닷가 마을" value="${esc(M.name || '')}" data-spotname autocomplete="off"><button class="main" ${on ? 'disabled' : ''}>${on ? '잠시만 기다려주세요…' : '이 묘사대로 배경 그리기'}</button>` : ''}${online && !M.list.length ? `<button type="button" data-do="mapfind" ${on ? 'disabled' : ''}>다독이가 장소 찾아주기</button>` : ''}<p class="small" role="status">${esc(M.msg)}</p><p class="small">묘사를 적으면 바로 그리고, 이름만 적으면 지도에 자리를 만들어요. 지도의 자리와 거리는 상상이에요. 사진은 이 기기 안에서만 읽고, 적은 이름과 책 제목은 빼고 보내요.</p></form></main></div>`; };
const mapAdd = l => { const M = mapOf(), add = l.slice(0, places.MAX - M.list.length).map((p, i) => ({ id: Date.now() + i, ...p })); if (add.length) putMap({ list: [...M.list, ...add], sel: add.at(-1).id, msg: M.list.length + add.length >= places.MAX ? '지도에는 여섯 곳까지 넣을 수 있어요.' : '' }); };
async function mapDraw() {
  const book = S.mapBook, M = mapOf(), P = M.list.find(p => p.id === M.sel); if (!P || busy || !art.canDraw) return; const V = viewOfP(P), seed = Math.floor(Math.random() * 1e6), style = S.opt.style, en = places.en(P);
  busy = 'place'; putMap({ msg: '묘사를 보며 배경을 그리는 중이에요. 10초에서 1분쯤 걸려요.' }); logStart(P.name + ' 배경'); logStep({ name: '배경 그리기', detail: '장소의 모습, 시간, 날씨만 그림 서비스에 보냈어요' }); let src = '', by = '', sec = 0;
  try { const r = await brush({ prompt: places.prompt({ ...P, en }, style, M.time, M.sky, V), w: V === 'iso' ? 960 : 1088, h: V === 'iso' ? 960 : 832, seed, server: new URLSearchParams({ en, style, time: M.time, sky: M.sky, view: V, seed }), free: places.url({ ...P, en }, style, M.time, M.sky, seed, V) }); by = r.by; src = await make.shrink(r.blob); } catch (e) { sec = e > 0 ? e : 0; logStep({ name: '배경 그리기 실패', detail: '그림 서비스가 바빠요' }); } finally { busy = false; }
  if (S.mapBook !== book) return render(); putMap(src ? { list: mapOf().list.map(p => p.id === P.id ? { ...p, [places.VIEW[V][1]]: src, view: V } : p), msg: by ? '방금 새로 그린 배경이에요.' : '오늘은 가벼운 모델로 그려서 묘사 일부가 빠졌을 수 있어요.' } : { msg: sec ? `그림 서비스가 쉬는 중이에요. ${sec}초 뒤에 '배경 다시 그리기'를 눌러주세요.` : '그림 서비스가 바빠요. 1분쯤 뒤에 다시 눌러주세요.' });
}
// 묘사를 적으면 옮겨서 바로 그리고, 이름만 적으면 지도에 자리만 만들어요
async function addSpot(desc, name) {
  desc = desc.trim(); name = name.trim(); if (busy) return; if (!desc && !name) { putMap({ msg: '배경 묘사나 장소 이름을 적어주세요.' }); return $('#spotdesc')?.focus({ preventScroll: true }); }
  if (!desc) { mapAdd([{ name }]); S.maps[S.mapBook].name = ''; render(); return $('#spot')?.focus({ preventScroll: true }); }
  const no = make.unfit(desc); if (no) return putMap({ msg: no, desc, name }); const book = S.mapBook; let en = '';
  busy = 'place'; putMap({ desc, name, msg: '묘사를 꼼꼼히 읽는 중이에요.' }); logStart(name || '배경 묘사');
  try { en = await make.sceneText(desc.length > 140 ? scan.lands(desc).slice(0, 420) : desc, [name, book]); logStep({ name: '묘사 옮기기', detail: '적은 말을 영어로 옮겼어요' }); } catch { logStep({ name: '번역 실패', detail: '장소의 종류만 보고 그려요' }); } finally { busy = false; }
  if (S.mapBook !== book) return render(); mapAdd([{ name: name || '이름 없는 곳', desc, en: en || places.kindOf(desc)[2], view: 'flat' }]); putMap({ desc: '', name: '' }); phone.querySelector('.places .scroll')?.scrollTo(0, 0); return mapDraw();
}
async function scanSpot(file) {
  if (busy) return; busy = 'place'; putMap({ msg: '사진을 여는 중이에요.' }); let t = null; const say = m => { const p = S.view === 'places' && phone.querySelector('.mkform [role=status]'); if (p) p.textContent = m; };
  try { t = (await scan.read(file, say)).slice(0, 1200); } catch {} finally { busy = false; }
  putMap(t === null ? { msg: '글자 읽는 도구를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.' } : t.length < 10 ? { msg: '글자를 찾지 못했어요. 밝은 곳에서 책을 펴고 가까이 찍어주세요.' } : { desc: scan.lands(t), msg: '풍경이 나오는 문장을 골랐어요. 틀린 글자를 고친 뒤 그려주세요.' }); if (t?.length >= 10) $('#spotdesc')?.focus();
}
async function mapFind() {
  if (busy) return; const book = S.mapBook; busy = 'place'; putMap({ msg: '' }); let l = []; logStart(book + ' 장소');
  try { const s = await live.getSample(); if (s) l = await places.suggest(s, { book, by: S.dd.book === book ? S.dd.info?.by : CAST[book]?.by, done: !!S.done[book] || S.dd.book === book && S.dd.pos === 'done' }); } catch {} finally { busy = false; }
  if (S.mapBook !== book) return render(); l.length ? mapAdd(l) : putMap({ msg: '확실한 장소를 찾지 못했어요. 기억나는 곳을 직접 적어보세요.' });
}
phone.addEventListener('click', e => { const g = e.target.closest('[data-map],[data-mapset],[data-spot],[data-bgview],[data-shelftab],[data-timer],[data-quote],[data-cal],[data-day],[data-chat],[data-dellog],[data-spine],[data-unlib],[data-go2],[data-room],[data-keep],[data-keepopen]'); if (!g || busy) return; const d = g.dataset; if (d.keep) return keepToggle(d); if (d.keepopen) { const x = S.keep.find(x => x.t === d.keepopen); return openBook(dadok.infoOf(x.t) || { title: x.t, by: x.by, pub: '', kind: '', about: '', topics: [], src: [] }, 'shelf'); } if (d.room) { const [k, v] = d.room.split(':'), y = roomYear(), R = roomAt(y), put = r => y === S.room.y ? { room: r } : { rooms: { ...S.rooms, [y]: r } }; if (k === 'year') return keepAt({ roomY: +v === S.room.y ? 0 : +v }, `[data-room="${d.room}"]`); return keepAt(put(k === 'item' ? { ...R, off: R.off.includes(v) ? R.off.filter(x => x !== v) : [...R.off, v] } : { ...R, [k]: v }), `[data-room="${d.room}"]`); } if (d.go2) return set({ view: 'talk', talkBook: d.talk }); if (d.timer) return startRun(d.timer); if (d.quote !== undefined) return openQuote(d.quote); if (d.chat) return chatFrom(+d.chat);
  if (d.cal || d.day || d.dellog || d.spine || d.unlib) { const at = phone.querySelector('.scroll').scrollTop, id = +d.dellog; set(d.spine ? { libSel: S.libSel === d.spine ? '' : d.spine } : d.unlib ? { libSel: '', lib: S.lib.filter(x => x.t !== d.unlib), unlib: [...(S.unlib || []), d.unlib] } : d.cal ? { calM: Math.min(0, S.calM + +d.cal) } : d.day ? { calDay: d.day } : S.del === id ? { del: 0, log: S.log.filter(x => x.id !== id), quotes: S.quotes.filter(x => x.id !== id) } : { del: id }); phone.querySelector('.scroll').scrollTop = at; return; } if (d.shelftab) return set({ shelfTab: d.shelftab }); if (d.bgview) { const at = phone.querySelector('.scroll')?.scrollTop; S.view === 'places' ? putMap({ list: mapOf().list.map(p => p.id === mapOf().sel ? { ...p, view: d.bgview } : p), msg: '' }) : set({ bgView: d.bgview }); phone.querySelector('.scroll').scrollTop = at; phone.querySelector(`[data-bgview=${d.bgview}]`)?.focus({ preventScroll: true }); return; } if (d.map !== undefined) set({ mapBook: d.map, mapFrom: S.view, view: 'places' }); else if (d.spot) putMap({ sel: +d.spot, msg: '' }); else { const [k, v] = d.mapset.split(':'); putMap({ [k]: v }); } });
const FLOW = [['hello', '독서 취향 알려주기', '좋아하는 책, 독서 스타일, 읽었던 책을 알려줘요.'], ['book', '읽고 있는 책 고르기', '제목을 적으면 어떤 책인지 찾아줘요.'], ['dadok', '함께 이야기하기', '내 생각을 말하면 한 걸음 더 물어요.'], ['world', '눈으로 보기', '이동, 방 구조, 싸움 동작을 눈으로 따라가요.'], ['read', '함께 읽기', '모르는 배경지식을 바로 물어봐요.'], ['shelf', '책장에 꽂기', '시간이 끝나면 확인 없이 바로 꽂혀요.'], ['note', '독후감 쓰기', '토론에서 한 말을 다독이가 글로 엮고, 내가 고쳐 완성해요.']];
const VIEWS = { log: logView, places: placesView, persona: personaView, essay: essayView, people: peopleView, review: reviewView, hello: helloView, dadok: dadokView, talk: talkView, pick: pickView, meet, book, read, world, shelf, note };
// 실제 책 표지(YES24, 다음 책). 책 검색 API나 커넥터가 있을 때만 가져오고, 출처를 함께 보여줍니다
const found24 = new Map();
function realCovers(from = phone) {
  from.querySelectorAll('[data-cover]:not([data-ok])').forEach(async el => {
    const { cover: t, by } = el.dataset, id = t + '|' + by; el.dataset.ok = 1;
    if (!found24.has(id)) found24.set(id, bookdb.cover(t, by).catch(() => { found24.delete(id); return null; })); // 연결 문제로 못 찾으면 다음에 다시 찾아요
    const o = await found24.get(id); if (!o || !el.isConnected) return;
    const img = new Image(); img.alt = t + ' 표지'; img.onload = () => {
      if (!el.isConnected) return; el.append(img); el.classList.add('real');
      // 출처는 화면 맨 아래에 한 줄로 모아요. 책마다의 상세 링크는 책 소개에 있어요
      if (el.closest('#side')) return; const box = el.closest('.scroll'), a = Object.assign(document.createElement('a'), { href: box ? new URL(o.link).origin : o.link, target: '_blank', rel: 'noopener noreferrer' });
      if (!box) { a.className = 'by24'; a.textContent = `표지 제공 ${o.from}`; if (!el.closest('button')) (el.nextElementSibling || el.parentElement).append(a); return; }
      let p = box.querySelector(':scope > p.by24'); if (!p) { p = document.createElement('p'); p.className = 'by24 pad'; p.textContent = '표지 제공: '; } box.append(p);
      if (![...p.children].some(x => x.textContent === o.from)) { if (p.children.length) p.append(', '); a.textContent = o.from; p.append(a); }
    }; img.src = o.cover;
  });
}
let shown;
function render() {
  if (!S.me.done) S.view = 'hello';
  if (S.view === 'read' && !S.sess || S.view === 'meet' && !CAST[S.meet] || S.view === 'review' && !S.rev || S.view === 'persona' && !S.ps) S.view = 'book';
  const keep = shown === S.view && ['meet', 'people', 'dadok'].includes(shown) ? phone.querySelector('.scroll')?.scrollTop : 0;
  phone.innerHTML = VIEWS[S.view](); if (keep) phone.querySelector('.scroll').scrollTop = keep;
  $('#flow').innerHTML = FLOW.map(([v, t, d]) => `<li ${v === ({ meet: 'book', talk: 'dadok', pick: 'dadok', review: 'note', essay: 'note', persona: 'dadok', people: 'dadok', places: 'world' }[S.view] || S.view) ? 'aria-current="step"' : ''}>${t}<small>${d}</small></li>`).join('');
  if (shown === S.view) phone.querySelectorAll('.spine').forEach(e => e.style.animation = 'none');
  if (S.view === 'world' && S.tab === '지도' && !S.place) moveMap.play(S.ch, Math.min(S.scene, moveMap.open(S.ch).length - 1), t => { const e = $('#say'); if (e) e.textContent = t; }); else moveMap.stop();
  if (S.view === 'world' && S.tab === '장면') room.go(S.step);
  shown = S.view; if (S.view === 'read') drawChat(); if (S.view === 'talk') drawTalk(); if (S.view === 'pick') drawPick(); if (S.view === 'dadok') drawDadok(); if (S.view === 'persona') psDraw(); document.body.dataset.view = S.view; document.querySelectorAll('#sitenav [data-nav]').forEach(b => b.setAttribute('aria-pressed', b.dataset.nav === ({ book: 'home', meet: 'home', world: 'home', people: 'dadok', persona: 'dadok', review: 'shelf', note: 'shelf', log: 'shelf', essay: 'talk' }[S.view] || S.view))); if (S.view === 'hello') $('#dadok').scrollTop = 1e6; tick(); realCovers(); petDraw(); sideDraw(); arrows(); hall.mount();
}
hall.start(phone, list => { S.hallList = list; save(); });
phone.addEventListener('scroll', e => { if (e.target.parentElement?.classList.contains('rowbox')) arrows(); }, { capture: true, passive: true });
addEventListener('resize', arrows);
phone.addEventListener('click', e => { const b = e.target.closest('[data-slide]'); if (!b) return; const l = b.parentElement.firstElementChild; l.scrollBy({ left: b.dataset.slide * l.clientWidth * .92, behavior: still.matches ? 'auto' : 'smooth' }); });
online = false;
const idleLog = () => $('#log').innerHTML = `<div><b>질문을 기다리는 중</b>${online ? 'Claude가 연결됐어요. 질문하면 원문을 직접 찾아보고 답해요.' : '질문하면 에이전트가 실행한 단계가 차례로 보여요. 지금은 준비된 답을 쓰는 오프라인 시연판이에요.'}</div>`;
live.ready.then(s => { online = !!s; if (online && ['talk', 'dadok', 'persona'].includes(S.view) && !busy && !phone.querySelector('.send :focus')) render(); if (!busy && !S.chat.length) idleLog(); });

// 보던 자리를 지키며 바꾸기
const keepAt = (o, sel) => { const at = phone.querySelector('.scroll').scrollTop; set(o); phone.querySelector('.scroll').scrollTop = at; phone.querySelector(sel)?.focus({ preventScroll: true }); };
const toggle = open => { slide = open; set({ open }); slide = false; if (open) $('#draft').focus(); };
const goScene = d => set({ scene: Math.max(0, Math.min(S.scene, moveMap.open(S.ch).length - 1) + d) });
const DO = { godown: () => phone.querySelector('.petbox').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' }), runhere: () => S.rec && !S.rec.q ? set({ view: 'log' }) : set({ rec: null, run: S.run || { book: S.dd.book, at: Date.now(), ms: 0 } }), mkback: () => set({ view: S.dd.book ? 'dadok' : 'book' }), mkall: () => { S.mk.desc = S.mk.raw; save(); render(); },  roomform: () => keepAt({ roomOpen: !S.roomOpen, roomSeen: nBooks(), roomY: 0 }, '[data-do=roomform]'), roomadd: () => { set({ view: 'shelf', libOpen: true, roomOpen: false }); $('#libt')?.focus(); }, libform: () => { set({ libOpen: !S.libOpen }); if (S.libOpen) $('#libt').focus(); }, runhold: () => { const R = S.run; set({ run: R.at ? { ...R, ms: R.ms + Date.now() - R.at, at: 0 } : { ...R, at: Date.now() } }); }, runend: () => { const R = S.run; set({ view: 'log', run: null, rec: { book: R.book, min: Math.max(1, Math.round(logs.spent(R) / 60)), ask: logs.ASK[S.log.length % logs.ASK.length] } }); }, rundrop: () => set({ run: null, view: 'shelf' }), recdrop: () => { const h = S.rec?.held; set({ rec: h || null, view: h || S.run ? 'log' : 'shelf' }); }, mapback: () => set({ view: S.mapFrom || 'book' }), mapdraw: mapDraw, mapfind: mapFind, mapdel: () => { const M = mapOf(), list = M.list.filter(p => p.id !== M.sel); putMap({ list, sel: list.at(-1)?.id || 0, msg: '' }); }, psback: () => set({ view: S.ps.from === 'persona' ? 'book' : S.ps.from }), psmeet: () => { const B = CAST[S.meet]; openPersona(S.meet, B.people.find(p => p.img === S.person) || B.people[0]); }, essay: writeEssay, essayback: () => set({ view: 'talk', talkBook: S.essay.book }), saveessay: () => { const E = S.essay; if (!E.text.trim()) return $('#ex').focus(); set({ essay: null, view: 'shelf', reviews: [{ book: E.book, day: new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }), items: [{ q: E.title.trim() || '제목 없음', a: E.text.trim() }] }, ...S.reviews] }); }, savereview: () => { const R = S.rev, items = R.qs.map((x, i) => ({ q: x.q, a: R.a[i].trim() })).filter(x => x.a); if (!items.length) return phone.querySelector('[data-r]').focus(); set({ rev: null, view: 'shelf', reviews: [{ book: R.book, day: new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }), items }, ...S.reviews] }); }, ddnew: () => set({ dd: { step: 'book', msgs: [] }, view: 'book', picked: false, find: null, q: '' }), choose: () => chooseBook(), meback: () => meStep(-1), menext: () => meStep(1), noread: () => { S.me.read = []; meStep(1); }, medone: () => set({ me: { ...S.me, done: true }, view: 'book', picked: false }), meedit: () => set({ me: { ...S.me, step: 0, done: false } }), pageform: () => { set({ pageForm: true, pageErr: '' }); $('#pg')?.focus(); }, prevstep: () => goStep(-1), nextstep: () => goStep(1), leave: () => S.meet === '폭풍의 언덕' ? set({ view: 'book', picked: true }) : castOf(S.dd.book) === S.meet ? set({ view: 'dadok' }) : DO.home(), usebook: () => set({ view: 'book', picked: true, who: S.person === 'cathy' ? 'cathy' : 'heath' }), prevscene: () => goScene(-1), nextscene: () => goScene(1), replay: () => render(), closeplace: () => set({ place: '' }), open: () => toggle(true), close: () => toggle(false), start, finish, pickbook: () => set({ view: 'book', picked: true }), home: () => set({ view: 'book', picked: false, q: '', find: null }), swap: () => set({ who: S.who === 'heath' ? 'cathy' : 'heath' }), confirm: () => set({ confirm: true }), keep: () => set({ confirm: false }),
  unlock: () => { pause(); S.sess.mode = 'open'; set({ confirm: false, notice: '비상 해제했어요' }); }, savenote: () => set({ view: 'shelf', saved: S.a.some(x => x.trim()) || !!S.text.trim() }) };
phone.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.pet !== undefined) petPat(b); else if (d.best) { if (busy) return; const { rank, ...o } = hits[d.best]; openBook(o); } else if (d.intro) { if (busy) return; const l = [...bookdb.likes(S.me), ...bookdb.NEW].find(x => x.title === d.intro); openBook(dadok.infoOf(d.intro) || { title: d.intro, by: d.by || '', pub: '', kind: l?.kind || '', about: '', topics: [], src: [] }); } else if (d.me) pickMe(d.me); else if (d.pickfound) openBook(S.find.list[d.pickfound]); else if (d.read2 !== undefined) set({ done: { ...S.done, [S.ps.book]: !!d.read2 } }); else if (d.talkto) { const m = S.mine.find(x => x.id === +d.talkto); if (m) openPersona(m.book, { name: m.name, who: m.ko }); } else if (d.talkid) openPersona('폭풍의 언덕', { ...PEOPLE[d.talkid], id: d.talkid }); else if (d.rc) hearPick(d.rc, b.textContent); else if (d.dd !== undefined) hearDadok(d.dd, d.say || b.textContent); else if (d.shelf) set(S.dd.book === d.shelf ? { view: 'dadok' } : { view: 'talk', talkBook: d.shelf }); else if (d.talk) set({ talkBook: d.talk }); else if (d.read !== undefined) set({ done: { ...S.done, [S.talkBook]: !!d.read } }); else if (d.deep) { const b = S.dd.book; set({ view: 'talk', talkBook: b, done: { ...S.done, [b]: S.done[b] || S.dd.pos === 'done' } }); } else if (d.side) set({ side: d.side }); else if (d.draw) redraw(d.draw); else if (d.opt) { const [k, v] = d.opt.split(':'); drawMsg = ''; set({ opt: { ...S.opt, [k]: v }, seed: Math.floor(Math.random() * 1e6) }); } else if (d.readbook) { const info = dadok.infoOf(d.readbook); if (busy) return; if (info) { S.find = { q: d.readbook, info }; chooseBook(); } else { set({ view: 'book', picked: false, q: d.readbook }); findBook(d.readbook); } } else if (d.meet) { drawMsg = ''; set({ view: 'meet', meet: d.meet, person: '' }); } else if (d.word) findWord(d.word); else if (d.mkedit) { const m = S.mine.find(x => x.id === +d.mkedit); if (m && !busy) { S.mk = { id: m.id, book: m.book, name: m.name, desc: m.desc || m.ko, msg: '묘사를 고치고 다시 그려보세요.' }; save(); render(); $('#mkdesc').scrollIntoView({ block: 'center' }); $('#mkdesc').focus(); } } else if (d.again) { const m = S.mine.find(x => x.id === +d.again); if (m && !busy) { S.mk = { ...m, desc: m.desc || '', seed: Math.floor(Math.random() * 1e6), msg: '' }; delete S.mk.src; save(); paint(S.mk); } } else if (d.do) DO[d.do](); else if (d.go) set({ view: d.go }); else if (d.min) set({ mins: +d.min }); else if (d.tab) set({ tab: d.tab }); else if (d.person) set({ person: d.person }); else if (d.note) set({ noteTab: d.note });
  else if (d.swapq) { S.pick[d.swapq]++; set({}); }
});
const pickPlace = e => { const p = e.target.closest('[data-place]'); if (p) { set({ place: p.dataset.place }); $('.placecard')?.scrollIntoView({ block: 'nearest' }); } };
phone.addEventListener('click', pickPlace);
phone.addEventListener('keydown', e => { if (e.target.id === 'say2' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.target.form.requestSubmit(); } if (e.key === 'Enter') pickPlace(e); });
phone.addEventListener('submit', e => { e.preventDefault(); if (busy) return; const f = e.target.dataset.form; if (f === 'log') return saveLog(); if (f === 'lib') return addLib(); if (f === 'page') return setPage(+$('#pg').value, +$('#tot').value); if (f === 'myread') { const v = dadok.titlesOf($('#myread').value); if (!v.length) return $('#myread').focus(); S.me.read = v; return meStep(1); } if (f === 'make') return makeOne(); if (f === 'place') return addSpot($('#spotdesc')?.value || '', $('#spot')?.value || ''); if (f === 'word') return findWord($('#word').value); if (f === 'find') return findBook($('#q').value); if (f === 'dadok') { const x = $('#say3'), v = x.value; x.value = ''; return hearDadok('', v); } if (f === 'persona') { const x = $('#say4'), v = x.value; x.value = ''; return sayPersona(v); } if (f === 'rec') return hearPick('', $('#want').value); if (f === 'talk') { const x = $('#say2'), v = x.value; x.value = ''; return sayTalk(v); }
  const i = $('#draft'); ask(i.value); i.value = ''; });
phone.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.rec && S.rec) { S.rec[t.dataset.rec] = t.type === 'checkbox' ? t.checked : t.value; return save(); }
  if (t.id === 'q') { S.q = t.value; S.find = null; if (!e.isComposing) { const p = t.selectionStart; set({}); $('#q').focus(); $('#q').setSelectionRange(p, p); } }
  else if (t.dataset.spotdesc !== undefined || t.dataset.spotname !== undefined) { S.maps = { ...S.maps, [S.mapBook]: { ...mapOf(), [t.dataset.spotname !== undefined ? 'name' : 'desc']: t.value } }; save(); } else if (t.dataset.mk) { if (S.mk?.book !== (S.dd.book || '')) S.mk = { book: S.dd.book || '', name: '', desc: '' }; S.mk[t.dataset.mk] = t.value; save(); } else if (t.dataset.es) { S.essay[t.dataset.es] = t.value; save(); } else if (t.dataset.r) { S.rev.a[t.dataset.r] = t.value; save(); } else if (t.dataset.a) { S.a[t.dataset.a] = t.value; save(); } else if (t.id === 'free') { S.text = t.value; save(); }
});
phone.addEventListener('change', async e => { if (e.target.matches('[data-scanplace]')) { const f = e.target.files[0]; if (f) scanSpot(f); return; } if (e.target.matches('[data-scan]')) { const f = e.target.files[0]; if (f) scanPage(f); return; } if (!e.target.matches('[data-file]') || !e.target.files[0]) return; const K = S.mk; try { keepArt(K, await make.shrink(e.target.files[0])); } catch { mkSay('그림 파일을 읽지 못했어요.'); } });
phone.addEventListener('compositionend', e => { if (e.target.id === 'q') { set({ q: e.target.value, find: null }); $('#q').focus(); $('#q').setSelectionRange(99, 99); } });
$('#skip').onclick = () => { S.sess.skip += (left() - 5) * 1000; save(); tick(); };
$('#reset').onclick = () => { S = fresh(); idleLog(); set({}); goHome(true); };

// 사이트 안의 안드로이드 폰: 홈 화면, 앱 열기, 뒤로
function goHome(on) {
  on = on && wide.matches; if (on === atHome) return; atHome = on; $('#home').hidden = !on;
  if (!S.sess || S.sess.mode === 'open') return;
  if (on) pause(); else { resume(); S.notice = '자리를 비운 동안 멈췄어요'; render(); }
}
$('#launch').onclick = () => goHome(false);
$('#homekey').onclick = () => goHome(true);
$('#back').onclick = () => {
  if (atHome) return;
  if (S.view === 'read') return S.confirm ? set({ confirm: false }) : S.open ? toggle(false) : goHome(true);
  if (S.view === 'hello') return S.me.step ? meStep(-1) : goHome(true);
  if (S.view === 'dadok') return DO.home();
  if (S.view === 'book') return S.picked ? set({ picked: false }) : goHome(true);
  if (S.view === 'essay') return DO.essayback();
  if (S.view === 'persona') return DO.psback(); if (S.view === 'places') return DO.mapback();
  if (S.view === 'meet') return DO.leave();
  if (S.view === 'people') return DO.mkback();
  set({ view: S.view === 'note' ? 'shelf' : S.sess ? 'read' : S.view === 'world' ? 'book' : S.dd.book ? 'dadok' : 'book' });
};
wide.addEventListener('change', () => { if (!wide.matches) goHome(false); });
const now = () => { const d = new Date(), t = clock(d.getHours() * 60 + d.getMinutes()); document.querySelectorAll('.now').forEach(e => e.textContent = t); $('#date').textContent = d.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' }); };
now(); setInterval(now, 5000);
// 휴대폰 발표용: 타이머를 세 번 톡톡 치면 5초로, 첫 화면 제목을 세 번 치면 처음부터
let taps = [];
phone.addEventListener('pointerup', e => {
  const t = e.target.closest('#big, .homev h1, .dadok h1'); if (!t) return;
  taps = [...taps.filter(x => Date.now() - x < 900), Date.now()]; if (taps.length < 3) return; taps = [];
  if (t.id !== 'big') $('#reset').click(); else if (S.sess?.mode === 'lock' && left() > 5) $('#skip').click();
});
document.querySelector('#sitenav')?.addEventListener('click', e => { const v = e.target.closest('[data-nav]')?.dataset.nav; if (v) v === 'home' ? DO.home() : set({ view: v }); });
const fit = () => { if (WEB) return; $('#device').style.zoom = wide.matches ? Math.min(1, (innerHeight - 52) / 844) : 1; };
addEventListener('resize', fit); fit();
if (S.sess && S.sess.mode !== 'open' && !document.hidden) resume();
roomSync(); save(); idleLog(); render();
if (S.view === 'hello' && !S.me.step || S.view === 'book' && !S.picked) goHome(true);
}
