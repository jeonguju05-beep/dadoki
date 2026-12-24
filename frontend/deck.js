// 발표 화면: 스크롤로 내려가고, 장면이 차례로 나타납니다
{
const deck = document.getElementById('deck'), all = [...deck.children], $ = id => document.getElementById(id), wide = matchMedia('(min-width:1000px)');
$('toc').innerHTML = all.map((s, i) => [s.getAttribute('aria-label'), i]).slice(2, -1).filter(([t], n, l) => !n || l[n - 1][0] !== t).map(([t, i]) => `<li><button type="button" data-to="${i}">${t}</button></li>`).join('');
const on = BOOK.filter(r => r[0] <= 3).length, off = BOOK.length - on;
$('barOn').textContent = `${on}개`; $('barOn').style.flexGrow = on; $('barOff').textContent = `제외 ${off.toLocaleString()}개`; $('barOff').style.flexGrow = off;
let cur = 0;
const mark = () => {
  $('page').textContent = `${all[cur].getAttribute('aria-label')} ${cur + 1}/${all.length}`; $('prev').disabled = !cur; $('next').disabled = cur === all.length - 1;
  try { sessionStorage.setItem('reading-mate-slide', cur); } catch {}
};
const go = (n, how = 'smooth') => deck.scrollTo({ top: all[Math.max(0, Math.min(all.length - 1, n))].offsetTop, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : how });
const look = () => { const mid = deck.scrollTop + deck.clientHeight / 2, n = all.findLastIndex(s => s.offsetTop <= mid); if (n >= 0 && n !== cur) { cur = n; mark(); } };
deck.addEventListener('scroll', look, { passive: true });
$('prev').onclick = () => go(cur - 1); $('next').onclick = () => go(cur + 1);
$('toc').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.to); };
addEventListener('keydown', e => {
  if (!wide.matches || document.querySelector('dialog[open]') || e.target.closest?.('input,textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
  const d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (d) { e.preventDefault(); go(cur + d); }
});
if (wide.matches) {
  const seen = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); seen.unobserve(x.target); } }), { root: deck, threshold: .08 });
  all.filter(s => s.id !== 'demo').forEach(s => [...s.children].forEach(c => { c.classList.add('rise'); seen.observe(c); }));
  let first = 0; try { first = +sessionStorage.getItem('reading-mate-slide') || 0; } catch {}
  go(first, 'instant'); deck.focus({ preventScroll: true });
}
look(); mark();
}

// 표지: 한 바퀴 돌 때마다 다독이가 다른 말을 건넵니다
{ const hero = document.querySelector('#hero'), line = document.querySelector('#say span'), LINES = ['오늘은 어떤 책을<br>읽고 있나요?', '읽다가 막힌<br>장면이 있나요?', '주인공 마음,<br>이해가 되나요?']; let n = 0;
  hero?.addEventListener('animationiteration', e => { if (e.target === hero) line.innerHTML = LINES[++n % LINES.length]; }); }

// 기획 의도: 사진을 누르면 크게 보여줍니다. 바깥이나 Esc를 누르면 닫혀요
{ const z = document.getElementById('zoom'), open = f => { const i = f.querySelector('img'); Object.assign(z.querySelector('img'), { src: i.src, alt: i.alt }); z.querySelector('p').textContent = f.querySelector('figcaption').innerText.replace(/\n/g, ' '); z.showModal(); };
  document.querySelectorAll('.why .ph').forEach(f => { f.onclick = () => open(f); f.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(f); } }; });
  z.onclick = () => z.close(); }

// 시연: 사이트와 모바일 앱을 장 안에서 바로 씁니다. 가까이 왔을 때 한 번만 불러와요
{ const demo = document.getElementById('demo'), views = [...demo.querySelectorAll('.live')], mine = location.protocol === 'file:' || /^(127\.0\.0\.1|localhost)$|\.vercel\.app$/.test(location.hostname);
  const APP = 'https://claude.ai/artifact/RdiYjDeDbC2igmQr197MMK'; // claude.ai에서 열면 Claude가 답하는 다독이를 넣어요
  const fit = v => { const i = v.querySelector('.in'); if (!i || !v.clientWidth) return; const w = +v.dataset.w, k = v.clientWidth / w; i.style.cssText = `width:${w}px;height:${v.clientHeight / k}px;transform:scale(${k})`; };
  const sizes = new ResizeObserver(l => l.forEach(x => fit(x.target)));
  const start = async v => {
    const i = document.createElement('div'); i.className = 'in';
    if (mine) { const f = document.createElement('iframe'); f.title = v.dataset.app === 'phone' ? '다독이 모바일 앱' : '다독이 웹사이트'; f.src = (location.protocol === 'file:' ? 'index.html' : './') + (v.dataset.app === 'phone' ? '?in=phone' : ''); f.onload = () => { v.querySelector('img')?.remove(); try { if (f.contentDocument.getElementById('reset')) document.getElementById('again').hidden = false; } catch {} }; i.append(f); }
    else { const embed = await window.claude?.use?.('embed').catch(() => null); if (!embed?.render) return; v.querySelector('img')?.remove(); v.append(i); fit(v); sizes.observe(v); embed.render(i, { server: 'Artifacts', tool: 'render_artifact', input: { slug: APP }, theme: 'light' }); return; }
    v.append(i); fit(v); sizes.observe(v);
  };
  new IntersectionObserver((l, me) => { if (l.some(x => x.isIntersecting)) { me.disconnect(); views.filter(v => v.clientWidth).forEach(start); } }, { root: matchMedia('(min-width:1000px)').matches ? document.getElementById('deck') : null, rootMargin: '100% 0px' }).observe(demo);
  document.getElementById('again').onclick = () => views.forEach(v => { try { v.querySelector('iframe').contentDocument.getElementById('reset').click(); } catch {} });
  const clock = () => document.getElementById('clock').textContent = new Date().toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit', hour12: false }); clock(); setInterval(clock, 20000); }

// 마지막 장: 3D 다독이가 걸어 들어와 책을 읽고, 생각하고, 인사해요. 그 장이 보일 때만 움직입니다
{ const box = document.getElementById('owl'), b = box.querySelector('button'), im = box.querySelector('.owlim'), say = box.querySelector('.owlsay'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ACT = { walk: [12, 70], read: [24, 115], think: [20, 115], idle: [20, 105], hop: [12, 60] }; // 장 수, 한 장의 시간(ms)
  const PLAN = [['walk', .3], ['hop', 2, '다음 책에서 또 만나요!'], ['walk', .75], ['read', 2, '한 장만 더…'], ['walk', .1], ['think', 2, '오늘은 무슨 책을 읽지?'], ['walk', .5], ['idle', 1]];
  let n = 0, f = 0, left = 0, x = 1.1, dir = -1, act = 'walk', timer = 0;
  const draw = () => { const rows = Math.ceil(ACT[act][0] / 4), W = box.clientWidth, w = b.offsetWidth, px = x * (W - w);
    im.style.cssText = `background-image:url(assets/dadok3d/${act}.webp);background-size:400% ${rows * 100}%;background-position:${f % 4 / 3 * 100}% ${Math.floor(f / 4) / (rows - 1) * 100}%${act === 'walk' && dir < 0 ? ';transform:scaleX(-1)' : ''}`;
    b.style.transform = `translateX(${px}px)`; say.style.transform = `translateX(${Math.max(0, Math.min(W - say.offsetWidth - 16, px + w / 2 - say.offsetWidth / 2))}px)`; };
  const go = (a, k, t = '') => { act = a; f = 0; left = k; say.textContent = t; say.hidden = !t; if (a === 'walk') dir = k < x ? -1 : 1; };
  const step = () => { f = (f + 1) % ACT[act][0];
    if (act === 'walk') { x += dir * b.offsetWidth * .02 / Math.max(80, box.clientWidth - b.offsetWidth); if ((left - x) * dir <= 0) { x = left; next(); } } else if (!f && --left <= 0) next();
    draw(); timer = setTimeout(step, ACT[act][1]); };
  const next = () => { n = (n + 1) % PLAN.length; go(...PLAN[n]); };
  b.onclick = () => { if (act === 'walk') n = (n + PLAN.length - 1) % PLAN.length; go('hop', 2, '고마워요!'); draw(); };
  for (const k in ACT) new Image().src = `assets/dadok3d/${k}.webp`;
  if (still) { x = .5; go('idle', 1, PLAN[1][2]); draw(); addEventListener('resize', draw); }
  else new IntersectionObserver(l => { clearTimeout(timer); if (l.at(-1).isIntersecting) { n = 0; x = innerWidth >= 1000 ? 1.6 : 1.1; go(...PLAN[0]); draw(); timer = setTimeout(step, 400); } }, { threshold: .3 }).observe(box); }
