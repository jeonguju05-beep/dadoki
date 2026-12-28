// 묘사를 잘 따르는 그림 모델(FLUX.2 klein)을 Cloudflare Workers AI 무료 몫(하루 10,000 뉴런, 한 장에 약 104)으로 부릅니다. 열쇠는 서버에만 있어요
import '../frontend/cast.js'; import '../frontend/places.js';
export const CF = 'https://api.cloudflare.com/client/v4/accounts/';
export const goodLook = l => /^(close-up|portrait) of [a-zA-Z0-9 ,.'-]{8,640}$/i.test(l || '');
// 그림체 이름 속 나라 때문에 집 모양이 바뀌지 않게 나라 이름은 빼요
// 배경: 영어로 옮긴 묘사와 정해진 시간, 날씨, 보는 방식만 받아요
const scene = (q, style) => { const en = q.get('en') || '', time = q.get('time'), sky = q.get('sky'), view = q.get('view'); return /^[a-zA-Z0-9 ,.'-]{8,400}$/.test(en) && Object.hasOwn(places.TIME, time) && Object.hasOwn(places.SKY, sky) && Object.hasOwn(places.VIEW, view) ? places.prompt({ name: '', en }, style, time, sky, view).replace(/\b(Korean|Japanese) (?=(TV )?(webtoon|anime|manga|manhwa))/g, '') : ''; };
export function makeDraw({ id, token, fetch: get = fetch }) {
  return async q => {
    const look = q.get('look') || art.LOOK[Object.hasOwn(art.LOOK, q.get('who')) ? q.get('who') : ''], style = q.get('style'), seed = Number(q.get('seed'));
    const okStyle = Object.hasOwn(art.OPT.style[1], style), prompt = !okStyle ? '' : q.has('en') ? scene(q, style) : goodLook(look) ? art.say(look, { style }) : '';
    if (!prompt || !Number.isInteger(seed) || seed < 0 || seed > 1e6) return { status: 400, text: '고를 수 없는 설정이에요.' };
    if (!id || !token) return { status: 503, text: '그림 열쇠가 없어요.' };
    const [w, h] = !q.has('en') ? [832, 1088] : q.get('view') === 'iso' ? [960, 960] : [1088, 832], form = new FormData(); for (const [k, v] of Object.entries({ prompt, width: w, height: h, seed })) form.append(k, String(v));
    const r = await get(`${CF}${id}/ai/run/@cf/black-forest-labs/flux-2-klein-4b`, { method: 'POST', signal: AbortSignal.timeout(50000), headers: { authorization: 'Bearer ' + token }, body: form });
    if (!r.ok) { console.error('Cloudflare 오류', r.status, (await r.text().catch(() => '')).slice(0, 200)); return { status: r.status === 429 ? 429 : 502, text: '그림 서비스가 응답하지 않아요.' }; }
    const pic = (await r.json()).result?.image; return pic ? { status: 200, body: Buffer.from(pic, 'base64') } : { status: 502, text: '그림을 완성하지 못했어요.' };
  };
}
