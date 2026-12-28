// 책 페이지 사진에서 글자 읽기: 사진은 이 기기 안에서만 읽고 밖으로 보내지 않습니다 (Tesseract.js, Apache-2.0)
{
const LIB = 'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js';
let lib = null; const load = () => globalThis.Tesseract ? Promise.resolve() : lib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = LIB; s.onload = ok; s.onerror = () => { lib = null; no(Error('도구를 못 받음')); }; document.head.append(s); });
// 크기를 맞추고 흑백으로 바꾼 뒤, 흐린 복사본으로 나눠 종이의 그늘을 지웁니다
async function tidy(file) { const i = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(3, 2000 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.filter = 'grayscale(1)'; x.drawImage(i, 0, 0, c.width, c.height); i.close();
  const s = document.createElement('canvas'); s.width = c.width; s.height = c.height; const y = s.getContext('2d'); y.filter = `blur(${Math.round(c.width / 40)}px)`; y.drawImage(c, 0, 0); y.filter = 'none'; y.globalCompositeOperation = 'difference'; y.fillStyle = '#fff'; y.fillRect(0, 0, s.width, s.height);
  x.filter = 'none'; x.globalCompositeOperation = 'color-dodge'; x.drawImage(s, 0, 0); return c; }
// 줄바꿈으로 끊긴 낱말을 잇고 쪽수나 부스러기 줄은 버립니다
const join = t => String(t || '').split('\n').map(x => x.trim()).filter(x => (x.match(/[가-힣]/g) || []).length > 2).reduce((a, x, i, l) => a + (i && l[i - 1].length > 12 && /[가-힣]$/.test(l[i - 1]) && /^(만|도|을|를|은|는|이|가|의|에|와|과|고|며|면|다|서|로|던|지|게|들|까지|부터)(?=[\s,.!?])/.test(x) ? '' : i ? ' ' : '') + x, '').replace(/\s+/g, ' ').trim();
async function read(file, say) {
  say('글자 읽는 도구를 준비하는 중이에요.'); await load(); const pic = await tidy(file);
  const w = await Tesseract.createWorker('kor', 1, { logger: m => m.status === 'recognizing text' && say(`글자를 읽는 중이에요. ${Math.round(m.progress * 100)}%`) });
  try { await w.setParameters({ tessedit_pageseg_mode: '6' }); return join((await w.recognize(pic)).data.text); } finally { w.terminate(); }
}
// 생김새가 나오는 문장만 고릅니다
const LOOKS = /머리(?!를 (숙|끄덕|흔들))|눈(동자|썹|매|빛|은|이|을|과|에)|코(가|는|와|끝)|입술|입가|뺨|볼(이|에|은)|이마|턱|얼굴|피부|수염|흉터|주근깨|안경|키(가|는| )|몸집|체구|어깨|손가락|입(고|은|었)|차림|외투|코트|망토|드레스|셔츠|모자|신발|구두|치마|바지|한복|갑옷|목도리|살(쯤|가량|의|이|은| )|스무|서른|마흔|쉰|예순|소년|소녀|노인|청년|여인|사내|미소|표정|생김새|외모/;
const looks = t => { const l = String(t || '').split(/(?<=[.!?…]["”’']?)\s+/).filter(Boolean), g = l.filter(x => LOOKS.test(x)); return (g.length ? g : l).join(' '); };
// 장소와 풍경이 나오는 문장
const LAND = /집|방(?=[은이을에의 ])|저택|성(?=[은이을에의 ])|마을|거리|골목|숲|나무|들판|언덕|산(?=[은이을에의 ])|바다|강(?=[은이을에의 ])|하늘|구름|안개|햇살|햇빛|달빛|창문|창가|지붕|벽|마당|정원|담|길(?=[은이을에의 ])|계단|문(?=[은이을에의 ])|불빛|벽난로|탁자|의자|바람|눈이 (내|쌓)|비가|노을|호수|다리|시장|교회|학교|역(?=[은이을에의 ])/;
const lands = t => { const l = String(t || '').split(/(?<=[.!?…]["”’']?)\s+/).filter(Boolean), g = l.filter(x => LAND.test(x)); return (g.length ? g : l).join(' '); };
globalThis.scan = { read, looks, lands, join };
}
