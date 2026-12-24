// 이동 지도: 장면마다 인물이 길을 따라 움직입니다.
{
const IMGS = 'assets/wuthering/';
const PLACES = {
  heights: { name: '워더링 하이츠', x: 112, y: 96, ch: 1, img: 'cube_heights.webp', flat: 'place_heights.jpg', text: '바람을 그대로 맞는 언덕 꼭대기의 돌집. 히스클리프가 살아요.', en: 'the chairs, high-backed, primitive structures, painted green', ko: '의자는 등받이가 높고 투박했으며 초록색으로 칠해져 있었다.' },
  gate: { name: '저택 대문', x: 236, y: 232, ch: 3, img: 'cube_gate.webp', flat: 'place_gate.jpg', text: '황야가 끝나고 저택의 숲이 시작되는 곳. 여기서 저택까지 2마일(약 3.2km)이에요.', en: 'the whole hill-back was one billowy, white ocean', ko: '언덕 뒤편 전체가 물결치는 하얀 바다였다.' },
  grange: { name: '스러시크로스 그레인지', x: 292, y: 330, ch: 1, img: 'cube_grange.webp', flat: 'place_grange.jpg', text: '언덕 아래의 저택. 록우드가 빌려 살아요. 언덕 위 집까지 걸어서 4마일(약 6.4km)이에요.', en: 'after a four-miles’ walk, arrived at Heathcliff’s garden-gate', ko: '4마일을 걸어 히스클리프네 정원 문 앞에 도착했다.' },
  gimmerton: { name: '기머턴 마을', x: 66, y: 300, ch: 5, text: '의사와 목사가 있는 가까운 마을이에요.' },
  liverpool: { name: '리버풀 쪽', x: 4, y: 176, ch: 4, hide: true },
};
// 길: 위에서 아래로 그려 두고 거꾸로도 씁니다
const ROADS = { moor: ['heights', 'gate', 'M118 104C196 122 118 172 176 190S238 208 236 232'], park: ['gate', 'grange', 'M236 232C240 268 318 268 292 322'], village: ['heights', 'gimmerton', 'M106 104C46 150 118 222 66 294'], liverpool: ['heights', 'liverpool', 'M100 100C66 116 48 172 -14 176'], chapel: ['gimmerton', 'grange', 'M66 300C120 362 210 352 284 332'] };
const WHO = { 록우드: '#9a7a45', 히스클리프: '#26332f', 캐서린: '#a0685c', 넬리: '#64805f', '언쇼 씨': '#56708a', 조지프: '#77716a', 의사: '#77716a' }, FACE = Object.fromEntries([['히스클리프', 'heath'], ['캐서린', 'cathy'], ['록우드', 'lockwood'], ['넬리', 'nelly']].map(([n, k]) => [n, [`../cast/face_${k}.jpg`, -13, -13, 26]]));
// 이동: [누가, 지나는 길, 설명]. '-길'은 거꾸로
const SCENES = [
  { ch: 1, title: '록우드의 첫 방문', at: { 록우드: 'grange', 히스클리프: 'heights' }, go: [[['록우드'], ['-park', '-moor'], '새로 세 든 록우드가 언덕 위 집주인을 만나러 가요.'], [['록우드'], ['moor', 'park'], '짧은 인사를 마치고 저택으로 돌아와요.']], en: 'I have just returned from a visit to my landlord', ko: '집주인을 만나고 막 돌아온 참이다.' },
  { ch: 2, title: '눈이 오던 날', snow: 1, at: { 록우드: 'grange', 히스클리프: 'heights' }, go: [[['록우드'], ['-park', '-moor'], '이번에는 4마일(약 6.4km)을 걸어 올라가요. 도착하자 눈이 쏟아져요.']], end: '길이 눈에 묻혀 그날 밤은 언덕 위 집에 갇혀요.', en: 'after a four-miles’ walk, arrived at Heathcliff’s garden-gate', ko: '4마일을 걸어 히스클리프네 정원 문 앞에 도착했다.' },
  { ch: 3, title: '하얀 황야를 건너', snow: 1, at: { 록우드: 'heights', 히스클리프: 'heights' }, go: [[['록우드', '히스클리프'], ['moor'], '다음 날 히스클리프가 길을 찾아주며 황야를 함께 건너요.'], [['히스클리프'], ['-moor'], '대문 앞에서 헤어지고 히스클리프는 언덕으로 돌아가요.'], [['록우드'], ['park'], '남은 2마일을 혼자 걷다 헤매서 두 배나 걸어요.']], en: 'offered to accompany me across the moor', ko: '황야를 함께 건너주겠다고 했다.' },
  { ch: 4, title: '리버풀에서 온 아이', old: 1, at: { '언쇼 씨': 'heights', 캐서린: 'heights' }, go: [[['언쇼 씨'], ['liverpool'], '언쇼 씨가 걸어서 리버풀로 떠나요. 편도 60마일(약 97km)이에요.'], [['언쇼 씨', '히스클리프'], ['-liverpool'], '돌아올 때는 거리에서 만난 아이를 데려와요.']], en: 'sixty miles each way, that is a long spell!', ko: '편도 60마일이니 꽤 먼 길이지!' },
  { ch: 5, title: '비바람 속 심부름', old: 1, at: { 넬리: 'heights', 캐서린: 'heights', 히스클리프: 'heights' }, go: [[['넬리'], ['village'], '넬리가 비바람을 뚫고 마을로 달려가요.'], [['넬리', '의사'], ['-village'], '의사를 데리고 언덕으로 돌아와요.']], en: 'I went, through wind and rain, and brought one, the doctor, back with me', ko: '비바람을 뚫고 가서 의사 한 사람을 데리고 돌아왔다.' },
  { ch: 6, title: '불빛을 향해 달리기', old: 1, at: { 캐서린: 'heights', 히스클리프: 'heights', 넬리: 'heights' }, go: [[['캐서린', '히스클리프'], ['moor', 'park'], '두 아이가 저택 불빛을 보러 언덕을 쉬지 않고 달려 내려가요.'], [['히스클리프'], ['-park', '-moor'], '캐서린은 저택에 남고, 히스클리프만 혼자 돌아와요.']], en: 'We ran from the top of the Heights to the park, without stopping', ko: '언덕 꼭대기에서 숲까지 쉬지 않고 달렸어.' },
  { ch: 7, title: '다섯 주 만의 귀가', old: 1, at: { 캐서린: 'grange', 히스클리프: 'heights', 넬리: 'heights' }, go: [[['캐서린'], ['-park', '-moor'], '다섯 주를 저택에서 지낸 캐서린이 크리스마스에 돌아와요.']], en: 'Cathy stayed at Thrushcross Grange five weeks: till Christmas.', ko: '캐시는 크리스마스까지 다섯 주를 스러시크로스 그레인지에서 지냈다.' },
  { ch: 9, title: '언덕을 떠나는 캐서린', old: 1, at: { 캐서린: 'heights', 넬리: 'heights' }, go: [[['캐서린'], ['village'], '캐서린이 기머턴 예배당으로 가요.'], [['캐서린'], ['chapel'], '이제 언덕 아래 저택에서 살게 돼요.']], en: 'the day he led her to Gimmerton Chapel', ko: '그가 그녀를 기머턴 예배당으로 이끌던 날' },
];
const open = ch => SCENES.filter(s => s.ch <= ch);
const tree = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cy="2" rx="11" ry="3.500" fill="#2a3835" opacity=".16"/><path d="M-1.500 2V-8h3V2z" fill="#6d5b4a"/><circle cy="-15" r="10" fill="#6f9580"/><circle cx="-3.500" cy="-18" r="6" fill="#8bae97"/></g>`;
const fir = (x, y, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 2V-4M-7-3L4-13-5-12 6-22-2-21 9-32 9-12 6-3z" fill="#55736a" stroke="#55736a"/>`;
const tuft = (x, y) => `<path d="M${x} ${y}q-3-6-6-7m6 7q0-7 1-10m-1 10q3-6 7-6" fill="none" stroke="#7a6f93" stroke-width="1.500" stroke-linecap="round"/><circle cx="${x + 1}" cy="${y - 11}" r="1.800" fill="#b29ac4"/><circle cx="${x - 6}" cy="${y - 8}" r="1.500" fill="#b29ac4"/>`;
function scene(ch, i) {
  const sc = open(ch)[i], rnd = n => { const v = Math.sin(n * 91.7) * 9999; return v - Math.floor(v); };
  const label = (p, dy) => `<g class="pl" data-place="${p}" role="button" tabindex="0"><rect x="${PLACES[p].x - 58}" y="${PLACES[p].y - 62}" width="116" height="${dy + 76}" fill="transparent"/><text x="${PLACES[p].x + (p === 'grange' ? 0 : 0)}" y="${PLACES[p].y + dy}" text-anchor="middle" font-size="15" font-weight="700" fill="#2a3835" stroke="#f8f8f3" stroke-width="4" paint-order="stroke">${PLACES[p].name}</text></g>`;
  return `<svg id="map" viewBox="0 0 400 390" role="group" aria-label="${sc.title} 이동 지도" font-family="Noto Sans KR,sans-serif"><defs>
  <linearGradient id="g1" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#d3d6c4"/><stop offset="1" stop-color="#b3c2ad"/></linearGradient><linearGradient id="g2" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#c3b9cd"/><stop offset="1" stop-color="#a9a4bb"/></linearGradient><linearGradient id="g3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c2d6bf"/><stop offset="1" stop-color="#9fbfa5"/></linearGradient><clipPath id="ck"><circle r="15"/></clipPath></defs>
  <path d="M0 0H400V390H0z" fill="#cfdccb"/><path d="M0 0H400V60Q320 20 250 52T118 34 0 70z" fill="#dfe8e4"/>
  <path d="M-10 210C10 90 60 40 122 44S250 90 300 78 380 110 410 90V260C330 210 280 246 200 236S60 260-10 250z" fill="url(#g2)"/>
  <path d="M20 176C36 98 74 58 116 58S206 96 224 158C170 130 74 128 20 176z" fill="url(#g1)"/><path d="M116 58C158 58 206 96 224 158 196 142 166 134 138 132 146 104 136 78 116 58z" fill="#8f9f94" opacity=".45"/>
  <path d="M250 124Q300 92 352 128M262 142Q302 114 340 142M262 176Q316 150 378 176" fill="none" stroke="#8f88a5" stroke-width="1.500" opacity=".6"/>
  <path d="M170 262C220 218 330 214 410 250V400H190C150 350 150 290 170 262z" fill="#a8c6a8"/><path d="M-10 262C50 238 120 262 128 312S70 372-10 366z" fill="#d9d6b4"/>
  ${Array.from({ length: 30 }, (_, k) => tuft(150 + rnd(k) * 235, 118 + rnd(k + 40) * 92)).join('')}${[[200, 256, .9], [214, 290, 1], [198, 322, 1.1], [352, 262, 1], [372, 300, 1.2], [360, 350, 1.2], [226, 366, 1.1], [252, 270, .8], [336, 286, .9]].map(t => tree(...t)).join('')}${fir(66, 104, .8)}${fir(54, 112, .65)}${fir(160, 96, .55)}
  <g fill="none" stroke-linecap="round">${Object.entries(ROADS).filter(([k]) => PLACES[ROADS[k][0]].ch <= Math.max(ch, 3) && PLACES[ROADS[k][1]].ch <= Math.max(ch, 3) && (k !== 'chapel' || ch >= 9)).map(([k, r]) => `<path d="${r[2]}" stroke="#8b8468" stroke-width="9" opacity=".25"/><path id="r-${k}" d="${r[2]}" stroke="#f3eeda" stroke-width="6"/>`).join('')}<g id="trail"></g></g>
  <g transform="translate(112 96)"><ellipse cx="4" cy="3" rx="42" ry="7" fill="#2a3835" opacity=".2"/><path d="M-32 0V-22H26V0z" fill="#a59c8d"/><path d="M26 0V-22L38-18V0z" fill="#7d766b"/><path d="M-37-21L-26-40H22L31-21z" fill="#5c5f62"/><path d="M22-40L42-18 31-21z" fill="#46494c"/><path d="M-22-38V-50H-12V-38M8-38V-52H18V-38" fill="#8b8376"/><path d="M-25-15H-18V-7H-25zM9-15H16V-7H9z" fill="#ffe0a0"/><path d="M-9 0V-13Q-4-18 1-13V0z" fill="#46403a"/></g>
  <g transform="translate(292 330)"><ellipse cx="4" cy="4" rx="54" ry="8" fill="#2a3835" opacity=".2"/><path d="M-46 0V-26H46V0z" fill="#e6dcc6"/><path d="M-14 0V-36H14V0z" fill="#f1e8d4"/><path d="M-51-25L-42-41H42L51-25z" fill="#7f6a62"/><path d="M-18-35L0-50 18-35z" fill="#6a5750"/><path d="M-36-40V-50H-28V-40M28-40V-50H36V-40" fill="#a08a7c"/>${[-39, -26, 20, 33].map(x => `<path d="M${x}-19h7v10h-7z" fill="#ffe6ae"/>`).join('')}<path d="M-5 0V-14H5V0z" fill="#6a5750"/><path d="M-10-29h6v7h-6zM4-29h6v7H4z" fill="#ffe6ae"/></g>
  ${ch >= 3 ? '<g transform="translate(236 232)"><path d="M-17 4V-16H-11V4zM11 4V-16H17V4z" fill="#8b8376"/><circle cx="-14" cy="-19" r="4" fill="#a59c8d"/><circle cx="14" cy="-19" r="4" fill="#a59c8d"/></g>' : ''}
  ${ch >= 5 ? '<g transform="translate(66 300)"><path d="M-30 0V-14L-20-22-10-14V0zM12 0V-13L21-20 30-13V0z" fill="#cbb9a0"/><path d="M-33-13L-20-25-7-13zM9-12L21-23 33-12z" fill="#8a6f62"/><path d="M-6 2V-28L1-42 8-28V2z" fill="#a59c8d"/><path d="M1-42V-51M-3-47H5" stroke="#5c5f62" stroke-width="2"/></g>' : ''}
  ${ch >= 4 ? '<text x="8" y="164" font-size="14" font-weight="700" fill="#2a3835" stroke="#f8f8f3" stroke-width="4" paint-order="stroke">‹ 리버풀</text>' : ''}
  <text x="332" y="112" font-size="15" font-weight="700" fill="#4f4866">황야</text>
  ${sc.snow ? `<path d="M0 0H400V390H0z" fill="#fff" opacity=".34"/>${Array.from({ length: 70 }, (_, k) => `<circle cx="${(rnd(k) * 400).toFixed(0)}" cy="${(rnd(k + 90) * 390).toFixed(0)}" r="${(1 + rnd(k + 7) * 2).toFixed(1)}" fill="#fff"/>`).join('')}` : ''}
  ${label('heights', 22)}${label('grange', 26)}${ch >= 3 ? label('gate', 20).replace('text-anchor="middle"', 'text-anchor="end" dx="-30" dy="-6"') : ''}${ch >= 5 ? label('gimmerton', 22) : ''}<g id="people" pointer-events="none"></g></svg>`;
}
let run = 0;
function play(ch, i, say) {
  const me = ++run, svg = document.getElementById('map'), sc = open(ch)[i]; if (!svg || !sc) return;
  const layer = svg.querySelector('#people'), trail = svg.querySelector('#trail'), pos = {}, node = {}, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  layer.innerHTML = trail.innerHTML = '';
  const add = n => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), f = FACE[n], c = WHO[n];
    g.innerHTML = `<circle r="17" fill="${c}"/>${f ? `<g clip-path="url(#ck)"><image href="${IMGS + f[0]}" x="${f[1]}" y="${f[2]}" height="${f[3]}"/></g>` : `<text y="5" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">${n[0]}</text>`}<circle r="16" fill="none" stroke="#fff" stroke-width="2.500"/><text y="-22" text-anchor="middle" font-size="13" font-weight="700" fill="${c}" stroke="#fff" stroke-width="4" paint-order="stroke">${n}</text>`;
    layer.append(g); node[n] = g; };
  const put = (n, x, y) => { pos[n] = [x, y]; node[n].setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); };
  // 같은 장소에 있는 사람은 옆으로 나란히
  const settle = where => { const by = {}; Object.entries(where).forEach(([n, p]) => (by[p] ||= []).push(n)); Object.entries(by).forEach(([p, ns]) => ns.forEach((n, k) => { const P = PLACES[p]; put(n, P.x + (k - (ns.length - 1) / 2) * 55 + (p === 'heights' ? 8 : 0), P.y - (p === 'heights' ? 16 : 14)); })); };
  const where = { ...sc.at }; Object.keys(where).forEach(add); settle(where);
  const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
  (async () => {
    say(sc.go[0][2]); await wait(900);
    for (const [who, roads, text] of sc.go) {
      if (me !== run) return; say(text);
      who.forEach(n => { if (!node[n]) add(n); });
      for (const rd of roads) {
        const back = rd[0] === '-', key = rd.replace('-', ''), path = svg.querySelector('#r-' + key), len = path.getTotalLength();
        const t = path.cloneNode(); t.removeAttribute('id'); t.setAttribute('stroke', WHO[who[0]]); t.setAttribute('stroke-width', 4); trail.append(t);
        const step = p => { t.setAttribute('stroke-dasharray', back ? `0 ${len * (1 - p)} ${len * p + 1}` : `${len * p} ${len + 1}`); who.forEach((n, k) => { const q = path.getPointAtLength(len * (back ? 1 - p : p)); put(n, q.x + (k - (who.length - 1) / 2) * 55, q.y - 4); }); };
        if (calm) step(1); else await new Promise(done => { const t0 = performance.now(), ms = len * 13; const f = now => { if (me !== run) return done(); const p = Math.min(1, Math.max(0, (now - t0) / ms)); step(p); p < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
        if (me !== run) return; who.forEach(n => where[n] = ROADS[key][back ? 0 : 1]);
      }
      settle(where); await wait(1100);
    }
    if (me === run && sc.end) say(sc.end);
  })();
}
Object.assign(globalThis, { moveMap: { SCENES, PLACES, open, scene, play, stop: () => run++ } });
}
