/* 2027 신년 인사 카드 만들기 — /2027/card/ 한 장 (2026-12-14)
 * 띠를 고르면 그 띠의 2027 한 줄(NY2027_ONE, build-2027.mjs 가 ny2027-slugs.js 에 씀)과 새해 인사를 1080px 카드 그림으로.
 * 그림은 화면(캔버스)에서만 그리고 서버로 보내지 않는다. 그리는 코드는 docs/js/ny-card.js.
 * 실행: node tools/build-2027-card.mjs  (docs/2027/card/index.html 만 쓴다. 사이트맵 줄은 docs/sitemap.xml 에 손으로) */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR } from './engine.mjs';
import { shell, esc, breadcrumb } from './page-shell.mjs';
import { DDI } from './newyear-2027-data.mjs';

const SITE = 'https://sajucheop.com';
const URL_ = '/2027/card/';
const PUBLISHED = '2026-12-14', MODIFIED = '2026-12-14';
const rel = '../../';
const SLUGS = fs.readFileSync(path.join(ROOT_DIR, 'docs/js/ny2027-slugs.js'), 'utf8');
const ONE = JSON.parse(/NY2027_ONE = (\[.*?\]);/.exec(SLUGS)[1]);
const SCORE = JSON.parse(/NY2027_SCORE = (\[.*?\]);/.exec(SLUGS)[1]);

const GREET = [
  '새해 복 많이 받으세요. 올 한 해 건강하고 웃을 일 가득하시길 바랍니다.',
  '지난 한 해 고마웠어요. 2027년에도 늘 곁에 있을게요.',
  '정미년 새해, 하시는 일마다 술술 풀리시길 바랍니다.',
  '부모님, 올해도 건강이 최고예요. 새해 복 많이 받으세요.',
  '새해에는 바라는 일 하나쯤은 꼭 이루는 해가 되길!',
  '올해도 함께여서 든든해요. 새해 복 많이 받아요.',
  '작년보다 조금 더 편안하고 넉넉한 한 해 되세요.',
  '선생님, 한 해 동안 감사했습니다. 새해 복 많이 받으세요.',
  '늘 챙겨 주셔서 감사합니다. 2027년에도 잘 부탁드립니다.',
  '붉은 양의 해, 따뜻하고 순한 일들만 가득하길 바랄게요.',
];

const faqList = [
  ['만든 카드는 어디에 저장되나요?', '이 화면에서만 그려지고 서버로 가지 않아요. "이미지 저장"을 누르거나 그림을 길게 눌러 저장하세요.'],
  ['카톡으로 바로 보낼 수 있나요?', '휴대폰에서 "보내기"를 누르면 카카오톡·문자로 바로 보낼 수 있어요. 공유 창이 안 뜨면 저장한 뒤 보내 주세요.'],
  ['띠 운세 한 줄은 어떻게 정했나요?', '2027년 정미년과 각 띠가 맞는지(합), 부딪히는지(충)를 보고 한 해 흐름을 한 줄로 줄였어요. 자세한 풀이는 띠별 2027 운세에 있어요.'],
  ['2027년은 왜 붉은 양의 해인가요?', '2027년은 정미(丁未)년이에요. 정(丁)은 불이라 붉은색, 미(未)는 양이라서 "붉은 양의 해"라고 불러요.'],
];

const ddiTiles = DDI.map((d, b) => `<a href="${rel}2027/ddi/${d.slug}/"><span class="nyc-dh"><b>${d.han} ${d.animal}띠</b><em class="${SCORE[b] >= 85 ? 'hi' : SCORE[b] < 70 ? 'lo' : ''}">${SCORE[b]}점</em></span><span class="nyc-one">${esc(ONE[b] || '')}</span></a>`).join('');
const opts = DDI.map((d, b) => `<option value="${b}">${d.animal}띠</option>`).join('');

const STYLE = `
  <style>
    .nyc-form { display: grid; gap: 12px; margin: 18px 0; padding: 18px; border: 1px solid var(--line-soft); border-radius: 16px; background: var(--card, #fff); }
    .nyc-form label { display: grid; grid-template-columns: 92px 1fr; align-items: center; gap: 10px; font-size: 14px; color: var(--ink-body); }
    .nyc-form input[type=text], .nyc-form select { width: 100%; min-height: 44px; padding: 0 12px; border: 1px solid var(--line-soft); border-radius: 10px; font: inherit; font-size: 15px; background: #fff; box-sizing: border-box; }
    .nyc-form .nyc-check { grid-template-columns: auto 1fr; }
    .nyc-out { margin: 18px 0; text-align: center; }
    .nyc-out img { width: 100%; max-width: 540px; border-radius: 12px; box-shadow: 0 4px 18px rgba(0,0,0,.12); }
    .nyc-btns { display: flex; gap: 8px; justify-content: center; margin-top: 12px; }
    .nyc-btns a, .nyc-btns button { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0 18px; border-radius: 999px; font: inherit; font-size: 15px; font-weight: 700; text-decoration: none; cursor: pointer; }
    .nyc-dl { background: #8E2A22; color: #fff; border: 0; }
    .nyc-share { background: #fff; color: var(--ink); border: 1px solid var(--line-soft); }
    .nyc-ex { list-style: none; padding: 0; margin: 8px 0 0; display: grid; gap: 8px; }
    .nyc-ex button { width: 100%; text-align: left; padding: 12px 14px; border: 1px solid var(--line-soft); border-radius: 12px; background: #fff; font: inherit; font-size: 14.5px; line-height: 1.5; cursor: pointer; color: var(--ink-body); }
    .nyc-chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0 0; }
    .nyc-chips span { font-size: 12.5px; padding: 4px 11px; border: 1px solid var(--line-soft); border-radius: 999px; background: #fff; color: var(--ink-body); }
    .nyc-ddi { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 10px 0; }
    .nyc-ddi a { display: block; padding: 11px 12px; border: 1px solid var(--line-soft); border-radius: 12px; background: #fff; text-decoration: none; color: var(--ink); }
    .nyc-dh { display: flex; justify-content: space-between; align-items: baseline; gap: 6px; margin-bottom: 4px; }
    .nyc-dh b { font-size: 14.5px; } .nyc-dh em { font-style: normal; font-size: 12px; font-weight: 700; padding: 1px 7px; border-radius: 99px; background: #F4EEE3; color: #7A6A55; }
    .nyc-dh em.hi { background: #E4F1E8; color: #2C6A45; } .nyc-dh em.lo { background: #FCE9E3; color: #8E3A2A; }
    .nyc-one { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 12.5px; line-height: 1.5; color: var(--ink-body); }
    @media (max-width: 480px) { .nyc-form label { grid-template-columns: 76px 1fr; } }
  </style>`;

const title = '2027 신년 인사 카드 만들기 — 띠별 새해 운세 한 줄 넣어 카톡으로 보내기';
const desc = '받는 분 띠를 고르면 2027년 정미년 띠 운세 한 줄과 새해 인사가 들어간 카드 그림을 바로 만들어 드려요. 이미지로 저장하거나 카톡으로 보내세요. 그림은 서버로 가지 않습니다.';
const body = `
  <article class="guide-article">
    <div class="ga-overline"><a href="${rel}2027/" style="color: inherit; text-decoration: none;">2027 정미년 운세</a> · 카드</div>
    <h1 class="ga-title">2027 신년 인사 카드 만들기</h1>
    <p class="ga-lead">받는 분 띠를 고르고 인사말만 적으세요. 그 띠의 2027년 운세 한 줄이 들어간 새해 카드가 바로 나와요.</p>
    <p class="nyc-chips"><span>🐑 <b>띠별 운세 한 줄</b></span><span>💬 <b>카톡으로 보내기</b></span><span>🔒 서버에 안 남아요</span></p>

    <div class="ga-body">
    <form id="nyc-form" class="nyc-form" autocomplete="off">
      <label>받는 분 <input type="text" name="to" maxlength="12" placeholder="어머니, 김 선생님" value=""></label>
      <label>받는 분 띠 <select name="ddi">${opts}</select></label>
      <label class="nyc-check"><input type="checkbox" name="one" checked> 띠 운세 한 줄 넣기</label>
      <label>첫 인사 <select name="head"><option value="0">새해 복 많이 받으세요</option><option value="1">근하신년 謹賀新年</option><option value="2">행복한 2027년 되세요</option></select></label>
      <label>인사말 <input type="text" name="msg" maxlength="44" value="${esc(GREET[0])}"></label>
      <label>보내는 사람 <input type="text" name="from" maxlength="16" placeholder="막내 올림" value=""></label>
      <label>색 <select name="theme"><option value="red">붉은 양 (정미년)</option><option value="navy">남색</option><option value="ivory">한지</option></select></label>
      <button class="btn-primary" type="submit"><span class="seal-dot" aria-hidden="true"></span><span>카드 만들기</span></button>
    </form>
    <div id="nyc-out" class="nyc-out" hidden></div>

    <h2>카드에 쓰기 좋은 새해 인사말</h2>
    <ul id="nyc-ex" class="nyc-ex">${GREET.map((t) => `<li><button type="button">${esc(t)}</button></li>`).join('')}</ul>
    <p class="form-microcopy">위 인사말을 누르면 인사말 칸에 들어가요. 44자까지 쓸 수 있어요.</p>

    <h2>띠별 2027년 한 줄 운세</h2>
    <p>카드에 들어가는 한 줄이에요. 누르면 월별 흐름까지 볼 수 있어요.</p>
    <div class="nyc-ddi">${ddiTiles}</div>
    <p class="form-microcopy">띠는 입춘(2월 4일쯤)에 바뀌어요. 1월생·2월 초생은 앞 해 띠일 수 있어요.</p>

    <h2>자주 묻는 질문</h2>
    ${faqList.map(([q, a]) => `<h3>${esc(q)}</h3>\n    <p>${esc(a)}</p>`).join('\n    ')}
    <p class="callout"><a href="${rel}2027/">2027 신년운세</a> · <a href="${rel}tojeong/2027/">2027 토정비결</a> · <a href="${rel}2027/ddi/">띠별 2027 점수표</a></p>
    </div>
  </article>
  <script id="nyc-data" type="application/json">${JSON.stringify({ one: ONE, ddi: DDI.map((d) => d.animal) })}</script>
  <script src="${rel}js/ny-card.js" defer></script>`;

const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqList.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
const app = { '@context': 'https://schema.org', '@type': 'WebApplication', name: '2027 신년 인사 카드 만들기', url: SITE + URL_, applicationCategory: 'LifestyleApplication', operatingSystem: 'All', inLanguage: 'ko', offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' }, datePublished: PUBLISHED, dateModified: MODIFIED };
const NAV = [{ href: rel, label: '사주 보기' }, { href: rel + '2027/', label: '2027 신년운세' }, { href: rel + 'today/ddi/', label: '오늘의 띠별 운세' }, { href: rel + 'ilju/', label: '일주 사전' }];

const html = shell({
  rel, title, desc, canonical: SITE + URL_, nav: NAV, extraHead: STYLE,
  jsonld: [breadcrumb([{ name: '사주첩', url: SITE + '/' }, { name: '2027 정미년 운세', url: SITE + '/2027/' }, { name: '신년 인사 카드', url: SITE + URL_ }]), app, faqLd],
  body,
});
const file = path.join(ROOT_DIR, 'docs', URL_, 'index.html');
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, html);
console.log('2027 신년 인사 카드 →', URL_, `(띠 ${DDI.length}, 인사말 ${GREET.length})`);
