# 다독이 (시연판)

스스로 생각하는 독서를 돕는 AI 독서 에이전트입니다. 막히는 말은 바로 풀어주고, 헷갈리는 장면은 그려서 보여주고, 다 읽은 뒤에는 질문을 건네며 함께 이야기합니다.

- 발표자료(앱 포함): https://dadoki-ashen.vercel.app
- 앱만: https://dadoki-ashen.vercel.app/app

앱 화면은 `frontend/app.html`입니다. `node tools/make-app.mjs`가 `index.html`의 시연 장에서 만들고, 제출용 폴더 `submit/dadoki-app`도 함께 만듭니다.

세 가지로 열 수 있습니다.

1. **claude.ai 링크(챗봇):** Claude가 원문 검색 도구를 직접 써서 답합니다. claude.ai 로그인이 필요하고, 첫 질문 때 사용을 허용해야 합니다. API 키는 필요 없습니다.
2. **`frontend/index.html` 더블클릭(오프라인 대비책):** 인터넷 없이 미리 준비한 답으로 동작합니다.
3. **`node server.mjs`(그림 API 연결):** 이 컴퓨터에서 http://127.0.0.1:4180 으로 열립니다. `.env`에 Gemini(`GEMINI_API_KEY`), GPT(`OPENAI_API_KEY`), Civitai, PixAI, fal.ai 키 중 하나를 적으면 그 서비스로 인물을 그리고(여러 개면 이 순서로 하나만), 키가 없으면 무료 Pollinations로 그립니다. 하루 30장까지만 그립니다. `YES24_API_KEY`(무료, developers.yes24.com)를 적으면 책표지를 YES24에서 가져오고 상품 링크를 함께 보여줍니다. 이것도 실제 키로는 시험하지 않았습니다.

그림체 학습: `design/style/`에 권리가 있는 그림을 10장 이상 넣고 `node tools/train-style.mjs`로 비용을 확인한 뒤, `--yes`를 붙여 실행합니다(1,000단계 약 $4.30). **실제 키로는 아직 시험하지 않았습니다.** 방은 `design/blender/rooms.py`를 블렌더 4.5로 렌더링한 그림입니다.

 발표 순서는 `docs/시연대본_5분.md`에 있습니다.

- **실제로 동작:** 다독이 시작 대화(좋아하는 책, 독서 스타일, 읽었던 책 묻기), 취향에 맞춘 책 추천과 내가 쓴 생각 모으기, 방 안 장면(가구와 동작은 본문, 자리는 상상), 이동 지도(거리는 본문, 방향과 길 모양은 상상), 타이머, 원문 검색, 읽은 장 제한, 스포일러 검사, 책장과 독후감 저장(이 브라우저에만)
- **링크로 열면 Claude가 하는 것:** 책 정보와 요즘 소식 웹 검색(출처 표시), 다독이의 생각 질문, 답변, 스포일러 재검사, 독후감 질문 3개, 토론에서 독자가 한 말로 독후감 초안 쓰기
- **오프라인에서 미리 준비한 것:** 다독이 질문, 답변 문장, 독후감 질문
- **아직 없는 것:** 『폭풍의 언덕』 외 네 권의 원문 검색과 지도, 장면(인물 그리기와 토론은 됨), 장면 자동 생성, 독립 서버용 LLM 연결(OpenAI 등), 서버와 데이터베이스

시험: `node --test tests/agent.test.mjs tests/server.test.mjs`

원문은 [프로젝트 구텐베르크 768번](https://www.gutenberg.org/ebooks/768)입니다. 구텐베르크 이용 조건은 `data/books/wuthering.txt` 안에 있습니다. 화면용 파일은 `node tools/build-book.mjs`로 다시 만듭니다.

인물, 풍경, 발표에 오려 붙인 그림은 [Pollinations.ai](https://pollinations.ai)와 [AI Horde](https://aihorde.net)로, 폴·시몽·로제의 실사 그림은 ChatGPT로 만들었습니다. 다독이는 받은 캐릭터 시트에서 잘라 썼습니다. 직접 만든 그림을 `frontend/assets/wuthering/`에 정해진 이름(`heathcliff_timer.png` 등)으로 넣으면 그 그림이 먼저 나옵니다.
