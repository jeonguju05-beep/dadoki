# 다독이 (시연판)

스스로 생각하는 독서를 돕는 AI 독서 에이전트입니다. 막히는 말은 바로 풀어주고, 헷갈리는 장면은 그려서 보여주고, 다 읽은 뒤에는 질문을 건네며 함께 이야기합니다.

- 웹사이트: https://dadoki-ashen.vercel.app
- 발표자료: https://dadoki-ashen.vercel.app/deck
- 모바일 앱: `android/` 폴더를 Android Studio로 엽니다.

| 폴더 | 내용 |
| --- | --- |
| `frontend/index.html` | 다독이 웹사이트. `node tools/make-web.mjs`가 만듭니다 |
| `frontend/deck.html` | 발표자료 |
| `api/`, `lib/` | 책 검색 API(`/api/book`)와 MCP 서버(`/api/mcp`) |
| `android/` | 안드로이드 앱. 웹사이트를 열고, 인터넷이 없으면 앱에 담은 화면을 엽니다 |

`frontend`를 고친 뒤에는 `node tools/make-web.mjs`를 실행하세요. 제출용 폴더 `submit/dadoki-web`과 안드로이드 앱에 담는 화면도 함께 새로 만듭니다. GitHub에서 받은 직후에도 한 번 실행해야 안드로이드 앱에 오프라인 화면이 들어갑니다.

**책 정보와 표지:** `YES24_API_KEY`(developers.yes24.com)나 `KAKAO_REST_API_KEY`(developers.kakao.com)를 Vercel 환경 변수나 `.env`에 적으면 책 검색 API와 MCP 서버가 책 정보와 표지를 가져옵니다. 키가 없으면 위키데이터 책 목록 4,154권과, Open Library에서 확인한 실제 표지 21권을 씁니다. 둘 다 실제 키로 확인했습니다. YES24에 책 소개가 없으면 다음 책의 소개로 채우고 출처를 함께 보여줍니다.

**읽은 책으로 추천:** 서점의 "함께 산 책"과 "함께 담은 책"은 Claude 웹 검색으로 출처를 확인해 찾습니다. `LIBRARY_API_KEY`(도서관 정보나루)를 적으면 전국 도서관에서 최근 36개월 동안 함께 빌린 책도 가져옵니다. 도서관 자료는 아직 실제 키로 확인하지 못했습니다. 둘 다 없으면 분위기가 닮은 책을 고르고, 그렇게 골랐다고 밝힙니다.

**베스트셀러:** 메인 화면 맨 아래에 YES24 종합 순위(`/api/book?best=1`)를 보여줍니다. 수험서, 어린이책, 만화는 빼고 순위 숫자는 그대로 씁니다. YES24 키가 없으면 나오지 않습니다.

**Claude 대화:** `ANTHROPIC_API_KEY`(platform.claude.com)를 Vercel 환경 변수나 `.env`에 적으면 웹사이트와 앱에서도 `/api/claude`를 거쳐 Claude(claude-opus-5-6)가 답합니다. 키가 없으면 미리 준비한 답으로 동작합니다. 쓴 만큼 요금이 나오니 Claude Console에서 월 사용 한도를 꼭 정하세요. 처음 받은 뒤에는 `npm install`을 한 번 실행하세요.

**여는 방법에 따라 다른 점:** claude.ai 링크에서는 여는 사람의 Claude 계정으로 답하고, 웹사이트와 앱은 위의 API 키로 답합니다. `node server.mjs`로 열면 http://127.0.0.1:4180 에서 `.env`에 적은 그림 API(Gemini, GPT, Civitai, PixAI, fal.ai)로 인물을 그리고, 키가 없으면 무료 Pollinations로 그립니다. 인물은 **등장인물 구현하기**를 눌렀을 때만 그립니다.

그림체 학습: `design/style/`에 권리가 있는 그림을 10장 이상 넣고 `node tools/train-style.mjs`로 비용을 확인한 뒤, `--yes`를 붙여 실행합니다(1,000단계 약 $4.30). **실제 키로는 아직 시험하지 않았습니다.** 3D 다독이는 `design/blender/dadok.py`, 방은 `design/blender/rooms.py`를 블렌더 4.5로 렌더링한 그림입니다.

발표 대본은 `docs/발표대본_3분30초.txt`에 있습니다.

- **실제로 동작:** 다독이 시작 대화(좋아하는 책, 독서 스타일, 읽었던 책 묻기), 취향에 맞춘 책 추천과 내가 쓴 생각 모으기, 방 안 장면(가구와 동작은 본문, 자리는 상상), 이동 지도(거리는 본문, 방향과 길 모양은 상상), 타이머, 원문 검색, 읽은 장 제한, 스포일러 검사, 책장과 독후감 저장(이 브라우저에만)
- **링크로 열면 Claude가 하는 것:** 책 정보와 요즘 소식 웹 검색(출처 표시), 다독이의 생각 질문, 답변, 스포일러 재검사, 독후감 질문 3개, 토론에서 독자가 한 말로 독후감 초안 쓰기, 등장인물의 목소리로 대화하기
- **오프라인에서 미리 준비한 것:** 다독이 질문, 답변 문장, 독후감 질문
- **모든 책에서 되는 것:** 읽으며 만난 장소를 적으면 이야기 지도가 되고, 장소마다 시간, 날씨, 그림체를 골라 배경을 그림(자리와 거리는 상상). Claude가 연결되면 장소도 찾아줌(실제 Claude로는 아직 시험하지 않음)
- **아직 없는 것:** 『폭풍의 언덕』 외 책의 원문 검색과 방 안 동작 장면, 독립 서버용 LLM 연결, 서버와 데이터베이스

시험: `node --test tests/agent.test.mjs tests/server.test.mjs`

원문은 [프로젝트 구텐베르크 768번](https://www.gutenberg.org/ebooks/768)입니다. 구텐베르크 이용 조건은 `data/books/wuthering.txt` 안에 있습니다. 화면용 파일은 `node tools/build-book.mjs`로 다시 만듭니다.

인물, 풍경, 발표에 오려 붙인 그림은 [Pollinations.ai](https://pollinations.ai)와 [AI Horde](https://aihorde.net)로, 폴·시몽·로제의 실사 그림은 ChatGPT로 만들었습니다. 다독이는 받은 캐릭터 시트에서 잘라 썼습니다. 직접 만든 그림을 `frontend/assets/wuthering/`에 정해진 이름(`heathcliff_timer.png` 등)으로 넣으면 그 그림이 먼저 나옵니다.
