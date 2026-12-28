// 책마다 등장인물 카드. en은 원문(구텐베르크)에 그대로 있는 문장이고 ko는 AI 번역입니다.
globalThis.CAST = {
  '제인 에어': { by: '샬럿 브론테', about: '가난한 가정교사 제인이 비밀 많은 저택에 도착해요.', no: 1260, people: [
    { img: 'jane', name: '제인 에어', role: '가정교사', who: '조용하지만 할 말은 하는 사람. 자기 마음을 속이지 않아요.', en: 'I felt it a misfortune that I was so little, so pale', ko: '내가 이렇게 작고 창백한 것이 불운하게 느껴졌다.' },
    { img: 'rochester', name: '로체스터', role: '손필드 저택의 주인', who: '무뚝뚝하고 속을 알 수 없는 사람이에요.', en: 'He had a dark face, with stern features and a heavy brow', ko: '검은 얼굴에 엄격한 이목구비, 짙은 눈썹이었다.' }] },
  '작은 아씨들': { by: '루이자 메이 올컷', about: '네 자매가 서로 다른 꿈을 품고 자라나요.', no: 514, note: '책의 첫머리에서는 열다섯 살 무렵이에요. 그림은 어른이 된 모습으로 상상했어요.', people: [
    { img: 'jo', name: '조 마치', role: '작가를 꿈꾸는 둘째', who: '솔직하고 성미가 급해요. 글을 쓸 때 가장 행복해요.', en: 'sharp, gray eyes, which appeared to see everything', ko: '모든 것을 꿰뚫어 보는 듯한 날카로운 회색 눈' },
    { img: 'laurie', name: '로리', role: '옆집 이웃', who: '큰 집에서 외롭게 지내다 자매들과 친구가 돼요.', en: 'Curly black hair, brown skin, big black eyes, handsome nose', ko: '곱슬곱슬한 검은 머리, 갈색 피부, 커다란 검은 눈, 잘생긴 코' }] },
  '오만과 편견': { by: '제인 오스틴', about: '첫인상이 나빴던 두 사람이 자꾸 마주쳐요.', no: 1342, people: [
    { img: 'elizabeth', name: '엘리자베스 베넷', role: '베넷가의 둘째', who: '재치 있고 당당해요. 우스운 일을 그냥 지나치지 못해요.', en: 'she had a lively, playful disposition, which delighted in anything ridiculous', ko: '밝고 장난기 많은 성격이라 우스운 일이라면 무엇이든 즐거워했다.' },
    { img: 'darcy', name: '다아시', role: '부유한 신사', who: '키 크고 잘생겼지만 첫 만남부터 거만해 보여요.', en: 'his fine, tall person, handsome features, noble mien', ko: '훤칠한 키, 잘생긴 얼굴, 기품 있는 태도' }] },
  '프랑켄슈타인': { by: '메리 셸리', about: '한 과학자가 만들어서는 안 될 생명을 만들어요.', no: 84, people: [
    { img: 'victor', name: '빅터 프랑켄슈타인', role: '과학자', who: '생명의 비밀에 사로잡혀 잠도 건강도 잊었어요.', en: 'For this I had deprived myself of rest and health.', ko: '이를 위해 나는 휴식도 건강도 포기했다.' },
    { img: 'creature', name: '이름 없는 존재', role: '빅터가 만든 생명', who: '태어나자마자 버림받고 이름조차 얻지 못했어요.', en: 'his hair was of a lustrous black, and flowing', ko: '머리카락은 윤기 나는 검은색으로 길게 흘러내렸다.' }] },
};
// 『폭풍의 언덕』 추가 인물: ch부터 카드가 열려요
globalThis.WH_CAST = {
  lockwood: { name: '록우드', role: '새 세입자', who: '도시에서 온 손님. 우리는 이 사람의 눈으로 이야기에 들어가요.', ch: 1, en: 'I have just returned from a visit to my landlord', ko: '집주인을 만나고 막 돌아온 참이다.' },
  nelly: { name: '넬리', role: '이야기꾼', who: '두 집안을 오래 지켜본 가정부. 옛이야기를 들려줘요.', ch: 4, en: 'Ah, times are greatly changed since then!', ko: '아, 그때와는 세상이 참 많이 달라졌지요!' },
  edgar: { name: '에드거', role: '그레인지의 아들', who: '언덕 아래 저택에서 곱게 자란 사람이에요.', ch: 8, en: 'The long light hair curled slightly on the temples; the eyes were large and serious', ko: '긴 금발이 관자놀이에서 살짝 굽이쳤고, 눈은 크고 진지했다.' },
};
CAST['폭풍의 언덕'] = { by: '에밀리 브론테', about: '황야의 외딴집에 찾아온 손님이 오래된 이름 하나를 발견해요.', people: [
  { img: 'heath', name: '히스클리프', role: '워더링 하이츠의 주인', who: '말수가 적고 쉽게 곁을 내주지 않아요.', ko: '검은 눈이 눈썹 아래로 의심스럽게 물러났다.' },
  { img: 'cathy', name: '캐서린', role: '낡은 책에 남은 이름', who: '일기를 남긴 사람. 이야기의 문을 여는 이름이에요.', ko: '“캐서린 언쇼의 책”' }] };
// 저작권이 남아 있는 책: 본문 문장 없이 책 소개에 나온 나이, 직업, 관계만 쓰고 생김새는 상상합니다
CAST['브람스를 좋아하세요...'] = { by: '프랑수아즈 사강', about: '오랜 연인이 있는 폴에게 젊은 시몽이 다가와 음악회에 가자고 해요.', free: true, people: [
  { img: 'paule', name: '폴', role: '서른아홉 살 실내장식가', who: '오래된 연인에게 익숙해졌지만 자주 혼자 남아요.' },
  { img: 'simon', name: '시몽', role: '스물다섯 살 청년', who: '폴에게 첫눈에 반해 브람스를 좋아하느냐고 물어요.' },
  { img: 'roger', name: '로제', role: '폴의 오랜 연인', who: '구속을 싫어해 마음 내킬 때만 폴을 만나요.' }] };
// 책표지 그림
globalThis.COVER = { '폭풍의 언덕': 'assets/wuthering/ai_moor.jpg', '제인 에어': 'assets/cover/cover_jane.jpg', '작은 아씨들': 'assets/cover/cover_women.jpg', '오만과 편견': 'assets/cover/cover_pride.jpg', '프랑켄슈타인': 'assets/cover/cover_frank.jpg' };
// 그림 만들기: 생김새(원문 묘사를 참고)와 고를 수 있는 그림체. 고른 값만 영어 문구로 바뀌어 전송됩니다.
{
const LOOK = {
  heath: 'close-up of a brooding handsome adult man aged 28, short black hair, dark brown eyes',
  cathy: 'close-up of a lively adult woman aged 24, long wavy brown hair, brown eyes',
  paule: 'close-up of an elegant adult woman aged 39, shoulder length dark brown hair, brown eyes, calm wistful face',
  simon: 'close-up of a handsome adult man aged 25, dark brown hair, brown eyes, bright gentle smile',
  roger: 'close-up of a handsome adult man aged 42, short dark brown hair, dark brown eyes, light stubble, confident faint smile',
  jane: 'close-up of a serious adult woman aged 26 with green eyes, plain brown hair in a low bun, buttoned high collar plain grey dress',
  rochester: 'close-up of a brooding handsome man aged 35, messy short black hair, thick eyebrows, dark eyes, black coat and cravat',
  jo: 'close-up of a confident adult woman aged 26 with grey eyes, long loose chestnut hair, buttoned high collar burgundy dress',
  laurie: 'close-up of a smiling handsome adult man aged 26, curly black hair, brown skin, big black eyes, navy coat and scarf',
  elizabeth: 'close-up of a smiling adult woman aged 26 with bright dark eyes, brown updo with loose curls, green shawl over high neck ivory dress',
  darcy: 'close-up of a proud cold handsome adult man aged 26, dark brown tousled hair, black tailcoat, high white cravat',
  victor: 'close-up of a tired handsome adult man aged 26, messy light brown hair, blue eyes, white shirt and dark waistcoat',
  creature: 'close-up of a sad pale adult man aged 26, long flowing black hair, pale yellow eyes, stitched scar on cheek, black lips, dark cloak',
};
const OPT = {
  style: ['그림체', {
    webtoon: ['한국 웹툰', 'Korean webtoon style, full color, clean line art, soft cel shading', 'korean-style', 'slim face, almond eyes with long lashes, high narrow nose, soft coral lips, loose layered hair with thin flyaway strands, sleek modern black outfit, head tilted, relaxed gaze at viewer'],
    manga: ['일본 만화(흑백)', 'Japanese manga style, black and white, screentone shading', '', 'sharp narrow eyes, pointed nose, thin mouth, spiky messy hair, dark high collar coat, looking back over the shoulder, hair and coat blowing in strong wind, dynamic angle'],
    anime: ['일본 애니', 'Japanese TV anime style, anime screencap, clean sharp lineart, cel shading, clear bright colors', '', 'very large round sparkling eyes, detailed shining iris with big highlights, thick long eyelashes, tiny nose, small soft smile, fluffy airy hair with fine strands, simple shirt and soft cardigan, head slightly tilted, looking at viewer'],
    photo: ['실사', 'photorealistic, realistic photo, natural lighting, detailed skin texture', '', 'natural eyes, realistic nose and lips, neatly combed hair, simple period clothes, sitting by a window, body turned sideways, looking at viewer'],
    semi: ['반실사', 'semi-realistic digital illustration, detailed face, painterly shading', '', 'deep set eyes, softly painted nose and full lips, wavy tousled hair, white shirt and dark coat, profile view, looking down at an open book'],
    film3d: ['3D 애니메이션', '3D animated movie style, soft lighting, rounded features', '', 'very big round eyes, small round nose, friendly smile, chunky swept hair, cozy knit sweater, full upper body, hugging a big book, cheerful lean'] }],
};
const DRAWN = {'heath':['webtoon','manga','anime','photo','semi','film3d'],'cathy':['manga','anime','photo','semi','film3d'],'paule':['manga','anime','photo','semi','film3d'],'simon':['webtoon','manga','anime','photo','semi','film3d'],'roger':['webtoon','manga','anime','photo','semi'],'lockwood':['semi']}; // 미리 만들어 둔 그림
const READY = Object.fromEntries(Object.entries(DRAWN).map(([k, l]) => [k, Object.fromEntries(l.map(x => [x, [`assets/cast/${x}_${k}.jpg`]]))]));
const KEEP = 'same person, same hair color, same eye color, same age'; // 머리색·눈색·나이대는 그대로, 눈·코·입 표현과 머리 모양, 옷은 그림체마다 다릅니다
globalThis.art = {
  OPT, LOOK,
  has: src => !src?.startsWith('assets/cast/') || Object.values(READY).some(v => Object.values(v).flat().includes(src)),
  canDraw: ['file:', 'http:'].includes(globalThis.location?.protocol) || !!globalThis.location?.hostname?.endsWith('.vercel.app'),
  ready: (id, o) => READY[id]?.[o.style] || [],
  local: ['127.0.0.1', 'localhost'].includes(globalThis.location?.hostname), // server.mjs로 열었을 때
  prompt: (id, o) => art.say(LOOK[id], o),
  // 고른 그림체 문구가 맨 앞, 그다음 인물, 그다음 그림체마다 다른 눈·코·입과 머리 모양, 옷, 포즈
  // 얼굴만 크게 나오지 않게 언제나 허리 위까지
  // 글로 적은 묘사(portrait of)는 그림체가 머리, 옷, 표정을 바꾸지 못하게 그리는 방식만 붙입니다
  say: (look, o) => /^portrait of/i.test(look) ? `${OPT.style[1][o.style][1]}. ${look.replace(/^portrait/i, 'Waist-up portrait').replace(/[.\s]+$/, '')}. One character, upper body with shoulders and arms visible, space above the head, fully clothed in a modest outfit, no text. ${OPT.style[1][o.style][1].split(',')[0]}` : [OPT.style[1][o.style][1], look.replace(/^close-up of/i, 'waist-up medium shot of'), 'upper body with shoulders, chest and arms visible, small head in frame, space above the head, modest long sleeved clothes', KEEP, OPT.style[1][o.style][3]].filter(Boolean).join(', '),
  drawUrl: (id, o, seed) => art.local ? '/draw?' + new URLSearchParams({ who: id, style: o.style, seed }) : art.url(id, o, seed),
  sayUrl: (look, o, seed) => art.local ? '/draw?' + new URLSearchParams({ look, style: o.style, seed }) : art.free(look, o, seed),
  // 묘사를 잘 따르는 순서로 부탁합니다: 내 서버의 열쇠 → Hugging Face의 FLUX 공개 데모(하루 몇 장) → Pollinations(가벼운 모델)
  flux: async (prompt, seed, w = 832, h = 1088) => {
    const S = 'https://black-forest-labs-flux-1-schnell.hf.space/gradio_api/call/infer', sig = () => AbortSignal.timeout(45000);
    const r = await fetch(S, { method: 'POST', signal: sig(), headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: [prompt, seed, false, w, h, 4] }) }); if (!r.ok) throw Error('데모 ' + r.status);
    const t = await (await fetch(S + '/' + (await r.json()).event_id, { signal: sig() })).text(), url = t.match(/"url": ?"(https:\/\/black-forest-labs-flux-1-schnell\.hf\.space\/[^"]+)"/)?.[1]; if (!url) throw Error(/quota/i.test(t) ? '몫 끝' : '데모 실패');
    const b = await fetch(url, { signal: sig() }); if (!b.ok) throw Error('그림 ' + b.status); return b.blob();
  },
  url: (id, o, seed) => art.free(LOOK[id], o, seed),
  free: (look, o, seed) => `https://image.pollinations.ai/prompt/${encodeURIComponent(art.say(look, o))}?width=832&height=1088&seed=${seed}&model=flux`,
};
}
