// 내 컴퓨터에서만 여는 서버. 화면을 보여주고, 인물 그림 요청을 그림 API로 넘깁니다. 실행: node server.mjs
// .env에 GEMINI_API_KEY가 있으면 Gemini, OPENAI_API_KEY가 있으면 GPT로 그립니다. 기준 그림을 같이 보내 같은 인물로 그려요.
// .env에 CIVITAI_TOKEN이 있으면 Civitai(쓴 만큼 내는 애니메이션 그림 API)로 그립니다.
// .env에 PIXAI_KEY가 있으면 PixAI(애니메이션 그림 전문 API)로 그립니다.
// .env에 FAL_KEY가 있으면 fal.ai(학습한 그림체 FAL_LORA_URL 포함), 없으면 무료 Pollinations로 그립니다.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const ROOT = path.dirname(fileURLToPath(import.meta.url)), WEB = path.join(ROOT, 'frontend');
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
export const MODEL = 'blackforestlabs/flux-3/klein/text-to-image/lora', EDIT = 'fal-ai/nano-banana-2/edit', DAY_MAX = 30; // 하루 30장까지만(1K 한 장 약 $0.012)
export function env(file = path.join(ROOT, '.env')) {
  const o = {}; if (fs.existsSync(file)) for (const l of fs.readFileSync(file, 'utf8').split(/\r?\n/)) { const m = l.match(/^\s*([A-Z][A-Z0-9_]*)\s*=\s*(.*?)\s*$/); if (m && m[2]) o[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2'); } return o;
}
const loadArt = () => { const c = vm.createContext({ encodeURIComponent }); vm.runInContext(fs.readFileSync(path.join(WEB, 'cast.js'), 'utf8'), c); return c.art; };

export const PIXAI = 'https://api.pixai.art/v2/', PIXAI_MODEL = '2024383379556065549'; // Tsubaki.3: 기본 스타일(style)을 쓸 수 있는 모델
export const CIVITAI = 'https://orchestration.civitai.com/v2/consumer/workflows', CIVITAI_MODEL = 'urn:air:sdxl:checkpoint:civitai:926443@1166878'; // 웹툰 그림에 맞는 NTR MIX(Illustrious)
export const GEMINI = 'https://generativelanguage.googleapis.com/v1beta/interactions', GEMINI_MODEL = 'gemini-nano-banana-3'; // 1K 한 장 약 $0.034
export const GPT = 'https://api.openai.com/v1/images/', GPT_MODEL = 'gpt-image-2.6-flare'; // medium 한 장 약 $0.034
import { makeClaude, MODEL as CLAUDE } from './lib/claude.mjs';
import { lookup } from './lib/books.mjs'; // 책 정보와 표지: YES24, 카카오. 화면에 출처와 상세 링크를 함께 보여줘야 해요
import { makeDraw, goodLook } from './lib/draw.mjs'; // 묘사를 잘 따르는 그림 모델
import { makeAsk } from './lib/ask.mjs'; // 모르는 것에 답하는 무료 챗봇
export function makeServer({ ask = makeAsk({}), flux = makeDraw({}), claude = makeClaude(), claudeOn = false, yes24, kakao, library, gemini, openai, civitai, pixai, wait = 2000, key, lora, trigger = '', fetch: get = fetch } = {}) {
  const art = loadArt(); let count = 0, day = '';
  async function draw(q, res) {
    const id = q.get('who'), free = q.get('look'), o = { style: q.get('style') }, seed = Number(q.get('seed'));
    if (!(free ? goodLook(free) : Object.hasOwn(art.LOOK, id)) || Object.keys(art.OPT).some(k => !Object.hasOwn(art.OPT[k][1], o[k])) || !Number.isInteger(seed) || seed < 0 || seed > 1e6) return end(res, 400, '고를 수 없는 설정이에요.');
    if (!key && !pixai && !civitai && !gemini && !openai) { res.writeHead(302, { location: art.free(free || art.LOOK[id], o, seed) }); return res.end(); }
    const look = free || art.LOOK[id]; const today = new Date().toDateString(); if (day !== today) { day = today; count = 0; } if (count >= DAY_MAX) return end(res, 429, '오늘 그릴 수 있는 만큼 다 그렸어요.'); count++;
    const ref = free ? '' : [o.style, 'semi', 'webtoon'].map(x => path.join(WEB, 'assets/cast', `${x}_${id}.jpg`)).find(x => fs.existsSync(x)) || '';
    if (gemini || openai) return await drawSmart(ref, look, o, res);
    if (civitai) return await drawCivitai(look, o, seed, res);
    if (pixai) return await drawPixai(look, o, seed, res);
    const mine = lora && o.style === 'semi', base = !mine && ref;
    if (base) return await drawSame(base, look, o, seed, res); // 기준 그림이 있으면 같은 얼굴로
    const r = await get('https://fal.run/' + MODEL, { method: 'POST', signal: AbortSignal.timeout(55000), headers: { authorization: 'Key ' + key, 'content-type': 'application/json' },
      body: JSON.stringify({ prompt: (mine && trigger ? trigger + ', ' : '') + art.say(look, o), loras: mine ? [{ path: lora, scale: 1 }] : [], enable_prompt_expansion: false, image_size: { width: 832, height: 1088 }, seed, num_images: 1, output_format: 'jpeg', enable_safety_checker: true }) });
    if (!r.ok) { console.error('그림 API 오류', r.status); return end(res, 502, '그림 서비스가 응답하지 않아요.'); }
    const url = new URL((await r.json()).images[0].url); if (url.protocol !== 'https:' || !/(^|\.)fal\.media$/.test(url.hostname)) return end(res, 502, '알 수 없는 그림 주소예요.');
    const img = await get(url, { signal: AbortSignal.timeout(20000) }); if (!img.ok) return end(res, 502, '그림을 받지 못했어요.');
    res.writeHead(200, { 'content-type': 'image/jpeg', 'cache-control': 'no-store', 'x-drawn-by': mine ? 'fal-style' : 'fal' }); res.end(Buffer.from(await img.arrayBuffer()));
  }
  const same = (look, o, ref) => art.say(look, o) + (ref ? '. Redraw the same fictional adult character from the reference image. Keep the same person, hair color, eye color and age, but restyle the eyes, nose, mouth, hairstyle and outfit to suit the art style.' : '. A fictional adult character.') + ' Upper body portrait, fully clothed, no text.';
  async function drawSmart(ref, look, o, res) { // Gemini 또는 GPT
    const data = ref && fs.readFileSync(ref).toString('base64'), prompt = same(look, o, ref), post = (url, headers, body) => get(url, { method: 'POST', signal: AbortSignal.timeout(110000), headers: { ...headers, 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const r = gemini
      ? await post(GEMINI, { 'x-goog-api-key': gemini, 'api-revision': '2026-05-20' }, { model: GEMINI_MODEL, store: false, input: [{ type: 'text', text: prompt }, ...(ref ? [{ type: 'image', mime_type: 'image/jpeg', data }] : [])], response_format: { type: 'image', mime_type: 'image/jpeg', aspect_ratio: '3:4', image_size: '1K' } })
      : await post(GPT + (ref ? 'edits' : 'generations'), { authorization: 'Bearer ' + openai }, { model: GPT_MODEL, prompt, size: '1024x1536', quality: 'medium', output_format: 'jpeg', ...(ref ? { images: [{ image_url: 'data:image/jpeg;base64,' + data }], store: false } : {}) });
    const who = gemini ? 'Gemini' : 'OpenAI'; if (!r.ok) { console.error(who + ' 오류', r.status); return end(res, 502, [400, 401, 403, 429].includes(r.status) ? who + ' 키나 결제 설정을 확인해 주세요.' : '그림 서비스가 응답하지 않아요.'); }
    const j = await r.json(), pic = gemini ? (j.steps || []).filter(x => x.type === 'model_output').flatMap(x => x.content || []).filter(x => x.type === 'image').at(-1)?.data : j.data?.[0]?.b64_json;
    if (!pic) return end(res, 502, '그림을 완성하지 못했어요.');
    res.writeHead(200, { 'content-type': 'image/jpeg', 'cache-control': 'no-store', 'x-drawn-by': gemini ? 'gemini' : 'gpt' }); res.end(Buffer.from(pic, 'base64'));
  }
  async function drawSame(base, look, o, seed, res) { // 기준 그림을 같이 보내 얼굴이 매번 달라지지 않게 합니다(0.5K 한 장 약 $0.06)
    const r = await get('https://fal.run/' + EDIT, { method: 'POST', signal: AbortSignal.timeout(90000), headers: { authorization: 'Key ' + key, 'content-type': 'application/json' },
      body: JSON.stringify({ prompt: same(look, o, true), image_urls: ['data:image/jpeg;base64,' + fs.readFileSync(base).toString('base64')], aspect_ratio: '3:4', resolution: '0.5K', num_images: 1, output_format: 'jpeg', safety_tolerance: '2', seed }) });
    if (!r.ok) { console.error('fal 오류', r.status); return end(res, 502, [401, 403].includes(r.status) ? 'fal.ai 키나 잔액을 확인해 주세요.' : '그림 서비스가 응답하지 않아요.'); }
    const link = (await r.json()).images?.[0]?.url; if (!link) return end(res, 502, '그림을 완성하지 못했어요.');
    return await send(link, /(^|\.)fal\.media$/, 'fal-same', res);
  }
  async function drawCivitai(look, o, seed, res) {
    const headers = { authorization: 'Bearer ' + civitai, 'content-type': 'application/json' }, who = /\b(woman|female|girl)\b/i.test(look) ? '1girl, solo, adult woman' : '1boy, solo, adult man, slender';
    const r = await get(CIVITAI + '?wait=60', { method: 'POST', signal: AbortSignal.timeout(80000), headers, body: JSON.stringify({ steps: [{ $type: 'imageGen', input: { engine: 'sdcpp', ecosystem: 'sdxl', operation: 'createImage', model: CIVITAI_MODEL, prompt: 'masterpiece, best quality, very aesthetic, ' + who + ', fully clothed, ' + art.say(look, o), negativePrompt: 'worst quality, low quality, bad anatomy, hands, child, teen, nsfw, nude, muscular, covered eyes, text, watermark', width: 832, height: 1088, cfgScale: 5.5, steps: 26, seed } }] }) });
    if (!r.ok) { console.error('Civitai 오류', r.status); return end(res, 502, [401, 403].includes(r.status) ? 'Civitai 키나 Buzz를 확인해 주세요.' : '그림 서비스가 응답하지 않아요.'); }
    let t = await r.json(); const pic = () => t.steps?.[0]?.output?.images?.find(x => x?.url && x.available !== false)?.url, until = Date.now() + 40000;
    while (!pic() && !['failed', 'expired', 'canceled'].includes(t.status) && Date.now() < until) { await new Promise(ok => setTimeout(ok, wait)); const c = await get(CIVITAI + '/' + encodeURIComponent(t.id), { headers, signal: AbortSignal.timeout(15000) }); if (!c.ok) break; t = await c.json(); }
    if (!pic()) return end(res, 502, '그림을 완성하지 못했어요.');
    return await send(pic(), /(^|\.)civitai\.com$/, 'civitai', res);
  }
  async function send(link, host, by, res) {
    const url = new URL(link); if (url.protocol !== 'https:' || !host.test(url.hostname)) { console.error('알 수 없는 그림 주소', url.hostname); return end(res, 502, '알 수 없는 그림 주소예요.'); }
    const img = await get(url, { signal: AbortSignal.timeout(20000) }); if (!img.ok) return end(res, 502, '그림을 받지 못했어요.'); const type = img.headers.get('content-type') || '';
    res.writeHead(200, { 'content-type': type.startsWith('image/') ? type : 'image/webp', 'cache-control': 'no-store', 'x-drawn-by': by }); res.end(Buffer.from(await img.arrayBuffer()));
  }
  async function drawPixai(look, o, seed, res) {
    const headers = { authorization: 'Bearer ' + pixai, 'content-type': 'application/json' }, key = art.OPT.style[1][o.style][2];
    const r = await get(PIXAI + 'image/create', { method: 'POST', signal: AbortSignal.timeout(20000), headers, body: JSON.stringify({ modelVersionId: PIXAI_MODEL, prompt: art.say(look, o) + ', fully clothed', negativePrompt: 'nsfw, child, bad anatomy, text, watermark', aspectRatio: '3:4', size: '1k', seed, ...(key ? { style: { type: 'preset', key } } : {}) }) });
    if (!r.ok) { console.error('PixAI 오류', r.status); return end(res, 502, [401, 403].includes(r.status) ? 'PixAI 키나 이용권을 확인해 주세요.' : '그림 서비스가 응답하지 않아요.'); }
    let t = await r.json(); const until = Date.now() + 90000;
    while (['waiting', 'running'].includes(t.status) && Date.now() < until) { await new Promise(ok => setTimeout(ok, wait)); const c = await get(PIXAI + 'task/' + encodeURIComponent(t.id), { headers, signal: AbortSignal.timeout(15000) }); if (c.status === 404) continue; if (!c.ok) break; t = await c.json(); }
    const link = t.status === 'completed' && t.outputs?.mediaUrls?.find(Boolean); if (!link) return end(res, 502, '그림을 완성하지 못했어요.');
    return await send(link, /(^|\.)pixai\.art$/, 'pixai', res);
  }
  async function findBook(p, res) {
    const send = (code, o) => { res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(o)); };
    try { const items = await lookup(p, { yes24, kakao, library }, get); return items ? send(200, { items }) : send(503, { off: true, items: [] }); } catch { return send(502, { items: [], error: '책 검색이 응답하지 않아요.' }); }
  }
  const end = (res, code, text) => { res.writeHead(code, { 'content-type': 'text/plain; charset=utf-8' }); res.end(text); };
  return http.createServer(async (req, res) => {
    try {
      const port = req.socket.localPort; if (![`127.0.0.1:${port}`, `localhost:${port}`].includes(req.headers.host)) return end(res, 403, '이 컴퓨터에서만 열 수 있어요.');
      const u = new URL(req.url, 'http://localhost'); if (u.pathname === '/api/claude' || u.pathname === '/api/ask') {
        const send = (code, o) => { res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(o)); };
        const free = u.pathname === '/api/ask'; if (req.method === 'GET' && !free) return send(200, { on: claudeOn }); if (req.method !== 'POST' || req.headers['sec-fetch-site'] !== 'same-origin') return send(403, { error: '이 화면에서만 쓸 수 있어요.' });
        let text = ''; req.setEncoding('utf8'); for await (const c of req) if ((text += c).length > 200000) return send(413, { error: '글이 너무 길어요.' });
        let o; try { o = JSON.parse(text); } catch { return send(400, { error: '알 수 없는 부탁이에요.' }); } const r = await (free ? ask : claude)(o, 'local'); return send(r.status, r.body);
      }
      if (req.method !== 'GET') return end(res, 405, 'GET만 돼요.');
      if (u.pathname === '/draw') { if (req.headers['sec-fetch-site'] !== 'same-origin') return end(res, 403, '이 화면에서만 그릴 수 있어요.'); return await draw(u.searchParams, res); }
      if (u.pathname === '/api/draw') { if (req.headers['sec-fetch-site'] !== 'same-origin') return end(res, 403, '이 화면에서만 그릴 수 있어요.'); const r = await flux(u.searchParams); if (!r.body) return end(res, r.status, r.text); res.writeHead(200, { 'content-type': 'image/jpeg', 'cache-control': 'no-store' }); return res.end(r.body); }
      if (u.pathname === '/api/book') { if (req.headers['sec-fetch-site'] !== 'same-origin') return end(res, 403, '이 화면에서만 찾을 수 있어요.'); return await findBook(u.searchParams, res); }
      const file = path.join(WEB, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
      if (!file.startsWith(WEB + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return end(res, 404, '없는 파일이에요.');
      res.writeHead(200, { 'content-type': TYPE[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(file).pipe(res);
    } catch (e) { console.error('서버 오류', e.name); if (!res.headersSent) end(res, 500, '문제가 생겼어요.'); else res.end(); }
  });
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const e = env(), port = Number(e.PORT) || 4180;
  makeServer({ ask: makeAsk({ id: e.CLOUDFLARE_ACCOUNT_ID, token: e.CLOUDFLARE_API_TOKEN, gemini: e.GEMINI_API_KEY, openai: e.OPENAI_API_KEY }), flux: makeDraw({ id: e.CLOUDFLARE_ACCOUNT_ID, token: e.CLOUDFLARE_API_TOKEN }), claude: makeClaude({ key: e.ANTHROPIC_API_KEY, model: e.CLAUDE_MODEL || CLAUDE }), claudeOn: !!e.ANTHROPIC_API_KEY, yes24: e.YES24_API_KEY, kakao: e.KAKAO_REST_API_KEY, library: e.LIBRARY_API_KEY, gemini: e.GEMINI_API_KEY, openai: e.OPENAI_API_KEY, civitai: e.CIVITAI_TOKEN, pixai: e.PIXAI_KEY, key: e.FAL_KEY, lora: e.FAL_LORA_URL, trigger: e.FAL_TRIGGER }).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port} 에서 열려요. 그림: ${e.GEMINI_API_KEY ? 'Gemini' : e.OPENAI_API_KEY ? 'GPT' : e.CIVITAI_TOKEN ? 'Civitai' : e.PIXAI_KEY ? 'PixAI' : e.FAL_KEY ? 'fal.ai' + (e.FAL_LORA_URL ? ' + 학습한 그림체' : '') : 'Pollinations(무료)'}`));
}
