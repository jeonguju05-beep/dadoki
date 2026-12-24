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
