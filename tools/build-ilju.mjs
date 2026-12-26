/* 60일주 사전 생성 — /ilju/<slug>/ 60장 + /ilju/ 인덱스 + sitemap-ilju.xml
 * 본문은 tools/ilju-data.mjs(손으로 씀), 지장간·십성·궁합은 엔진으로 붙인다.
 * 사용: node tools/build-ilju.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { loadEngine, ROOT_DIR } from './engine.mjs';
import { shell, esc, breadcrumb } from './page-shell.mjs';
import { ILJU, UN_LINE, SPOUSE_LINE } from './ilju-data.mjs';
import { josa } from './ddi-data.mjs';
import { TOP } from './ilju-top.mjs';

const { M, C, W } = loadEngine(['shensha', 'sinsal']);
const T = W.Shensha.T, STARS = W.Sinsal.STARS;
const SITE = 'https://sajucheop.com';
const DOCS = path.join(ROOT_DIR, 'docs');
const PUBLISHED = '2026-09-05';
const MODIFIED_TXT = '2026-12-26';   /* 첫 화면에 짧은 답, 신살 — dateModified·사이트맵 lastmod */
const MODIFIED_INDEX = '2026-10-03';
const GUIDE = ['ilgan-gapmok', 'ilgan-eulmok', 'ilgan-byeonghwa', 'ilgan-jeonghwa', 'ilgan-muto', 'ilgan-gito', 'ilgan-gyeonggeum', 'ilgan-singeum', 'ilgan-imsu', 'ilgan-gyesu'];
const STEM_HAP = { 0: 5, 5: 0, 1: 6, 6: 1, 2: 7, 7: 2, 3: 8, 8: 3, 4: 9, 9: 4 };
const STEM_CHUNG = { 0: 6, 6: 0, 1: 7, 7: 1, 2: 8, 8: 2, 3: 9, 9: 3 };
const GEN = M.elCycle.gen;
const CTRL = {};
Object.keys(GEN).forEach((k) => { CTRL[k] = GEN[GEN[k]]; });

const stemIdx = (han) => M.STEMS.findIndex((s) => s.han === han);
const branchIdx = (han) => M.BRANCHES.findIndex((b) => b.han === han);

/* 데이터에 인덱스 붙이기 + 60갑자 순서 검증 */
const list = ILJU.map((e) => Object.assign({}, e, { s: stemIdx(e.han[0]), b: branchIdx(e.han[1]) }));
list.forEach((e, i) => {
  if (e.s !== i % 10 || e.b !== i % 12) throw new Error('60갑자 순서 불일치: ' + e.han + ' at ' + i);
});

/* 일주끼리의 궁합 점수 — 링크 궁합(gunghap.js score)의 천간·지지 가중치와 같은 기준(2026-09-13 영문 기준으로 통일) */
function pairScore(a, b) {
  let s = 0;
  const sa = M.STEMS[a.s], sb = M.STEMS[b.s];
  if (STEM_HAP[a.s] === b.s) s += 18;
  else if (STEM_CHUNG[a.s] === b.s) s -= 12;
  else if (GEN[sa.el] === sb.el || GEN[sb.el] === sa.el) s += 10;
  else if (sa.el === sb.el) s += 4;
  else s -= 6;
  const br = M.branchRelation(a.b, b.b);
  if (br === '육합') s += 12; else if (br === '삼합') s += 10; else if (br === '충') s -= 16;
  if (sa.yang !== sb.yang) s += 4;
  return s;
}
function relWord(a, b) {
  const parts = [];
  if (STEM_HAP[a.s] === b.s) parts.push('천간합');
  else if (STEM_CHUNG[a.s] === b.s) parts.push('천간충');
  else if (GEN[M.STEMS[a.s].el] === M.STEMS[b.s].el) parts.push('내가 상대를 생함');
  else if (GEN[M.STEMS[b.s].el] === M.STEMS[a.s].el) parts.push('상대가 나를 생함');
  const br = M.branchRelation(a.b, b.b);
  if (br === '육합') parts.push('일지 육합'); else if (br === '삼합') parts.push('일지 삼합'); else if (br === '충') parts.push('일지 충');
  return parts.join(' · ') || '무난한 사이';
}

/* 일주 두 글자만으로 정해지는 신살 — 규칙은 js/shensha.js 와 같은 표. 도화·역마·화개처럼 다른 기둥이 있어야 정해지는 별은 /sinsal/ 에서 찾는다 */
function dayStars(e) {
  const on = { hongyeom: T.HONGYEOM[e.s].includes(e.b), nobleman: T.NOBLE[e.s].includes(e.b), munchang: T.MUNCHANG[e.s] === e.b, tiger: T.TIGER.includes(e.han), kui: !!T.KUI[e.han], blade: T.BLADE[e.s] === e.b };
  return W.Sinsal.ORDER.filter((k) => on[k]);
}
const JOB = (e) => e.work.split(/처럼| 일이/)[0];
list.forEach((e) => { if (!TOP[e.kor] || TOP[e.kor].length !== 3) throw new Error('짧은 답 없음: ' + e.kor); });

const STYLE = `<style>
    .ij-meta { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 4px; }
    .ij-meta span { font-size: 12px; padding: 3px 9px; border: 1px solid var(--line); border-radius: 999px; color: var(--muted); }
    .ij-meta span b { color: var(--ink); font-weight: 600; }
    .ij-han { font-family: 'Noto Serif KR', serif; font-size: 48px; font-weight: 700; letter-spacing: 0.08em; color: var(--seal); line-height: 1; margin: 6px 0 14px; }
    .ij-list { list-style: none; padding: 0; margin: 6px 0 0; }
    .ij-list li { padding: 9px 0; border-bottom: 1px solid var(--line-soft); font-size: 14px; line-height: 1.6; }
    .ij-list li b { font-family: 'Noto Serif KR', serif; }
    .ij-list li a { text-decoration: none; }
    .ij-tag { font-size: 11px; padding: 1px 7px; border-radius: 999px; border: 1px solid var(--line); color: var(--muted); margin-left: 6px; vertical-align: 1px; }
    .ij-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 8px 0 18px; }
    .ij-grid a { display: block; padding: 10px 8px; background: #FFFDF9; border: 1px solid var(--line-soft); border-radius: 10px; text-decoration: none; color: inherit; text-align: center; }
    .ij-grid a b { display: block; font-family: 'Noto Serif KR', serif; font-size: 16px; }
    .ij-grid a small { display: block; font-size: 11px; color: var(--faint); margin-top: 3px; line-height: 1.4; }
    .ij-grid a.cur { border-color: var(--seal); background: #FBF3E6; }
    .ij-group { margin-top: 22px; }
    .ij-group h2 a { text-decoration: none; }
  </style>`;
/* 일주 한 장의 첫 화면 답 — 인덱스에는 넣지 않는다 */
const STYLE_TOP = `
  <style>
    .ij-top { display: flex; align-items: center; gap: 14px; }
    .ij-top .ij-han { margin: 0; font-size: 44px; letter-spacing: 0; writing-mode: vertical-rl; }
    .ij-top .ga-title { margin: 0; }
    .ij-top p { margin: 4px 0 0; font-size: 15px; color: var(--muted); }
    .ij-ans { margin: 16px 0 0; padding: 4px 16px; background: #FFFDF9; border: 1px solid var(--line); border-radius: 16px; }
    .ij-ans > div { display: grid; grid-template-columns: 66px 1fr; gap: 10px; padding: 11px 0; font-size: 15px; line-height: 1.5; }
    .ij-ans > div + div { border-top: 1px dashed var(--line); }
    .ij-ans dt { font-size: 13.5px; line-height: 1.7; font-weight: 700; color: var(--seal); }
    .ij-ans dd { margin: 0; color: var(--ink); word-break: keep-all; }
    .ij-ans dd small { color: var(--muted); font-size: 13px; }
    .ij-ans dd a { display: inline-flex; align-items: center; min-height: 40px; margin: -8px 14px -8px 0; font-weight: 700; color: var(--ink); text-decoration: underline; text-decoration-color: var(--underline); text-underline-offset: 4px; }
    .ij-two { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 10px 0 6px; }
    .ij-two a { display: flex; align-items: center; justify-content: center; min-height: 48px; padding: 0 6px; border: 1px solid var(--ink); border-radius: 12px; font-size: 14.5px; font-weight: 700; text-align: center; text-decoration: none; word-break: keep-all; color: var(--ink); }
    .ij-two a:first-child { background: var(--ink); color: #F6F1E8; }
  </style>`;
const NAV = (rel) => [{ href: rel, label: '사주 보기' }, { href: rel + 'guide/', label: '서재' }, { href: rel + 'ilju/', label: '일주 사전' }];

function write(relPath, html) {
  const file = path.join(DOCS, relPath, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

const urls = [];

list.forEach((e, i) => {
  const rel = '../../';
  const st = M.STEMS[e.s], br = M.BRANCHES[e.b];
  const ch = C.of(st.han);
  const hidden = M.JIJANGGAN[e.b];
  const mainSip = M.branchSipseong(e.s, e.b);
  const hiddenHtml = hidden.map((h, k) => {
    const hs = M.STEMS[h];
    const sip = M.sipseongOf(e.s, h);
    return `<b>${hs.kor}${hs.el}(${hs.han})</b> — ${sip}${k === hidden.length - 1 ? ' <span class="ij-tag">본기</span>' : ''}`;
  }).join('<br>');
  const siblings = list.filter((x) => x.s === e.s);
  const prev = list[(i + 59) % 60], next = list[(i + 1) % 60];

  /* 궁합 순위 */
  const scored = list.filter((x) => x !== e).map((x) => ({ x, sc: pairScore(e, x) })).sort((p, q) => q.sc - p.sc);
  const best = scored.slice(0, 5), worst = scored.slice(-3).reverse();
  const fmtPair = ({ x, sc }) => `<li><b><a href="${rel}ilju/${x.slug}/">${x.kor}일주(${x.han})</a></b> <span class="ij-tag">${relWord(e, x)}</span> — ${x.alias}</li>`;
  const [good, weak, loveTop] = TOP[e.kor];
  const stars = dayStars(e);
  const starA = (k) => `<a href="${rel}${STARS[k].guide ? 'guide/' + STARS[k].guide + '.html' : 'sinsal/'}">${STARS[k].ko}</a>`;
  const kuiNote = stars.includes('kui') && T.KUI[e.han] !== 'core' ? ' 무술·무진 일주는 괴강으로 보는 곳도, 안 보는 곳도 있습니다.' : '';
  const starTop = stars.length ? stars.map(starA).join('') : '일주에는 없어요 <small>다른 기둥에 있을 수 있어요</small>';
  const starBody = (stars.length ? `<ul class="ij-list">
        ${stars.map((k) => `<li><b>${starA(k)}</b> <span class="ij-tag">${STARS[k].han}</span> — ${STARS[k].one}</li>`).join('\n        ')}
      </ul>${kuiNote ? `\n      <p>${kuiNote.trim()}</p>` : ''}
      <p>` : '<p>일주 두 글자만으로 붙는 신살은 없습니다. ') + `도화살·역마살·화개살은 태어난 해와 달까지 봐야 합니다. <a href="${rel}sinsal/">생일로 내 신살 찾기</a></p>`;

  const title = `${e.kor}일주(${e.han}) 특징 — 성격·연애·직업·궁합`;
  const desc = `${e.kor}일주는 ${good}. ${weak}. 연애, 어울리는 일, 신살, 잘 맞는 일주와 2027년 운세까지.`;

  const body = `
  <article class="guide-article">
    <div class="ga-overline"><a href="${rel}ilju/" style="color: inherit; text-decoration: none;">60일주 사전</a> · ${i + 1} / 60</div>
    <div class="ij-top"><div class="ij-han" aria-hidden="true">${e.han}</div>
      <div><h1 class="ga-title">${e.kor}일주 특징</h1><p>${esc(e.alias)}</p></div></div>
    <dl class="ij-ans">
      <div><dt>좋은 점</dt><dd>${good}</dd></div>
      <div><dt>아쉬운 점</dt><dd>${weak}</dd></div>
      <div><dt>연애</dt><dd>${loveTop}</dd></div>
      <div><dt>어울리는 일</dt><dd>${esc(JOB(e))}</dd></div>
      <div><dt>잘 맞는 짝</dt><dd>${best.slice(0, 3).map(({ x }) => `<a href="${rel}ilju/${x.slug}/">${x.kor}</a>`).join('')}</dd></div>
      <div><dt>신살</dt><dd>${starTop}</dd></div>
    </dl>
    <div class="ij-two"><a href="${rel}2027/ilju/${e.slug}/">${e.kor}일주 2027년 운세</a><a href="${rel}sinsal/">내 신살 찾기</a></div>

    <div class="ga-body">
      <h2>${e.kor}일주 성격</h2>
      <p>${esc(e.core)}</p>

      <h2>연애와 배우자</h2>
      <p>${esc(e.love)}</p>

      <h2>일과 재물</h2>
      <p>${esc(e.work)}</p>

      <h2>잘 맞는 일주</h2>
      <p>천간의 합·생과 일지의 합을 기준으로 고른 다섯입니다. 일주만으로 보는 궁합이라 참고용이고, 여덟 글자를 다 넣으면 <a href="${rel}gunghap/">두 사람 궁합</a>에서 점수까지 나옵니다.</p>
      <ul class="ij-list">
        ${best.map(fmtPair).join('\n        ')}
      </ul>
      <h2>조심할 일주</h2>
      <ul class="ij-list">
        ${worst.map(fmtPair).join('\n        ')}
      </ul>

      <h2>${e.kor}일주의 신살</h2>
      ${starBody}

      <h2>두 글자를 풀어 보면</h2>
      <div class="ij-meta">
        <span>일간 <b>${st.kor}${st.el}</b></span><span>일지 <b>${br.kor}${br.el}</b></span><span>일지 십성 <b>${mainSip}</b></span><span>12운성 <b>${e.un}</b></span>
      </div>
      <p>일간은 나, 일지는 나의 안방이자 배우자 자리입니다. ${st.kor}${st.el} 일간은 <a href="${rel}guide/${GUIDE[e.s]}.html">${esc(ch.metaphor)}</a>처럼 ${esc(ch.essence)}입니다. ${br.kor}(${br.han}) 안에는 하늘 글자가 ${hidden.length}개 숨어 있습니다(지장간).</p>
      <p>${hiddenHtml}</p>
      <p>${SPOUSE_LINE[mainSip]}</p>
      <p>${UN_LINE[e.un]}</p>

      <h2>한 줄 조언</h2>
      <p><b>${esc(e.advice)}</b></p>

      <h2>같은 ${st.kor}${st.el} 일간의 여섯 일주</h2>
      <div class="ij-grid">
        ${siblings.map((x) => `<a href="${rel}ilju/${x.slug}/"${x === e ? ' class="cur"' : ''}><b>${x.han}</b><small>${x.kor}일주<br>${esc(x.alias)}</small></a>`).join('\n        ')}
      </div>

      <p class="callout">← <a href="${rel}ilju/${prev.slug}/">${prev.kor}일주</a> · <a href="${rel}ilju/${next.slug}/">${next.kor}일주</a> → · <a href="${rel}ilju/">60일주 전체</a> · <a href="${rel}guide/${GUIDE[e.s]}.html">${st.kor}${st.el} 일간 사전</a> · <a href="${rel}2027/ilju/${e.slug}/"><b>${e.kor}일주 2027년 운세</b></a></p>
    </div>

    <div class="ga-cta">
      <a class="btn-primary" href="${rel}"><span class="seal-dot" aria-hidden="true"></span><span>내 일주가 ${e.kor}일주인지 확인하기</span></a>
      <p class="form-microcopy" style="margin-top: 10px;">생년월일만 넣으면 10초. 절기 시각과 야자시까지 반영한 정밀 만세력으로 일주를 세웁니다.</p>
    </div>
  </article>`;

  const url = `/ilju/${e.slug}/`;
  const PY_S = ['jia', 'yi', 'bing', 'ding', 'wu', 'ji', 'geng', 'xin', 'ren', 'gui'], PY_B = ['zi', 'chou', 'yin', 'mao', 'chen', 'si', 'wu', 'wei', 'shen', 'you', 'xu', 'hai'];
  const enUrl = `${SITE}/en/guide/day-pillar/${PY_S[e.s]}-${PY_B[e.b]}/`;
  write(url.slice(1), shell({
    rel, title, desc, canonical: SITE + url, nav: NAV(rel), ogTitle: `${e.kor}일주(${e.han}) — ${e.alias}`,
    extraHead: STYLE + STYLE_TOP + `\n  <link rel="alternate" hreflang="ko" href="${SITE}${url}">\n  <link rel="alternate" hreflang="en" href="${enUrl}">`,
    jsonld: [breadcrumb([{ name: '사주첩', url: SITE + '/' }, { name: '60일주 사전', url: SITE + '/ilju/' }, { name: `${e.kor}일주`, url: SITE + url }]),
      { '@context': 'https://schema.org', '@type': 'Article', headline: title, description: desc, datePublished: PUBLISHED, dateModified: MODIFIED_TXT, inLanguage: 'ko', author: { '@type': 'Organization', name: '사주첩' }, publisher: { '@type': 'Organization', name: '사주첩' }, mainEntityOfPage: SITE + url }],
    body
  }));
  urls.push(SITE + url);
});

/* 인덱스 — 일간별 6개씩 */
{
  const rel = '../';
  const groups = M.STEMS.map((st, s) => {
    const ch = C.of(st.han);
    const cells = list.filter((x) => x.s === s).map((x) => `<a href="${rel}ilju/${x.slug}/"><b>${x.han}</b><small>${x.kor}일주<br>${esc(x.alias)}</small></a>`).join('\n        ');
    return `<div class="ij-group"><h2><a href="${rel}guide/${GUIDE[s]}.html">${st.kor}${st.el}(${st.han}) 일간</a> <span class="ij-tag">${esc(ch.name)}</span></h2><div class="ij-grid">\n        ${cells}\n      </div></div>`;
  }).join('\n');
  const title = '60일주 사전 — 갑자일주부터 계해일주까지 성격·연애·궁합';
  const desc = '태어난 날의 두 글자, 일주(日柱) 60가지를 모두 풀었습니다. 일간 캐릭터와 일지의 지장간·십성·12운성으로 읽는 성격, 배우자 자리, 어울리는 일, 잘 맞는 일주와 조심할 일주.';
  const body = `
  <article class="guide-article">
    <div class="ga-overline">60일주 사전</div>
    <h1 class="ga-title">일주(日柱) 60가지 —<br>내가 태어난 날의 두 글자</h1>
    <p class="ga-meta">사주첩 서재 · 일간 10 × 일지 12의 조합 60</p>
    <p class="ga-lead">사주의 주인공은 일간이지만, 그 일간이 어떤 자리에 앉았는지가 사람의 결을 정합니다. 같은 갑목이라도 물 위(갑자)와 바위 위(갑신)는 전혀 다른 나무가 됩니다. 60가지 일주를 일간별로 묶었습니다. 내 일주는 <a href="${rel}">생일만 넣으면 10초</a> 만에 확인할 수 있습니다.</p>
    <div class="ga-body">
      ${groups}
      <p class="callout"><a href="${rel}guide/ilgan.html">일간이란</a> · <a href="${rel}guide/jijanggan.html">지장간이란</a> · <a href="${rel}guide/sipseong.html">십성 한눈에</a></p>
    </div>
    <div class="ga-cta">
      <a class="btn-primary" href="${rel}"><span class="seal-dot" aria-hidden="true"></span><span>내 일주 확인하기</span></a>
    </div>
  </article>`;
  write('ilju', shell({ rel, title, desc, canonical: SITE + '/ilju/', nav: NAV(rel), extraHead: STYLE + `\n  <link rel="alternate" hreflang="ko" href="${SITE}/ilju/">\n  <link rel="alternate" hreflang="en" href="${SITE}/en/guide/day-pillar/">`, ogTitle: '60일주 사전',
    jsonld: breadcrumb([{ name: '사주첩', url: SITE + '/' }, { name: '60일주 사전', url: SITE + '/ilju/' }]), body }));
  urls.unshift(SITE + '/ilju/');
}

/* 사이트맵 + robots */
fs.writeFileSync(path.join(DOCS, 'sitemap-ilju.xml'), ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
  .concat(urls.map((u) => `  <url><loc>${u}</loc><lastmod>${u.endsWith('/ilju/') ? MODIFIED_INDEX : MODIFIED_TXT}</lastmod></url>`)).concat(['</urlset>', '']).join('\n'));
const robotsPath = path.join(DOCS, 'robots.txt');
let robots = fs.readFileSync(robotsPath, 'utf8');
if (!robots.includes('sitemap-ilju.xml')) fs.writeFileSync(robotsPath, robots.trimEnd() + '\nSitemap: https://sajucheop.com/sitemap-ilju.xml\n');

/* 앱에서 쓸 slug 표 (일주 인덱스 순) */
fs.writeFileSync(path.join(DOCS, 'js', 'ilju-slugs.js'), '/* 60일주 사전 URL slug·별칭 — tools/build-ilju.mjs 가 생성 */\nwindow.ILJU_SLUGS = ' + JSON.stringify(list.map((x) => x.slug)) + ';\nwindow.ILJU_ALIAS = ' + JSON.stringify(list.map((x) => x.alias)) + ';\n');
console.log(`60일주 사전 생성 — ${urls.length - 1}장 + 인덱스, sitemap-ilju.xml, js/ilju-slugs.js`);
