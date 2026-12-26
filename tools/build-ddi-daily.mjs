/* 오늘의 띠별 운세 — /today/ddi/ + /today/ddi/<띠>/ 12장, /tomorrow/ddi/ + 12장. 매일 daily-story.yml 이 다시 생성한다.
 * 그날 일진의 지지와 내 띠의 관계(합·충·형·해·파·원진), 천간의 오행이 내 띠에게 드는 십성 무리, 출생연도 천간별 십성으로 조합한다.
 * 사용: node tools/build-ddi-daily.mjs */
import { coupangBox } from './coupang.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { loadEngine, kstToday, ROOT_DIR } from './engine.mjs';
import { shell, esc, breadcrumb } from './page-shell.mjs';
import { makeWolun, monthKey } from './wolun-lib.mjs';
import { DDI, TRAIT, REL, DAY_REL, DAY_STEM, SIP_ONE, SIP_LINE, EL_HAN, EL_COLOR, EL_DIR, EL_NUM, YUKHAP, relations, elRelation, josa, ddiDreamLink, DREAM_SITE } from './ddi-data.mjs';

const { M, I, Lunar } = loadEngine();
/* 이달의 띠별 운세(/wolun/, build-wolun.mjs) — 그날이 속한 절기 달 페이지로 잇는다 */
const WOLUN = makeWolun({ M, I });
const wolunUrl = (day) => { const [wy, wm] = WOLUN.currentSolarMonth(day); return { url: `wolun/${monthKey(wy, wm)}/`, m: wm }; };
const SITE = 'https://sajucheop.com';
const DOCS = path.join(ROOT_DIR, 'docs');
const SAENGIL = 'https://saengil.sajucheop.com';
const WD = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
const WD_SHORT = ['일', '월', '화', '수', '목', '금', '토'];
/* 카드용 등급 — 점수 구간 */
function dayGrade(score) {
  if (score >= 88) return { label: '대길', han: '大吉' };
  if (score >= 75) return { label: '길', han: '吉' };
  if (score >= 60) return { label: '평', han: '平' };
  return { label: '조심', han: '注意' };
}
/* 카드용 요약 — 문장 단위로 이어 붙이되 max 자를 넘기지 않는다 (카드에서 두 줄 안에 들어가는 길이) */
function summarize(s, max = 70) {
  const parts = s.split(/(?<=[.!?다요])\s/);
  let out = '';
  for (const p of parts) { if (out && (out + ' ' + p).length > max) break; out = out ? out + ' ' + p : p; }
  return out;
}
const BLANK_GIF = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const pad = (n) => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
const weekday = (y, m, d) => ((I.daysFromCivil(y, m, d) + 4) % 7 + 7) % 7;
const HOURS = ['23~01시', '01~03시', '03~05시', '05~07시', '07~09시', '09~11시', '11~13시', '13~15시', '15~17시', '17~19시', '19~21시', '21~23시'];
/* 2027년 띠 운세 요약 — tools/build-2027.mjs 가 만든다(점수·한 줄·좋은 달·조심할 달·출생연도). 시즌 동안 매일 페이지에서 2027로 가는 길 */
const NY2027 = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'tools', 'ny2027-ddi.json'), 'utf8'));
/* 오늘의 꿈해몽 — 꿈첩 인기순 162개를 날마다 하나씩(tools/sister-data.json). 매일 바뀌는 페이지에서 꿈첩 속 페이지로 길을 낸다 */
const DREAMS = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'tools', 'sister-data.json'), 'utf8')).dreams;
const firstSent = (s) => (String(s).match(/^[\s\S]*?[.!?](?=\s|$)/) || [String(s)])[0].trim();
const NAV = (rel) => [{ href: rel, label: '사주 보기' }, { href: rel + 'day/', label: '날짜별 일진' }, { href: rel + 'ddi-gunghap/', label: '띠 궁합' }];
const STYLE = `<style>
    .td-hero { margin: 12px 0 18px; padding: 22px 20px; background: #221D17; border-radius: 14px; text-align: center; color: #F6F1E8; }
    .td-hero .td-over { font-size: 12px; letter-spacing: 3px; color: #E0B04A; }
    .td-hero .td-han { font-family: 'Noto Serif KR', serif; font-size: 40px; font-weight: 700; letter-spacing: 4px; margin: 6px 0 0; }
    .td-hero .td-score { font-size: 44px; font-weight: 700; color: #E0B04A; line-height: 1.1; margin-top: 6px; }
    .td-hero .td-sub { font-size: 13px; color: #CFC5B4; margin-top: 4px; }
    .td-bar { height: 8px; border-radius: 999px; background: rgba(246,241,232,.15); margin: 12px auto 0; max-width: 320px; overflow: hidden; }
    .td-bar i { display: block; height: 100%; background: #E0B04A; }
    .td-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 8px 0 4px; }
    .td-grid div { padding: 10px 8px; background: #FFFDF9; border: 1px solid var(--line-soft); border-radius: 10px; text-align: center; font-size: 13px; }
    .td-grid small { display: block; font-size: 11px; color: var(--faint); margin-bottom: 3px; }
    .td-table { width: 100%; border-collapse: collapse; font-size: 13.5px; margin: 6px 0 4px; }
    .td-table th, .td-table td { padding: 8px 6px; border-bottom: 1px solid var(--line-soft); text-align: left; vertical-align: top; }
    .td-table th { font-weight: 500; color: var(--faint); font-size: 12px; }
    .td-table .sc { font-weight: 700; white-space: nowrap; }
    .td-list { list-style: none; padding: 0; margin: 6px 0 0; }
    .td-list li { padding: 9px 0; border-bottom: 1px solid var(--line-soft); font-size: 14px; line-height: 1.6; }
    .td-list li b { display: inline-block; min-width: 72px; }
    .td-chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0 0; }
    .td-chips a { font-size: 12.5px; padding: 5px 10px; border-radius: 999px; border: 1px solid var(--line); text-decoration: none; color: inherit; background: #FFFDF9; }
    .td-12 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; margin: 14px 0 0; }
    .td-12 a { padding: 9px 2px 8px; text-align: center; text-decoration: none; color: var(--ink); background: #FFFDF9; border: 1px solid var(--line); border-radius: 12px; }
    .td-12 small { display: block; font-size: 13px; color: var(--muted); }
    .td-12 b { display: block; font-family: var(--serif); font-size: 23px; line-height: 1.25; }
    .td-12 .hi { background: var(--seal); border-color: var(--seal); color: #F6F1E8; } .td-12 .hi small { color: #FBE3C4; }
    .td-12 .lo { background: var(--paper-deep); }
    .td-key { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; margin: 4px 0 14px; font-size: 13px; color: var(--muted); }
    .td-key span::before { content: ''; display: inline-block; width: 11px; height: 11px; margin-right: 5px; border-radius: 3px; vertical-align: -1px; background: var(--paper-deep); border: 1px solid var(--line); }
    .td-key .hi::before { background: var(--seal); border-color: var(--seal); }
    .td-key a { margin-left: auto; padding: 11px 0; font-size: 14px; font-weight: 700; color: var(--seal); text-decoration: none; }
    .td-table td small { color: var(--muted); font-size: 12.5px; }
    .td-how { font-size: 13.5px; color: var(--muted); }
    .td-next { display: flex; align-items: center; gap: 10px; min-height: 48px; box-sizing: border-box; margin: 14px 0 16px; padding: 10px 16px; background: #FFFDF9; border: 1px solid var(--line); border-radius: 12px; color: var(--ink); text-decoration: none; font-size: 14px; }
    .td-next b { white-space: nowrap; font-size: 15.5px; color: var(--seal); } .td-next span { flex: 1; color: var(--muted); } .td-next i { font-style: normal; color: var(--seal); }
    .td-chips a.on { border-color: var(--seal); color: var(--seal); font-weight: 700; }
  </style>`;

function write(relPath, html) {
  const file = path.join(DOCS, relPath, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}
const fill = (s, m) => s.replace(/\{(\w+)\}/g, (_, k) => m[k] == null ? '' : m[k]);
const pick = (arr, seed) => arr[seed % arr.length];

function lunarOf(y, m, d) {
  if (!Lunar || !Lunar.setSolarDate(y, m, d)) return null;
  const l = Lunar.getLunarCalendar();
  return { m: l.month, d: l.day, leap: !!(l.intercalation || l.isLeap || l.leap || l.leapMonth), son: l.day % 10 === 9 || l.day % 10 === 0 };
}

function dayInfo(y, m, d) {
  const p = M.dayPillarOf(y, m, d);
  const idx60 = I.dayPillarIndex(I.daysFromCivil(y, m, d) + I.JDN_EPOCH);
  return { y, m, d, w: weekday(y, m, d), stem: p.stem, branch: p.branch, g: M.ganjiName(p.stem, p.branch), idx60, lun: lunarOf(y, m, d), st: M.STEMS[p.stem], br: M.BRANCHES[p.branch] };
}

/* 오행이 같은 띠끼리의 순번(쥐·돼지 / 소·용·양·개 / 호랑이·토끼 / 뱀·말 / 원숭이·닭) — 같은 날 재물·일 글이 서로 겹치지 않게 한다 (2026-12-26) */
const SAME_EL = [0, 0, 0, 1, 1, 0, 1, 2, 0, 1, 3, 1];
/* 띠 × 날 → 점수와 텍스트 */
export function fortune(day, a) {
  const D = DDI[a];
  const rels = relations(day.branch, a);
  const primary = rels.find((r) => r !== 'same') || rels[0] || 'none';
  const er = elRelation(day.st.el, D.el);        /* 일진 천간 오행 → 내 띠 오행 */
  let s = 60;
  for (const r of rels) s += Math.round(REL[r].score * 0.85);
  s += { ctl: 6, gen_by: 5, same: 2, gen: 3, ctl_by: -3 }[flip(er)];   /* 재성 +6 · 인성 +5 · 비겁 +2 · 식상 +3 · 관성 −3 */
  s += ((day.idx60 * 7 + a * 3) % 5) - 2;
  const score = Math.max(30, Math.min(97, s));
  const seed = day.idx60 + a;
  const RT = DAY_REL[primary], ST = DAY_STEM[flip(er)];
  const map = { dh: `${day.br.kor}(${day.br.han})`, my: D.animal, mh: `${M.BRANCHES[a].kor}(${D.han})` };
  const luckyBranch = YUKHAP[a];
  return { score, rels, primary, sip: ST.key, one: RT.one, total: josa(fill(pick(RT.total, seed), map)), love: pick([].concat(RT.love), seed), health: pick([].concat(RT.health), seed), money: pick(ST.money, day.idx60 + SAME_EL[a]), work: pick(ST.work, (day.idx60 >> 1) + SAME_EL[a]),
    lucky: { color: EL_COLOR[day.st.el], num: EL_NUM[D.el], hour: HOURS[luckyBranch], dir: EL_DIR[day.st.el] } };
}
/* elRelation(dayEl, myEl): 'gen' = 일진이 나를 생(인성) 등 — 내 입장으로 뒤집기 */
function flip(er) { return { gen: 'gen_by', gen_by: 'gen', ctl: 'ctl_by', ctl_by: 'ctl', same: 'same' }[er]; }

const years = (a, y) => { const out = []; for (let yy = y - 6; yy >= 1930; yy -= 1) if (((yy - 4) % 12 + 12) % 12 === a) out.push(yy); return out.slice(0, 7); };
const yearStem = (yy) => ((yy - 4) % 10 + 10) % 10;

/* 글은 '오늘'로 쓰여 있다 — 내일 페이지에서는 '내일'로 읽히게 */
const forTomorrow = (s) => s.replace(/내일로 미루세요/g, '다음 날로 미루세요').replace(/오늘/g, '내일');

/* 자정 갱신(깃허브 예약)이 새벽 4~7시까지 늦기도 한다 — 그사이 열면 며칠 운세인지 알려 주고, 새 오늘은 '내일' 쪽에 이미 있으니 그리로 보낸다 (2026-12-26) */
function staleNote(day, kind, path) {
  return `<p class="callout td-stale" id="td-stale" hidden></p>
    <script>(function(){var k=new Date(Date.now()+324e5),n=k.toISOString().slice(0,10),p='${iso(day.y, day.m, day.d)}',e=document.getElementById('td-stale');if(n${kind === 'today' ? '<=' : '<'}p)return;var t=(k.getUTCMonth()+1)+'월 '+k.getUTCDate()+'일',one=Math.round((Date.parse(n)-Date.parse(p))/864e5);${kind === 'today'
    ? `e.innerHTML='${day.m}월 ${day.d}일 운세예요. '+(one===1?'<a href="${path}"><b>오늘('+t+') 운세 보기 →</b></a>':'새 운세는 아침에 올라와요.');`
    : `e.textContent=one===0?'날짜가 바뀌어 이제 오늘('+t+') 운세예요.':'${day.m}월 ${day.d}일 운세예요. 새 운세는 아침에 올라와요.';`}e.hidden=false;})()</script>`;
}
function ddiPage(day, a, kind, other) {
  const D = DDI[a], f = fortune(day, a), o = fortune(other, a), rel = '../../../', grade = dayGrade(f.score);
  const NY = NY2027[a];
  if (!NY || NY.slug !== D.slug) throw new Error('ny2027-ddi.json 순서가 띠와 다름: ' + D.slug);
  const base = kind === 'today' ? '/today/ddi/' : '/tomorrow/ddi/';
  const url = `${base}${D.slug}/`;
  const label = kind === 'today' ? '오늘' : '내일', oKind = kind === 'today' ? 'tomorrow' : 'today';
  if (kind === 'tomorrow') for (const k of ['total', 'love', 'health', 'money', 'work']) f[k] = forTomorrow(f[k]);
  const dateTxt = `${day.y}년 ${day.m}월 ${day.d}일 ${WD[day.w]}`;
  const title = `${label}의 ${D.animal}띠 운세 — ${day.m}월 ${day.d}일 ${f.score}점, ${f.one}`;
  const desc = `${dateTxt} ${D.animal}띠 ${label}의 운세. 일진 ${day.g.kor}(${day.g.han})일과 ${D.han}의 관계는 ${f.rels.map((r) => REL[r].label).join('·') || '무난'}, ${f.score}점. 총운·재물·애정·일·건강과 출생연도별 한 줄, 행운의 시간과 색.`;
  const yrRows = years(a, day.y).map((yy) => { const sip = M.sipseongOf(yearStem(yy), day.stem); return `<li><b>${yy}년생</b> <span class="dp-tag">${sip}</span> ${SIP_LINE[sip]}</li>`; }).join('\n        ');
  const others = DDI.map((d, i) => ({ i, s: fortune(day, i).score }));
  const body = `
  <article class="guide-article">
    <div class="ga-overline"><a href="${rel}${kind}/ddi/" style="color: inherit; text-decoration: none;">${label}의 띠별 운세</a> · <a href="${rel}day/${iso(day.y, day.m, day.d)}/" style="color: inherit; text-decoration: none;">${day.m}월 ${day.d}일 일진</a></div>
    <h1 class="ga-title">${label}의 ${D.animal}띠 운세 —<br>${day.m}월 ${day.d}일 ${WD[day.w]}</h1>
    ${staleNote(day, kind, `/tomorrow/ddi/${D.slug}/`)}
    <p class="ga-meta">일진 ${day.g.kor}(${day.g.han})일 · ${day.lun ? `음력 ${day.lun.leap ? '윤' : ''}${day.lun.m}월 ${day.lun.d}일` : ''}${day.lun && day.lun.son ? ' · <b style="color: var(--seal);">손없는날</b>' : ''} · 매일 아침 갱신</p>
    <div class="td-hero">
      <div class="td-over">${D.animal}띠 · ${label}</div>
      <div class="td-han">${D.han} · ${day.g.han}</div>
      <div class="td-score">${f.score}<span style="font-size: 18px;">점</span></div>
      <div class="td-sub">${f.one} · ${f.rels.map((r) => REL[r].label).join('·') || '합충 없음'} · ${f.sip}의 날</div>
      <div class="td-bar"><i style="width: ${f.score}%"></i></div>
    </div>
    <p class="ga-lead">${esc(f.total)}</p>
    <a class="td-next" href="${rel}${oKind}/ddi/${D.slug}/"><b>${kind === 'today' ? '내일은' : '오늘은'} ${o.score}점</b><span>${o.score > f.score ? '더 좋아요' : o.score < f.score ? '조금 낮아요' : '비슷해요'} · ${o.one}</span><i aria-hidden="true">→</i></a>
    <div class="push-box" data-push data-ddi="${D.slug}" data-name="${D.animal}띠"><p class="push-text"><b>🔔 매일 내가 정한 시간에 ${D.animal}띠 운세를 알림으로 받기</b></p></div>

    <div class="ga-body">
      <h2>재물</h2>
      <p>${esc(f.money)}</p>
      <h2>애정</h2>
      <p>${esc(f.love)} ${D.animal}띠는 ${esc(TRAIT[D.slug].love)}</p>
      <h2>일·공부</h2>
      <p>${esc(f.work)}</p>
      <h2>건강</h2>
      <p>${esc(f.health)}</p>
      <p class="callout"><b>2027년 ${D.animal}띠 운세 ${NY.score}점</b>: ${esc(NY.tail)}. 좋은 달 ${NY.good}, 조심할 달 ${NY.bad}. <a href="${rel}2027/ddi/${D.slug}/">열두 달 흐름·나이별 운세 보기 →</a></p>

      <h2>행운의 조각</h2>
      <div class="td-grid">
        <div><small>시간</small>${f.lucky.hour}</div>
        <div><small>색</small>${f.lucky.color}</div>
        <div><small>숫자</small>${f.lucky.num}</div>
      </div>
      <p style="font-size: 12.5px; color: var(--muted);">시간은 ${D.animal}띠(${D.han})와 육합하는 지지의 시각, 색은 ${label} 천간 ${day.st.kor}${day.st.el}(${day.st.han})의 오행, 숫자는 ${D.animal}띠 ${D.el}(${EL_HAN[D.el]})의 수. 방향은 ${f.lucky.dir}.</p>

      <h2>카드로 저장·공유</h2>
      <div class="fcard" data-kind="${label}" data-ddi="${D.animal}띠" data-han="${D.han}" data-date="${day.y}년 ${day.m}월 ${day.d}일 (${WD_SHORT[day.w]})" data-iso="${iso(day.y, day.m, day.d)}" data-ganji="${day.g.kor}(${day.g.han})" data-score="${f.score}" data-grade="${grade.label}" data-grade-han="${grade.han}" data-line="${esc(f.one)}" data-sum="${esc(summarize(f.total))}" data-color="${esc(f.lucky.color)}" data-num="${esc(f.lucky.num)}" data-hour="${esc(f.lucky.hour)}" data-url="sajucheop.com${url}">
        <img id="fcard-img" src="${BLANK_GIF}" width="1080" height="1350" alt="${label}의 ${D.animal}띠 운세 카드 — ${day.m}월 ${day.d}일 ${f.score}점, ${f.one}">
        <canvas id="fcard-canvas" hidden aria-hidden="true"></canvas>
        <div class="fcard-btns">
          <button type="button" class="btn-outline" id="fcard-save">이미지 저장</button>
          <button type="button" class="btn-primary" id="fcard-share" hidden>바로 공유</button>
        </div>
        <p class="fcard-hint">1080×1350 카드예요. 이미지를 길게 눌러 저장하거나 버튼으로 저장·공유하세요. 카드는 이 화면 안에서만 만들어져요.</p>
      </div>

      <h2>출생연도별 ${D.animal}띠</h2>
      <p>${josa(`같은 띠라도 태어난 해의 천간이 달라 ${label} 천간 ${day.st.kor}(${day.st.han})이`)} 드는 십성이 다릅니다.</p>
      <ul class="td-list">
        ${yrRows}
      </ul>
      <p style="font-size: 13px;">출생연도별 2027년 운세: ${years(a, day.y).filter((yy) => NY.years.includes(yy)).map((yy) => `<a href="${rel}2027/ddi/${D.slug}/${yy}/">${String(yy % 100).padStart(2, '0')}년생</a>`).join(' · ')}</p>

      <h2>${label} 다른 띠는</h2>
      <div class="td-chips">${others.map((x) => `<a href="${rel}${kind}/ddi/${DDI[x.i].slug}/"${x.i === a ? ' class="on"' : ''}>${DDI[x.i].animal}띠 ${x.s}</a>`).join('')}</div>

      <p class="callout">${kind === 'today' ? `<a href="${rel}tomorrow/ddi/${D.slug}/">내일의 ${D.animal}띠 운세 →</a>` : `<a href="${rel}today/ddi/${D.slug}/">← 오늘의 ${D.animal}띠 운세</a>`} · <a href="${rel}${wolunUrl(day).url}#${D.slug}">${wolunUrl(day).m}월의 ${D.animal}띠 운세</a> · <a href="${rel}day/${iso(day.y, day.m, day.d)}/">${day.m}월 ${day.d}일 일진 (일간별)</a> · <a href="${rel}ddi-gunghap/${D.slug}/">${D.animal}띠 궁합</a> · <a href="${rel}2027/ddi/${D.slug}/">${D.animal}띠 2027년 운세</a> · <a href="${SAENGIL}/ddi/${D.slug}/">${D.animal}띠 출생연도 (생일 사전)</a>${ddiDreamLink(D) ? ' · ' + ddiDreamLink(D) : ''}</p>
    </div>

    ${coupangBox('2027')}<div class="ga-cta">
      <a class="btn-primary" href="${rel}"><span class="seal-dot" aria-hidden="true"></span><span>내 사주로 ${kind === 'today' ? '오늘 점수' : '하루 운세'} 보기</span></a>
      <p class="form-microcopy" style="margin-top: 10px;">띠 운세는 태어난 해 한 글자로 보는 약식입니다. 생년월일시를 넣으면 여덟 글자로 본 ${label}의 흐름과 시간대별 점수가 나옵니다.</p>
    </div>
  </article>`;
  write(url.slice(1), shell({
    rel, title, desc, canonical: SITE + url, nav: NAV(rel), extraHead: STYLE + (kind === 'tomorrow' ? NOINDEX_G : '') + `\n  <script defer src="${rel}js/fortune-card.js"></script>\n  <script defer src="${rel}js/push.js"></script>`, ogTitle: `${label}의 ${D.animal}띠 운세 ${f.score}점`,
    jsonld: [breadcrumb([{ name: '사주첩', url: SITE + '/' }, { name: `${label}의 띠별 운세`, url: SITE + base }, { name: `${D.animal}띠`, url: SITE + url }]),
      { '@context': 'https://schema.org', '@type': 'Article', headline: title, description: desc, datePublished: iso(day.y, day.m, day.d), dateModified: iso(day.y, day.m, day.d), inLanguage: 'ko', author: { '@type': 'Organization', name: '사주첩' }, publisher: { '@type': 'Organization', name: '사주첩' }, mainEntityOfPage: SITE + url }],
    body
  }));
  return { url, score: f.score, one: f.one, rels: f.rels, sip: f.sip, slug: D.slug, name: D.animal + '띠', grade: grade.label, lucky: f.lucky };
}

function indexPage(day, kind, items) {
  const rel = '../../', base = kind === 'today' ? '/today/ddi/' : '/tomorrow/ddi/', label = kind === 'today' ? '오늘' : '내일';
  const dateTxt = `${day.y}년 ${day.m}월 ${day.d}일 ${WD[day.w]}`;
  const sorted = items.map((it, i) => ({ ...it, i })).sort((x, y) => y.score - x.score);
  const ny = NY2027.slice().sort((x, y) => y.score - x.score);
  const dn = I.daysFromCivil(day.y, day.m, day.d), dream = DREAMS[((dn % DREAMS.length) + DREAMS.length) % DREAMS.length];
  const title = `${label}의 띠별 운세 — ${day.m}월 ${day.d}일 12띠 점수와 한 줄 흐름`;
  const desc = `${dateTxt} ${label}의 띠별 운세. 일진 ${day.g.kor}(${day.g.han})일 기준으로 쥐띠부터 돼지띠까지 12띠 점수, 총운·재물·애정·일·건강, 출생연도별 한 줄. 매일 아침 갱신.`;
  const rows = sorted.map((it) => `<tr><td><a href="${rel}${kind}/ddi/${DDI[it.i].slug}/">${DDI[it.i].animal}띠</a></td><td class="sc">${it.score}점</td><td>${it.one}<br><small>${SIP_ONE[it.sip]}</small></td><td>${it.rels.map((r) => REL[r].label).join('·') || '합충 없음'}</td></tr>`).join('\n        ');
  /* 첫 화면 답 — 쥐띠부터 차례로 점수, 가장 높은 띠와 낮은 띠는 색으로 */
  const grid = items.map((it, i) => `<a href="${rel}${kind}/ddi/${DDI[i].slug}/"${i === sorted[0].i ? ' class="hi"' : i === sorted[11].i ? ' class="lo"' : ''}><small>${DDI[i].animal}띠</small><b>${it.score}</b></a>`).join('');
  const body = `
  <article class="guide-article">
    <div class="ga-overline">${label}의 띠별 운세</div>
    <h1 class="ga-title">${label}의 띠별 운세 —<br>${day.m}월 ${day.d}일 ${WD[day.w]}</h1>
    ${staleNote(day, kind, '/tomorrow/ddi/')}
    <p class="ga-meta">일진 ${day.g.kor}(${day.g.han})일 · ${day.st.kor}${day.st.el}의 기운 · 매일 아침 갱신</p>
    <div class="td-12" role="group" aria-label="${label} 띠별 점수">${grid}</div>
    <p class="td-key"><span class="hi">가장 순한 띠</span><span class="lo">쉬어 갈 띠</span><a href="${rel}${kind === 'today' ? 'tomorrow' : 'today'}/ddi/">${kind === 'today' ? '내일 점수 보기 →' : '← 오늘 점수 보기'}</a></p>
    <div class="push-box" data-push><p class="push-text"><b>🔔 매일 내가 정한 시간에 내 띠 운세를 알림으로 받기</b></p></div>
    <div class="ga-body">
      <h2>점수가 높은 띠부터</h2>
      <table class="td-table">
        <tr><th>띠</th><th>점수</th><th>한 줄</th><th>일진과의 관계</th></tr>
        ${rows}
      </table>
      <p class="td-how">점수는 ${label}의 일진 ${josa(`${day.g.kor}(${day.g.han})과`)} 내 띠가 합인지 충인지, ${day.st.kor}${day.st.el}의 기운이 내 띠에 어떻게 닿는지로 매겨요.</p>
      <p class="callout"><b>2027년 띠별 운세</b>: ${ny[0].animal}띠 ${ny[0].score}점부터 ${ny[11].animal}띠 ${ny[11].score}점까지, 12띠 점수와 좋은 달·나이별 운세. <a href="${rel}2027/ddi/">보러 가기 →</a></p>
      <p class="callout"><b>${label}의 꿈해몽 · ${esc(dream.t)}</b>: ${esc(firstSent(dream.lead))} <a href="${DREAM_SITE}${dream.u}">꿈첩에서 상황별로 보기 →</a> · <a href="${DREAM_SITE}/d/">꿈해몽 사전 전체 목록</a></p>
      <p class="callout">${kind === 'today' ? `<a href="${rel}tomorrow/ddi/">내일의 띠별 운세 →</a>` : `<a href="${rel}today/ddi/">← 오늘의 띠별 운세</a>`} · <a href="${rel}${wolunUrl(day).url}">${wolunUrl(day).m}월 띠별 운세</a> · <a href="${rel}day/${iso(day.y, day.m, day.d)}/">${day.m}월 ${day.d}일 일진 (일간별 흐름)</a> · <a href="${rel}ddi-gunghap/">띠 궁합표</a> · <a href="${rel}2027/">2027년 띠별 운세</a></p>
    </div>
    ${coupangBox('2027')}<div class="ga-cta">
      <a class="btn-primary" href="${rel}"><span class="seal-dot" aria-hidden="true"></span><span>내 사주로 ${kind === 'today' ? '오늘 점수' : '하루 운세'} 보기</span></a>
    </div>
  </article>`;
  write(base.slice(1), shell({ rel, title, desc, canonical: SITE + base, nav: NAV(rel), extraHead: STYLE + (kind === 'tomorrow' ? NOINDEX_G : '') + `\n  <script defer src="${rel}js/push.js"></script>`, jsonld: breadcrumb([{ name: '사주첩', url: SITE + '/' }, { name: `${label}의 띠별 운세`, url: SITE + base }]), body }));
}

/* 내일 운세는 다음 날 오늘 운세와 겹치고 90일 조회 3회뿐(2026-12-12) — 구글에만 빼고 사이트맵에서도 뺀다. 네이버·링크는 그대로 */
const NOINDEX_G = '\n  <meta name="googlebot" content="noindex, follow">';

/* ---------- 실행 ---------- */
const today = kstToday();
const tmr = I.civilFromDays(I.daysFromCivil(today.y, today.m, today.d) + 1);
const urls = [];
const pushDays = {};   /* 날짜 → 띠별 알림 문구 (오늘·내일) */
for (const [kind, dt] of [['today', today], ['tomorrow', tmr]]) {
  const day = dayInfo(dt.y, dt.m, dt.d);
  const od = kind === 'today' ? tmr : today, other = dayInfo(od.y, od.m, od.d);
  const items = DDI.map((_, a) => ddiPage(day, a, kind, other));
  indexPage(day, kind, items);
  /* 아침 알림용 요약 — push-worker 가 구독자가 고른 시간마다 읽어 띠마다 한 통씩 보낸다(docs/js/push.js 로 구독). 오늘·내일을 함께 두어 봇이 늦은 새벽에도 어제 것이 가지 않게 한다. 링크는 받는 날의 /today/ */
  pushDays[iso(dt.y, dt.m, dt.d)] = items.map((it) => ({ slug: it.slug, name: it.name, score: it.score, title: `오늘의 ${it.name} 운세 ${it.score}점 · ${it.grade}`, body: `${it.one}. 행운의 시간 ${it.lucky.hour}, 색 ${it.lucky.color}`, url: `${SITE}/today/ddi/${it.slug}/` }));
  const base = kind === 'today' ? '/today/ddi/' : '/tomorrow/ddi/';
  if (kind === 'today') urls.push(base, ...items.map((it) => it.url));
}
fs.writeFileSync(path.join(DOCS, 'today', 'ddi', 'push.json'), JSON.stringify({ date: iso(today.y, today.m, today.d), made: new Date().toISOString(), items: pushDays[iso(today.y, today.m, today.d)], days: pushDays }, null, 1));
const lastmod = iso(today.y, today.m, today.d);
const sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
  .concat(urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${lastmod}</lastmod><changefreq>daily</changefreq></url>`)).concat(['</urlset>', '']).join('\n');
fs.writeFileSync(path.join(DOCS, 'sitemap-ddi-daily.xml'), sm);
const robotsPath = path.join(DOCS, 'robots.txt');
let robots = fs.readFileSync(robotsPath, 'utf8');
if (!robots.includes('sitemap-ddi-daily.xml')) fs.writeFileSync(robotsPath, robots.trimEnd() + '\nSitemap: https://sajucheop.com/sitemap-ddi-daily.xml\n');
console.log(`띠별 운세 생성 완료 — ${lastmod} 오늘·내일 ${urls.length}장`);
