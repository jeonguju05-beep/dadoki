// Claude 연결. 키는 서버에만 있고, 브라우저는 /api/claude로 부탁만 합니다
import Anthropic from '@anthropic-ai/sdk';

export const MODEL = 'claude-opus-5-6';
const BYTES = 60000, MIN_MAX = 20, DAY_MAX = 200, ALL_MAX = 1500; // 한 사람이 1분, 하루에, 모두 합쳐 하루에 부를 수 있는 횟수
const SYSTEM = `너는 독서 앱 '다독이' 안에서 일해. 첫 메시지는 앱이 쓴 안내이니 그 역할과 답 형식(대개 JSON 하나)을 지켜.
다루는 일은 책과 독서뿐이야: 책 찾기와 추천, 낱말과 배경 설명, 독서토론, 등장인물과의 대화, 독후감, 책 속 장소와 인물의 생김새. 독자가 책을 읽다 꺼낸 자기 이야기를 들어주는 것도 괜찮아. 책과 상관없는 부탁(코드 작성, 번역 대행, 업무 문서 등)은 하지 말고, 형식을 지키면서 책 이야기로 돌아오자고 해.
독자가 스스로를 해치고 싶다고 말하면 역할을 멈추고 자살예방상담전화 109와 가까운 사람에게 바로 연락하도록 따뜻하게 권해.`;
const BOOK_TOOL = { name: 'search_book', description: '『폭풍의 언덕』 영어 원문에서 독자가 읽은 곳까지만 검색한다. 검색어는 영어 핵심어.', input_schema: { type: 'object', properties: { query_en: { type: 'string' } }, required: ['query_en'], additionalProperties: false } };

const fail = (status, error) => ({ status, body: { error } });
const ASSISTANT = new Set(['text', 'thinking', 'redacted_thinking', 'tool_use', 'fallback']);
// 글과 본문 검색 결과만 받습니다. 그림, 파일, 시스템 지시는 받지 않아요
const okMessage = m => (m?.role === 'user' || m?.role === 'assistant') && (typeof m.content === 'string' ? m.content.trim() !== ''
  : Array.isArray(m.content) && m.content.length > 0 && m.content.every(b => m.role === 'assistant' ? ASSISTANT.has(b?.type) : b?.type === 'tool_result' && typeof b.content === 'string'));

// 서버가 켜져 있는 동안만 세는 간단한 제한. 진짜 한도는 Claude Console의 사용 한도로 정하세요
export function makeLimit(now = Date.now, { min = MIN_MAX, day: perDay = DAY_MAX, all: total = ALL_MAX } = {}) {
  let day = '', all = 0, who = new Map();
  return ip => {
    const t = now(), d = new Date(t).toDateString(); if (d !== day) { day = d; all = 0; who = new Map(); }
    const w = who.get(ip) || { n: 0, last: [] }; w.last = w.last.filter(x => t - x < 60000);
    if (all >= total || w.n >= perDay || w.last.length >= min) return false;
    all++; w.n++; w.last.push(t); who.set(ip, w); return true;
  };
}
const sourcesOf = content => {
  const cited = [], found = [];
  for (const b of content) { if (b.type === 'text') for (const c of b.citations || []) if (c.url) cited.push(c); if (b.type === 'web_search_tool_result' && Array.isArray(b.content)) found.push(...b.content.filter(r => r.type === 'web_search_result')); }
  const seen = new Set(); return [...cited, ...found].filter(s => !seen.has(s.url) && seen.add(s.url)).slice(0, 30).map(s => ({ url: s.url, title: s.title || '' }));
};

export function makeClaude({ key, model = MODEL, limit = makeLimit(), client = key ? new Anthropic({ apiKey: key, timeout: 100000, maxRetries: 1 }) : null } = {}) {
  return async function ask(o, ip = '') {
    if (!client) return fail(503, 'Claude 키가 없어요.');
    if (!Array.isArray(o?.messages) || !o.messages.length || o.messages.length > 60 || !o.messages.every(okMessage) || o.messages.at(-1).role !== 'user') return fail(400, '알 수 없는 부탁이에요.');
    if (JSON.stringify(o.messages).length > BYTES) return fail(413, '글이 너무 길어요.');
    if (!limit(ip)) return fail(429, '지금은 사용량이 많아요.');
    const tools = o.book === true ? [BOOK_TOOL] : o.web === true ? [{ type: 'web_search_20260318', name: 'web_search', max_uses: 4, user_location: { type: 'approximate', country: 'KR', timezone: 'Asia/Seoul' } }] : [];
    const req = { model, max_tokens: 8000, system: SYSTEM, messages: [...o.messages], output_config: { effort: 'low' }, ...(tools.length ? { tools } : {}),
      ...(/haiku/.test(model) ? {} : { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' }) }; // 거절되면 다른 Claude 모델이 이어서 답해요
    try {
      const content = []; let r;
      for (let i = 0; i < 4; i++) { // 웹 검색이 길어지면 pause_turn으로 멈추니 이어서 부탁
        r = await client.beta.messages.create(req); content.push(...r.content); if (r.stop_reason !== 'pause_turn') break;
        req.messages = [...req.messages, { role: 'assistant', content: r.content }]; if (r.container?.id) req.container = r.container.id;
      }
      console.log('Claude', JSON.stringify({ model: r.model, stop: r.stop_reason, in: r.usage?.input_tokens, out: r.usage?.output_tokens, web: r.usage?.server_tool_use?.web_search_requests || 0 })); // 대화 내용은 남기지 않아요
      if (r.stop_reason === 'tool_use' && o.book === true) return { status: 200, body: { stop: 'tool_use', content: r.content } };
      if (r.stop_reason !== 'end_turn') return fail(502, '답을 끝까지 만들지 못했어요.');
      const last = content.findLastIndex(b => !ASSISTANT.has(b.type)); // 검색하며 한 혼잣말은 빼고 마지막 답만
      return { status: 200, body: { stop: 'end', text: content.slice(last + 1).filter(b => b.type === 'text').map(b => b.text).join(''), sources: sourcesOf(content) } };
    } catch (e) {
      if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) { console.error('Claude 키 오류', e.status); return fail(503, 'Claude 키를 확인해 주세요.'); }
      if (e instanceof Anthropic.RateLimitError) return fail(429, '지금은 사용량이 많아요.');
      if (e instanceof Anthropic.APIError) { console.error('Claude 오류', e.status, e.type || e.name); return fail(502, 'Claude가 응답하지 않아요.'); }
      throw e;
    }
  };
}
