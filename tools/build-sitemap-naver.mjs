/* 네이버 전용 사이트맵 — docs/sitemap-naver.xml
 * robots.txt 의 사이트맵에 없는 한국어 페이지(구글에만 noindex 한 2027 띠·나이별, 2027 일주, 띠 궁합 조합, 절기 등)를 모은다.
 * 2026-12-13 이 페이지들은 어느 사이트맵에도 없어 IndexNow 로 네이버에 알린 적이 없고, 네이버 검색에도 없었다
 * (예: /2027/ddi/monkey/1968/). robots.txt 에는 넣지 않는다 — 구글이 noindex 페이지 목록을 읽을 이유가 없다.
 * 네이버 서치어드바이저에 이 주소를 한 번 제출하고, 배포 때 tools/indexnow.mjs 가 새 주소를 네이버에만 알린다.
 *   node tools/build-sitemap-naver.mjs [docs]
 * 배포 워크플로가 매번 다시 만든다(매일 봇 커밋에도 맞춰지도록). */
import fs from 'node:fs';
import path from 'node:path';

const D = process.argv[2] || 'docs';
const ORIGIN = 'https://' + fs.readFileSync(path.join(D, 'CNAME'), 'utf8').trim();
/* 네이버에 알리지 않을 곳: 다른 언어, 매일 바뀌는 내일 운세, 판매 끝난 리포트 */
const SKIP = /^\/(en|ja|zh|tomorrow|report)\//;

const locs = (x) => [...x.matchAll(/<loc>\s*([^<\s]+)/g)].map((m) => m[1]);
const inRobots = new Set();
const queue = [...fs.readFileSync(path.join(D, 'robots.txt'), 'utf8').matchAll(/^\s*Sitemap:\s*(\S+)/gim)].map((m) => m[1]);
const seen = new Set();
while (queue.length) {
  const u = queue.shift();
  if (seen.has(u)) continue;
  seen.add(u);
  const p = path.join(D, new URL(u).pathname);
  if (!fs.existsSync(p)) continue;
  const x = fs.readFileSync(p, 'utf8');
  if (/<sitemapindex/.test(x)) queue.push(...locs(x)); else locs(x).forEach((l) => inRobots.add(new URL(l).pathname));
}

const pages = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (f.name === 'index.html') pages.push(p);
  }
})(D);

const out = [];
for (const p of pages) {
  const u = '/' + path.relative(D, p).replace(/\\/g, '/').replace(/index\.html$/, '');
  if (u === '/' || SKIP.test(u) || inRobots.has(u)) continue;
  const h = fs.readFileSync(p, 'utf8').slice(0, 12000);
  if (/<meta name="robots" content="[^"]*noindex/i.test(h)) continue;      /* 모든 검색엔진에 뺀 페이지 */
  if (!/<html[^>]*lang="ko/i.test(h)) continue;
  const mod = (h.match(/"dateModified":"(\d{4}-\d{2}-\d{2})/) || [])[1];
  out.push([u, mod]);
}
/* 얕은 주소부터 — 허브에 가까운 페이지가 먼저 알려지도록 */
const depth = (u) => u.split('/').filter(Boolean).length;
out.sort((a, b) => depth(a[0]) - depth(b[0]) || (a[0] < b[0] ? -1 : 1));

const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + out.map(([u, m]) => `  <url><loc>${ORIGIN}${u}</loc>${m ? `<lastmod>${m}</lastmod>` : ''}</url>`).join('\n')
  + '\n</urlset>\n';
fs.writeFileSync(path.join(D, 'sitemap-naver.xml'), xml);
const groups = {};
for (const [u] of out) { const g = u.split('/').slice(0, 3).join('/'); groups[g] = (groups[g] || 0) + 1; }
console.log(`sitemap-naver.xml: ${out.length}개`, Object.entries(groups).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([g, n]) => `${g} ${n}`).join(' · '));
