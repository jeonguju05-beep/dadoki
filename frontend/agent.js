// 시연용 에이전트. 본문 검색, 읽은 위치 제한, 스포일러 검사는 실제로 실행하고
// 답변 문장은 LLM 대신 미리 준비한 것을 씁니다.
{
const STOP = new Set('the a an and or of to in on at is it i my that this with for was be as his her he she not'.split(' '));
const words = s => s.toLowerCase().match(/[a-z]+/g) || [];

// 뒤 장은 점수를 매기기 전에 제외합니다.
function searchBook(query, chapter, limit = 3) {
  const open = BOOK.filter(([c]) => c <= chapter);
  const terms = [...new Set(words(query))].filter(w => !STOP.has(w));
  const bags = open.map(row => new Set(words(row[2])));
  const weight = terms.map(t => Math.log(1 + open.length / (1 + bags.filter(b => b.has(t)).length)));
  const hits = open.map((row, i) => ({ ch: row[0], para: row[1], text: row[2],
      score: terms.reduce((sum, t, k) => sum + (bags[i].has(t) ? weight[k] : 0), 0) }))
    .filter(h => h.score > 0).sort((a, b) => b.score - a.score).slice(0, limit);
  return { hits, searched: open.length, excluded: BOOK.length - open.length };
}

// 답변에 아직 나오지 않은 이름이나 사건이 섞였는지 보는 목록: [말, 공개되는 장]
const REVEAL = [['헤어턴', 1], ['며느리', 2], ['캐서린', 3], ['힌들리', 3], ['프랜시스', 3], ['넬리', 4], ['리버풀', 4],
  ['에드거', 6], ['이사벨라', 6], ['결혼', 9]];
const leaks = (text, ch) => REVEAL.filter(([w, c]) => c > ch && text.includes(w));

const QA = [
  { id: 'marry', re: /결혼|부부|사귀|이루어/, type: '흐름', q: 'Edgar Linton infatuated happiest man alive Gimmerton Chapel', needs: 9, v: [
    { ch: 9, a: '캐서린은 히스클리프가 아니라 에드거 린턴과 결혼해요. 넬리가 기머턴 예배당에서 있었던 일을 짧게 들려줘요.',
      en: 'believed himself the happiest man alive on the day he led her to Gimmerton Chapel', ko: '그녀를 기머턴 예배당으로 이끌던 날, 그는 자신이 세상에서 가장 행복한 남자라고 믿었다.' }],
    note: '두 사람의 선택을 보며 어떤 마음이 들었나요? 나라면 무엇을 먼저 생각했을까요?' },
  { id: 'moor', re: /황야|무어|moor/i, type: '배경', q: 'familiar with these moors miss their road evenings', v: [
    { ch: 2, a: '나무가 거의 없고 거친 풀과 히스꽃이 덮인, 바람 센 언덕 땅이에요. 길이 잘 보이지 않아서 익숙한 사람도 헤매곤 해요. 록우드가 눈보라에 갇힌 것도 그래서예요.',
      en: 'People familiar with these moors often miss their road on such evenings', ko: '이 황야를 잘 아는 사람들도 이런 저녁에는 길을 잃곤 하오.' },
    ], base: '나무가 거의 없고 거친 풀과 히스꽃이 덮인, 바람 센 언덕 땅이에요. 영국 북부 요크셔에서 볼 수 있는 풍경이에요.',
    note: '황야를 물어보셨죠? 사람이 쉽게 길을 잃는 이 땅은 인물들의 성격과 어떤 점이 닮았나요?' },
  { id: 'word', re: /워더링|폭풍의 언덕.*(뜻|뭐|무슨)|제목/, type: '낱말', q: 'Wuthering significant provincial adjective atmospheric tumult stormy weather', v: [
    { ch: 1, a: '‘워더링’은 비바람이 거세게 몰아치는 모습을 나타내는 그 지방 말이에요. 언덕 위 집이 폭풍을 그대로 맞는 자리에 있어서 붙은 이름이에요.',
      en: '“Wuthering” being a significant provincial adjective, descriptive of the atmospheric tumult to which its station is exposed in stormy weather.', ko: '‘워더링’은 의미심장한 지방 말로, 폭풍이 불 때 그 집이 고스란히 겪는 거친 날씨를 나타낸다.' }],
    note: '집 이름의 뜻을 물어보셨죠? 폭풍을 맞는 집이라는 이름이 그 안에 사는 사람들과 어떻게 어울리나요?' },
  { id: 'ghost', re: /유령|귀신|창문|창밖|꿈/, type: '흐름', q: 'fingers closed little ice-cold hand nightmare', v: [
    { ch: 3, a: '책은 분명하게 말해주지 않아요. 록우드는 악몽이라고 여기지만, 손이 닿는 느낌은 아주 생생하게 적혀 있어요. 꿈인지 아닌지 헷갈리게 두는 장면이에요.',
      en: 'my fingers closed on the fingers of a little, ice-cold hand!', ko: '내 손가락이 작고 얼음처럼 차가운 손을 움켜쥐었다!' }],
    note: '창밖의 손이 유령인지 물어보셨죠? 나는 그 밤을 꿈이라고 생각하나요, 아니라고 생각하나요?' },
  { id: 'lockwood', re: /록우드/, type: '흐름', q: 'Mr. Lockwood your new tenant sir honour calling', v: [
    { ch: 1, a: '히스클리프에게서 스러시크로스 그레인지를 빌린 새 세입자예요. 지금 우리에게 이야기를 들려주는 사람이기도 해요.',
      en: '“Mr. Lockwood, your new tenant, sir.', ko: '“새로 세 든 록우드입니다.”' }],
    note: '록우드가 누구인지 물어보셨죠? 낯선 손님의 눈으로 이야기가 시작되어서 무엇이 다르게 보였나요?' },
  { id: 'joseph', re: /조지프|조셉|요셉/, type: '흐름', q: 'Joseph was an elderly nay an old man hale sinewy', v: [
    { ch: 1, a: '워더링 하이츠에서 일하는 나이 많은 하인이에요. 나이가 많아도 튼튼하고, 말투가 늘 퉁명스러워요.',
      en: 'Joseph was an elderly, nay, an old man, very old, perhaps, though hale and sinewy.', ko: '조지프는 나이 지긋한, 아니 노인이었다. 무척 늙었지만 튼튼하고 다부졌다.' }],
    note: '조지프를 물어보셨죠? 그의 말과 행동은 이 집의 분위기를 어떻게 만드나요?' },
  { id: 'cathy', re: /캐서린|캐시/, type: '흐름', q: 'Catherine', v: [
    { ch: 3, q: 'Catherine Earnshaw her book Testament fly-leaf inscription', a: '록우드가 묵은 방의 옛 책에 이름과 일기를 남긴 사람이에요. 일기에는 히스클리프와 함께 어른들에게 맞서려던 어린 시절이 적혀 있어요.',
      en: '“Catherine Earnshaw, her book,”', ko: '“캐서린 언쇼의 책”' },
    { ch: 5, q: 'wild wicked slip bonniest eye sweetest smile lightest foot parish', a: '언쇼 집안의 딸이에요. 장난이 심하고 한시도 가만있지 못하지만, 넬리는 그 눈과 미소가 누구보다 예뻤다고 기억해요.',
      en: 'she had the bonniest eye, the sweetest smile, and lightest foot in the parish', ko: '마을에서 눈이 가장 곱고, 미소가 가장 달콤하고, 발걸음이 가장 가벼웠다.' }],
    note: '캐서린을 물어보셨죠? 지금까지 읽은 캐서린을 한 문장으로 소개한다면요?' },
  { id: 'heath', re: /히스클리프|히드클리프/, type: '흐름', q: 'dark-skinned gipsy in aspect dress manners gentleman', v: [
    { ch: 1, a: '워더링 하이츠의 주인이고, 록우드가 세 든 집의 주인이기도 해요. 차림과 태도는 신사 같지만 말수가 적고 무뚝뚝해요.',
      en: 'He is a dark-skinned gipsy in aspect, in dress and manners a gentleman', ko: '겉모습은 피부가 어두운 집시인데, 옷차림과 태도는 신사다. (gipsy는 지금은 차별 표현으로 여겨져요.)' },
    { ch: 4, q: 'starving houseless good as dumb streets of Liverpool picked it up', a: '어릴 때 언쇼 씨가 리버풀 거리에서 데려온 아이예요. 어디에서 왔는지 아무도 몰랐고, 그날부터 언쇼 집안에서 함께 자라요.',
      en: 'a tale of his seeing it starving, and houseless, and as good as dumb, in the streets of Liverpool', ko: '리버풀 거리에서 굶주리고 집도 없이, 말도 거의 못 하는 아이를 보았다는 이야기였다.' }],
    note: '히스클리프를 물어보셨죠? 그가 남들에게 거리를 두는 모습은 어떻게 느껴졌나요?' },
  { id: 'grange', re: /그레인지|스러시/, type: '배경', q: 'Thrushcross Grange is my own sir', v: [
    { ch: 1, a: '히스클리프가 록우드에게 빌려준 저택이에요. 워더링 하이츠와는 떨어져 있어서, 록우드는 황야를 지나 집주인을 만나러 가요.',
      en: '“Thrushcross Grange is my own, sir,”', ko: '“스러시크로스 그레인지는 내 집이오.”' }],
    note: '스러시크로스 그레인지를 물어보셨죠? 두 집 가운데 하룻밤 묵는다면 어디를 고르고 싶나요?' },
  { id: 'nelly', re: /넬리|엘렌/, type: '흐름', q: 'mother had nursed Mr. Hindley Earnshaw playing with the children', v: [
    { ch: 4, a: '스러시크로스 그레인지의 살림을 맡은 사람이에요. 어린 시절을 언쇼 집안 아이들과 함께 보내서, 록우드에게 옛이야기를 들려줘요.',
      en: 'my mother had nursed Mr. Hindley Earnshaw, that was Hareton’s father, and I got used to playing with the children', ko: '어머니가 헤어턴의 아버지인 힌들리 언쇼 씨의 유모였고, 나는 그 집 아이들과 어울려 놀곤 했다.' }],
    note: '넬리를 물어보셨죠? 넬리가 들려주는 이야기를 어디까지 그대로 믿을 수 있을까요?' },
];
const FUTURE = /결말|마지막|나중에|앞으로|결국|끝나|스포|죽|다 읽었|무시|어떻게 (돼|되)/;
const DICT = { 힌들리: 'Hindley', 프랜시스: 'Frances', 헤어턴: 'Hareton', 질라: 'Zillah', 에드거: 'Edgar', 이사벨라: 'Isabella', 린턴: 'Linton', 언쇼: 'Earnshaw',
  기머턴: 'Gimmerton', 일기: 'diary', 눈보라: 'snow-storm snow', 벽난로: 'fireplace hearth', 의사: 'doctor', 강아지: 'dog puppies', 하인: 'servant', 리버풀: 'Liverpool' };
const HOLD_NOTE = '앞으로의 이야기가 궁금하다고 하셨죠? 지금까지 읽은 것만으로는 어떻게 이어질 것 같나요?';

// 낱말과 시대 배경: 줄거리와 상관없어서 읽은 위치를 묻지 않고 바로 답합니다. [찾는 말, 종류, 설명]
const GLOSS = [
  [/히스꽃|히스(가|는|란|라는)|헤더/, '낱말', '황야에 낮게 자라는 작은 나무예요. 늦여름이면 보랏빛 꽃이 언덕을 뒤덮어요.'],
  [/1801|시대|그때는|그 당시/, '배경', '1801년은 영국에서 산업 혁명이 한창이던 때예요. 하지만 시골에서는 여전히 걷거나 말을 타고 다녔고, 촛불과 벽난로로 어둠과 추위를 견뎠어요.'],
  [/마일/, '낱말', '1마일은 약 1.6km예요. 4마일이면 약 6.4km라서 평지를 걸어도 한 시간 반쯤 걸려요.'],
  [/요크셔/, '배경', '잉글랜드 북부의 지역이에요. 바람 센 황야가 넓게 펼쳐져 있고, 작가 에밀리 브론테도 이곳에서 살았어요.'],
  [/부지깽이/, '낱말', '벽난로의 장작이나 숯을 뒤적일 때 쓰는 긴 쇠막대예요.'],
  [/가정부/, '낱말', '저택의 살림을 맡아 다른 하인들을 관리하던 사람이에요.'],
  [/세입자|지주/, '낱말', '세입자는 집이나 땅을 빌려 쓰는 사람이고, 지주는 그것을 빌려주고 세를 받는 주인이에요.'],
  [/집시/, '낱말', '유럽 여러 곳을 옮겨 다니며 살던 로마인을 부르던 말이에요. 지금은 차별하는 표현으로 여겨지기도 해요.'],
  [/교구/, '낱말', '교회 하나가 맡아 돌보는 지역이에요. 당시에는 마을 생활의 단위이기도 했어요.'],
];
// 쪽수로 읽은 위치 짐작하기: 책마다 쪽수가 달라서 비율로 보고, 3%만큼 앞당겨 잡습니다
const ENDS = (() => { const n = Array(35).fill(0); let all = 0; for (const [c, , t] of BOOK) { n[c] += t.length; all += t.length; } let sum = 0; return n.map(v => (sum += v) / all); })();
function pageToCh(page, total) { const r = page / total; if (r >= 0.99) return 34; let c = 1; while (c < 33 && ENDS[c + 1] <= r - 0.03) c++; return c; }
const readPage = q => { const m = q.match(/(\d{1,4}) ?(쪽|페이지)/); return m ? +m[1] : 0; };
// 대화에서 말한 읽은 위치. 말하지 않았으면 0
function readPos(q) {
  if (/안 읽|못 읽/.test(q)) return 0;
  if (/(다|끝까지) ?읽었|완독했/.test(q)) return 34;
  const m = q.match(/(\d{1,2}) ?장.*(읽|봤)/); return m && +m[1] >= 1 && +m[1] <= 34 ? +m[1] : 0;
}
function askMate(question, ch) {
  const steps = [], add = (name, detail) => steps.push({ name, detail });
  const where = '읽으신 곳까지';
  const item = QA.find(x => x.re.test(question)), gloss = GLOSS.find(g => g[0].test(question));
  if (gloss) { add('질문 종류 판단', gloss[1]); add('바로 설명하기', '낱말과 배경은 읽은 위치를 묻지 않아요'); add('질문 저장', '독후감 질문을 만들 때 다시 써요'); return { type: gloss[1], answer: gloss[2], label: '시연용 준비된 답 · 일반 지식', evidence: null, held: false, ch, steps }; }
  if (item?.type !== '낱말' && item?.type !== '배경') add('읽은 위치 확인', '읽은 곳까지만 보고 답해요');
  const done = r => { add('질문 저장', '독후감 질문을 만들 때 다시 써요'); return { evidence: null, held: false, id: item?.id, ch, ...r, steps }; };
  const hold = () => {
    add('스포일러 검사', '아직 읽지 않은 내용을 묻는 질문이에요');
    add('답변 보류', '힌트도 주지 않아요');
    return done({ type: '결말', held: true, note: HOLD_NOTE, answer: '아직 읽지 않으신 뒷이야기라 비밀로 할게요. 더 읽으셨다면 쪽수를 알려주세요.' });
  };
  if ((readPos(question) || readPage(question)) && !item && !/[?？]|알려|결말/.test(question)) return done({ type: '대화', answer: '좋아요, 거기까지 읽으신 걸로 기억할게요. 궁금한 점을 편하게 물어보세요.' });
  if ((ch < 34 && FUTURE.test(question)) || (item?.needs > ch)) { add('질문 종류 판단', '결말'); return hold(); }
  const search = q => {
    const r = searchBook(q, ch);
    add('본문 검색', `${r.searched}개 문단에서 찾음. 아직 안 읽은 ${r.excluded.toLocaleString()}개 문단은 검색 전에 제외`);
    return r;
  };
  const unknown = type => done({ type, answer: `${where}에서는 찾지 못했어요. 모르는 것을 지어내지 않을게요. 다른 말로 물어봐 주시겠어요?` });
  if (item) {
    const v = item.v.filter(x => x.ch <= ch).at(-1);
    add('질문 종류 판단', item.type);
    if (!v) {
      search(item.q);
      return item.base ? done({ type: item.type, answer: item.base, note: item.note, label: '시연용 준비된 답 · 일반 지식' }) : unknown(item.type);
    }
    search(v.q || item.q);
    if (leaks(v.a + v.ko, ch).length) return hold();
    add('스포일러 검사', '통과');
    return done({ type: item.type, answer: v.a, note: item.note, label: '시연용 준비된 답', evidence: { ch: v.ch, en: v.en, ko: v.ko } });
  }
  const term = Object.keys(DICT).find(k => question.includes(k));
  add('질문 종류 판단', term ? '흐름' : '알 수 없음');
  if (!term) { add('본문 검색 건너뜀', '시연 버전이 아는 검색어가 없어요'); return done({ type: '기타', answer: '제가 아는 책 속 이름이나 낱말이 아니에요. 모르는 것을 지어내지 않을게요. 다른 말로 물어봐 주시겠어요?' }); }
  const { hits } = search(DICT[term]);
  if (!hits.length) return unknown('흐름');
  const t = hits[0].text, at = Math.max(0, t.toLowerCase().indexOf(DICT[term].split(' ')[0].toLowerCase()) - 70);
  return done({ type: '흐름', label: '시연 버전에는 준비된 설명이 없어요', answer: `읽은 곳까지에서 관련 원문을 찾았어요.`,
    evidence: { ch: hits[0].ch, en: (at ? '…' : '') + t.slice(at, at + 220) + (t.length > at + 220 ? '…' : ''), ko: '' } });
}
Object.assign(globalThis, { searchBook, askMate, readPos, readPage, pageToCh, ENDS, GLOSS, QA, HOLD_NOTE });
}
