// 발표자료(index.html)의 시연 장에서 앱만 꺼내 app.html과 제출용 폴더(submit/dadoki-app)를 만듭니다
// 실행: node tools/make-app.mjs
import { readFileSync as read, writeFileSync as write, cpSync, mkdirSync, rmSync } from 'node:fs';
const root = new URL('../', import.meta.url), at = p => new URL(p, root), html = read(at('frontend/index.html'), 'utf8');
const device = html.match(/<div class="slot">[\s\S]*?(?=\s*<aside class="log")/)?.[0], fonts = html.match(/<link rel="stylesheet" href="https:[^>]*>/)?.[0], scripts = html.match(/<script src="(?!deck)[^>]*><\/script>/g);
if (!device || !fonts || !scripts) throw Error('index.html에서 앱 부분을 찾지 못했어요');
write(at('frontend/app.html'), `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>다독이</title>
<meta name="claude:search" content="다독이 앱. 책을 읽다가 모르는 말을 묻고, 등장인물과 장면을 그림으로 보고, 다 읽은 뒤 질문을 받으며 토론하는 AI 독서 에이전트입니다.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="assets/dadok.jpg">
${fonts}
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="deck.css">
<link rel="stylesheet" href="app.css">
</head>
<body class="solo">
<!-- tools/make-app.mjs가 index.html의 시연 장에서 만든 파일입니다 -->
<main class="s demo" id="demo">
  <div class="stage">
  <aside class="intro"><h1>다독이</h1><p>스스로 생각하는 독서를 돕는<br>AI 독서 에이전트</p><ol id="flow"></ol>
    <div class="tools"><button id="skip" type="button">남은 시간 5초로</button><button id="reset" type="button">처음부터 다시</button></div></aside>
  ${device}
  <aside class="log" aria-live="polite"><h3>에이전트가 하는 일</h3><div id="log"></div></aside>
  </div>
</main>
${scripts.join('\n')}
</body>
</html>
`);
const out = at('submit/dadoki-app/'); rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
for (const f of ['style.css', 'deck.css', 'app.css', ...scripts.map(s => s.match(/src="([^"]+)/)[1]), ...['art', 'cast', 'cover', 'wuthering', 'dadok.jpg'].map(a => 'assets/' + a)]) cpSync(at('frontend/' + f), new URL(f, out), { recursive: true });
cpSync(at('frontend/app.html'), new URL('index.html', out));
write(new URL('읽어주세요.txt', out), `다독이: 스스로 생각하는 독서를 돕는 AI 독서 에이전트

여는 방법
- index.html을 더블클릭하면 브라우저에서 열립니다. 설치는 필요 없습니다.
- 이 방법으로 열면 챗봇은 미리 준비한 답으로 동작합니다. Claude가 직접 답하는 버전은 claude.ai 링크로 엽니다.

주요 파일
- app.js: 화면과 동작 / agent.js: 질문 분류, 원문 검색, 스포일러 제한
- live.js, talk.js, dadok.js, deep.js: Claude 연결과 대화, 책 추천, 토론
- cast.js, make.js: 등장인물 그림 / map.js, room.js: 지도와 방
- book.js: 『폭풍의 언덕』 원문(프로젝트 구텐베르크 768번)
`);
