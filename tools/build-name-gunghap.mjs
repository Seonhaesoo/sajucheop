/* 이름 궁합 — /gunghap/name/ 한 장 (2026-12-26). 획수표와 보기는 js/name-gunghap.js 의 값을 그대로 읽어 그린다.
 * 사이트맵(sitemap-gunghap.xml)에는 build-gunghap.mjs 가 넣는다. 사용: node tools/build-name-gunghap.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { loadEngine, ROOT_DIR } from './engine.mjs';
import { shell, breadcrumb } from './page-shell.mjs';

const { W } = loadEngine(['name-gunghap']);
const N = W.NameGunghap;
const SITE = 'https://sajucheop.com', rel = '../../';
const chips = (list) => `<div class="ng-tbl">${[...list].map((c) => `<span><b>${c}</b>${N.S[c]}</span>`).join('')}</div>`;
const A = '이몽룡', B = '성춘향', ex = N.play(A, B);
const pyramid = `<div class="ng-pyr still" role="img" aria-label="${A}과 ${B}의 이름 궁합 ${ex.percent}%"><div class="ng-row ng-names">${ex.seq.map((s) => `<span class="${s.who ? 'you' : 'me'}">${s.ch}</span>`).join('')}</div>${
  ex.rows.map((r, i) => `<div class="ng-row${i === ex.rows.length - 1 ? ' last' : ''}">${r.map((n) => `<span>${n}</span>`).join('')}</div>`).join('')}</div>`;

const STYLE = `<style>
    .ga-lead, .ng-ex + ol { word-break: keep-all; }
    .g2 .ng-pair input::placeholder { font-size: 15px; font-weight: 400; }
    #ng, #ng-out { scroll-margin-top: 12px; }
    .ng-pair { display: grid; grid-template-columns: 1fr auto 1fr; gap: 8px; align-items: end; }
    .ng-pair label { min-width: 0; font-size: 13.5px; font-weight: 700; color: #E0B04A; }
    .ng-pair input { margin-top: 6px; text-align: center; }
    .g2 .ng-pair input[type=text] { height: 48px; font-size: 18px; }
    .ng-pair i { font-style: normal; font-size: 18px; line-height: 48px; color: #F08265; }
    .ng-out { margin: 0 0 22px; padding: 22px 12px 18px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; text-align: center; outline: none; }
    .ng-out[hidden] { display: none; }
    .ng-row { display: flex; justify-content: center; gap: 4px; margin-bottom: 5px; animation: ng-in .36s ease both; }
    .ng-row span { flex: 0 1 34px; min-width: 0; height: 32px; line-height: 32px; font-size: 17px; font-variant-numeric: tabular-nums; border-radius: 8px; background: var(--paper); color: var(--ink); }
    .ng-names { animation: none; }
    .ng-names span { background: none; font-family: var(--serif); font-size: 21px; font-weight: 700; }
    .ng-names .me { color: var(--seal); }
    .ng-row.last span { background: var(--seal); color: #F6F1E8; font-weight: 700; }
    .ng-end { animation: ng-in .4s ease both; }
    .still .ng-row { animation: none; }
    .ng-pct { margin: 10px 0 0; font-family: var(--serif); font-size: 56px; line-height: 1.15; font-weight: 700; color: var(--seal); }
    .ng-pct small { font-size: 24px; margin-left: 2px; }
    .ng-line { margin: 4px 8px 0; font-size: 16px; line-height: 1.6; font-weight: 700; color: var(--ink); word-break: keep-all; }
    .ng-turn { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; max-width: 380px; margin: 18px auto 0; }
    .ng-turn button, .ng-btns button { min-height: 46px; padding: 0 6px; border: 1px solid var(--line); border-radius: 10px; background: #fff; color: var(--ink); font: inherit; font-size: 14px; cursor: pointer; }
    .ng-turn button[aria-pressed="true"] { background: var(--ink); border-color: var(--ink); color: var(--paper); }
    .ng-gap { margin: 8px 0 0; font-size: 13px; color: var(--muted); }
    .ng-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; max-width: 380px; margin: 14px auto 0; }
    .ng-btns button:first-child { background: var(--seal); border-color: var(--seal); color: #F6F1E8; font-weight: 700; }
    .ng-said { min-height: 20px; margin: 6px 0 0; font-size: 13px; color: var(--muted); }
    .ng-real { display: block; max-width: 380px; margin: 8px auto 0; padding: 13px 14px; border-radius: 12px; background: var(--dark-card); color: #CFC5B4; font-size: 14px; line-height: 1.5; text-decoration: none; }
    .ng-real b { display: block; font-size: 16px; color: #E0B04A; }
    .ng-real:hover { color: #F3EDE0; }
    .ng-tbl { display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; margin: 10px 0 14px; }
    .ng-tbl span { padding: 7px 0; text-align: center; font-size: 13px; color: var(--muted); background: #FFFDF9; border: 1px solid var(--line-soft); border-radius: 8px; }
    .ng-tbl b { display: block; font-size: 18px; line-height: 1.3; color: var(--ink); }
    .ng-ex { margin: 14px 0; padding: 18px 10px 12px; text-align: center; background: var(--card); border: 1px solid var(--line-soft); border-radius: 14px; }
    @keyframes ng-in { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: none; } }
    @media (prefers-reduced-motion: reduce) { .ng-row, .ng-end { animation: none; } }
  </style>`;

const body = `
  <article class="guide-article">
    <div class="ga-overline"><a href="${rel}gunghap/" style="color: inherit; text-decoration: none;">궁합</a> · 재미로 보기</div>
    <h1 class="ga-title">이름 궁합</h1>
    <p class="ga-lead">공책에 적어 보던 그 놀이예요.<br>두 이름의 획수를 더하고 더해 두 자리가 남으면, 그게 점수!</p>
    <div class="quick-saju g2" id="ng">
      <form action="." onsubmit="return false;">
        <div class="ng-pair">
          <label for="ng-a">나<input type="text" id="ng-a" maxlength="12" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="내 이름"></label>
          <i aria-hidden="true">♥</i>
          <label for="ng-b">상대<input type="text" id="ng-b" maxlength="12" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="상대 이름"></label>
        </div>
        <p class="g2-msg" role="alert"></p>
        <button type="submit" class="qs-btn">이름 궁합 보기</button>
      </form>
      <p class="qs-note">성까지 붙여 2~4글자 · 이름은 저장하거나 보내지 않아요</p>
    </div>
    <div class="ng-out" id="ng-out" tabindex="-1" aria-label="이름 궁합 결과" hidden></div>
    <script src="/js/name-gunghap.js" defer></script>
    <div class="ga-body">
      <h2>이렇게 세요</h2>
      <div class="ng-ex">${pyramid}</div>
      <ol>
        <li>두 이름을 한 글자씩 번갈아 적고, 글자마다 획수를 세요. 이름 길이가 다르면 남는 글자는 뒤에 이어 적어요.</li>
        <li>옆에 있는 두 수를 더해 아래에 적어요. 두 자리 수가 되면 끝자리만 써요.</li>
        <li>두 자리가 남으면 끝. 위 보기는 <b>${ex.percent}%</b>예요.</li>
      </ol>
      <h2>여기서 쓰는 획수표</h2>
      ${chips('ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ')}
      ${chips('ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㅐㅒㅔㅖ')}
      <p>ㄲ·ㅘ·ㄺ처럼 겹친 글자는 낱글자 획수를 더해요. </p>
      <p><span style="white-space: nowrap;">ㅈ·ㅊ·ㅎ은</span> 사람마다 세는 법이 달라요. 다르게 세면 점수도 바뀌어요.</p>
      <p class="callout">이름 궁합은 놀이라서 사주와는 관계가 없어요. 제대로 보고 싶다면 <a href="${rel}gunghap/#g2">두 사람 생일로 보는 궁합</a>을 보세요. <a href="${rel}ddi-gunghap/">띠 궁합</a>과 <a href="${rel}naming/pulyi/">이름 풀이</a>도 있어요.</p>
    </div>
  </article>`;

const html = shell({
  rel, body, noMid: true, og: 'name-gunghap',
  title: '이름 궁합 테스트 — 두 이름 획수로 보는 궁합 점수',
  desc: '두 사람 이름을 넣으면 획수를 더해 가는 과정과 궁합 점수를 바로 보여 줘요. 내가 먼저일 때와 상대가 먼저일 때 점수도 함께, 여기서 쓰는 한글 획수표도 있어요.',
  canonical: SITE + '/gunghap/name/', ogTitle: '이름 궁합 — 우리 이름은 몇 점?', extraHead: STYLE,
  nav: [{ href: rel, label: '사주 보기' }, { href: rel + 'gunghap/', label: '생일 궁합' }, { href: rel + 'ddi-gunghap/', label: '띠 궁합' }],
  footerNote: '이름 궁합은 재미로 보는 놀이입니다.',
  jsonld: breadcrumb([{ name: '사주첩', url: SITE + '/' }, { name: '일간 궁합', url: SITE + '/gunghap/' }, { name: '이름 궁합', url: SITE + '/gunghap/name/' }]),
});
const dir = path.join(ROOT_DIR, 'docs', 'gunghap', 'name');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'index.html'), html);
console.log(`이름 궁합 — /gunghap/name/ (보기 ${A}·${B} ${ex.percent}%)`);
