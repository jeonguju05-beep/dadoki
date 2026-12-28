// 적은 제목과 서점 제목이 같은 책인지 견줍니다. 화면과 서버가 같이 써요
{
const flat = s => String(s || '').replace(/<[^>]*>|[^0-9a-zA-Z가-힣]/g, '').toLowerCase();
const bare = s => String(s || '').replace(/^\s*(\[[^\]]*\]\s*)+/, '').replace(/[(\[（【][^)\]）】]*[)\]）】]/g, ' ').replace(/[『』《》〈〉「」]/g, ' ').replace(/\s+[:=\-–|\/]\s.*$|:\s.*$/, '').replace(/\s+/g, ' ').trim();
// 제목 뒤에 붙어도 같은 책으로 보는 말: 권수, 영어 제목, 판 이름
const TAIL = /^(제?0?1(권|부|편)?|상권?|[a-z]+|(\d+주년)?(기념|스페셜|특별|한정|리커버|리마스터|개정|증보|개정증보|전면개정|확장|완전|합본|통합|신장|양장|무삭제|완역|초판|오리지널초판|청소년|최신|뉴)*(판|본|판본|에디션)?0?1?(권|부)?(세트)?)$/;
const JUNK = /세트|전 ?\d+권|\d ?[~∼,-] ?\d+|전집|케이스|합본 ?박스|한정판|\+|박스|북토크|티켓|일력|다이어리|필사|워크북|굿즈|미니북|만화|교실|큰글자|독서 ?가이드|작가만남|강연회/;
const names = by => String(by || '').split(/[\/,;]|\s외/).map(x => flat(x.replace(/\s*(원저|공저|저|글|지음|편|역|그림|옮김)\s*$/, ''))).filter(x => x.length > 1);
// 0이면 다른 책, 클수록 가까운 책
function score(title, by, b) {
  const x = bare(b.title), t = flat(x), whole = flat(b.title), own = names(b.by), full = flat(title), q0 = flat(bare(title)) || full; if (!t || !q0) return 0;
  let s = 0; for (const q of new Set([full, q0, ...own.flatMap(n => q0.endsWith(n) || q0.startsWith(n) ? [q0.replace(n, '')] : [])])) { if (!q) continue;
    s = Math.max(s, whole === q || t === q && !/\s[:=]\s|:\s/.test(b.title.replace(/[(\[][^)\]]*[)\]]/g, '')) ? 100 : t !== q && t.startsWith(q) && TAIL.test(t.slice(q.length)) || whole.startsWith(q) && TAIL.test(whole.slice(q.length)) ? 80 : t === q ? 70 : q.startsWith(t) && t.length > 1 && TAIL.test(q.slice(t.length)) ? 60 : 0); }
  if (!s) return 0; const last = flat(String(by || '').split(/[,\s]+/).filter(w => w && w !== '외').at(-1)); if (last) s += flat(b.by).includes(last) ? 200 : -50;
  if (JUNK.test(b.title) && !JUNK.test(title)) s -= 45; return Math.max(1, s);
}
// 작가를 알 때는 작가까지 맞는 책을 먼저. 없으면 제목이 같은 책이 한 작가 것뿐일 때만 골라요
function choose(title, by, list) {
  const l = list.map(b => [score(title, by, b), b]).filter(x => x[0]).sort((a, b) => b[0] - a[0]); if (!l.length) return null; const top = l[0];
  if (by && top[0] < 200) { const w = new Set(l.map(x => names(x[1].by)[0])); if (w.size > 1) return null; } return top[1];
}
globalThis.match = { flat, bare, score, choose };
}
