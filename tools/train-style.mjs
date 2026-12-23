// 그림체 학습. design/style/ 안의 그림(권리가 있는 것만)을 fal.ai로 보내 학습하고 결과 주소를 .env에 적습니다.
// 확인만: node tools/train-style.mjs   실제 학습(돈이 나감): node tools/train-style.mjs --yes
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { env } from '../server.mjs';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), DIR = path.join(ROOT, 'design', 'style'), ENV = path.join(ROOT, '.env');
const STEPS = 1000, PRICE = .0043, TRIGGER = 'dadok manhwa style', files = fs.readdirSync(DIR).filter(f => /\.(jpe?g|png|webp)$/i.test(f)), { FAL_KEY } = env(ENV);
console.log(`그림 ${files.length}장, ${STEPS}단계, 예상 비용 $${(STEPS * PRICE).toFixed(2)} (2026-12-23 fal.ai 가격표 기준)`);
if (files.length < 10) { console.log('design/style/에 같은 그림체의 그림을 10장 이상 넣어주세요. 15~30장이면 더 좋아요.'); process.exit(1); }
if (!FAL_KEY) { console.log('.env에 FAL_KEY를 적어주세요.'); process.exit(1); }
if (!process.argv.includes('--yes')) { console.log('그림이 fal.ai로 전송되고 비용이 나갑니다. 진행하려면 --yes를 붙여주세요.'); process.exit(0); }
const auth = { authorization: 'Key ' + FAL_KEY }, json = { ...auth, 'content-type': 'application/json' }, wait = ms => new Promise(r => setTimeout(r, ms));
const call = async (url, o) => { const r = await fetch(url, o); if (!r.ok) throw Error(`fal.ai 응답 ${r.status}: ${(await r.text()).slice(0, 300)}`); return r; };
const falUrl = u => { const x = new URL(u); if (x.protocol !== 'https:' || !/(^|\.)fal\.run$/.test(x.hostname)) throw Error('알 수 없는 주소'); return u; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dadok-')), zip = path.join(tmp, 'style.zip');
execFileSync(process.platform === 'win32' ? path.join(process.env.SystemRoot, 'System32', 'tar.exe') : 'bsdtar', ['-a', '-cf', zip, '-C', DIR, ...files]);
const up = await (await call('https://rest.fal.ai/storage/upload/initiate?storage_type=fal-cdn-v3', { method: 'POST', headers: json, body: JSON.stringify({ content_type: 'application/zip', file_name: 'style.zip' }) })).json();
await call(up.upload_url, { method: 'PUT', headers: { 'content-type': 'application/zip' }, body: fs.readFileSync(zip) }); fs.rmSync(tmp, { recursive: true });
const job = await (await call('https://queue.fal.run/blackforestlabs/flux-3/klein/base/trainer', { method: 'POST', headers: json, body: JSON.stringify({ images_data_url: up.file_url, trigger_phrase: TRIGGER, steps: STEPS }) })).json();
console.log('학습 번호', job.request_id); let st;
do { await wait(10000); st = await (await call(falUrl(job.status_url), { headers: auth })).json(); console.log(st.status); } while (st.status === 'IN_QUEUE' || st.status === 'IN_PROGRESS');
if (st.status !== 'COMPLETED' || st.error) throw Error('학습 실패: ' + (st.error || st.status));
const out = await (await call(falUrl(job.response_url), { headers: auth })).json();
const rest = fs.readFileSync(ENV, 'utf8').split(/\r?\n/).filter(l => l && !/^FAL_(LORA_URL|TRIGGER)=/.test(l));
fs.writeFileSync(ENV, [...rest, 'FAL_LORA_URL=' + out.lora_file.url, 'FAL_TRIGGER=' + TRIGGER, ''].join('\n')); console.log('끝났어요. node server.mjs를 다시 켜면 이 그림체로 그려요.');
