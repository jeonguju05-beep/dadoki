// 읽다가 모르는 말 찾기: 위키백과의 첫 설명을 출처와 함께 보여줍니다. 지금 읽는 책의 줄거리가 담긴 문서는 가립니다
{
const flat = s => String(s || '').replace(/[\s()\[\]《》〈〉『』「」·.,…!?~'"“”-]/g, '').toLowerCase();
// "소작농이 뭐야?" → "소작농"
const term = q => { let t = String(q || '').replace(/[?？!.…"“”'‘’『』]/g, ' ').replace(/\s+/g, ' ').trim(); const cut = /\s*(이라는|라는|이란|란)?\s*(말|단어|게|건|것|거)?\s*(이|은|는|가|을|를)?\s*(무슨 뜻|무슨 말|뜻|의미|뭔가요|뭔데|뭔지|뭐야|뭐예요|뭐에요|뭐지|뭐|무엇|누구|언제|어디|어떤|알려|설명|궁금|찾아).*$/; const c = t.replace(cut, '').trim(); if (c.length > 1) t = c; return t.replace(/^(이|그|저) /, '').slice(0, 40); };
// 생각을 나눠볼 물음은 사전이 아니라 다독이에게
const think = q => /왜 |왜$|어떻게 생각|했을까|일까|이유|의도|상징|느낌|의미는|옳|맞는 걸까/.test(q);
const josaOff = t => t.replace(/(이|가|은|는|을|를|의|에서|에게|에|과|와|으로|로)$/, '');
async function ask(t) {
  const r = await fetch('https://ko.wikipedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', origin: '*', generator: 'search', gsrsearch: t, gsrlimit: 5, prop: 'extracts|info', exintro: 1, explaintext: 1, exsentences: 3, exlimit: 5, inprop: 'url', redirects: 1 }), { signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw Error('위키 ' + r.status); return Object.values((await r.json()).query?.pages || {}).sort((a, b) => a.index - b.index);
}
const pickOut = (pages, t, book) => { const k = flat(t), b = flat(String(book || '').replace(/\(.*?\)/g, '')); let hid = false;
  const l = pages.filter(p => { const x = (p.extract || '').trim(), all = flat(p.title + x); if (!x || !all.includes(k)) return false; if (b.length > 1 && all.includes(b) && k !== b) { hid = true; return false; } if (b && k === b) { hid = true; return false; } return true; })
    .sort((x, y) => (flat(y.title) === k) - (flat(x.title) === k) || flat(y.title).startsWith(k) - flat(x.title).startsWith(k));
  return { hid, list: l.slice(0, 3).map(p => ({ title: p.title, text: p.extract.replace(/\s*\n\s*/g, ' ').replace(/\s*\((?=[^)]*(어:|표기:|영어|독일어|프랑스어|한자|산스크리트어|러시아어|일본어|[一-龥]))[^)]*\)/g, '').trim().slice(0, 320), url: p.fullurl })) }; };
async function find(q, book) { const t = term(q); if (!t) return { t, list: [] }; let r = pickOut(await ask(t), t, book); const s = josaOff(t); if (!r.list.length && !r.hid && s.length > 1 && s !== t) { r = pickOut(await ask(s), s, book); if (r.list.length) return { t: s, ...r }; } return { t, ...r }; }
globalThis.wiki = { term, think, pickOut, find, more: t => 'https://ko.dict.naver.com/#/search?query=' + encodeURIComponent(t) };
}
