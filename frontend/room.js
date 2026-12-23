// 방은 design/blender/rooms.py로 만든 3D 그림이고, 인물과 개는 바닥 좌표를 투영해 그 위에 놓습니다.
// 방 안 장면: 가구 배치를 보고, 싸우는 동작을 한 단계씩 움직여 봅니다. 가구와 동작은 본문, 정확한 자리는 상상입니다.
{
const OUT = [66, 44, 0], DOGS = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6'];
const HOME = { d1: [312, 178], d2: [66, 300], d3: [98, 322], d4: [350, 270], d5: [356, 304], d6: [326, 326] };
const STEPS = [
  { t: '방부터 둘러봐요', say: '문을 열면 바로 거실이에요. 큰 벽난로, 천장까지 닿는 찬장, 초록 의자, 하얀 돌바닥이 보여요.', at: { 록: [196, 336] }, en: 'The floor was of smooth, white stone; the chairs, high-backed, primitive structures, painted green', ko: '바닥은 매끄러운 하얀 돌이었고, 등받이가 높고 투박한 의자는 초록색이었다.' },
  { t: '벽난로 양끝에 앉아요', say: '록우드와 히스클리프가 벽난로를 사이에 두고 마주 앉아요. 어미 개가 록우드 뒤로 살금살금 다가와요.', at: { 록: [272, 128], 히: [128, 128], d1: [308, 158] }, en: 'I took a seat at the end of the hearthstone opposite that towards which my landlord advanced', ko: '나는 집주인이 향한 쪽의 반대편 벽난로 끝에 앉았다.' },
  { t: '록우드만 남아요', say: '히스클리프가 옆문으로 나가 지하실로 내려가요. 록우드는 개 세 마리와 마주 보고 있어요.', at: { 록: [272, 128], 히: OUT, d1: [272, 186], d2: [222, 172], d3: [322, 172] }, en: 'so his master dived down to him, leaving me', ko: '주인은 그에게로 내려가 버리고 나만 남았다.' },
  { t: '개가 무릎으로 뛰어올라요', say: '록우드가 개들에게 얼굴을 찡그려 보여요. 화가 난 어미 개가 무릎 위로 확 뛰어올라요.', at: { 록: [272, 128], 히: OUT, d1: [272, 148], d2: [222, 172], d3: [322, 172] }, hit: [272, 142], en: 'she suddenly broke into a fury and leapt on my knees', ko: '그 개는 갑자기 사나워져 내 무릎으로 뛰어올랐다.' },
  { t: '탁자를 방패로 세워요', say: '개를 밀쳐내고, 얼른 탁자를 자기와 개 사이에 끌어다 놓아요.', at: { 록: [272, 128], 히: OUT, 탁: [272, 180], d1: [272, 236], d2: [206, 212], d3: [336, 214] }, en: 'I flung her back, and hastened to interpose the table between us', ko: '나는 개를 밀쳐내고 서둘러 우리 사이에 탁자를 놓았다.' },
  { t: '사방에서 몰려들어요', say: '다른 개들까지 쏟아져 나와 발뒤꿈치와 옷자락을 물려고 해요. 록우드는 부지깽이로 큰 개들을 막아요.', at: { 록: [272, 128], 히: OUT, 탁: [272, 180], d1: [222, 142], d2: [214, 100], d3: [324, 144], d4: [330, 100], d5: [238, 208], d6: [312, 212] }, tool: '부지깽이', hit: [234, 126], en: 'parrying off the larger combatants as effectually as I could with the poker', ko: '부지깽이로 큰 녀석들을 있는 힘껏 막아냈다.' },
  { t: '프라이팬이 등장해요', say: '부엌에서 일하던 여자가 프라이팬을 휘두르며 한가운데로 뛰어들어요. 개들이 흩어져요.', at: { 록: [272, 128], 히: OUT, 탁: [272, 180], 부: [300, 238], d1: [236, 306], d2: [96, 280], d3: [120, 318], d4: [352, 270], d5: [356, 306], d6: [318, 324] }, tool: '프라이팬', en: 'rushed into the midst of us flourishing a frying-pan', ko: '프라이팬을 휘두르며 우리 한가운데로 뛰어들었다.' },
  { t: '이제야 주인이 돌아와요', say: '조용해진 뒤에야 히스클리프가 올라와요. 탁자를 제자리에 놓고 포도주를 권해요.', at: { 록: [272, 128], 히: [88, 172], d1: [312, 178] }, en: 'putting the bottle before me, and restoring the displaced table', ko: '내 앞에 술병을 놓고 밀려난 탁자를 제자리로 돌렸다.' },
];
// 위에서 본 평면 좌표(벽난로 벽이 위쪽)와 높이를 3D 그림의 화면 좌표로 바꿉니다. 숫자는 rooms.py가 출력한 POS 값입니다.
const P = (x, y, z = 0) => { const X = (x - 22) / 90.5, D = (y - 30) / 80; return [26.3 + 41.76 * (X + D), 310.2 - 24.1 * X + 24.1 * D - 48.2 * z]; };
const DIR = 'assets/wuthering/';
const who = (id, name, img, color) => `<g class="tk" data-id="${id}"><ellipse rx="13" ry="6" fill="#0003"/><path d="M-7-24L0 0 7-24z" fill="${color}"/><g transform="translate(0 -40)"><circle r="21" fill="${color}"/>${img ? `<g clip-path="url(#rk)"><image href="${img[0]}" x="${img[1]}" y="${img[2]}" height="${img[3]}"/></g>` : `<text y="6" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">${name[0]}</text>`}<circle r="20" fill="none" stroke="#fff" stroke-width="3"/><g class="tool"></g><text y="-26" text-anchor="middle" font-size="14" font-weight="700" fill="${color}" stroke="#fff" stroke-width="4" paint-order="stroke">${name}</text></g></g>`;
const thing = (id, img, k) => `<g class="tk" data-id="${id}"><g class="turn"><g transform="scale(${k})"><ellipse rx="${id === '탁' ? 26 : 22}" ry="${id === '탁' ? 13 : 9}" fill="#0002"/><image href="${DIR + img}" x="-40" y="-57" width="80" height="80"/></g></g></g>`;
const tag = (x, y, z, t) => { const [a, b] = P(x, y, z); return `<text x="${a}" y="${b}" text-anchor="middle" font-size="14" font-weight="700" fill="#2a3835" stroke="#fffaf0" stroke-width="4" paint-order="stroke">${t}</text>`; };
const svg = () => `<svg id="room" viewBox="0 0 400 440" role="img" aria-label="정육면체 안에 만든 워더링 하이츠 거실 3D 그림" font-family="Noto Sans KR,sans-serif"><defs><clipPath id="rk"><circle r="19"/></clipPath></defs><image href="${DIR}cube_heights.webp" width="400" height="440"/>
  <g id="hint">${tag(200, 60, 1.95, '벽난로')}${tag(350, 130, 2.7, '찬장')}${tag(62, 40, 2.35, '지하실 문')}${tag(384, 290, 2.45, '부엌 문')}${tag(128, 190, .1, '초록 의자')}</g><g id="tks">
  ${thing('탁', 'cube_table.webp', .8)}${thing('d1', 'cube_dog1.webp', 1)}${DOGS.slice(1).map(d => thing(d, 'cube_dog2.webp', .78)).join('')}${who('부', '부엌 여자', null, '#a0685c')}${who('히', '히스클리프', ['assets/cast/face_heath.jpg', -20, -20, 40], '#26332f')}${who('록', '록우드', ['assets/cast/face_lockwood.jpg', -20, -20, 40], '#8a6b38')}</g><g id="hit"></g></svg>`;
const REST = { 탁: [200, 224], ...HOME, 부: [372, 290, 0], 히: OUT, 록: [196, 336, 0] };
function go(n) {
  const el = document.getElementById('room'), s = STEPS[n]; if (!el) return; const box = el.querySelector('#tks'), at = g => s.at[g.dataset.id] || REST[g.dataset.id], L = [...box.children];
  L.sort((a, b) => P(...at(a).slice(0, 2))[1] - P(...at(b).slice(0, 2))[1]).forEach(g => box.append(g)); box.getBoundingClientRect(); // 앞에 있는 것이 위에 보이게
  const lx = (s.at.록 || [200])[0];
  L.forEach(g => { const [x, y, show = 1] = at(g), [a, b] = P(x, y); g.style.transform = `translate(${a}px,${b}px)`; g.style.opacity = show; if (g.dataset.id[0] === 'd') g.firstChild.setAttribute('transform', `scale(${n && x > lx ? -1 : 1} 1)`); });
  el.querySelector('#hint').style.opacity = n ? 0 : 1;
  el.querySelectorAll('.tool').forEach(t => t.innerHTML = '');
  if (s.tool === '부지깽이') el.querySelector('[data-id=록] .tool').innerHTML = '<g class="swing"><path d="M-14 8L-50 20" stroke="#3c3f42" stroke-width="5" stroke-linecap="round"/></g>';
  if (s.tool === '프라이팬') el.querySelector('[data-id=부] .tool').innerHTML = '<g class="swing"><path d="M16 6L38 14" stroke="#3c3f42" stroke-width="6" stroke-linecap="round"/><circle cx="49" cy="18" r="13" fill="#3c3f42"/></g>';
  el.querySelector('#hit').innerHTML = s.hit ? `<path class="hit" transform="translate(${P(...s.hit, .3)})" d="M0-30L6-12 24-18 13-3 30 6 11 8 12 27 0 13-12 27-11 8-30 6-13-3-24-18-6-12z" fill="#ffd45e" opacity=".85"/>` : '';
}
globalThis.room = { STEPS, svg, go };
}
