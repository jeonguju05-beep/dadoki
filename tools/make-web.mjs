// 웹사이트 첫 화면(index.html)을 만들고, 제출용 폴더와 안드로이드 앱에 담습니다
// 실행: node tools/make-web.mjs
import { readFileSync as read, writeFileSync as write, cpSync, mkdirSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
const root = new URL('../', import.meta.url), at = p => new URL(p, root), html = read(at('frontend/deck.html'), 'utf8');
const fonts = html.match(/<link rel="stylesheet" href="https:[^>]*>/)?.[0], scripts = ['book', 'agent', 'match', 'find', 'cast', 'map', 'room', 'live', 'talk', 'dadok', 'deep', 'make', 'scan', 'persona', 'places', 'log', 'wiki', 'hall', 'app'].map(s => `<script src="${s}.js"></script>`);
if (!fonts) throw Error('deck.html에서 필요한 부분을 찾지 못했어요');
const page = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>다독이</title>
<meta name="claude:search" content="다독이. 읽고 있는 책을 찾고, 모르는 말을 묻고, 등장인물을 그림으로 만나 대화하고, 다 읽은 뒤 토론하며 독후감을 쓰는 AI 독서 에이전트 웹사이트입니다. 취향에 맞는 책과 신작도 권합니다.">
<meta name="description" content="스스로 생각하는 독서를 돕는 AI 독서 에이전트, 다독이">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="assets/hotel/owl.webp">
${fonts}
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="web.css">
<link rel="stylesheet" href="hotel.css">
<meta name="theme-color" content="#fffdfa">
</head>
<body class="web">
<!-- tools/make-web.mjs가 만든 파일입니다 -->
<header id="sitenav"><button type="button" class="logo" data-nav="home"><img src="assets/hotel/owl.webp" alt="">다독이</button><nav aria-label="메뉴"><button type="button" data-nav="home">책 찾기</button><button type="button" data-nav="dadok">독서중</button><button type="button" data-nav="talk">독서토론</button><button type="button" data-nav="pick">책 추천</button><button type="button" data-nav="shelf">내 책장</button></nav></header>
<div class="site"><main id="phone" class="phone"></main><div class="rail"><aside id="side" aria-label="지금 보는 책"></aside><aside class="log" aria-live="polite"><h2>다독이가 하는 일</h2><div id="log"></div></aside></div></div>
<div hidden><div id="device"></div><ol id="flow"></ol><button id="skip"></button><button id="reset"></button><div id="home"></div><p id="date"></p><button id="launch"></button><button id="back"></button><button id="homekey"></button></div>
${scripts.join('\n')}
</body>
</html>
`;
// 내용이 바뀐 파일은 주소도 바뀌게 해서, 옛 파일과 새 파일이 섞이지 않아요
const stamped = page.replace(/(href|src)="([\w-]+\.(?:css|js))"/g, (_, k, f) => `${k}="${f}?v=${createHash('sha1').update(read(at('frontend/' + f), 'utf8').replace(/\r/g, '')).digest('hex').slice(0, 8)}"`);
write(at('frontend/index.html'), stamped);
const files = ['index.html', 'style.css', 'web.css', 'hotel.css', 'books.js', ...scripts.map(s => s.match(/src="([^"]+)/)[1]), ...['art', 'cast', 'cover', 'wuthering', 'dadok.jpg', 'dadok3d', 'hotel', 'room'].map(a => 'assets/' + a)];
for (const dir of ['submit/dadoki-web/', 'android/app/src/main/assets/www/']) { const out = at(dir); rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true }); for (const f of files) cpSync(at('frontend/' + f), new URL(f, out), { recursive: true }); }
write(at('submit/dadoki-web/읽어주세요.txt'), `다독이: 스스로 생각하는 독서를 돕는 AI 독서 에이전트

여는 방법
- index.html을 더블클릭하면 브라우저에서 열립니다. 설치는 필요 없습니다.
- 이 방법으로 열면 챗봇은 미리 준비한 답으로 동작합니다. Claude가 직접 답하는 버전은 claude.ai 링크로 엽니다.

주요 파일
- app.js: 화면과 동작 / agent.js: 질문 분류, 원문 검색, 스포일러 제한
- live.js, talk.js, dadok.js, deep.js: Claude 연결과 대화, 책 추천, 토론
- find.js, books.js: 책 정보 찾기와 추천 / persona.js: 등장인물과 대화
- wiki.js: 모르는 말 찾기
- cast.js, make.js: 등장인물 그림 / scan.js: 책 사진에서 글자 읽기 / map.js, room.js: 지도와 방
- book.js: 『폭풍의 언덕』 원문(프로젝트 구텐베르크 768번)
`);
