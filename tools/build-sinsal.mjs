/* 신살 찾기 — /sinsal/ 한 장 (2026-12-26). 규칙 표는 js/shensha.js 의 값을, 별마다의 말은 js/sinsal.js 의 값을 그대로 읽어 그린다.
 * 사이트맵은 sitemap.xml 에 한 줄(손으로 넣음). 사용: node tools/build-sinsal.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { loadEngine, ROOT_DIR } from './engine.mjs';
import { shell, breadcrumb } from './page-shell.mjs';

const { M, W } = loadEngine(['shensha', 'sinsal']);
const T = W.Shensha.T, { STARS, ORDER } = W.Sinsal;
const SITE = 'https://sajucheop.com', rel = '../';
const S = (i) => `${M.STEMS[i].kor} ${M.STEMS[i].han}`, B = (i) => `${M.BRANCHES[i].kor} ${M.BRANCHES[i].han}`;
const bs = (a) => a.map(B).join('<br>');
const link = (k) => (STARS[k].guide ? `<a href="${rel}guide/${STARS[k].guide}.html">${STARS[k].ko}</a>` : STARS[k].ko);
const table = (head, rows) => `<table class="ss-t"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody></table>`;

const TRINE = [[0, '인·오·술', '호랑이·말·개'], [1, '신·자·진', '원숭이·쥐·용'], [2, '사·유·축', '뱀·닭·소'], [3, '해·묘·미', '돼지·토끼·양']];
const tTrine = table(['띠·일지', link('peach'), link('horse'), link('canopy')], TRINE.map(([g, br, an]) => [`${br}<small>${an}</small>`, B(T.PEACH[g]), B(T.HORSE[g]), B(T.CANOPY[g])]));
const tStem = table(['일간', link('nobleman'), '문창귀인', '홍염살', link('blade')], [...Array(10)].map((_, i) => [S(i), bs([...T.NOBLE[i]].sort((a, b) => a - b)), B(T.MUNCHANG[i]), bs(T.HONGYEOM[i]), T.BLADE[i] === undefined ? '–' : B(T.BLADE[i])]));
const kor = (g) => [...g].map((c) => (M.STEMS.find((x) => x.han === c) || M.BRANCHES.find((x) => x.han === c)).kor).join('');
const chips = (list) => `<div class="ss-chips">${list.map((g) => `<span><b>${kor(g)}</b>${g}</span>`).join('')}</div>`;
const pairs = Object.entries(T.WONJIN).filter(([a, b]) => +a < b).map(([a, b]) => M.BRANCHES[a].han + M.BRANCHES[b].han);

const STYLE = `<style>
    #ss, #ss-out { scroll-margin-top: 12px; }
    #ss .qs-seg span { padding: 10px 0; }
    #ss select { height: 44px; }
    #ss .g2-saved button { min-height: 40px; }
    #ss .g2-leap { min-height: 40px; }
    .ss-out { margin: 0 0 22px; padding: 20px 14px 16px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; outline: none; word-break: keep-all; }
    .ss-out[hidden] { display: none; }
    .ss-out p { margin: 0; }
    .ss-over { text-align: center; font-size: 13px; color: var(--muted); }
    .ss-top { text-align: center; font-family: var(--serif); font-size: 24px; line-height: 1.4; font-weight: 700; color: var(--seal); }
    .ss-top span { display: inline-block; margin: 0 5px; }
    .ss-top small { display: block; font-family: var(--sans, inherit); font-size: 13.5px; font-weight: 400; color: var(--muted); }
    .ss-pil { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin: 14px 0 18px; }
    .ss-pil div { min-width: 0; padding: 8px 2px; text-align: center; background: var(--paper); border: 1px solid transparent; border-radius: 12px; }
    .ss-pil .on { background: #FFF6EF; border-color: #E7B9A9; }
    .ss-pil small, .ss-pil em { display: block; font-size: 12px; font-style: normal; color: var(--muted); }
    .ss-pil b { display: block; font-family: var(--serif); font-size: 24px; line-height: 1.25; color: var(--ink); }
    .ss-pil .q { padding: 15px 0; color: var(--faint); }
    .ss-pil i { display: block; margin: 5px auto 0; padding: 2px 0; max-width: 68px; font-style: normal; font-size: 12px; line-height: 1.5; font-weight: 700; color: #F6F1E8; background: var(--seal); border-radius: 6px; }
    .ss-list { list-style: none; margin: 0; padding: 0; }
    .ss-list li { position: relative; margin: 0; padding: 16px 0 14px 54px; border-top: 1px solid var(--line-soft); }
    .ss-c { position: absolute; left: 0; top: 18px; width: 42px; height: 42px; line-height: 42px; text-align: center; font-family: var(--serif); font-size: 22px; font-weight: 700; color: var(--seal); background: var(--paper); border-radius: 50%; }
    .ss-out h3 { margin: 0; font-size: 17px; line-height: 1.4; color: var(--ink); }
    .ss-out h3 small { font-size: 13px; font-weight: 400; color: var(--muted); }
    .ss-one { font-size: 15px; font-weight: 700; color: var(--seal); }
    .ss-w { font-size: 13.5px; line-height: 1.6; color: var(--muted); }
    .ss-w b { color: var(--ink); }
    .ss-out .ss-g, .ss-out .ss-b { margin-top: 8px; font-size: 15px; line-height: 1.65; color: var(--ink-body); }
    .ss-g b, .ss-b b { display: block; font-size: 12.5px; }
    .ss-g b { color: #2B7A50; } .ss-b b { color: #9A6B12; }
    .ss-list a { display: inline-block; padding: 10px 0 8px; font-size: 14px; }
    .ss-year { margin: 6px 0 0; padding: 14px 16px; border-radius: 12px; background: var(--dark-card); color: #E6DCC9; font-size: 14.5px; line-height: 1.6; }
    .ss-year small { font-size: 12.5px; color: #E0B04A; }
    .ss-year b { margin-right: 4px; color: #F3EDE0; }
    .ss-no { margin-top: 18px; }
    .ss-no > b { font-size: 14.5px; color: var(--ink); }
    .ss-no p:first-of-type { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0; }
    .ss-no span { padding: 5px 10px; font-size: 13.5px; color: var(--muted); border: 1px dashed var(--line); border-radius: 9px; }
    .ss-no small { margin-left: 5px; font-size: 12px; color: var(--seal); }
    .ss-out .ss-more { margin-top: 10px; }
    .ss-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 16px; }
    .ss-btns > * { box-sizing: border-box; min-height: 46px; padding: 0 4px; display: flex; align-items: center; justify-content: center; border: 1px solid var(--line); border-radius: 10px; background: #fff; color: var(--ink); font: inherit; font-size: 14px; text-decoration: none; cursor: pointer; }
    .ss-btns a { background: var(--seal); border-color: var(--seal); color: #F6F1E8; font-weight: 700; }
    .ga-body .ss-t { table-layout: fixed; width: 100%; min-width: 0; }
    .ga-body .ss-t th, .ga-body .ss-t td { padding: 9px 3px; text-align: center; font-size: 13.5px; line-height: 1.5; white-space: normal; word-break: keep-all; }
    .ss-t tbody th small { display: block; font-size: 11.5px; font-weight: 400; color: var(--muted); }
    .ga-body .ss-t thead th { vertical-align: middle; }
    .ss-t thead a { display: block; padding: 12px 0; }
    #ss ~ .ga-body p, #ss ~ .ga-body li { word-break: keep-all; }
    .ss-chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0; }
    .ss-chips span { padding: 6px 12px; font-size: 13px; color: var(--muted); background: #FFFDF9; border: 1px solid var(--line-soft); border-radius: 9px; }
    .ss-chips b { margin-right: 5px; font-size: 15px; color: var(--ink); }
  </style>`;

const body = `
  <article class="guide-article">
    <div class="ga-overline"><a href="${rel}" style="color: inherit; text-decoration: none;">사주</a> · 신살</div>
    <h1 class="ga-title">신살 찾기</h1>
    <p class="ga-lead">도화살, 역마살, 천을귀인…<br>생일만 넣으면 나에게 있는 신살을 찾아 줘요.</p>
    <div class="quick-saju g2" id="ss">
      <form action="." onsubmit="return false;">
        <div class="g2-saved"></div>
        <div class="qs-row qs-seg"><label><input type="radio" name="cal" value="solar" checked><span>양력</span></label><label><input type="radio" name="cal" value="lunar"><span>음력</span></label></div>
        <div class="qs-row qs-date"><select name="y" aria-label="태어난 해"></select><select name="m" aria-label="태어난 월"></select><select name="d" aria-label="태어난 일"></select></div>
        <label class="g2-leap" hidden><input type="checkbox" name="leap"> 윤달이에요</label>
        <select name="t" aria-label="태어난 시간"></select>
        <p class="g2-msg" role="alert"></p>
        <button type="submit" class="qs-btn">내 신살 찾기</button>
      </form>
      <p class="qs-note">생일은 저장하거나 보내지 않아요</p>
    </div>
    <div class="ss-out" id="ss-out" tabindex="-1" aria-label="내 신살 결과" hidden></div>
    <script src="${rel}js/vendor-korean-lunar.js" defer></script>
    <script src="${rel}js/manseryeok.js" defer></script>
    <script src="${rel}js/shensha.js" defer></script>
    <script src="${rel}js/sinsal.js" defer></script>
    <div class="ga-body">
      <h2>어떻게 찾나요?</h2>
      <p>사주 여덟 글자에 정해진 글자가 있는지 보는 거예요. 기준에 따라 세 가지로 나뉘어요.</p>
      <h3>띠와 일지로 찾는 신살</h3>
      <p>왼쪽에서 내 띠나 태어난 날의 아래 글자(일지)를 찾고, 그 줄의 글자가 사주의 다른 자리에 있으면 돼요.</p>
      ${tTrine}
      <h3>일간으로 찾는 신살</h3>
      <p>일간은 태어난 날의 위 글자예요. 그 줄의 글자가 사주의 아래 네 글자 중에 있으면 돼요.</p>
      ${tStem}
      <h3>태어난 날의 두 글자로 찾는 신살</h3>
      <p><b>${link('tiger')}</b> · 태어난 날이 이 일곱 가지 중 하나일 때</p>
      ${chips(T.TIGER)}
      <p><b>${link('kui')}</b> · 앞의 넷이 기본이고, 무술과 무진은 보는 곳이 갈려요</p>
      ${chips(Object.keys(T.KUI))}
      <h3>그 밖에</h3>
      <p><b>${link('wonjin')}</b> · 사주 안에 이 짝이 함께 있을 때</p>
      ${chips(pairs)}
      <p><b>${link('voidStar')}</b> · 60갑자를 열 개씩 묶을 때 짝을 못 만난 두 글자예요. 태어난 날에 따라 달라져요.</p>
      <h2>다른 곳과 결과가 다르다면</h2>
      <ul>
        <li><b>도화·역마·화개</b>는 띠와 일지를 모두 봐요. 한쪽만 보는 곳에서는 더 적게 나와요.</li>
        <li><b>천을귀인</b>은 일간과 태어난 해의 위 글자를 모두 봐요. 경금은 축·미로 봐요.</li>
        <li><b>홍염살</b>은 을목을 오로 보는 곳도, 신으로 보는 곳도 있어 둘 다 찾아요.</li>
        <li><b>백호·괴강</b>은 태어난 날을 기준으로 봐요. 다른 기둥에 있으면 따로 적어 드려요.</li>
        <li><b>양인살</b>은 갑·병·무·경·임 일간만 봐요.</li>
      </ul>
      <p class="callout">신살은 사주의 양념 같은 거예요. 이름이 무서워도 겁낼 필요는 없어요. 큰 흐름은 <a href="${rel}">사주 풀이</a>에서, 띠별로 도는 삼재는 <a href="${rel}samjae/">삼재 계산기</a>에서 보세요.</p>
    </div>
  </article>`;

const html = shell({
  rel, body, noMid: true, og: 'sinsal', quick: false,
  title: '신살 찾기 — 내 사주에 도화살·역마살·천을귀인 있을까?',
  desc: '생년월일을 넣으면 도화살·홍염살·역마살·화개살·백호살·괴강살·천을귀인·문창귀인 중 무엇이 어느 기둥에 있는지 바로 찾아 줘요. 좋은 면과 아쉬운 면, 신살 찾는 표도 있어요.',
  canonical: SITE + '/sinsal/', ogTitle: '신살 찾기 — 내 사주에 도화살 있을까?', extraHead: STYLE,
  nav: [{ href: rel, label: '사주 보기' }, { href: rel + 'samjae/', label: '삼재' }, { href: rel + 'guide/', label: '서재' }],
  jsonld: breadcrumb([{ name: '사주첩', url: SITE + '/' }, { name: '신살 찾기', url: SITE + '/sinsal/' }]),
});
const dir = path.join(ROOT_DIR, 'docs', 'sinsal');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'index.html'), html);
console.log(`신살 찾기 — /sinsal/ (신살 ${ORDER.length}가지)`);
