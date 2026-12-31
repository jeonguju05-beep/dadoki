// 첫 화면의 책 갤러리: 둥글게 휜 복도에 표지가 걸려 있어요. 끌면 걷고, 누르면 다가가고, 한 번 더 누르면 책 소개가 열려요
{
const R = 1000, STEP = 21, EYE = 600; // 복도의 반지름, 액자 사이 각도, 보는 거리
// at: 정면에 온 액자 번호(소수), to: 가려는 곳, near: 0은 복도 가운데, 1은 액자 바로 앞
const h = { books: [], at: 0, to: 0, near: 0, goal: 0, drag: null, hover: false, last: 0, top: 0, on: false };
const calm = matchMedia('(prefers-reduced-motion:reduce)'), $h = s => document.querySelector('.hall ' + s), wrap = d => { const n = h.books.length; return ((d + n / 2) % n + n) % n - n / 2; };
const LEFT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>', RIGHT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
// sets: [[모음 이름, 책들]]. 같은 책은 한 번만 걸어요
const hang = (sets, pic, pick, esc) => { const seen = new Set(); h.books = sets.flatMap(([set, l]) => l.map(b => ({ ...b, set }))).filter(b => !seen.has(b.title) && seen.add(b.title)).slice(0, 30);
  return h.books.map((b, i) => `<button type="button" class="art" data-art="${i}" ${pick(b)} aria-label="${esc(b.title)}, ${esc(b.by)}"><span class="fr">${pic(b)}</span><span class="cap"><b>${esc(b.title)}</b><small>${esc(b.by)}</small></span></button>`).join(''); };
const html = (arts, list) => `<div class="hall ${list ? 'flat' : ''}"><div class="walk"><div class="scene">${arts}</div></div><div class="steps"><button type="button" data-step="-1" aria-label="왼쪽으로 걷기">${LEFT}</button><button type="button" data-step="1" aria-label="오른쪽으로 걷기">${RIGHT}</button></div></div>`;
const guide = (list, more = '') => `<div class="hallside">${more}<p class="halltip"></p><div class="seg" role="group" aria-label="책 보는 방법"><button type="button" data-hall="0" aria-pressed="${!list}">갤러리</button><button type="button" data-hall="1" aria-pressed="${!!list}">목록</button></div></div>`;
// 둥근 벽의 옆쪽 책은 원근 때문에 가로로 퍼져 보여서, 퍼지는 만큼 폭을 줄여 원래 비율로 보이게 해요
const slim = (t, back) => { const a = t * Math.PI / 180, s = Math.sin(a), c = Math.cos(a); return Math.min(1, (1 - .1 * s * s) / (c + R * s * s / Math.max(150, EYE - back + R * c))).toFixed(4); };
function draw() {
  const box = document.querySelector('.hall'), scene = $h('.scene'); if (!scene) return; const arts = scene.children, n = h.books.length; if (!n) return;
  const near = Math.round(h.to), cur = ((Math.round(h.at) % n) + n) % n, lab = document.querySelector('.hallnow'), tip = document.querySelector('.halltip');
  const say = h.goal ? '한 번 더 누르면 책 소개가 열려요|빈 곳을 누르면 뒤로 물러나요' : '끌거나 스크롤해서 걸어보세요|책을 누르면 가까이 다가가요'; if (tip && tip.dataset.t !== say) { tip.dataset.t = say; tip.innerHTML = say.replace('|', '<br>'); }
  if (lab && lab.textContent !== h.books[cur].set) lab.textContent = h.books[cur].set;
  if (box.classList.contains('flat')) { box.classList.remove('close'); for (const a of arts) { a.style.cssText = ''; a.tabIndex = 0; } return; }
  const w = box.clientWidth, u = Math.max(.56, w / 1440) * (w < 800 ? 1.12 : 1), gap = STEP, back = 90 + h.near * (w < 800 ? 700 : 800); // 다가갈수록 벽이 가까워져요
  box.classList.toggle('close', h.goal === 1); box.style.setProperty('--near', h.near.toFixed(3)); scene.style.transform = `scale(${u})`;
  for (let i = 0; i < arts.length; i++) { const d = wrap(i - h.at), t = d * gap, a = arts[i], see = Math.abs(t) < 88; a.style.visibility = see ? '' : 'hidden'; a.tabIndex = Math.abs(d) < 3.5 ? 0 : -1; if (!see) continue;
    a.style.transform = `translate3d(-50%,-50%,${back}px) rotateY(${-t}deg) translateZ(${-R}px) scaleX(${slim(t, back)})`; a.style.zIndex = 100 - Math.round(Math.abs(R * Math.cos(t * Math.PI / 180)) / 10); a.style.opacity = Math.min(1, (88 - Math.abs(t)) / 12).toFixed(2); a.style.setProperty('--turn', t > 0 ? 1 : -1); a.classList.toggle('front', h.goal === 1 && wrap(i - near) === 0); }
}
function loop(now) {
  const box = document.querySelector('.hall'); if (!box) { h.on = false; return; } requestAnimationFrame(loop); if (document.hidden) { h.last = now; return; }
  const dt = Math.min(.05, (now - h.last) / 1000); h.last = now; if (box.getBoundingClientRect().bottom < 0) return;
  if (!h.goal && !h.drag && !h.hover && !calm.matches && !box.classList.contains('flat') && !box.contains(document.activeElement)) h.to += dt * .09; // 가만히 두면 천천히 걸어요
  const k = calm.matches ? 1 : 1 - Math.exp(-dt * 6), a = h.at, z = h.near; h.at += (h.to - h.at) * k; h.near += (h.goal - h.near) * k; if (Math.abs(h.at - a) + Math.abs(h.near - z) > 1e-5) draw();
}
const mount = () => { h.hover = false; h.drag = null; h.goal = 0; h.near = 0; h.top = 0; draw(); if (!h.on && document.querySelector('.hall')) { h.on = true; h.last = performance.now(); requestAnimationFrame(loop); } };
const goTo = i => { h.to = h.at + wrap(i - h.at); h.to = Math.round(h.to); h.goal = 1; draw(); }, leave = () => { h.goal = 0; draw(); };
const stepBy = d => { const s = $h('.scene'); if (document.querySelector('.hall.flat')) return s.parentElement.scrollBy({ left: d * s.parentElement.clientWidth * .8, behavior: calm.matches ? 'auto' : 'smooth' }); h.to = Math.round(h.to) + d; draw(); };
const start = (root, save) => {
  root.addEventListener('pointerdown', e => { if (!e.target.closest('.walk') || document.querySelector('.hall.flat') || e.button) return; h.drag = { id: e.pointerId, x: e.clientX, to: h.to, moved: false, el: e.target.closest('.walk') }; });
  root.addEventListener('pointermove', e => { const g = h.drag; if (!g) { h.hover = e.pointerType === 'mouse' && !!e.target.closest('.art'); return; } if (g.id !== e.pointerId) return; const dx = e.clientX - g.x; if (!g.moved && Math.abs(dx) < 7) return; if (!g.moved) { g.moved = true; g.el.setPointerCapture(e.pointerId); g.el.classList.add('grab'); } h.to = g.to - dx / (g.el.clientWidth < 800 ? 95 : 190); h.drop = Date.now(); });
  const up = e => { const g = h.drag; if (!g || g.id !== e.pointerId) return; h.drag = null; g.el.classList.remove('grab'); if (g.moved) { h.drop = Date.now(); if (h.goal) h.to = Math.round(h.to); } };
  root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
  // 첫 번째 누름은 다가가기, 두 번째 누름은 책 소개 열기(그때는 그대로 흘려보내요)
  root.addEventListener('click', e => { const t = e.target.closest('.hall [data-step],[data-hall],.walk'); if (!t) return;
    if (t.dataset.step) return stepBy(+t.dataset.step);
    if (t.dataset.hall !== undefined) { const list = t.dataset.hall === '1'; document.querySelector('.hall').classList.toggle('flat', list); document.querySelectorAll('[data-hall]').forEach(b => b.setAttribute('aria-pressed', b === t)); leave(); save(list); return; }
    if (Date.now() - (h.drop || 0) < 120) { e.stopPropagation(); return e.preventDefault(); } if (document.querySelector('.hall.flat')) return;
    const a = e.target.closest('.art'); if (!a) return leave(); if (h.goal && wrap(+a.dataset.art - Math.round(h.to)) === 0) return; e.stopPropagation(); e.preventDefault(); goTo(+a.dataset.art); }, true);
  root.addEventListener('focusin', e => { const a = e.target.closest('.hall:not(.flat) .art'); if (a?.matches(':focus-visible') && !h.goal) h.to = Math.round(h.at + wrap(+a.dataset.art - h.at)); });
  root.addEventListener('wheel', e => { if (e.target.closest('.hall:not(.flat) .walk') && Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); h.to += e.deltaX / 260; } }, { passive: false });
  root.addEventListener('scroll', e => { if (!e.target.querySelector?.('.hall')) return; const d = e.target.scrollTop - h.top; h.top = e.target.scrollTop; if (!h.goal) h.to += d / 320; }, { capture: true, passive: true });
  addEventListener('keydown', e => { if (e.key === 'Escape' && h.goal) leave(); if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && e.target.closest?.('.hall')) { e.preventDefault(); stepBy(e.key === 'ArrowLeft' ? -1 : 1); } }); addEventListener('resize', draw);
};
globalThis.hall = { hang, html, guide, mount, start, draw, state: h };
}
