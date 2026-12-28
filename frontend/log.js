// 독서 기록: 날짜 계산만 모아둔 곳. 기록은 이 기기에만 저장돼요
{
const key = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayOf = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const back = (k, n = 1) => { const d = dayOf(k); d.setDate(d.getDate() - n); return key(d); };
// 이어 읽은 날: 오늘 아직 안 읽었어도 어제까지 이어졌으면 끊지 않아요
const streak = (days, today = key()) => { const s = new Set(days); let k = s.has(today) ? today : back(today), n = 0; while (s.has(k)) { n++; k = back(k); } return n; };
// 달력: 이번 달에서 off달 떨어진 달. 앞의 빈칸은 null
const month = (off = 0, now = new Date()) => { const a = new Date(now.getFullYear(), now.getMonth() + off, 1), n = new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate(); return { id: key(a).slice(0, 7), name: `${a.getFullYear()}년 ${a.getMonth() + 1}월`, cells: [...Array(a.getDay()).fill(null), ...Array.from({ length: n }, (_, i) => key(new Date(a.getFullYear(), a.getMonth(), i + 1)))] }; };
const spent = (run, now = Date.now()) => Math.max(0, Math.floor((run.ms + (run.at ? now - run.at : 0)) / 1000));
const clock = s => [...(s >= 3600 ? [Math.floor(s / 3600)] : []), Math.floor(s / 60) % 60, s % 60].map((v, i, a) => i || a.length < 3 ? String(v).padStart(2, '0') : v).join(':');
const mins = n => n < 60 ? `${n}분` : `${Math.floor(n / 60)}시간${n % 60 ? ` ${n % 60}분` : ''}`;
const ASK = ['오늘 읽은 데서 고개를 갸웃하게 한 부분은 어디였나요?', '나라면 다르게 했을 것 같은 순간이 있었나요?', '읽기 전과 지금, 생각이 달라진 것이 있나요?', '오늘 읽은 내용이 내 하루와 닿는 부분이 있었나요?', '작가에게 하나만 물을 수 있다면 무엇을 묻고 싶나요?'];
// 다독이의 방: 다 읽은 책을 읽은 해와 함께 차례대로 적어둬요. got=[{t,y}], ends={책: 끝낸 해}, past=예전에 읽었다고 알려준 책
const tally = (got, books, { ends = {}, past = [], year, first = false }) => {
  const has = new Set(books), old = new Set(past), L = (got || []).filter(x => has.has(x.t)), again = [];
  const kept = L.filter(x => { if (ends[x.t] > x.y) { again.push({ t: x.t, y: ends[x.t] }); return false; } return true; }), seen = new Set(L.map(x => x.t)); // 다음 해에 또 읽으면 그해 가구가 돼요
  return [...kept, ...again, ...books.filter(b => !seen.has(b)).map(t => ({ t, y: ends[t] || (first ? year : old.has(t) ? 0 : year) }))];
};
globalThis.logs = { tally, key, dayOf, streak, month, spent, clock, mins, ASK };
}
