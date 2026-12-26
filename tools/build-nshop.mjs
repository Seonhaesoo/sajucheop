/* 네이버 쇼핑커넥트 랜덤 상품 칸 — 구글 시트(웹에 게시한 CSV)를 읽어 docs/js/nshop-items.json 을 만든다.
 *
 *  시트 주소: tools/nshop-sheet.txt 한 줄(없으면 아무것도 안 함). 시험할 때는  node tools/build-nshop.mjs 파일.csv
 *  시트 칸(첫 줄 제목으로 찾음, 순서 상관없음):
 *    링크      쇼핑커넥트에서 복사한 링크(naver.me/… 등 네이버 주소만 받는다)   — 필수
 *    상품 이름  사이트에 보일 이름                                             — 필수(없으면 그 줄은 뺀다)
 *    분류      선물 / 출산 / 태교 … 페이지의 data-nshop 값과 같으면 그 페이지에 먼저 나온다. 비우면 어디든
 *    할인율·가격날짜  확장이 상품 페이지에서 읽은 값. 가격은 읽은 날에서 7일까지만 보인다
 *    사진·가격  비워 두면 네이버 쇼핑 검색 API로 채운다(NAVER_CLIENT_ID / NAVER_CLIENT_SECRET 있을 때)
 *    메모      무시
 *  스마트스토어 상품 페이지는 자동 접속을 막아서(429) 열지 않는다. naver.me 는 넘겨주는 주소(Location)만 본다.
 *  사이트(사주첩·꿈첩·생일첩)는 https://sajucheop.com/js/nshop.js 가 이 파일을 읽어 그린다.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'docs/js/nshop-items.json');
const CONF = path.join(ROOT, 'tools/nshop-sheet.txt');
const ID = process.env.NAVER_CLIENT_ID, SECRET = process.env.NAVER_CLIENT_SECRET;
const MAX = 60;

const old = (() => { try { return JSON.parse(fs.readFileSync(OUT, 'utf8')); } catch { return { items: [] }; } })();
const oldBy = new Map((old.items || []).map((x) => [x.u, x]));

function parseCsv(t) {
  const rows = []; let row = [], cell = '', q = false;
  t = t.replace(/^﻿/, '');
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
    if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.map((r) => r.map((c) => c.trim())).filter((r) => r.some(Boolean));
}

const okLink = (u) => { try { const x = new URL(u); return x.protocol === 'https:' && /(^|\.)(naver\.me|naver\.com)$/.test(x.hostname); } catch { return false; } };
const okImg = (u) => { try { const x = new URL(u); return x.protocol === 'https:' && /(^|\.)(pstatic\.net|naver\.net|naver\.com)$/.test(x.hostname); } catch { return false; } };
const clean = (s, n) => String(s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const num = (s) => { const v = parseInt(String(s || '').replace(/[^\d]/g, ''), 10); return v > 0 ? v : 0; };

async function productNo(u) {   /* naver.me 가 넘겨주는 주소에서 상품 번호만(상품 페이지는 열지 않음) */
  const m0 = u.match(/products\/(\d+)/); if (m0) return m0[1];
  if (!/naver\.me\//.test(u)) return '';
  try {
    const r = await fetch(u, { method: 'HEAD', redirect: 'manual' });
    const loc = r.headers.get('location') || '';
    const m = decodeURIComponent(loc).match(/(?:products\/|channelProductNo=)(\d+)/);
    return m ? m[1] : '';
  } catch { return ''; }
}

async function search(name, no) {
  if (!ID || !SECRET) return null;
  try {
    const r = await fetch('https://openapi.naver.com/v1/search/shop.json?display=10&query=' + encodeURIComponent(name), { headers: { 'X-Naver-Client-Id': ID, 'X-Naver-Client-Secret': SECRET } });
    if (!r.ok) { console.log('검색 API', r.status); return null; }
    const j = await r.json(); const L = j.items || [];
    const hit = no && L.find((x) => String(x.link).includes(no) || String(x.productId) === no);   /* 번호가 같은 상품만 — 비슷한 이름의 다른 상품 가격을 쓰지 않게 */
    return hit ? { img: hit.image, p: num(hit.lprice) } : null;
  } catch { return null; }
}

async function main() {
  let csv = '';
  const arg = process.argv[2];
  if (arg) csv = fs.readFileSync(arg, 'utf8');
  else {
    const url = fs.existsSync(CONF) ? fs.readFileSync(CONF, 'utf8').trim() : '';
    if (!url) { console.log('nshop: 시트 주소 없음 — 그대로 둠'); return; }
    const r = await fetch(url, { redirect: 'follow' });
    if (!r.ok) { console.log('nshop: 시트를 못 읽음', r.status, '— 그대로 둠'); return; }
    csv = await r.text();
    if (/^\s*</.test(csv)) { console.log('nshop: CSV가 아님(웹에 게시 형식 확인) — 그대로 둠'); return; }
  }
  const rows = parseCsv(csv); if (!rows.length) { console.log('nshop: 빈 시트'); return; }
  const head = rows[0].map((h) => h.replace(/\s/g, ''));
  const col = (...names) => head.findIndex((h) => names.some((n) => h.includes(n)));
  const cL = col('링크', 'link', 'url'), cN = col('이름', '상품', 'name'), cC = col('분류', 'cat'), cI = col('사진', '이미지', 'img', 'image'), cP = head.findIndex((h) => h === '가격' || h === 'price'), cR = col('할인율'), cD = col('가격날짜');
  if (cL < 0) { console.log('nshop: "링크" 칸이 없음'); return; }
  const items = [], seen = new Set(), today = new Date().toISOString().slice(0, 10);
  for (const r of rows.slice(1)) {
    const u = (r[cL] || '').replace(/^(?!https?:)/, 'https://').trim();
    if (!okLink(u) || seen.has(u)) continue;
    const n = clean(cN >= 0 ? r[cN] : '', 60);
    if (!n) { console.log('nshop: 이름 없음, 뺌 —', u); continue; }
    seen.add(u);
    const prev = oldBy.get(u) || {};
    const it = { u, n, c: clean(cC >= 0 ? r[cC] : '', 10) };
    let img = cI >= 0 && okImg(r[cI]) ? r[cI] : '';
    let p = cP >= 0 ? num(r[cP]) : 0, rate = cR >= 0 ? num(r[cR]) : 0, pd = cD >= 0 && /^\d{4}-\d\d-\d\d$/.test(r[cD]) ? r[cD] : '';
    if (rate > 95) rate = 0;
    if (ID) {   /* API 있으면 매일 가격·사진을 새로 */
      const no = prev.no || (await productNo(u));
      const s = await search(n, no);
      if (s) { if (!img && okImg(s.img)) img = s.img; if (s.p) { if (s.p !== p) rate = 0; p = s.p; pd = today; } }
      if (no) it.no = no;
    }
    if (!img && prev.n === n) img = prev.img || '';
    if (img) it.img = img;
    if (p) { it.p = p; if (rate) it.r = rate; if (pd) it.pd = pd; }
    items.push(it);
    if (items.length >= MAX) break;
  }
  const out = { updated: today, items };
  const before = JSON.stringify({ ...old, updated: '' }), after = JSON.stringify({ ...out, updated: '' });
  if (before === after) { console.log(`nshop: 바뀐 것 없음 (${items.length}개)`); return; }
  fs.writeFileSync(OUT, JSON.stringify(out));
  console.log(`nshop: ${items.length}개 → docs/js/nshop-items.json (사진 ${items.filter((x) => x.img).length}, 가격 ${items.filter((x) => x.p).length})`);
}
main();
