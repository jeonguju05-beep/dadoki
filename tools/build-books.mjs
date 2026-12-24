// 책 목록 만들기: 위키데이터(CC0)에서 한국어 위키백과 문서와 작가가 있는 책의 제목, 작가, 종류, 발표 연도를 모읍니다
// 실행: node tools/build-books.mjs  → frontend/books.js
import { writeFileSync } from 'node:fs';
const ask = async q => { for (let n = 0; ; n++) try { const r = await fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), { headers: { 'user-agent': 'reading-app-demo/1.0' }, signal: AbortSignal.timeout(65000) }); if (!r.ok) throw Error(r.status); return (await r.json()).results.bindings; } catch (e) { console.log('다시', e.message); if (n > 1) throw e; await new Promise(r => setTimeout(r, 5000)); } };
const B = '?a schema:about ?i; schema:isPartOf <https://ko.wikipedia.org/>; schema:name ?t. ?i wdt:P50 ?w.';
const rows = await ask(`SELECT ?t (GROUP_CONCAT(DISTINCT ?n;separator=", ") AS ?by) (GROUP_CONCAT(DISTINCT ?ty;separator="|") AS ?k) WHERE { ${B} ?w rdfs:label ?n. FILTER(LANG(?n)="ko") OPTIONAL{ ?i wdt:P31 ?p. ?p rdfs:label ?ty. FILTER(LANG(?ty)="ko") } } GROUP BY ?t`);
const year = {}; try { for (const x of await ask(`SELECT ?t (MIN(?d) AS ?y) WHERE { ${B} ?i wdt:P577 ?d } GROUP BY ?t`)) year[x.t.value] = parseInt(x.y.value); } catch { console.log('연도 없이 만들어요'); }
const BAD = /만화|애니|논문|영화|드라마|게임|노래|웹툰|학술|신문|잡지|악보|음반|음악|망가|만화가|방송|연재|에피소드|기사|연설|법|조약|선언|성경|웹사이트|그림|회화|오페라|발레|등장인물|시리즈/, NAME = /만화|애니|영화|드라마|웹툰|게임|음반|노래|뮤지컬/;
const KIND = [[/희곡|연극|비극/, '희곡'], [/단편/, '단편소설'], [/동화|아동|그림책/, '동화'], [/시집|시$|서사시|소네트/, '시'], [/소설|노벨/, '소설']];
const out = []; for (const x of rows) { const t = x.t.value, k = x.k?.value || ''; if (BAD.test(k) || NAME.test(t) || /^(위키|틀|분류):/.test(t) || !/[가-힣0-9]/.test(t)) continue; const name = t.replace(/ \([^)]*\)$/, ''); out.push([name, x.by.value.split(', ').slice(0, 3).join(', '), KIND.find(([re]) => k.split('|').some(z => re.test(z)))?.[1] || (/소설\)$/.test(t) ? '소설' : ''), year[t] || 0, ...(t === name ? [] : [t])]); }
out.sort((a, b) => a[0].localeCompare(b[0], 'ko'));
writeFileSync(new URL('../frontend/books.js', import.meta.url), `// 책 ${out.length}권. 출처: Wikidata(CC0). [제목, 작가, 종류, 발표 연도, 위키백과 문서 이름(제목과 다를 때)]\nglobalThis.BOOKS = [\n${out.map(x => JSON.stringify(x)).join(',\n')}\n];\n`);
console.log('넣은 책', out.length, '연도', Object.keys(year).length); const c = {}; for (const x of rows) for (const k of (x.k?.value || '-').split('|')) c[k] = (c[k] || 0) + 1; console.log(Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 60).map(x => x.join(' ')).join(', '));
