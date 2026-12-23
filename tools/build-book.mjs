// 원문을 장과 문단으로 나눠 frontend/book.js를 만듭니다. 실행: node tools/build-book.mjs
import fs from 'node:fs';
const root = new URL('../', import.meta.url);
const raw = fs.readFileSync(new URL('data/books/wuthering.txt', root), 'utf8').replace(/\r/g, '');
const body = raw.split(/\*\*\* START OF.*\*\*\*/)[1].split(/\*\*\* END OF/)[0];
const chapters = body.split(/^CHAPTER [IVXL]+\s*$/m).slice(1);
if (chapters.length !== 34) throw new Error(`34개 장이어야 하는데 ${chapters.length}개입니다.`);
const rows = [];
chapters.forEach((text, i) => {
  text.split(/\n\s*\n/).map(p => p.replace(/\s+/g, ' ').replace(/_/g, '').trim()).filter(Boolean)
    .forEach((p, n) => rows.push([i + 1, n + 1, p]));
});
fs.writeFileSync(new URL('frontend/book.js', root),
  '// 에밀리 브론테, Wuthering Heights 원문. [장, 문단, 본문]. tools/build-book.mjs가 만든 파일입니다.\n' +
  'globalThis.BOOK = [\n' + rows.map(r => JSON.stringify(r)).join(',\n') + '\n];\n');
console.log(`34개 장, ${rows.length}개 문단`);
