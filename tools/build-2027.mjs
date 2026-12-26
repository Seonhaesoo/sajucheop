/* 2027 정미년 신년운세 생성 — /2027/ddi/<띠>/ 12장 + /2027/ddi/<띠>/<출생연도>/ 66장 + /2027/ilju/<일주>/ 60장 + 인덱스 2장 + sitemap-2027.xml
 * 본문은 tools/newyear-2027-data.mjs(손으로 쓴 뱅크)를 관계·십성·12운성·월건 계산값에 맞춰 조합한다.
 *  - 띠 점수: 78 + Σ(미(未)와의 지지 관계 가중치) + 띠 오행이 정화(丁火)에게 받는 십성 보정 − 날삼재, 60~95 로 자름
 *  - 같은 관계를 나눠 쓰는 띠(무난 4·삼합 2)는 섹션마다 다른 변형을, 출생연도 페이지는 띠 페이지와 또 다른 변형을 쓴다
 *  - 허브 /2027/index.html 의 <!-- ny:ddi-cards --> · <!-- ny:ilju-grid --> 구간을 갱신한다
 * 사용: node tools/build-2027.mjs */
import fs from 'node:fs';
import { reportPromo } from './report-config.mjs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { loadEngine, ROOT_DIR } from './engine.mjs';
import { shell, esc, breadcrumb, picker, PICKER_STYLE } from './page-shell.mjs';
import { ILJU } from './ilju-data.mjs';
import { ILJU_EN } from './en-ilju-data.mjs';   /* 영문 2027 일주 페이지 hreflang 짝 */
import { TRAIT, josa, ddiDreamLink, DREAM_SITE } from './ddi-data.mjs';
import { publishedTime, NAME_INDEX } from './solar-terms-data.mjs';
import { YEAR, DDI, REL, DDI_TEXT, DDI_TEXT_MORE, DDI_EL_LINE, DDI_ONE, SAMJAE_TEXT, STEM_REL_TEXT, STEM_LINE, AGE_TEXT, MONTH_LINE, MONTH_LINE_PLAIN, MONTH_SIP, MONTH_WHY, ILGAN_SEUN, ILJI_TEXT, ILJI_EL_MONEY, UN_TEXT, UN_WORK, UN_STRENGTH, STRENGTH_LINE, SIP_GROUP, SEUN_GROUP_VAR, SIP_KW, REL_KW, REL_KW_NONE, UN_KW, YEAR_REL_SCORE, YEAR_EL_ADJ, SAMJAE_ADJ, yearGrade } from './newyear-2027-data.mjs';
import { coupangBox } from './coupang.mjs';
import { FIND_HUB, FIND_DDI } from './ny-find.mjs';   /* 허브 맨 위 '태어난 해로 바로 찾기' */

const { M, W } = loadEngine(['tojeong']);   /* tojeong — 허브의 '2027 토정비결' 상자에 태세수를 도구(docs/js/tojeong.js)와 같은 값으로 */
const I = M._internals;
const SITE = 'https://sajucheop.com';
const DOCS = path.join(ROOT_DIR, 'docs');
const PUBLISHED = '2026-09-06';
const MODIFIED = '2026-10-03';   /* 2026-10-03 문장 다듬기(번역투), 허브에 '2027년 한눈에' — 이전: 2026-09-18 제목·설명 쉬운 말로 */   /* 2026-09-18 제목·설명을 쉬운 말로, 출생연도 페이지에 열두 달 흐름 */
const MODIFIED_HUB = '2026-11-02';   /* 인덱스 /2027/ddi/·/2027/ilju/ 와 허브 /2027/ — 출생연도 66장·일주 60장으로 가는 링크 격자를 고르기 상자로 (구글 제외 페이지로 가는 링크 묶음 줄이기). 띠 12장·출생연도·일주 본문은 그대로 */
const MODIFIED_DDI_INDEX = '2026-11-16';   /* 인덱스 /2027/ddi/ 만 — 점수표에 좋은 달·조심할 달, 입춘 경계(1월생 띠) 설명, 자주 묻는 질문. 허브 /2027/ 은 손으로 쓴 파일이라 dateModified 를 그 파일에서 고친다(같은 날). 띠 12장·출생연도·일주는 그대로 */
const MODIFIED_ILJU = '2026-10-03';   /* 일주 60장 본문(ilju-data) 문장 다듬기 2026-10-03 */   /* 일주 60장은 본문이 그대로라 수정일도 그대로(사이트맵 lastmod 같음) */
const Y = YEAR.y, YS = YEAR.stem, YB = YEAR.branch; /* 丁=3, 未=7 */
const BIRTH_FROM = 1945, BIRTH_TO = 2010;
const SAENGIL = 'https://saengil.sajucheop.com';

/* ---------- 지지 관계표 (ddi-data.mjs 와 같은 값) ---------- */
const YUKHAP = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
const CHUNG = { 0: 6, 6: 0, 1: 7, 7: 1, 2: 8, 8: 2, 3: 9, 9: 3, 4: 10, 10: 4, 5: 11, 11: 5 };
const SAMHAP_G = { 8: 0, 0: 0, 4: 0, 11: 1, 3: 1, 7: 1, 2: 2, 6: 2, 10: 2, 5: 3, 9: 3, 1: 3 };
const BANGHAP_G = { 2: 0, 3: 0, 4: 0, 5: 1, 6: 1, 7: 1, 8: 2, 9: 2, 10: 2, 11: 3, 0: 3, 1: 3 };
const HYEONG = [[2, 5], [5, 8], [2, 8], [1, 10], [10, 7], [1, 7], [0, 3]];
const PA = { 0: 9, 9: 0, 1: 4, 4: 1, 2: 11, 11: 2, 3: 6, 6: 3, 5: 8, 8: 5, 7: 10, 10: 7 };
const HAE = { 0: 7, 7: 0, 1: 6, 6: 1, 2: 5, 5: 2, 3: 4, 4: 3, 8: 11, 11: 8, 9: 10, 10: 9 };
const WONJIN = { 0: 7, 7: 0, 1: 6, 6: 1, 2: 9, 9: 2, 3: 8, 8: 3, 4: 11, 11: 4, 5: 10, 10: 5 };

function relations(a, b) {
  const r = [];
  if (a === b) r.push('same');
  if (YUKHAP[a] === b) r.push('yukhap');
  if (CHUNG[a] === b) r.push('chung');
  if (a !== b && SAMHAP_G[a] === SAMHAP_G[b]) r.push('samhap');
  if (HYEONG.some(([p, q]) => (p === a && q === b) || (p === b && q === a))) r.push('hyeong');
  if (HAE[a] === b) r.push('hae');
  if (WONJIN[a] === b) r.push('wonjin');
  if (PA[a] === b) r.push('pa');
  if (a !== b && BANGHAP_G[a] === BANGHAP_G[b]) r.push('banghap');
  return r;
}
const primaryRel = (a, b) => relations(a, b)[0] || 'none';
const REL_KO = { same: '동일', yukhap: '육합', chung: '충', samhap: '삼합', hyeong: '형', hae: '해', wonjin: '원진', pa: '파', banghap: '방합', none: '무난' };
const GOOD_RELS = ['yukhap', 'samhap', 'banghap'], BAD_RELS = ['chung', 'hyeong', 'hae', 'wonjin', 'pa'];

/* 데이터의 띠 관계가 표와 맞는지 검증 */
DDI.forEach((d, b) => {
  if (M.BRANCHES[b].han !== d.han) throw new Error('띠 순서 불일치: ' + d.animal);
  const p = primaryRel(b, YB);
  if (p !== d.rel) throw new Error(`띠 관계 불일치 ${d.animal}: 데이터 ${d.rel} / 계산 ${p}`);
  if (!DDI_ONE[d.slug]) throw new Error('띠 한 줄 누락: ' + d.slug);
});

/* ---------- 띠 점수 ---------- */
export function ddiScore(b) {
  const d = DDI[b];
  let s = 78;
  for (const r of relations(b, YB)) s += YEAR_REL_SCORE[r] || 0;
  s += YEAR_EL_ADJ[d.el];
  if (d.samjae) s += SAMJAE_ADJ;
  return Math.max(60, Math.min(95, s));
}
const SCORES = DDI.map((_, b) => ddiScore(b));

/* ---------- 관계별 텍스트 변형 고르기 ---------- */
const relGroup = {};
DDI.forEach((d, b) => { (relGroup[d.rel] = relGroup[d.rel] || []).push(b); });
const variantsOf = (rel, sec) => [DDI_TEXT[rel][sec]].concat(DDI_TEXT_MORE[rel][sec]);
const rankIn = (b) => relGroup[DDI[b].rel].indexOf(b);
/* offset 0 = 띠 페이지, 출생연도 페이지는 1 이상을 넘겨 띠 페이지와 다른 변형을 쓴다 */
function sectionText(b, sec, offset = 0) {
  const v = variantsOf(DDI[b].rel, sec);
  return v[(rankIn(b) + offset) % v.length];
}
const yearOffset = (b, yi) => 1 + (yi % (variantsOf(DDI[b].rel, 'overall').length - 1));
['same', 'yukhap', 'samhap', 'banghap', 'chung', 'hyeong', 'hae', 'none'].forEach((rel) => {
  ['overall', 'money', 'love', 'work', 'health'].forEach((sec) => {
    const n = variantsOf(rel, sec).length;
    if (n < 3 || (rel === 'none' && n < 4)) throw new Error(`텍스트 변형 부족 ${rel}.${sec}: ${n}`);
  });
});

/* ---------- 12운성 ---------- */
const UN_NAMES = ['장생', '목욕', '관대', '건록', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'];
const UN_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];
function unseong(s, b) {
  const k = M.STEMS[s].yang ? (b - UN_START[s] + 12) % 12 : (UN_START[s] - b + 12) % 12;
  return UN_NAMES[k];
}
const stemIdx = (han) => M.STEMS.findIndex((x) => x.han === han);
const branchIdx = (han) => M.BRANCHES.findIndex((x) => x.han === han);
const iljuList = ILJU.map((e) => Object.assign({}, e, { s: stemIdx(e.han[0]), b: branchIdx(e.han[1]) }));
iljuList.forEach((e) => {
  const u = unseong(e.s, e.b);
  if (u !== e.un) throw new Error(`12운성 불일치 ${e.kor}: 데이터 ${e.un} / 계산 ${u}`);
});

/* ---------- 일간별 세운 십성 검증 ---------- */
ILGAN_SEUN.forEach((g) => {
  const sip = M.sipseongOf(g.stem, YS), bsip = M.branchSipseong(g.stem, YB);
  if (sip !== g.sip || bsip !== g.bsip) throw new Error(`세운 십성 불일치 ${M.STEMS[g.stem].kor}: ${sip}/${bsip} vs ${g.sip}/${g.bsip}`);
});

/* ---------- 오행 생극 ---------- */
const GEN = M.elCycle.gen, CTRL = M.elCycle.control;
['목', '화', '토', '금', '수'].forEach((el) => { if (!GEN[el] || !CTRL[el]) throw new Error('오행표 누락 ' + el); });
function stemRelKey(el) {
  if (el === '화') return 'same';
  if (GEN[el] === '화') return 'gen_out';
  if (GEN['화'] === el) return 'gen_in';
  if (CTRL['화'] === el) return 'ctrl_in';
  return 'ctrl_out';
}
const COLOR = ['푸른', '푸른', '붉은', '붉은', '황금', '황금', '흰', '흰', '검은', '검은'];

/* ---------- 정미년 절기·월건 ---------- */
function jdToKst(jd) {
  const t = jd - I.JDN_EPOCH + 0.5 + 9 / 24;
  const dayN = Math.floor(t);
  const cv = I.civilFromDays(dayN);
  const frac = t - dayN;
  let hh = Math.floor(frac * 24), mm = Math.round((frac * 24 - hh) * 60);
  if (mm === 60) { hh += 1; mm = 0; }
  return { y: cv.y, m: cv.m, d: cv.d, hh, mm };
}
const TERM_NAMES = ['입춘', '경칩', '청명', '입하', '망종', '소서', '입추', '백로', '한로', '입동', '대설', '소한'];
const MONTHS = [];
{
  let jd = I.ipchunJd(Y);
  for (let i = 0; i < 12; i++) {
    if (i > 0) jd = I.findTermJd((315 + 30 * i) % 360, jd + 20, jd + 40);
    const inStem = ((YS % 5) * 2 + 2) % 10;
    MONTHS.push({ i, term: TERM_NAMES[i], start: published(jdToKst(jd), TERM_NAMES[i]), stem: (inStem + i) % 10, branch: (2 + i) % 12 });
  }
  const end = published(jdToKst(I.findTermJd(315, jd + 20, jd + 40)), '입춘'); /* 2028 입춘 */
  MONTHS.forEach((mo, i) => { mo.end = i < 11 ? MONTHS[i + 1].start : end; });
}
/* 절기 시각은 천문연 발표값으로 — 엔진 계산은 몇 분 이르다(2027 입춘 10:42 → 발표 10:46, 허브 /2027/ 과 같은 값). 표에 없는 해만 엔진값 */
function published(c, name) {
  const p = publishedTime(c.y, NAME_INDEX[name]);
  if (!p) return c;
  if (p.m !== c.m || p.d !== c.d) console.warn(`경고: 절기 날짜가 엔진과 다름 — ${name} ${c.m}/${c.d} → 발표 ${p.m}/${p.d}`);
  return { y: p.y, m: p.m, d: p.d, hh: p.hh, mm: p.mm };
}
const IPCHUN = MONTHS[0].start;
const pad2 = (n) => String(n).padStart(2, '0');
const fmtMd = (c) => `${c.m}/${c.d}`;
function monthLabel(mo) {
  const st = M.STEMS[mo.stem], br = M.BRANCHES[mo.branch];
  return { name: `${mo.start.m}월`, ganji: `${st.han}${br.han}`, kor: `${st.kor}${br.kor}`, range: `${fmtMd(mo.start)}~${fmtMd(mo.end)}`, yearNote: mo.start.y !== Y ? `${mo.start.y}년 ` : '' };
}

/* 월별 흐름 — 내 지지(띠 또는 일지)와 월지의 관계 */
function monthRows(myBranch, dayStem) {
  return MONTHS.map((mo) => {
    const lab = monthLabel(mo);
    const rel = primaryRel(mo.branch, myBranch);
    const variants = MONTH_LINE[rel] || MONTH_LINE.none;
    const line = variants[(mo.i + myBranch) % variants.length];
    const sip = dayStem == null ? null : M.sipseongOf(dayStem, mo.stem);
    const head = `${lab.yearNote}${lab.name} <b>${lab.ganji}</b>월 <small>${lab.range}</small>`;
    /* 띠 페이지(dayStem 없음)는 색을 위쪽 막대·조심할 달 목록과 맞추고 쉬운 말을 앞에 */
    const tag = dayStem == null ? `<span class="ny-tag ${relTone(rel)}">${MONTH_PLAIN[rel]}${rel === 'none' ? '' : ` · ${REL_KO[rel]}`}</span>`
      : `<span class="ny-tag ${REL[rel] ? REL[rel].badge : 'neutral'}">${REL_KO[rel]}</span>`;
    const sipTxt = sip ? `<span class="ny-sip">월간 ${sip} · ${MONTH_SIP[sip]} 달</span>` : '';
    return `<li><div class="ny-m-head">${head} ${tag}</div>${sipTxt}<div class="ny-m-line">${line}</div></li>`;
  }).join('\n        ');
}

/* 좋은 달·조심할 달 — 월지와 내 지지의 관계로 고른다 */
function monthPicks(myBranch) {
  const good = [], bad = [], same = [];
  MONTHS.forEach((mo) => {
    const rel = primaryRel(mo.branch, myBranch), lab = monthLabel(mo);
    const it = { lab, rel, mo };
    if (GOOD_RELS.includes(rel)) good.push(it);
    else if (BAD_RELS.includes(rel)) bad.push(it);
    else if (rel === 'same') same.push(it);
  });
  return { good, bad, same };
}
const monthName = (it) => `${it.lab.yearNote}${it.lab.name} ${it.lab.ganji}월(${it.lab.range})`;
function monthPickHtml(myBranch, who) {
  const p = monthPicks(myBranch);
  const li = (it) => `<li><b>${it.lab.yearNote}${it.lab.name} ${it.lab.ganji}월</b> <small>${it.lab.range}</small>: ${REL_KO[it.rel]}, ${MONTH_WHY[it.rel]}.</li>`;
  return `<div class="ny-two">
        <div><h3>좋은 달</h3><ul>${p.good.map(li).join('')}</ul></div>
        <div><h3>조심할 달</h3><ul>${p.bad.map(li).join('')}</ul></div>
      </div>
      <p style="font-size: 12.5px; color: var(--muted);">${josa(`${who}와 월지가 합(육합·삼합·방합)이면 좋은 달, 충·형·해·원진·파이면 조심할 달로 골랐습니다.`)}${p.same.length ? ` ${p.same.map(monthName).join('·')}은 내 기운이 겹쳐 자신감은 오르고 고집도 세지는 달입니다.` : ''} 달의 경계는 절기 시각입니다.</p>`;
}
const monthPickDesc = (myBranch) => { const p = monthPicks(myBranch); return { good: p.good.map((it) => `${it.lab.yearNote}${it.lab.name}`).join('·'), bad: p.bad.map((it) => `${it.lab.yearNote}${it.lab.name}`).join('·') }; };
/* 제목·설명용 짧은 달 목록 — 4월·8월·11월·2028년 1월 → 4·8·11월·2028년 1월 */
function compactMonths(items) {
  const cur = items.filter((it) => !it.lab.yearNote).map((it) => it.mo.start.m);
  const next = items.filter((it) => it.lab.yearNote).map((it) => `${it.lab.yearNote}${it.lab.name}`);
  return (cur.length ? [cur.join('·') + '월'] : []).concat(next).join('·');
}
const monthPickShort = (myBranch) => { const p = monthPicks(myBranch); return { good: compactMonths(p.good), bad: compactMonths(p.bad) }; };

/* 출생연도 페이지의 열두 달 — 띠 지지와 월지의 관계(띠 페이지와 같은 기준) + 태어난 해 천간과 월간의 합·충 */
const STEM_HAP = { 0: 5, 5: 0, 1: 6, 6: 1, 2: 7, 7: 2, 3: 8, 8: 3, 4: 9, 9: 4 };   /* 갑기·을경·병신·정임·무계 */
const STEM_CHUNG = { 0: 6, 6: 0, 1: 7, 7: 1, 2: 8, 8: 2, 3: 9, 9: 3 };            /* 갑경·을신·병임·정계 */
const MONTH_PLAIN = { same: '겹치는 달', yukhap: '잘 맞는 달', samhap: '사람이 모이는 달', banghap: '힘이 붙는 달', chung: '흔들리는 달', hyeong: '마찰 조심', hae: '오해 조심', wonjin: '거리 두기', pa: '어긋남 조심', none: '무난한 달' };
Object.keys(MONTH_PLAIN).forEach((k) => { if (!MONTH_LINE_PLAIN[k] || MONTH_LINE_PLAIN[k].length < 3) throw new Error('쉬운 말 월별 문장 부족: ' + k); });
const relTone = (rel) => (GOOD_RELS.includes(rel) ? 'good' : BAD_RELS.includes(rel) ? 'warn' : 'neutral');
function stemMonthPicks(birthStem) {
  const hap = [], chung = [];
  MONTHS.forEach((mo) => {
    const lab = monthLabel(mo), name = `${lab.yearNote}${lab.name}`;
    if (STEM_HAP[birthStem] === mo.stem) hap.push(name);
    if (STEM_CHUNG[birthStem] === mo.stem) chung.push(name);
  });
  return { hap, chung };
}
function yearMonthRows(myBranch, birthStem, offset) {
  const bs = M.STEMS[birthStem], seen = {};
  return MONTHS.map((mo) => {
    const lab = monthLabel(mo), ms = M.STEMS[mo.stem];
    const rel = primaryRel(mo.branch, myBranch);
    const variants = MONTH_LINE_PLAIN[rel] || MONTH_LINE_PLAIN.none;
    const k = seen[rel] = (seen[rel] || 0) + 1;   /* 한 페이지에서 같은 관계가 다시 나오면 다른 문장 */
    const line = variants[(k - 1 + offset) % variants.length];
    const head = `${lab.yearNote}${lab.name} <b>${lab.ganji}</b>월 <small>${lab.range}</small>`;
    const tag = `<span class="ny-tag ${relTone(rel)}">${MONTH_PLAIN[rel]}</span>`;
    const note = STEM_HAP[birthStem] === mo.stem ? josa(`태어난 해의 ${bs.kor}(${bs.han})과 이달 천간 ${ms.kor}(${ms.han})이 합을 이루는 달이라 사람·약속으로 묶이기 좋아요.`)
      : STEM_CHUNG[birthStem] === mo.stem ? josa(`태어난 해의 ${bs.kor}(${bs.han})과 이달 천간 ${ms.kor}(${ms.han})이 부딪히는(충) 달이니 계획을 한 번 더 점검하세요.`) : '';
    return `<li><div class="ny-m-head">${head} ${tag}</div>${note ? `<span class="ny-sip">${note}</span>` : ''}<div class="ny-m-line">${line}</div></li>`;
  }).join('\n        ');
}

/* ---------- 공용 ---------- */
const STYLE = `<style>
    .ny-glance { list-style: none; margin: 12px 0 6px; padding: 0; display: grid; gap: 6px; }
    .ny-glance li { display: flex; gap: 12px; align-items: baseline; padding: 9px 14px; border: 1px solid var(--line); border-radius: 10px; background: var(--card); }
    .ny-glance b { flex: none; width: 92px; font-size: 13px; color: var(--muted); }
    .ny-glance span { font-weight: 600; word-break: keep-all; }
    .ny-allies { margin: 10px 0; padding-left: 18px; display: grid; gap: 8px; }
    .ny-allies small { color: var(--muted); }
    .ny-hero { margin: 0 0 18px; padding: 24px 20px; background: #221D17; border-radius: 14px; text-align: center; color: #F6F1E8; }
    .ny-hero .ny-over { font-size: 12px; letter-spacing: 4px; color: #E0B04A; }
    .ny-hero .ny-han { font-family: 'Noto Serif KR', serif; font-size: 44px; font-weight: 700; letter-spacing: 6px; margin: 8px 0 2px; }
    .ny-hero .ny-sub { font-size: 13px; color: #CFC5B4; }
    .ny-hero .ny-score { font-size: 44px; font-weight: 700; color: #E0B04A; line-height: 1.1; margin-top: 8px; }
    .ny-hero .ny-score span { font-size: 18px; }
    .ny-hero .ny-bar { height: 8px; border-radius: 999px; background: rgba(246,241,232,.15); margin: 10px auto 0; max-width: 320px; overflow: hidden; }
    .ny-hero .ny-bar i { display: block; height: 100%; background: #E0B04A; }
    .ny-badges { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin-top: 12px; }
    .ny-tag { display: inline-block; font-size: 11px; padding: 2px 8px; border-radius: 999px; border: 1px solid var(--line-soft); color: var(--muted); vertical-align: 1px; }
    .ny-tag.good { background: var(--seal); border-color: var(--seal); color: #F6F1E8; }
    .ny-tag.warn { background: #211C15; border-color: #211C15; color: #F6F1E8; }
    .ny-hero .ny-tag { border-color: #4A4038; color: #F6F1E8; }
    .ny-hero .ny-tag.good { background: var(--seal); border-color: var(--seal); }
    .ny-hero .ny-tag.warn { background: #F6F1E8; color: #211C15; border-color: #F6F1E8; }
    .ny-meta { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 6px; }
    .ny-meta span { font-size: 12px; padding: 3px 9px; border: 1px solid var(--line); border-radius: 999px; color: var(--muted); }
    .ny-meta span b { color: var(--ink); font-weight: 600; }
    .ny-kw { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0 4px; }
    .ny-kw span { font-family: 'Noto Serif KR', serif; font-size: 14px; font-weight: 600; padding: 6px 12px; border-radius: 6px; background: #FBF3E6; border: 1px solid var(--line); color: var(--seal); }
    .ny-months { list-style: none; padding: 0; margin: 6px 0 0; }
    .ny-months li { padding: 10px 0; border-bottom: 1px solid var(--line-soft); }
    .ny-m-head { font-size: 14px; } .ny-m-head b { font-family: 'Noto Serif KR', serif; } .ny-m-head small { color: var(--faint); font-size: 12px; margin-left: 4px; }
    .ny-sip { display: block; font-size: 12px; color: var(--seal); margin-top: 2px; }
    .ny-m-line { font-size: 13.5px; color: var(--ink-body); line-height: 1.6; margin-top: 4px; }
    .ny-two { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 8px 0 4px; }
    .ny-two > div { padding: 12px 14px; background: #FFFDF9; border: 1px solid var(--line-soft); border-radius: 10px; }
    .ny-two h3 { font-family: 'Noto Serif KR', serif; font-size: 15px; font-weight: 600; margin: 0 0 6px; }
    .ny-two ul { list-style: none; padding: 0; margin: 0; }
    .ny-two li { font-size: 13px; line-height: 1.55; padding: 5px 0; border-top: 1px solid var(--line-soft); color: var(--ink-body); }
    .ny-two li b { font-family: 'Noto Serif KR', serif; } .ny-two li small { color: var(--faint); }
    .ny-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 8px 0 18px; }
    .ny-grid a, .ny-grid span { display: block; padding: 10px 8px; background: #FFFDF9; border: 1px solid var(--line-soft); border-radius: 10px; text-decoration: none; color: inherit; text-align: center; }
    .ny-grid a b, .ny-grid span b { display: block; font-family: 'Noto Serif KR', serif; font-size: 16px; }
    .ny-grid a small, .ny-grid span small { display: block; font-size: 11px; color: var(--faint); margin-top: 3px; line-height: 1.4; }
    .ny-grid a small i, .ny-grid span small i { font-style: normal; color: var(--seal); font-weight: 700; }
    .ny-grid a.cur { border-color: var(--seal); background: #FBF3E6; }
    .ny-grid.four { grid-template-columns: repeat(4, 1fr); }
    .ny-years { width: 100%; border-collapse: collapse; font-size: 13.5px; margin: 6px 0 14px; }
    .ny-years th, .ny-years td { padding: 8px 6px; border-bottom: 1px solid var(--line-soft); text-align: left; }
    .ny-years th { font-size: 12px; color: var(--muted); font-weight: 500; }
    .ny-years td a { text-decoration: none; font-weight: 600; }
    .ny-years td small { color: var(--faint); }
    .ny-yrs { list-style: none; padding: 0; margin: 6px 0 0; }
    .ny-yrs li { padding: 9px 0; border-bottom: 1px solid var(--line-soft); font-size: 13.5px; line-height: 1.6; }
    .ny-yrs li a { font-weight: 700; text-decoration: none; } .ny-yrs li small { color: var(--faint); margin-left: 4px; }
    .ny-yrs li span { display: block; color: var(--ink-body); }
    .ny-group { margin-top: 22px; } .ny-group h2 a { text-decoration: none; }
    @media (max-width: 480px) { .ny-grid.four { grid-template-columns: repeat(3, 1fr); } .ny-hero .ny-han { font-size: 36px; } .ny-two { grid-template-columns: 1fr; } }
  </style>`;
const NAV = (rel) => [{ href: rel, label: '사주 보기' }, { href: rel + '2027/', label: '2027 신년운세' }, { href: rel + 'today/ddi/', label: '오늘의 띠별 운세' }, { href: rel + 'ilju/', label: '일주 사전' }];
const urls = [];
const warnings = [];
function write(relPath, html) {
  const file = path.join(DOCS, relPath, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}
function article(o) {
  return { '@context': 'https://schema.org', '@type': 'Article', headline: o.title, description: o.desc, datePublished: PUBLISHED, dateModified: o.modified || MODIFIED, inLanguage: 'ko', author: { '@type': 'Organization', name: '사주첩' }, publisher: { '@type': 'Organization', name: '사주첩' }, mainEntityOfPage: SITE + o.url };
}
function faq(items) {
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
}
const firstSentence = (s) => s.split(/(?<=[.!?다요])\s/)[0].replace(/\.$/, '') + '.';
const checkDesc = (url, desc) => { if (desc.length > 160) warnings.push(`설명문 ${desc.length}자 > 160: ${url}`); return desc; };
const hero = (over, han, sub, badges, scoreHtml) => `<div class="ny-hero"><div class="ny-over">${over}</div><div class="ny-han">${han}</div>${scoreHtml || ''}<div class="ny-sub">${sub}</div>${badges ? `<div class="ny-badges">${badges}</div>` : ''}</div>`;
const scoreHtml = (score) => `<div class="ny-score">${score}<span>점</span></div><div class="ny-bar"><i style="width: ${score}%"></i></div>`;
/* 띠 12장·출생연도 66장 첫 화면(2026-12-26) — 휴대폰에서 점수·한 줄·좋은 달·분야별 한 줄이 먼저, 바로 아래 생일 입력칸. 문장은 모두 본문에 있는 것 */
const STYLE_TOP = `
  <style>
    .guide-article.ny-top { padding-top: 20px; }
    .ny-top .ga-title { margin: 8px 0 0; font-size: 25px; line-height: 1.35; word-break: keep-all; }
    .ny-top .ga-title span { font-size: 17px; }
    .ny-sum { margin: 14px 0 0; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; background: #FFFDF9; }
    .ny-s1 { display: flex; align-items: center; gap: 14px; padding: 14px 16px; background: #221D17; color: #F6F1E8; }
    .ny-s1 .ny-pt { flex: none; text-align: center; color: #E0B04A; font-size: 40px; font-weight: 700; line-height: 1; }
    .ny-s1 .ny-pt small { font-size: 15px; } .ny-s1 .ny-pt i { display: block; margin-bottom: 5px; font-style: normal; font-size: 12px; font-weight: 500; color: #CFC5B4; }
    .ny-s1 .ny-say { min-width: 0; font-size: 14.5px; line-height: 1.5; word-break: keep-all; } .ny-s1 .ny-say b { display: block; font-size: 16px; }
    .ny-s1 .ny-badges { justify-content: flex-start; margin-top: 6px; }
    .ny-s1 .ny-tag { border-color: #6A5E52; color: #F6F1E8; } .ny-s1 .ny-tag.good { border-color: var(--seal); } .ny-s1 .ny-tag.warn { background: #F6F1E8; color: #211C15; }
    .ny-s2 { display: block; padding: 12px 14px 12px; color: var(--ink); text-decoration: none; }
    .ny-s2:hover { color: var(--ink); }
    .ny-strip { display: grid; grid-template-columns: repeat(12, 1fr); gap: 4px; align-items: end; }
    .ny-strip i { display: flex; flex-direction: column; justify-content: flex-end; height: 50px; font-style: normal; font-size: 12px; line-height: 16px; text-align: center; color: var(--muted); }
    .ny-strip i::before { content: ''; height: 18px; margin-bottom: 3px; border-radius: 4px; background: #DDD2BF; }
    .ny-strip .good::before { height: 30px; background: var(--seal); } .ny-strip .warn::before { height: 9px; background: #211C15; }
    .ny-strip .good { color: var(--seal); font-weight: 700; } .ny-strip .warn { color: var(--ink); font-weight: 700; }
    .ny-gb { display: block; margin-top: 7px; font-size: 14.5px; line-height: 1.5; font-weight: 700; word-break: keep-all; }
    .ny-gb em { display: inline-block; min-width: 76px; font-style: normal; font-size: 13px; font-weight: 500; color: var(--muted); }
    .ny-gb em::before { content: ''; display: inline-block; width: 9px; height: 9px; margin-right: 5px; border-radius: 3px; background: #211C15; } .ny-gb.good em::before { background: var(--seal); }
    .ny-top .ga-body h2.ny-h { margin: 16px 0 0; font-size: 16px; }
    .ny-top .ga-body .ny-topics { list-style: none; margin: 6px 0 0; padding: 0; }
    .ny-top .ga-body .ny-topics li { margin: 0; padding: 0; border-bottom: 1px solid var(--line); }
    .ny-topics a { display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 7px 0; color: var(--ink); font-size: 14.5px; line-height: 1.45; text-decoration: none; word-break: keep-all; }
    .ny-topics b { flex: none; width: 38px; color: var(--seal); }
    .ny-top .ga-body .ny-born { margin: 14px 0 6px; font-size: 14px; font-weight: 700; color: var(--ink); }
    .ny-bl { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 5px; }
    .ny-bl a { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 48px; border: 1px solid var(--line); border-radius: 9px; background: #FFFDF9; color: var(--ink); font-size: 13px; font-weight: 700; line-height: 1.35; text-decoration: none; white-space: nowrap; letter-spacing: -.3px; }
    .ny-bl small { font-size: 12px; font-weight: 400; color: var(--muted); }
    .ny-top .ga-body .quick-saju { margin-top: 18px; }
    .ny-top .ga-body .ny-glance { margin: 12px 0 14px; gap: 0; } .ny-top .ga-body .ny-glance li { margin: 0; padding: 6px 0; border: 0; border-bottom: 1px solid var(--line); border-radius: 0; background: none; line-height: 1.5; }
    .ny-top .ga-body h2[id] { scroll-margin-top: 16px; }
    .ny-top .ny-meta { margin: 12px 0; }
  </style>`;
const topLine = (s) => { const m = /^.+?[.!?](?=\s|$)/.exec(s); return m ? m[0] : s; };
/* 점수 줄 + 열두 달 막대(본문 '좋은 달·조심할 달'과 같은 기준). 막대는 그림이라 읽어 주기에서 빼고 달 이름은 글로 */
function topSummary(b, { label, bold, line, badges }) {
  const ms = monthPickShort(b);
  const bars = MONTHS.map((mo) => `<i class="${relTone(primaryRel(mo.branch, b))}">${mo.start.m}</i>`).join('');
  return `<div class="ny-sum">
      <div class="ny-s1"><div class="ny-pt"><i>${label}</i>${SCORES[b]}<small>점</small></div><div class="ny-say"><b>${bold}</b>${line}<div class="ny-badges">${badges}</div></div></div>
      <a class="ny-s2" href="#months"><span class="ny-strip" aria-hidden="true">${bars}</span>
        <span class="ny-gb good"><em>좋은 달</em> ${ms.good}</span> <span class="ny-gb"><em>조심할 달</em> ${ms.bad}</span></a>
    </div>`;
}
const topTopics = (t) => `<ul class="ny-topics">
        ${[['money', '돈'], ['work', '일'], ['love', '연애'], ['health', '건강']].map(([k, n]) => `<li><a href="#${k}"><b>${n}</b><span>${esc(topLine(t[k]))}</span></a></li>`).join('\n        ')}
      </ul>`;
const relBadge = (key) => `<span class="ny-tag ${REL[key].badge}">${REL[key].label}</span>`;
const yearsOf = (b) => { const ys = []; for (let y = BIRTH_FROM; y <= BIRTH_TO; y++) if (((y - 4) % 12 + 12) % 12 === b) ys.push(y); return ys; };
const ganjiOfYear = (y) => ({ s: ((y - 4) % 10 + 10) % 10, b: ((y - 4) % 12 + 12) % 12 });
/* 2026-10-08 보강 — 정화(丁火)·미토(未土)의 해에 띠 오행이 기대면 좋은 오행(영문 LEAN27 과 같은 규칙: 억부의 약식) */
const LEAN27 = { 목: '수', 화: '수', 토: '금', 금: '토', 수: '금' };
const LEAN27_KO = {
  목: '불과 흙이 강한 해라 나무 기운이 땔감과 밭일로 많이 쓰입니다. 물이 나무를 채우고 한 해의 열기를 식혀 주니 물 기운에 기대면 좋습니다.',
  화: '불의 해에 불의 띠가 만나 너무 달아오르기 쉽습니다. 물이 열을 식히고 중심을 잡아 주니 물 기운에 기대면 좋습니다.',
  토: '불이 흙을 키우고 양(未)이 흙을 더해 한 해가 무겁고 느리게 느껴질 수 있습니다. 흙이 낳는 쇠가 그 무게를 덜어 주니 쇠 기운에 기대면 좋습니다.',
  금: '한 해의 불이 쇠를 누르고 흙이 받쳐 줍니다. 받쳐 주는 흙에 기대면 누르는 힘이 단단함으로 바뀝니다.',
  수: '물에게 불은 재물, 흙은 책임이라 기회와 의무가 함께 옵니다. 쇠가 물을 낳으니 쇠 기운에 기대면 좋습니다.',
};
const LEAN_COR = {
  목: { name: '나무', color: '초록·청록', dir: '동쪽', nums: '3·8' },
  화: { name: '불', color: '빨강·주황·보라', dir: '남쪽', nums: '2·7' },
  토: { name: '흙', color: '노랑·베이지·갈색', dir: '가운데', nums: '5·10' },
  금: { name: '쇠', color: '흰색·은색·금색', dir: '서쪽', nums: '4·9', wa: '와' },
  수: { name: '물', color: '검정·남색', dir: '북쪽', nums: '1·6' },
};
const ddiPairUrl = (a, b) => (a <= b ? `/ddi-gunghap/${DDI[a].slug}-${DDI[b].slug}/` : `/ddi-gunghap/${DDI[b].slug}-${DDI[a].slug}/`);
/* 2026-11-16: '그 전(1월 1일~2월 3일)' → 입춘 당일 아침도 병오년이라 시각까지. 문장만 바로잡은 것이라 띠·출생연도 페이지 수정일은 그대로 */
const ipchunLine = `정미년은 ${IPCHUN.y}년 ${IPCHUN.m}월 ${IPCHUN.d}일 ${pad2(IPCHUN.hh)}:${pad2(IPCHUN.mm)} 입춘부터 ${MONTHS[11].end.y}년 ${MONTHS[11].end.m}월 ${MONTHS[11].end.d}일 입춘 전까지입니다. 그 전(1월 1일부터 ${IPCHUN.m}월 ${IPCHUN.d}일 ${pad2(IPCHUN.hh)}:${pad2(IPCHUN.mm)} 전까지)은 아직 병오년(丙午) 기운으로 봅니다.`;
const kwChips = (arr) => `<div class="ny-kw">${arr.map((k) => `<span>#${esc(k)}</span>`).join('')}</div>`;
/* 검색은 '72년생 쥐띠 운세'처럼 두 자리로 많이 한다 — 제목·목록에 두 자리도 함께 */
const yy2 = (y) => String(y % 100).padStart(2, '0');
/* 띠 페이지 제목 줄 — 한 줄 요약(DDI_ONE)의 앞부분, 너무 짧거나 용어뿐인 셋은 따로 */
const DDI_H1 = { ox: '변동이 큰 해', goat: '내 띠의 해, 책임과 이름이 오르는 해', monkey: '실속을 챙기는 해' };
const ddiTail = (slug) => DDI_H1[slug] || DDI_ONE[slug].split(' — ')[0];
/* 제목에 넣을 대표 출생연도 — 세는나이 30~65세(1963~1998년생), 띠마다 셋 */
const mainYears = (b) => yearsOf(b).filter((y) => y >= 1963 && y <= 1998);

/* ---------- 시즌 보강(2026-11-16) — 허브 /2027/ 와 인덱스 /2027/ddi/ 가 함께 쓰는 조각 ----------
 * 12~1월 '2027 신년운세·2027 띠별 운세·2027 토정비결' 검색으로 들어온 사람이 첫 화면 근처에서 찾는 것:
 * 띠별 점수·좋은 달을 한 표로, 1월생은 무슨 띠인지(입춘 경계), 토정비결은 어떻게 뽑는지. 날짜·수는 모두 엔진·발표 시각표에서 */
const WDAY = (y, m, d) => '일월화수목금토'[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
const fmtDay = (c) => `${c.y}년 ${c.m}월 ${c.d}일(${WDAY(c.y, c.m, c.d)})`;
const fmtMdW = (c) => `${c.m}월 ${c.d}일(${WDAY(c.y, c.m, c.d)})`;
const hhmm = (c) => `${pad2(c.hh)}:${pad2(c.mm)}`;
const minusMinute = (c) => (c.mm > 0 ? `${pad2(c.hh)}:${pad2(c.mm - 1)}` : `${pad2(c.hh - 1)}:59`);
const lunarNewYear = (y) => { const k = new W.KoreanLunarCalendar(); k.setLunarDate(y, 1, 1, false); const s = k.getSolarCalendar(); return { y: s.year, m: s.month, d: s.day }; };
const dayBefore = (c) => { const t = new Date(Date.UTC(c.y, c.m - 1, c.d - 1)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; };
const SEOL = lunarNewYear(Y), SEOL_NEXT = lunarNewYear(Y + 1);
const IPCHUN_NEXT = MONTHS[11].end;
const PREV = { han: M.STEMS[(YS + 9) % 10].han + M.BRANCHES[(YB + 11) % 12].han, kor: M.STEMS[(YS + 9) % 10].kor + M.BRANCHES[(YB + 11) % 12].kor, animal: DDI[(YB + 11) % 12].animal };
const CUR_ANIMAL = DDI[YB].animal;
if (PREV.han !== '丙午' || CUR_ANIMAL !== '양' || YEAR.han !== '丁未') throw new Error('정미년·병오년 간지 확인 실패');
if (SEOL.y !== Y || SEOL.m !== 2 || SEOL.d <= IPCHUN.d) throw new Error('설날이 입춘 뒤라는 문장 전제가 깨짐: ' + JSON.stringify(SEOL));
/* 1945~2010년 입춘이 든 양력 날짜(엔진 계산, 한국 시각) — '1월생·2월 초생' 안내에 쓴다 */
const IPCHUN_DAYS = (() => { const s = new Set(); for (let y = BIRTH_FROM; y <= BIRTH_TO; y++) { const c = jdToKst(I.ipchunJd(y)); if (c.m !== 2) throw new Error('입춘이 2월 밖 ' + y); s.add(c.d); } return [...s].sort((a, b) => a - b); })();
const TJ = W.Tojeong;
const TAESE = TJ.taeseSu(Y);
const TJ_EX = { y: 1990 };   /* 상괘 예시 — 음력 1990년생 */
TJ_EX.age = Y - TJ_EX.y + 1; TJ_EX.sang = TJ._mod1(TJ_EX.age + TAESE, 8);

/* 띠별 한눈에 표 — base: 띠 페이지 주소 앞부분, order: 띠 번호 순서 */
function ddiGlanceTable(base, order, withOne = false) {
  const rows = order.map((b) => {
    const d = DDI[b], ms = monthPickShort(b);
    const yrs = yearsOf(b).filter((y) => y >= 1960).reverse().map(yy2).join('·');
    const one = withOne ? `<tr class="nyg-one"><td colspan="3">${esc(DDI_ONE[d.slug])}</td></tr>` : '';
    return `<tr${withOne ? ' class="nyg-has"' : ''}><td><a href="${base}${d.slug}/"><b>${d.animal}띠</b></a><small>${yrs}년생</small></td><td><b>${SCORES[b]}점</b><small>${REL[d.rel].label}${d.samjae ? ' · ' + d.samjae : ''}</small></td><td><span class="nyg-m"><i class="g">좋은 달</i>${ms.good}</span><span class="nyg-m"><i>조심할 달</i>${ms.bad}</span></td></tr>${one}`;
  }).join('\n            ');
  return `<div class="nyg-wrap"><table class="nyg-t">
          <thead><tr><th>띠 · 출생연도</th><th>점수 · 관계</th><th>좋은 달 · 조심할 달</th></tr></thead>
          <tbody>
            ${rows}
          </tbody>
        </table></div>
        <p class="nyg-note">달은 절기로 나눈 달입니다. 예를 들어 3월은 ${fmtMd(MONTHS[1].start)} 경칩부터, 4월은 ${fmtMd(MONTHS[2].start)} 청명부터입니다. 출생연도는 1960년 이후만 적었고, 1월생·2월 초생은 입춘 전이면 앞 해의 띠로 봅니다.</p>
        <style>.nyg-wrap{overflow-x:auto;margin:8px 0 4px}.nyg-t{width:100%;border-collapse:collapse;font-size:13px;line-height:1.45}.nyg-t th,.nyg-t td{padding:8px 6px;border-bottom:1px solid var(--line-soft);text-align:left;vertical-align:top;word-break:keep-all}.nyg-t th{font-size:11.5px;color:var(--muted);font-weight:500}.nyg-t td a{text-decoration:none}.nyg-t td b{font-weight:700}.nyg-t td small{display:block;font-size:11px;color:var(--faint);margin-top:2px;word-break:normal}.nyg-t td:first-child{width:34%}.nyg-t td:nth-child(2){width:22%}.nyg-m{display:block}.nyg-m+.nyg-m{margin-top:3px}.nyg-m i{font-style:normal;white-space:nowrap;font-size:11px;color:var(--muted);margin-right:5px}.nyg-m i.g{color:var(--seal);font-weight:700}.nyg-note{font-size:12.5px;color:var(--muted);margin:6px 0 0;line-height:1.55}.nyg-t tr.nyg-has td{border-bottom:0;padding-bottom:2px}.nyg-t tr.nyg-one td{font-size:12.5px;color:var(--ink-body);padding-top:0}</style>`;
}
const DDI_ORDER = DDI.map((_, b) => b);
const RANK_ORDER = DDI_ORDER.slice().sort((a, b) => SCORES[b] - SCORES[a] || a - b);

/* 입춘 경계 — 1월생이 앞 해 띠인 까닭 (문단 배열, 링크는 rel 기준) */
function ipchunParas(rel) {
  const days = IPCHUN_DAYS.map((d) => `${d}일`).join('이나 ');
  return [
    `사주에서 한 해는 양력 1월 1일도, 설날도 아닌 <b>입춘</b>에 바뀝니다. 입춘은 태양이 황경 315°에 닿는 순간이고, ${Y}년에는 <b>${fmtMdW(IPCHUN)} ${hhmm(IPCHUN)}</b>(한국천문연구원 발표 시각)입니다. 이 시각부터 정미년(${YEAR.han}年)이고, 그 전은 ${PREV.kor}년(${PREV.han}年)입니다.`,
    `그래서 ${Y}년 1월 1일부터 ${IPCHUN.m}월 ${IPCHUN.d}일 ${minusMinute(IPCHUN)} 사이에 태어난 아기는 사주로 <b>${PREV.kor}년 ${PREV.animal}띠</b>이고, ${hhmm(IPCHUN)}부터 ${CUR_ANIMAL}띠입니다. 지난 해들도 같아서, ${BIRTH_FROM}~${BIRTH_TO}년의 입춘은 해마다 양력 2월 ${days}에 들었습니다. 1월생과 2월 초생은 태어난 해 숫자와 띠가 다를 수 있으니 띠별 운세는 앞 해의 띠로 보세요. 내 생일의 띠와 입춘 시각은 <a href="${SAENGIL}/ddi/">생일첩 띠별 해 목록</a>과 <a href="${rel}jeolgi/${Y}/">${Y}년 24절기 시각표</a>에서 확인할 수 있습니다.`,
    `집안에서는 설날(음력 1월 1일)에 띠가 바뀐다고 말하기도 합니다. ${Y}년 설날은 ${fmtMdW(SEOL)}이라, ${IPCHUN.m}월 ${IPCHUN.d}일 ${hhmm(IPCHUN)}부터 ${SEOL.m}월 ${dayBefore(SEOL).d}일 사이에 태어나면 입춘 기준으로는 ${CUR_ANIMAL}띠, 설날 기준으로는 ${PREV.animal}띠가 됩니다. 사주첩의 띠별 운세와 사주 풀이는 입춘 기준이고, <a href="${rel}tojeong/">토정비결</a>만 음력 생년월일을 쓰므로 설날 기준입니다.`,
  ];
}

/* 자주 묻는 질문 — 답은 HTML(화면), 구조화 데이터에는 태그를 뺀 글 */
const stripTags = (s) => s.replace(/<[^>]+>/g, '');
function faqItems(rel, which) {
  const order = DDI.map((d, b) => ({ d, b, s: SCORES[b] }));
  const top = [...order].sort((x, y) => y.s - x.s).slice(0, 3);
  const warn = order.filter((x) => REL[x.d.rel].badge === 'warn').sort((x, y) => x.s - y.s);
  const sam = DDI.filter((d) => d.samjae).map((d) => d.animal + '띠');
  const lab = (x) => `${x.d.animal}띠 ${x.s}점(${REL[x.d.rel].label.replace(/\(.*\)/, '')})`;
  const all = {
    what: [`${Y}년은 무슨 해인가요?`, `${Y}년은 정미년(${YEAR.han}年), 육십갑자의 ${((Y - 4) % 60) + 1}번째 해입니다. 천간 정(丁)은 오행으로 불이고 색으로는 붉은색, 지지 미(未)는 양이라 <b>'붉은 양의 해'</b>라고 부릅니다.`],
    when: [`${Y}년 정미년은 언제부터인가요?`, `사주로는 ${fmtDay(IPCHUN)} ${hhmm(IPCHUN)} 입춘부터 ${fmtDay(IPCHUN_NEXT)} ${hhmm(IPCHUN_NEXT)} 입춘 전까지가 정미년입니다. 양력 1월 1일이나 설날(${SEOL.m}월 ${SEOL.d}일)이 아니라 입춘이 해의 경계입니다.`],
    jan: [`${Y}년 1월에 태어나면 무슨 띠인가요?`, `입춘 전이라 ${PREV.kor}년 ${PREV.animal}띠입니다. ${Y}년 1월 1일부터 ${IPCHUN.m}월 ${IPCHUN.d}일 ${minusMinute(IPCHUN)}까지 태어나면 ${PREV.animal}띠, ${hhmm(IPCHUN)}부터 ${CUR_ANIMAL}띠입니다. 설날 기준으로 띠를 말하는 집에서는 설 전날인 ${SEOL.m}월 ${dayBefore(SEOL).d}일까지 ${PREV.animal}띠로 치기도 합니다.`],
    best: [`${Y}년에 운이 좋은 띠와 조심할 띠는?`, `미(未)와의 관계로 매긴 점수로는 ${top.map(lab).join(', ')} 순으로 높습니다. 미(未)와 충·해·형으로 부딪히는 띠는 ${warn.map(lab).join(', ')}입니다. 점수는 합·충 관계에 가중치를 더한 참고값이며, 띠별 페이지에 좋은 달과 조심할 달을 함께 적었습니다.`],
    samjae: [`${Y}년 삼재 띠는 무엇인가요?`, `${sam.join('·')}의 날삼재(삼재 3년 중 마지막 해)입니다. 날삼재는 예부터 나가는 삼재라 마무리와 정리에 좋다고 봤습니다. ${Y + 1}년부터는 호랑이띠·말띠·개띠의 삼재가 새로 시작됩니다. <a href="${rel}samjae/">삼재 계산</a>에서 내 띠의 삼재 기간을 볼 수 있습니다.`],
    tojeong: [`${Y} 토정비결은 어떻게 보나요?`, `토정비결은 음력 생년월일로 봅니다. ${Y}년 세는나이에 정미년의 태세수 ${TAESE}를 더해 상괘를, 음력 생월로 중괘를, 생일로 하괘를 정해 세 자리 괘를 뽑습니다. <a href="${rel}tojeong/">토정비결</a>에 양력 생일을 넣으면 음력으로 바꿔 ${Y}년 괘와 음력 달별 흐름을 보여 주고, 표로 직접 찾으려면 <a href="${rel}tojeong/${Y}/">${Y} 토정비결 괘 찾기표</a>를 보세요.`],
    baby: [`붉은 양의 해에 태어나는 아기는 어떤가요?`, `정(丁)의 온기와 미(未)의 포용을 바탕에 둔 명식이 많습니다. 다만 아기의 기질은 태어난 날의 일간이 중심이니, 태어나면 <a href="${rel}">아기 사주 풀이</a>로 확인해 보세요. 출산 예정이라면 <a href="${rel}taegil/">출산 택일</a>도 준비돼 있고, 태몽은 자매 사이트 꿈첩의 <a href="${DREAM_SITE}/taemong/">태몽 해몽</a>에서 볼 수 있습니다.`],
    where: [`${Y} 신년운세는 어디서 보나요?`, `이 페이지의 <b>'내 사주로 보는 ${Y}'</b>에 생일만 넣으면 내 일간이 정화(丁)를 맞는 별로 읽은 ${Y}년 흐름이 나옵니다. 띠로 보려면 <a href="${rel}${Y}/ddi/">띠별 ${Y} 운세</a>, 태어난 날의 두 글자로 보려면 <a href="${rel}${Y}/ilju/">60일주별 ${Y} 운세</a>, 144괘 신수와 음력 달별 흐름은 <a href="${rel}tojeong/">토정비결</a>에서 볼 수 있습니다.`],
    free: [`${Y} 신년운세는 무료인가요? 얼마나 믿어야 하나요?`, `띠별·출생연도별·일주별 ${Y}년 운세와 토정비결은 가입 없이 무료로 볼 수 있습니다. 풀이는 전통 명리 이론을 바탕으로 정해 둔 규칙대로 고른 참고 글이라, 한 해를 돌아보는 재미와 참고로 읽어 주세요. 점수와 달을 고르는 방법은 <a href="${rel}about/method/">계산 방법</a>에 공개해 두었습니다.`],
  };
  return which.map((k) => { if (!all[k]) throw new Error('FAQ 키 없음 ' + k); return all[k]; });
}

/* ---------- 띠 페이지 12 ---------- */
DDI.forEach((d, b) => {
  const rel = '../../../';
  const R = REL[d.rel], TR = TRAIT[d.slug];
  const T = { overall: sectionText(b, 'overall'), money: sectionText(b, 'money'), love: sectionText(b, 'love'), work: sectionText(b, 'work'), health: sectionText(b, 'health') };
  const years = yearsOf(b);
  const recent = years.filter((y) => y <= 2003).slice(-5);
  const samjae = d.samjae ? SAMJAE_TEXT[d.samjae] : null;
  const score = SCORES[b], grade = yearGrade(score), one = DDI_ONE[d.slug];
  const mp = monthPickDesc(b), ms = monthPickShort(b);
  const url = `/2027/ddi/${d.slug}/`;
  /* 보강: 힘이 되는 띠·부딪히는 띠, 기댈 기운, 화면에도 보이는 자주 묻는 질문(구조화 데이터와 같은 내용) */
  const withRel = (key) => DDI.map((_, i) => i).filter((i) => i !== b && relations(b, i).includes(key));
  const yuk = withRel('yukhap'), sam = withRel('samhap'), chung = withRel('chung'), hyeong = withRel('hyeong');
  const ally = (i) => `<a href="${rel}2027/ddi/${DDI[i].slug}/">${DDI[i].animal}띠</a> <small>(<a href="${rel}${ddiPairUrl(b, i).slice(1)}">${d.animal}띠와 궁합</a>)</small>`;
  const friends = yuk.concat(sam).map((i) => DDI[i].animal + '띠');
  const lean = LEAN_COR[LEAN27[d.el]];
  const faqList = [
    [`2027년 ${d.animal}띠 운세는 어떤가요?`, `${d.animal}띠(${d.han})는 정미년의 미(未)와 ${R.label} 관계로 ${score}점, ${grade.label}입니다. ${one}. ${firstSentence(T.overall)}`],
    [`${d.animal}띠에게 2027년 좋은 달과 조심할 달은?`, josa(`${M.BRANCHES[b].kor}(${d.han})와 월지의 관계로 보면 좋은 달은 ${mp.good}, 조심할 달은 ${mp.bad}입니다. 달의 경계는 절기 시각이라 1일과 다를 수 있습니다.`)],
    [`${d.animal}띠는 2027년에 삼재인가요?`, d.samjae ? `네. 해묘미(돼지·토끼·양) 그룹의 삼재 3년 중 마지막 해인 날삼재입니다. 나가는 삼재라 마무리와 정리에 좋다고 보며, 건강과 계약을 꼼꼼히 챙기면 됩니다.` : `아니요. 2027년 정미년의 삼재는 해묘미(돼지·토끼·양) 띠의 날삼재입니다. ${d.animal}띠는 해당하지 않습니다.`],
    [`${d.animal}띠가 2027년에 기대면 좋은 기운은?`, `${lean.name} 기운입니다. ${LEAN27_KO[d.el]} 전통 대응으로는 ${lean.color}, ${lean.dir}, 숫자 ${lean.nums}${lean.wa || '과'} 이어집니다.`],
    [`${d.animal}띠 2027년 운세는 언제부터 적용되나요?`, ipchunLine],
  ];
  const tail = ddiTail(d.slug);
  const title = `2027년 ${d.animal}띠 운세 — ${mainYears(b).map(yy2).join('·')}년생 나이별·월별 총정리`;
  const desc = checkDesc(url, `2027년 ${d.animal}띠 운세 ${score}점, ${one}. 좋은 달 ${ms.good}, 조심할 달 ${ms.bad}. 총운·재물·직장·연애·건강과 ${years[0]}~${years[years.length - 1]}년생 나이별 운세를 쉬운 말로 풀었어요.`);
  const yearRows = years.slice().reverse().map((y) => {
    const g = ganjiOfYear(y), st = M.STEMS[g.s];
    const age = Y - y + 1, key = stemRelKey(st.el);
    return `<li><a href="${rel}2027/ddi/${d.slug}/${y}/">${y}년생</a> <small>${yy2(y)}년생 · ${COLOR[g.s]} ${d.animal}띠 · ${st.kor}${M.BRANCHES[g.b].kor}년(${st.han}${M.BRANCHES[g.b].han}) · 세는나이 ${age}세(만 ${age - 2}~${age - 1}세)</small><span>${STEM_REL_TEXT[key].plain}: ${STEM_LINE[key]}</span></li>`;
  }).join('\n        ');
  const others = DDI.map((x, i) => `<a href="${rel}2027/ddi/${x.slug}/"${i === b ? ' class="cur"' : ''}><b>${x.han}</b><small>${x.animal}띠 <i>${SCORES[i]}</i><br>${REL[x.rel].label}</small></a>`).join('\n        ');
  const body = `
  <article class="guide-article ny-top">
    <div class="ga-overline"><a href="${rel}2027/" style="color: inherit; text-decoration: none;">2027 정미년 운세</a> · 띠별</div>
    <h1 class="ga-title"><span>2027년 ${d.animal}띠 운세 —</span><br>${esc(tail)}</h1>
    ${topSummary(b, { label: `${d.han} ${d.animal}띠`, bold: grade.label, line: esc(one.startsWith(tail + ' — ') ? one.slice(tail.length + 3) : one), badges: relBadge(d.rel) + (d.samjae ? `<span class="ny-tag warn">${d.samjae}</span>` : '') })}

    <div class="ga-body">
      <h2 class="ny-h">한눈에 보는 2027</h2>
      ${topTopics(T)}
      <p class="ny-born">태어난 해를 누르면 내 나이 운세가 나와요</p>
      <nav class="ny-bl" aria-label="${d.animal}띠 출생연도">${years.slice().reverse().map((y) => `<a href="${rel}2027/ddi/${d.slug}/${y}/">${yy2(y)}년생<small>${Y - y + 1}세</small></a>`).join('')}</nav>
      <h2>총운 — ${R.label}의 해, ${score}점</h2>
      <p>${esc(d.opener)}</p>
      <ul class="ny-glance">
        <li><b>띠 글자</b><span>${d.han} ${M.BRANCHES[b].kor}${d.el}</span></li>
        <li><b>정미년과 관계</b><span>${R.label}</span></li>
        <li><b>삼재</b><span>${d.samjae || '해당 없음'}</span></li>
        <li><b>힘이 되는 띠</b><span>${friends.length ? friends.join(' · ') : '정해진 짝 없음'}</span></li>
        <li><b>기댈 기운</b><span>${lean.name} · ${lean.color}</span></li>
      </ul>
      <p>${esc(T.overall)}</p>
      <p>${esc(DDI_EL_LINE[d.el])} ${d.animal}띠는 ${esc(TR.key)}입니다. ${esc(TR.short)} 조심할 점도 있습니다. ${esc(TR.weak)}</p>
      ${samjae ? `<p class="callout"><b>${d.samjae}</b>: ${esc(samjae)} <a href="${rel}samjae/">내 삼재 기간 계산하기</a></p>` : ''}
      <h2 id="money">재물운</h2>
      <p>${esc(T.money)}</p>
      <h2 id="work">직장·사업운</h2>
      <p>${esc(T.work)}</p>
      <p>일에서 ${d.animal}띠는 ${esc(TR.work)}</p>
      <h2 id="love">연애·가정운</h2>
      <p>${esc(T.love)}</p>
      <p>${d.animal}띠는 ${esc(TR.love)}</p>
      <h2 id="health">건강운</h2>
      <p>${esc(T.health)}</p>

      <h2 id="months">월별 흐름 — 열두 달의 결</h2>
      <p>정미년 열두 달의 월건(月建)과 ${d.animal}띠 지지 ${d.han}의 관계로 읽은 달별 흐름입니다. 달의 경계는 1일이 아니라 절기(입춘·경칩·청명…)라 날짜를 함께 적었습니다.</p>
      <ul class="ny-months">
        ${monthRows(b, null)}
      </ul>

      <h2>좋은 달·조심할 달</h2>
      ${monthPickHtml(b, `${d.animal}띠 지지 ${M.BRANCHES[b].kor}(${d.han})`)}

      <h2>2027년에 힘이 되는 띠·부딪히는 띠</h2>
      <p>${d.animal}띠와 가까운 띠, 부딪히기 쉬운 띠입니다. 함께하는 사람이 좋은 해를 보내고 있으면 같이 세운 계획도 힘을 받습니다.</p>
      <ul class="ny-allies">
        ${yuk.length ? `<li><b>짝 띠(육합)</b> ${yuk.map(ally).join(', ')}. 일대일로 가장 잘 맞는다고 보는 관계입니다.</li>` : ''}
        ${sam.length ? `<li><b>같은 편(삼합)</b> ${sam.map(ally).join(', ')}. 같은 방향을 보는 띠라 함께 일하면 힘이 커집니다.</li>` : ''}
        ${chung.length ? `<li><b>맞은편(충)</b> ${chung.map(ally).join(', ')}. 끌림도 크고 부딪힘도 잦으니 역할을 먼저 나누면 좋습니다.</li>` : ''}
        ${hyeong.length ? `<li><b>형(刑)</b> ${hyeong.map(ally).join(', ')}. 말과 약속을 꼼꼼히 하면 마찰이 줄어듭니다.</li>` : ''}
      </ul>

      <h2>기댈 기운 — 색·방향·숫자</h2>
      <p>${LEAN27_KO[d.el]} 전통 대응으로 ${lean.name} 기운은 ${lean.color}, ${lean.dir}, 숫자 ${lean.nums}${lean.wa || '과'} 이어집니다. 부적처럼 믿기보다 한 해를 버티는 작은 습관으로 쓰면 충분합니다. 띠는 여덟 글자 중 한 글자라, 내 사주에 실제로 필요한 기운은 <a href="${rel}">생년월일시로 따로</a> 봐야 정확합니다.</p>

      <h2>${d.animal}띠 나이별 한 줄 — 출생연도로 보는 2027</h2>
      <p>같은 ${d.animal}띠라도 태어난 해의 천간이 달라 정화(丁火)를 다르게 맞습니다. 출생연도를 누르면 나이·연주(年柱)·정미년과의 오행 관계를 이어서 봅니다.</p>
      <ul class="ny-yrs">
        ${yearRows}
      </ul>
      <p class="callout">${ipchunLine} 띠의 경계도 같아서, 1월생·2월 초생은 <a href="${SAENGIL}/ddi/${d.slug}/">생일첩의 ${d.animal}띠 해 목록</a>에서 설날·입춘 기준을 확인하세요.</p>

      <h2>다른 띠의 2027년</h2>
      <div class="ny-grid four">
        ${others}
      </div>

      <h2>자주 묻는 질문</h2>
      ${faqList.map(([q, a]) => `<h3>${esc(q)}</h3>\n      <p>${esc(a)}</p>`).join('\n      ')}
      <p class="callout"><a href="${rel}tojeong/2027/">2027 토정비결</a> · <a href="${rel}today/ddi/${d.slug}/">${d.animal}띠 오늘의 운세</a> · <a href="${rel}ddi-gunghap/${d.slug}/">${d.animal}띠 궁합</a> · <a href="${rel}2027/ilju/">60일주별 2027 운세</a> · <a href="${rel}2027/">2027 정미년 운세 전체</a> · <a href="${rel}wolun/">이달의 ${d.animal}띠 운세</a> · <a href="${rel}tojeong/">생년월일로 토정비결 보기</a> · <a href="${rel}samjae/">삼재 계산</a> · ${ddiDreamLink(d) || `<a href="${DREAM_SITE}/taemong/">2027 양띠 아기 태몽 해몽</a>`}</p>
    </div>

    <div class="push-box" data-push data-ddi="${d.slug}" data-name="${d.animal}띠" data-where="2027-ddi" style="margin: 24px 0 0;"><p class="push-text"><b>🔔 매일 아침 ${d.animal}띠 운세를 알림으로 받기</b></p></div>
    ${reportPromo(rel, '2027-ddi')}
    ${coupangBox('2027')}<div class="ga-cta">
      <a class="btn-primary" href="${rel}"><span class="seal-dot" aria-hidden="true"></span><span>띠 말고 내 사주 여덟 글자로 2027 보기</span></a>
      <p class="form-microcopy" style="margin-top: 10px;">띠는 태어난 해 한 글자입니다. 생년월일을 넣으면 일간·일지까지 반영한 정밀 흐름이 나옵니다.</p>
    </div>
  </article>`;
  write(url.slice(1), shell({
    rel, title, desc, canonical: SITE + url, nav: NAV(rel), extraHead: STYLE + STYLE_TOP + `\n  <script defer src="/js/push.js"></script>\n  <link rel="alternate" hreflang="ko" href="${SITE}${url}">\n  <link rel="alternate" hreflang="en" href="${SITE}/en/2027/${d.slug}/">\n  <link rel="alternate" hreflang="ja" href="${SITE}/ja/2027/${d.slug}/">`, og: `2027-${d.slug}`, ogTitle: `2027년 ${d.animal}띠 운세 ${score}점 — ${tail}`,
    jsonld: [breadcrumb([{ name: '사주첩', url: SITE + '/' }, { name: '2027 정미년 운세', url: SITE + '/2027/' }, { name: `${d.animal}띠`, url: SITE + url }]), article({ title, desc, url }),
      faq(faqList)],
    body
  }));
  urls.push(SITE + url);

  /* ---------- 띠 × 출생연도 ---------- */
  years.forEach((y, yi) => {
    const rel2 = '../../../../';
    const g = ganjiOfYear(y), st = M.STEMS[g.s], br = M.BRANCHES[g.b];
    const key = stemRelKey(st.el), S = STEM_REL_TEXT[key];
    const off = yearOffset(b, yi);
    const TY = { overall: sectionText(b, 'overall', off), money: sectionText(b, 'money', off), work: sectionText(b, 'work', off), love: sectionText(b, 'love', off), health: sectionText(b, 'health', off) };
    const age = Y - y + 1;
    const stage = AGE_TEXT.find((a) => age <= a.max);
    const ganjiKor = `${st.kor}${br.kor}`;
    const url2 = `/2027/ddi/${d.slug}/${y}/`;
    const yy = yy2(y);
    const sp = stemMonthPicks(g.s);
    const title2 = `${yy}년생 ${d.animal}띠 2027년 운세 (${y}년생·${age}세) — 월별·좋은 달`;
    const desc2 = checkDesc(url2, `${yy}년생(${y}년생) ${d.animal}띠의 2027년 운세. 세는나이 ${age}세(만 ${age - 2}~${age - 1}세), ${S.plain}. 좋은 달 ${ms.good}, 조심할 달 ${ms.bad}. 재물·직장·연애·건강과 열두 달 흐름을 쉬운 말로 풀었어요.`);
    const sibYears = years.map((yy) => `<a href="${rel2}2027/ddi/${d.slug}/${yy}/"${yy === y ? ' class="cur"' : ''}><b>${yy}</b><small>${Y - yy + 1}세</small></a>`).join('\n        ');
    const body2 = `
  <article class="guide-article ny-top">
    <div class="ga-overline"><a href="${rel2}2027/" style="color: inherit; text-decoration: none;">2027 정미년 운세</a> · <a href="${rel2}2027/ddi/${d.slug}/" style="color: inherit; text-decoration: none;">${d.animal}띠</a> · ${y}년생</div>
    <h1 class="ga-title"><span>${yy}년생 ${d.animal}띠 2027년 운세 —</span><br>${S.plain}</h1>
    ${topSummary(b, { label: `${d.animal}띠`, bold: `세는나이 ${age}세 · 만 ${age - 2}~${age - 1}세`, line: esc(STEM_LINE[key]), badges: relBadge(d.rel) + (d.samjae ? `<span class="ny-tag warn">${d.samjae}</span>` : '') })}

    <div class="ga-body">
      <h2 class="ny-h">한눈에 보는 2027</h2>
      ${topTopics({ money: S.money, work: S.work, love: TY.love, health: TY.health })}
      <h2>${S.name} — ${josa(`${st.kor}${st.el}(${st.han})과`)} 정화(丁火)</h2>
      <p>${y}년에 태어난 ${d.animal}띠는 연주가 ${ganjiKor}(${st.han}${br.han}), 오행 색으로는 ${COLOR[g.s]} ${d.animal}입니다. ${josa(`태어난 해의 천간 ${st.kor}${st.el}(${st.han})이`)} 2027년의 정화(丁火)를 어떻게 맞느냐에 따라 같은 띠라도 이 해가 달라집니다.</p>
      <div class="ny-meta"><span>연주 <b>${ganjiKor}(${st.han}${br.han})</b></span><span>연간 <b>${st.kor}${st.el}</b></span><span>띠 관계 <b>${R.label}</b></span></div>
      <p>${esc(S.overall)}</p>
      <h2>${d.animal}띠로 보는 정미년 — ${R.label}, ${score}점</h2>
      <p>${esc(d.opener)}</p>
      <p>${esc(TY.overall)} <a href="${rel2}2027/ddi/${d.slug}/">${d.animal}띠 2027년 운세 전체와 월별 흐름 보기</a></p>
      ${samjae ? `<p class="callout"><b>${d.samjae}</b>: ${esc(firstSentence(samjae))} 자세한 내용은 <a href="${rel2}samjae/">삼재 계산</a>에서.</p>` : ''}
      <h2 id="money">재물운</h2>
      <p>${esc(S.money)}</p>
      <p>${esc(TY.money)}</p>
      <h2 id="work">직장·사업운</h2>
      <p>${esc(S.work)}</p>
      <p>${esc(TY.work)}</p>
      <h2 id="love">연애·가정운</h2>
      <p>${esc(TY.love)}</p>
      <h2 id="health">건강운</h2>
      <p>${esc(TY.health)}</p>

      <h2 id="months">월별 운세 — ${yy}년생 ${d.animal}띠의 열두 달</h2>
      <p>${josa(`띠 글자 ${br.kor}(${br.han})와 그달의 글자가 잘 맞으면 순한 달, 부딪히면 조심할 달로 봤습니다. 태어난 해의 천간 ${st.kor}(${st.han})과 그달 천간이 합을 이루거나 부딪히는 달은 따로 표시했습니다.`)} 달의 경계는 1일이 아니라 절기라서 날짜를 함께 적었습니다.</p>
      <ul class="ny-months">
        ${yearMonthRows(b, g.s, 1 + yi)}
      </ul>
      <p class="callout"><b>좋은 달</b> ${mp.good} · <b>조심할 달</b> ${mp.bad}${sp.hap.length ? ` · <b>약속이 묶이는 달</b> ${sp.hap.join('·')}` : ''}${sp.chung.length ? ` · <b>한 번 더 점검할 달</b> ${sp.chung.join('·')}` : ''}. 띠 전체의 달별 풀이는 <a href="${rel2}2027/ddi/${d.slug}/">${d.animal}띠 2027년 운세</a>에 있어요.</p>

      <h2>${stage.label}의 정미년 — 세는나이 ${age}세</h2>
      <p>${esc(stage.text)}</p>
      <p class="callout">${y}년생의 2027년 나이는 세는나이 ${age}세, 만나이는 생일 전 ${age - 2}세·생일 후 ${age - 1}세입니다. 학번·띠 경계·기념일은 <a href="${SAENGIL}/${y}/">생일첩의 ${y}년생 페이지</a>에서 날짜별로 볼 수 있습니다.</p>

      <h2>같은 ${d.animal}띠, 다른 출생연도</h2>
      <div class="ny-grid four">
        ${sibYears}
      </div>
      <p class="callout"><a href="${rel2}2027/ddi/${d.slug}/">${d.animal}띠 2027 운세 (월별·좋은 달)</a> · <a href="${rel2}tojeong/2027/">2027 토정비결</a> · <a href="${rel2}wolun/">이달의 ${d.animal}띠 운세</a> · <a href="${rel2}today/ddi/${d.slug}/">${d.animal}띠 오늘의 운세</a> · <a href="${rel2}ddi-gunghap/${d.slug}/">${d.animal}띠 궁합</a> · <a href="${rel2}2027/ilju/">60일주별 2027 운세</a> · <a href="${rel2}2027/">정미년 운세 허브</a></p>
    </div>

    <div class="push-box" data-push data-ddi="${d.slug}" data-name="${d.animal}띠" data-where="2027-year" style="margin: 24px 0 0;"><p class="push-text"><b>🔔 매일 아침 ${d.animal}띠 운세를 알림으로 받기</b></p></div>
    ${reportPromo(rel2, '2027-year')}
    ${coupangBox('2027')}<div class="ga-cta">
      <a class="btn-primary" href="${rel2}"><span class="seal-dot" aria-hidden="true"></span><span>${y}년생 내 생일로 일주까지 보기</span></a>
      <p class="form-microcopy" style="margin-top: 10px;">연주는 여덟 글자 중 두 글자입니다. 생년월일을 넣으면 일간 기준의 2027 세운 십성이 나옵니다.</p>
    </div>
  </article>`;
    write(url2.slice(1), shell({
      rel: rel2, title: title2, desc: desc2, canonical: SITE + url2, nav: NAV(rel2), extraHead: STYLE + STYLE_TOP + '\n  <script defer src="/js/push.js"></script>', og: `2027-${d.slug}`, ogTitle: `${yy}년생 ${d.animal}띠 2027년 운세 — ${S.plain}`,
      jsonld: [breadcrumb([{ name: '사주첩', url: SITE + '/' }, { name: '2027 정미년 운세', url: SITE + '/2027/' }, { name: `${d.animal}띠`, url: SITE + url }, { name: `${y}년생`, url: SITE + url2 }]), article({ title: title2, desc: desc2, url: url2 }),
        faq([
          [`${y}년생은 2027년에 몇 살인가요?`, `세는나이 ${age}세, 만나이는 생일 전 ${age - 2}세·생일 후 ${age - 1}세입니다. ${y}년생은 ${ganjiKor}년(${st.han}${br.han}) ${COLOR[g.s]} ${d.animal}띠입니다.`],
          [`${y}년생 ${d.animal}띠의 2027년 운세는?`, `연간 ${st.kor}${st.el}의 기운이 정화(丁火)와 만나는 ${S.name}이고, 띠로는 미(未)와 ${R.label} 관계(${score}점)입니다. ${firstSentence(S.overall)}`],
          [`${yy}년생 ${d.animal}띠의 2027년 좋은 달은 언제인가요?`, josa(`띠 글자 ${br.kor}(${br.han})와 그달 글자의 관계로 보면 좋은 달은 ${mp.good}, 조심할 달은 ${mp.bad}입니다.`) + (sp.hap.length ? josa(` 태어난 해의 천간 ${st.kor}(${st.han})과 합이 드는 ${sp.hap.join('·')}은 약속·계약이 묶이기 좋은 달입니다.`) : '') + ' 달의 경계는 절기 날짜입니다.']
        ])],
      body: body2
    }));
    urls.push(SITE + url2);
  });
});

/* ---------- 일주 페이지 60 ---------- */
iljuList.forEach((e, i) => {
  const rel = '../../../';
  const st = M.STEMS[e.s], br = M.BRANCHES[e.b];
  const G = ILGAN_SEUN[e.s];
  const group = SIP_GROUP[G.sip];
  const relKey = primaryRel(e.b, YB);
  const rels = relations(e.b, YB);
  const ilji = ILJI_TEXT[relKey] || ILJI_TEXT.none;
  const un = unseong(e.s, YB);
  const strength = UN_STRENGTH[e.un];
  const iljuName = `${e.kor}일주`;
  const core = SEUN_GROUP_VAR[group][e.b % 3];
  const strengthLine = STRENGTH_LINE[group][strength].replace(/\{ilju\}/g, iljuName);
  const kws = [SIP_KW[G.sip], relKey === 'none' ? (REL_KW_NONE[e.b] || '잔잔한 터전') : REL_KW[relKey], UN_KW[un]];
  const branchDdi = DDI[e.b];
  const mp = monthPickDesc(e.b);
  const url = `/2027/ilju/${e.slug}/`;
  const title = `2027년 ${e.kor} 일주 운세 — 정미년 ${G.sip}의 해`;
  const desc = checkDesc(url, josa(`${e.kor}일주(${e.han})의 2027 정미년 운세. 정화(丁)는 ${G.sip}, 미토(未)는 ${G.bsip}인 ${G.pattern}의 해. 일지 ${br.kor}(${br.han})와 미(未)는 ${REL_KO[relKey]}, 키워드 ${kws.join('·')}, 좋은 달 ${mp.good}·조심할 달 ${mp.bad}, 월별 흐름.`));
  const siblings = iljuList.filter((x) => x.s === e.s).map((x) => `<a href="${rel}2027/ilju/${x.slug}/"${x === e ? ' class="cur"' : ''}><b>${x.han}</b><small>${x.kor}일주</small></a>`).join('\n        ');
  const prev = iljuList[(i + 59) % 60], next = iljuList[(i + 1) % 60];
  const iljiHead = josa(`일지 ${br.kor}(${br.han})와 미(未)`);
  const body = `
  <article class="guide-article">
    <div class="ga-overline"><a href="${rel}2027/" style="color: inherit; text-decoration: none;">2027 정미년 운세</a> · 일주별 · ${i + 1} / 60</div>
    ${hero('2 0 2 7 · 丁未年', e.han, `${e.kor}일주 — ${esc(e.alias)}`, `<span class="ny-tag good">정화 ${G.sip}</span><span class="ny-tag">미토 ${G.bsip}</span><span class="ny-tag ${REL[relKey] ? REL[relKey].badge : 'neutral'}">일지 ${REL_KO[relKey]}</span><span class="ny-tag">12운성 ${un}</span>`)}
    <h1 class="ga-title">${e.kor}일주 2027년 운세 —<br>${G.pattern}의 해</h1>
    <div class="ny-meta"><span>일간 <b>${st.kor}${st.el}</b></span><span>일지 <b>${br.kor}${br.el}</b></span><span>세운 천간 丁 <b>${G.sip}</b></span><span>세운 지지 未 <b>${G.bsip}</b></span><span>12운성 <b>${un}</b></span></div>
    <p class="ga-meta">사주첩 · 2027 신년운세 · <a href="${rel}ilju/${e.slug}/">${e.kor}일주 사전</a></p>
    <p class="ga-lead">${esc(e.core.split('. ')[0])}. 그런 ${e.kor}일주에게 2027년은 정화(丁)가 ${G.sip}, 미토(未)가 ${G.bsip}인 해입니다.</p>
    ${kwChips(kws)}

    <div class="ga-body">
      <h2>총운 — ${e.kor}일주의 정미년</h2>
      <p>${esc(core)}</p>
      <p>${esc(strengthLine)} ${esc(firstSentence(ilji))}</p>
      <h2>2027 세운의 구조 — ${G.pattern}</h2>
      <p>${esc(G.text)}</p>
      <h2>재물운</h2>
      <p>${esc(G.money)}</p>
      <p>${esc(ILJI_EL_MONEY[br.el])}</p>
      <h2>직장·사업운</h2>
      <p>${esc(G.work)}</p>
      <p>${esc(UN_WORK[e.un])}</p>
      <h2>${iljiHead} — 배우자·가정·터전</h2>
      <p>${esc(ilji)}${rels.length > 1 ? ` (${rels.map((k) => REL_KO[k]).join('·')} 관계가 함께 듭니다.)` : ''}</p>
      <p>${esc(UN_TEXT[un])}</p>

      <h2>월별 흐름 — 열두 달의 결</h2>
      <p>정미년 열두 달의 월건(月建)을 ${e.kor}일주 기준으로 읽었습니다. ${josa(`월간은 일간 ${st.kor}${st.el} 기준 십성이고, 월지는 그달의 지지가 일지 ${br.kor}(${br.han})와 맺는 관계입니다.`)} 달의 경계는 절기라 날짜를 함께 적었습니다.</p>
      <ul class="ny-months">
        ${monthRows(e.b, e.s)}
      </ul>

      <h2>좋은 달·조심할 달</h2>
      ${monthPickHtml(e.b, `일지 ${br.kor}(${br.han})`)}
      <p class="callout">${josa(`일지 ${br.kor}(${br.han})와`)} 월지의 관계는 지지가 같은 <a href="${rel}2027/ddi/${branchDdi.slug}/">${branchDdi.animal}띠 2027년 운세</a>의 월별 흐름과 같은 기준입니다. 내 띠(태어난 해)의 흐름은 <a href="${rel}2027/ddi/">12띠 2027 운세</a>에서, 하루하루는 <a href="${rel}today/ddi/">오늘의 띠별 운세</a>에서 보세요.</p>

      <h2>같은 ${st.kor}${st.el} 일간의 여섯 일주</h2>
      <p>일간이 같으면 정화(丁)를 맞는 별은 같고(${G.sip}), 일지에 따라 미(未)와의 관계와 12운성이 달라집니다.</p>
      <div class="ny-grid">
        ${siblings}
      </div>
      <p class="callout">← <a href="${rel}2027/ilju/${prev.slug}/">${prev.kor}일주</a> · <a href="${rel}2027/ilju/${next.slug}/">${next.kor}일주</a> → · <a href="${rel}2027/ilju/">60일주 2027 운세 전체</a> · <a href="${rel}ilju/${e.slug}/">${e.kor}일주 성격·연애·궁합</a> · <a href="${rel}ddi-gunghap/">띠 궁합</a></p>
    </div>

    ${reportPromo(rel, '2027-ilju')}<div class="ga-cta">
      <a class="btn-primary" href="${rel}"><span class="seal-dot" aria-hidden="true"></span><span>내 일주가 ${e.kor}일주인지 확인하기</span></a>
      <p class="form-microcopy" style="margin-top: 10px;">생년월일만 넣으면 10초. 절기 시각과 야자시까지 반영한 만세력으로 일주를 세우고, 2027 세운을 여덟 글자 전체로 읽습니다.</p>
    </div>
  </article>`;
  write(url.slice(1), shell({
    rel, title, desc, canonical: SITE + url, nav: NAV(rel), extraHead: STYLE + `
  <link rel="alternate" hreflang="ko" href="${SITE}${url}">
  <link rel="alternate" hreflang="en" href="${SITE}/en/2027/day-pillar/${ILJU_EN[i].slug}/">`, ogTitle: `${e.kor}일주 2027년 운세 — ${G.sip}의 해, ${G.pattern}`,
    jsonld: [breadcrumb([{ name: '사주첩', url: SITE + '/' }, { name: '2027 정미년 운세', url: SITE + '/2027/' }, { name: '60일주별', url: SITE + '/2027/ilju/' }, { name: `${e.kor}일주`, url: SITE + url }]), article({ title, desc, url, modified: MODIFIED_ILJU }),
      faq([
        [`${e.kor}일주의 2027년 운세는 어떤가요?`, `정화(丁)가 ${G.sip}, 미토(未)가 ${G.bsip}인 ${G.pattern}의 해입니다. 키워드는 ${kws.join('·')}. ${firstSentence(core)}`],
        [`${e.kor}일주의 일지와 2027년 미(未)의 관계는?`, `${josa(`일지 ${br.kor}(${br.han})와`)} 미(未)는 ${REL_KO[relKey]} 관계이고, 일간 ${st.kor}${st.el}의 12운성으로 미(未)는 ${un}의 자리입니다.`],
        [`${e.kor}일주에게 2027년 좋은 달과 조심할 달은?`, josa(`일지 ${br.kor}(${br.han})와 월지의 관계로 보면 좋은 달은 ${mp.good}, 조심할 달은 ${mp.bad}입니다. 달의 경계는 절기 시각입니다.`)]
      ])],
    body
  }));
  urls.push(SITE + url);
});

/* ---------- 고르기 상자 (2026-11-02) — 출생연도 66장·일주 60장으로 가는 링크 격자 대신 ---------- */
const DDI_SLUGS = JSON.stringify(DDI.map((d) => d.slug));
const yearOpts = (() => { const o = []; for (let y = BIRTH_TO; y >= BIRTH_FROM; y--) { const g = ganjiOfYear(y); o.push([String(y), `${y}년생 · ${DDI[g.b].animal}띠`]); } return o; })();
/* base: 고른 뒤 갈 주소의 앞부분 ('' 이면 /2027/ 허브에서, './' 이면 /2027/ddi/ 인덱스에서) */
const yearPicker = (id, base) => picker({ id, title: '출생연도로 2027년 운세 보기', button: '보기',
  selects: [{ name: 'y', label: '태어난 해', options: yearOpts }],
  go: `(function(){var SL=${DDI_SLUGS};var y=+v.y;return '${base}'+SL[((y-4)%12+12)%12]+'/'+y+'/';})()`,
  note: `${BIRTH_FROM}~${BIRTH_TO}년생, 띠마다 다섯·여섯 해가 있습니다. 1월·2월 초에 태어났다면 <a href="#ny-find">맨 위에서 생일로 찾아 주세요</a>.`,
  fallback: '주소는 /2027/ddi/띠/출생연도/ 꼴이고, 띠별 페이지 아래의 나이별 목록에서도 갈 수 있습니다.' });
const iljuOpts = iljuList.slice().sort((a, b) => a.s - b.s || a.b - b.b).map((x) => [x.slug, `${x.kor}일주(${x.han}) · ${M.STEMS[x.s].kor}${M.STEMS[x.s].el} 일간`]);
const iljuPicker = (id, base, rel) => picker({ id, title: '내 일주로 2027년 운세 보기', button: '보기',
  selects: [{ name: 'ilju', label: '태어난 날의 두 글자(일주)', options: iljuOpts }],
  go: `'${base}' + v.ilju + '/'`,
  note: `일주를 모르면 <a href="${rel}">생일만 넣으면 10초</a>에 나오고, <a href="${rel}ilju/">60일주 사전</a>의 각 일주 페이지에서도 2027년 운세로 이어집니다.`,
  fallback: '주소는 /2027/ilju/일주/ 꼴입니다. 예: /2027/ilju/gapja/' });

/* ---------- 인덱스: 띠별 ---------- */
{
  const rel = '../../';
  const url = '/2027/ddi/';
  const cells = DDI.map((d, b) => `<a href="${rel}2027/ddi/${d.slug}/"><b>${d.han}</b><small>${d.animal}띠 <i>${SCORES[b]}</i><br>${REL[d.rel].label}${d.samjae ? ' · ' + d.samjae : ''}</small></a>`).join('\n        ');
  const ranked = DDI.map((d, b) => ({ d, b, s: SCORES[b] })).sort((x, y) => y.s - x.s);
  const ddiIndexFaq = faqItems(rel, ['jan', 'best', 'samjae', 'tojeong']);
  const yearTable = [];
  for (let y = BIRTH_TO; y >= BIRTH_FROM; y--) {
    const g = ganjiOfYear(y), d = DDI[g.b], st = M.STEMS[g.s];
    yearTable.push(`<tr><td><b>${y}년생</b></td><td>${COLOR[g.s]} ${d.animal}띠 <small>${st.kor}${M.BRANCHES[g.b].kor}년</small></td><td>세는나이 ${Y - y + 1}세</td><td><span class="ny-tag ${REL[d.rel].badge}">${REL[d.rel].label}</span> <small>${SCORES[g.b]}점</small></td></tr>`);
  }
  const title = '2027년 띠별 운세 무료 총정리 — 12띠 점수·좋은 달·나이별 한눈에';
  const top = ranked[0], low = ranked[ranked.length - 1];
  const desc = checkDesc(url, `2027 정미년 12띠 운세를 한눈에. ${top.d.animal}띠 ${top.s}점부터 ${low.d.animal}띠 ${low.s}점까지 점수 순위와 띠별 좋은 달·조심할 달, 삼재(돼지·토끼·양띠), ${BIRTH_FROM}~${BIRTH_TO}년생 나이별 운세표까지 쉬운 말로 정리했어요.`);
  const body = `
  <article class="guide-article">
    <div class="ga-overline"><a href="${rel}2027/" style="color: inherit; text-decoration: none;">2027 정미년 운세</a> · 띠별</div>
    ${hero('2 0 2 7 · 丁未年', '十二支', '띠별로 보는 정미년 — 미(未)와의 관계 기준')}
    <h1 class="ga-title">2027년 띠별 운세 —<br>열두 띠가 맞는 붉은 양의 해</h1>
    <p class="ga-meta">사주첩 · 2027 신년운세</p>
    <p class="ga-lead">띠는 태어난 해의 지지 한 글자입니다. 2027년의 미(未)와 그 글자가 합하는지, 부딪히는지, 무심히 지나가는지가 띠별 운세의 뼈대입니다. 육합인 말띠와 삼합인 토끼·돼지띠에 인연과 결실의 기운이, 축미충인 소띠에 변동이, 본명년인 양띠에 책임이 듭니다. ${ipchunLine}</p>
    <div class="ga-body">
      <h2>12띠 2027년 운세</h2>
      <div class="ny-grid four">
        ${cells}
      </div>
      <h2>2027 띠별 운세 한눈에 — 점수 순</h2>
      <p>열두 띠의 점수와 미(未)와의 관계, 좋은 달과 조심할 달을 한 표에 모았습니다. 띠 이름을 누르면 총운·재물·직장·연애·건강과 열두 달 흐름으로 이어집니다.</p>
      ${ddiGlanceTable(rel + '2027/ddi/', RANK_ORDER, true)}
      <p style="font-size: 12.5px; color: var(--muted);">점수는 미(未)와의 지지 관계(육합·삼합·방합은 더하고 충·형·해·원진·파는 빼고)에 띠 오행이 정화(丁火)에게 받는 십성 보정과 날삼재를 더해 60~95점으로 맞춘 참고값입니다.</p>
      <h2>2027년 삼재</h2>
      <p>${esc(SAMJAE_TEXT['날삼재'])} <a href="${rel}samjae/">내 삼재 기간 계산하기</a></p>
      <h2>1월생은 무슨 띠? — 띠는 입춘에 바뀝니다</h2>
      ${ipchunParas(rel).map((p) => `<p>${p}</p>`).join('\n      ')}
      <h2>출생연도별 2027년 운세</h2>
      <p>같은 띠라도 태어난 해의 천간이 다르면 정화(丁火)를 다르게 맞습니다. 아래에서 태어난 해를 고르면 그 해의 페이지가 열리고, 표에서는 띠·연주·세는나이를 한눈에 볼 수 있습니다.</p>
      ${yearPicker('ny-year-pick', './')}
      <table class="ny-years">
        <thead><tr><th>출생연도</th><th>띠·연주</th><th>2027년 나이</th><th>미(未)와</th></tr></thead>
        <tbody>
          ${yearTable.join('\n          ')}
        </tbody>
      </table>
      <h2>자주 묻는 질문</h2>
      ${ddiIndexFaq.map(([q, a]) => `<h3>${esc(q)}</h3>\n      <p>${a}</p>`).join('\n      ')}
      <p class="callout"><a href="${rel}2027/">2027 신년운세 전체</a> · <a href="${rel}tojeong/">생년월일로 2027 토정비결 보기</a> · <a href="${rel}tojeong/2027/">2027 토정비결 괘 찾기표</a> · <a href="${rel}2027/ilju/">60일주별 2027 운세</a> · <a href="${rel}today/ddi/">오늘의 띠별 운세</a> · <a href="${rel}ddi-gunghap/">띠 궁합</a> · <a href="${SAENGIL}/ddi/">생일첩 띠별 해 목록</a></p>
    </div>
    <div class="push-box" data-push data-where="2027-hub" style="margin: 24px 0 0;"><p class="push-text"><b>🔔 매일 아침 내 띠 운세를 알림으로 받기</b></p></div>
    ${reportPromo(rel, '2027-hub')}
    ${coupangBox('2027')}<div class="ga-cta">
      <a class="btn-primary" href="${rel}"><span class="seal-dot" aria-hidden="true"></span><span>띠 말고 내 사주로 2027 보기</span></a>
    </div>
  </article>`;
  const page = shell({ rel, title, desc, canonical: SITE + url, nav: NAV(rel), extraHead: STYLE + PICKER_STYLE + '\n  <script defer src="/js/push.js"></script>', ogTitle: '2027년 띠별 운세',
    jsonld: [breadcrumb([{ name: '사주첩', url: SITE + '/' }, { name: '2027 정미년 운세', url: SITE + '/2027/' }, { name: '띠별 운세', url: SITE + url }]), article({ title, desc, url, modified: MODIFIED_DDI_INDEX }),
      faq(ddiIndexFaq.map(([q, a]) => [q, stripTags(a)]))], body });
  /* 찾기 상자는 shell 뒤에 넣는다 — shell 이 본문 길이로 바로 사주·광고 자리를 정해서, 먼저 넣으면 자리가 밀린다 */
  const meta = '<p class="ga-meta">사주첩 · 2027 신년운세</p>\n';
  if (!page.includes(meta)) warnings.push('/2027/ddi/ 찾기 상자 자리 없음');
  write(url.slice(1), page.replace(meta, () => meta + FIND_DDI + '\n'));
  urls.unshift(SITE + url);
}

/* ---------- 인덱스: 일주별 ---------- */
{
  const rel = '../../';
  const url = '/2027/ilju/';
  const groups = M.STEMS.map((st, s) => {
    const G = ILGAN_SEUN[s];
    const cells = iljuList.filter((x) => x.s === s).map((x) => `<span><b>${x.han}</b><small>${x.kor}일주<br>일지 ${REL_KO[primaryRel(x.b, YB)]} · ${unseong(x.s, YB)}</small></span>`).join('\n        ');
    return `<div class="ny-group"><h2>${st.kor}${st.el}(${st.han}) 일간 <span class="ny-tag good">정화 ${G.sip}</span> <span class="ny-tag">미토 ${G.bsip}</span> <span class="ny-tag">${G.pattern}</span></h2><div class="ny-grid">\n        ${cells}\n      </div></div>`;
  }).join('\n');
  const title = '2027년 60일주 운세 — 내 일주로 보는 정미년 신년운세·월별 흐름';
  const desc = checkDesc(url, '태어난 날의 두 글자(일주) 60가지로 읽는 2027 정미년 운세. 내 일주에게 2027년이 돈의 해인지, 공부의 해인지, 책임의 해인지 봅니다. 재물·직장·가정과 좋은 달·조심할 달, 열두 달 흐름까지 무료로.');
  const body = `
  <article class="guide-article">
    <div class="ga-overline"><a href="${rel}2027/" style="color: inherit; text-decoration: none;">2027 정미년 운세</a> · 일주별</div>
    ${hero('2 0 2 7 · 丁未年', '六十日柱', '일주별로 보는 정미년 — 일간이 정화(丁)를 맞는 별')}
    <h1 class="ga-title">2027년 60일주 운세 —<br>내 일간이 정화(丁)를 어떤 별로 맞는가</h1>
    <p class="ga-meta">사주첩 · 2027 신년운세 · 일간 10 × 일지 12</p>
    <p class="ga-lead">띠는 태어난 해의 한 글자지만, 사주의 주인공은 태어난 날의 천간인 일간입니다. 같은 정미년도 갑목에게는 상관생재의 해, 경금에게는 관인상생의 해, 임수에게는 재생관의 해로 전혀 다르게 옵니다. 내 일주를 모르면 <a href="${rel}">생일만 넣으면 10초</a>에 나오고, 60일주의 성격은 <a href="${rel}ilju/">일주 사전</a>에 있습니다.</p>
    <div class="ga-body">
      ${iljuPicker('ny-ilju-pick', './', rel)}
      <p>일간별로 묶은 표입니다. 일간 옆의 표는 정화(丁)가 그 일간에게 드는 십성, 미토(未)가 드는 십성, 그리고 한 해의 틀입니다. 칸마다 일지와 미(未)의 관계, 일간이 미(未)에서 맞는 12운성을 적었습니다. 내 일주를 위에서 고르면 그 일주의 재물·직장·가정과 열두 달 흐름이 열립니다.</p>
      ${groups}
      <p class="callout"><a href="${rel}2027/">정미년 운세 허브</a> · <a href="${rel}tojeong/2027/">2027 토정비결</a> · <a href="${rel}2027/ddi/">띠별 2027 운세</a> · <a href="${rel}today/ddi/">오늘의 띠별 운세</a> · <a href="${rel}guide/sipseong.html">십성 한눈에</a> · <a href="${rel}ilju/">60일주 사전</a></p>
    </div>
    <div class="ga-cta">
      <a class="btn-primary" href="${rel}"><span class="seal-dot" aria-hidden="true"></span><span>내 일주 확인하고 2027 보기</span></a>
    </div>
  </article>`;
  write(url.slice(1), shell({ rel, title, desc, canonical: SITE + url, nav: NAV(rel), extraHead: STYLE + PICKER_STYLE + `
  <link rel="alternate" hreflang="ko" href="${SITE}${url}">
  <link rel="alternate" hreflang="en" href="${SITE}/en/2027/day-pillar/">`, ogTitle: '2027년 60일주 운세',
    jsonld: [breadcrumb([{ name: '사주첩', url: SITE + '/' }, { name: '2027 정미년 운세', url: SITE + '/2027/' }, { name: '60일주별 운세', url: SITE + url }]), article({ title, desc, url, modified: MODIFIED_HUB })], body }));
  urls.unshift(SITE + url);
}

/* ---------- 허브 /2027/ 의 카드·격자 구간 갱신 ---------- */
{
  const hubPath = path.join(DOCS, '2027', 'index.html');
  let hub = fs.readFileSync(hubPath, 'utf8');
  const replaceBetween = (src, open, close, inner) => {
    const a = src.indexOf(open), z = src.indexOf(close);
    if (a < 0 || z < 0 || z < a) { warnings.push(`허브 표식 없음: ${open}`); return src; }
    return src.slice(0, a + open.length) + '\n' + inner + '\n        ' + src.slice(z);
  };
  const cards = DDI.map((d, b) => `        <a class="ny-card" href="ddi/${d.slug}/"><b>${d.han}</b><span class="nc-name">${d.animal}띠</span><span class="nc-score">${SCORES[b]}<i>점</i></span><small>${esc(DDI_ONE[d.slug])}</small></a>`).join('\n');
  /* 2026-11-02: 60일주 격자(링크 60개)와 나이별 링크 66개를 고르기 상자로. 격자의 일간별 십성 요약은 글로 남긴다 */
  const grid = `        <p class="reading-body" style="font-size: 13px; margin-top: 0;">정화(丁)가 각 일간에게 드는 십성: ${M.STEMS.map((st, s) => `${st.kor}${st.el} ${ILGAN_SEUN[s].sip}`).join(' · ')}. 일주 60장은 <a href="ilju/">60일주별 2027 운세</a>에 일간별로 묶여 있습니다.</p>
${iljuPicker('ny-hub-ilju', 'ilju/', '../').split('\n').map((l) => '        ' + l).join('\n')}`;
  const yearLinks = PICKER_STYLE.split('\n').map((l) => '        ' + l.trim()).join('\n') + '\n' + yearPicker('ny-hub-year', 'ddi/').split('\n').map((l) => '        ' + l).join('\n');
  /* '2027년 한눈에' — AI 비서와 검색이 첫머리에서 바로 인용할 수 있게 사실만 한 상자로 (점수·관계는 SCORES·REL 에서) */
  const glance = (() => {
    const require = createRequire(import.meta.url);
    const KLC = require(path.join(ROOT_DIR, 'docs', 'js', 'vendor-korean-lunar.js'));
    const kc = new KLC(); kc.setLunarDate(YEAR.y, 1, 1, false); const sl = kc.getSolarCalendar();
    const wd = (y, m, d) => '일월화수목금토'[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
    const ip = publishedTime(YEAR.y, NAME_INDEX['입춘']);
    const order = DDI.map((d, b) => ({ d, b, s: SCORES[b] }));
    const top = [...order].sort((x, y) => y.s - x.s).slice(0, 3);
    const warn = order.filter((x) => REL[x.d.rel].badge === 'warn').sort((x, y) => x.s - y.s);
    const sam = DDI.filter((d) => d.samjae);
    const lab = (x) => `${x.d.animal}띠 ${x.s}점(${REL[x.d.rel].label.replace(/\(.*\)/, '')})`;
    return `        <div class="card reading-card" style="margin-top: 18px;">
          <div class="reading-overline">${YEAR.y}년 한눈에</div>
          <dl class="ny-gl">
            <div><dt>간지</dt><dd>${YEAR.kor}년(${YEAR.han}年), ${YEAR.nick} · 육십갑자 ${((YEAR.y - 4) % 60) + 1}번째</dd></div>
            <div><dt>사주로 보는 시작</dt><dd>${YEAR.y}년 ${ip.m}월 ${ip.d}일(${wd(YEAR.y, ip.m, ip.d)}) ${ip.hh}시 ${ip.mm}분 입춘</dd></div>
            <div><dt>설날</dt><dd>${sl.year}년 ${sl.month}월 ${sl.day}일(${wd(sl.year, sl.month, sl.day)})</dd></div>
            <div><dt>점수 높은 띠</dt><dd>${top.map(lab).join(' · ')}</dd></div>
            <div><dt>조심할 띠</dt><dd>${warn.map(lab).join(' · ')}</dd></div>
            <div><dt>삼재</dt><dd>${sam.map((d) => d.animal + '띠').join('·')} ${sam[0] ? sam[0].samjae : ''}(삼재 3년 중 마지막 해)</dd></div>
          </dl>
          <style>.ny-gl{margin:10px 0 0;display:grid;gap:8px}.ny-gl div{display:grid;grid-template-columns:7.5em 1fr;gap:10px;font-size:14px;line-height:1.55}.ny-gl dt{color:var(--muted);font-weight:700}.ny-gl dd{margin:0;color:var(--ink)}</style>
        </div>`;
  })();
  /* 2026-11-16 시즌 보강: 띠별 한눈에 표(예전엔 자바스크립트로 그려 검색 로봇에 안 보였다), 입춘 경계, 토정비결, 자주 묻는 질문(화면과 구조화 데이터를 한 목록에서) */
  const paras = (arr) => arr.map((p, i) => `          <p class="reading-body"${i ? ' style="margin-top: 10px;"' : ''}>${p}</p>`).join('\n');
  const ddiTable = `        ${ddiGlanceTable('ddi/', DDI_ORDER)}`;
  const ipchunCard = `        <div class="card reading-card" id="y-ipchun" style="margin-top: 14px;">
          <div class="reading-overline">띠가 바뀌는 때</div>
          <h2 class="reading-title" style="font-size: 17px;">1월생은 무슨 띠? — 정미년은 ${IPCHUN.m}월 ${IPCHUN.d}일 ${hhmm(IPCHUN)} 입춘부터</h2>
${paras(ipchunParas('../'))}
        </div>`;
  const tjPart = (n) => `<b>${n}</b>`;
  const tojeongCard = `        <div class="card reading-card" id="y-tojeong" style="margin-top: 14px;">
          <div class="reading-overline">${Y} 토정비결</div>
          <h2 class="reading-title" style="font-size: 17px;">음력 생년월일로 뽑는 정미년 신수 — ${Y} 토정비결</h2>
${paras([
    `토정비결은 조선 중기 학자 토정 이지함의 이름을 빌려 전해 오는 신수 풀이로, 정초에 한 해의 흐름을 가늠해 보던 풍습입니다. 실제로 누가 지었는지는 분명하지 않습니다. 여덟 글자를 세우는 사주와 달리 <b>음력 생년·생월·생일</b> 세 값만으로 144괘 가운데 하나를 뽑습니다.`,
    `괘는 세 자리 수입니다. ${tjPart('상괘')}는 ${Y}년 세는나이에 정미년의 태세수 ${TAESE}를 더해 8로 나눈 나머지, ${tjPart('중괘')}는 ${Y}년 그 음력 생월의 날수(29·30)에 그 달의 월건수를 더해 6으로 나눈 나머지, ${tjPart('하괘')}는 음력 생일에 ${Y}년 같은 음력 날짜의 일진수를 더해 3으로 나눈 나머지입니다(나머지가 0이면 나누는 수를 씁니다). 예를 들어 음력 ${TJ_EX.y}년생은 ${Y}년 세는나이 ${TJ_EX.age}세라 ${TJ_EX.age} + ${TAESE} = ${TJ_EX.age + TAESE}, 8로 나눈 나머지가 ${TJ_EX.sang}이므로 상괘가 ${TJ_EX.sang}입니다.`,
    `${Y} 토정비결의 한 해는 음력 정월 초하루인 ${fmtDay(SEOL)} 설날부터 ${fmtDay(dayBefore(SEOL_NEXT))}까지입니다. 양력 1월생·2월 초생은 음력으로는 앞 해에 태어난 경우가 많아 세는나이와 괘가 달라질 수 있으니, 음력 생일을 모르면 양력 생일을 넣어 도구가 바꿔 계산하게 하세요.`,
  ])}
          <div class="btn-stack" style="margin-top: 12px; padding: 0;">
            <a class="btn-outline" href="../tojeong/" style="display: flex; align-items: center; justify-content: center; text-decoration: none;">생년월일로 ${Y} 토정비결 보기</a>
          </div>
          <p class="form-microcopy" style="margin-top: 8px;">표로 직접 찾으려면 <a href="../tojeong/${Y}/">${Y} 토정비결 괘 찾기표</a>, 괘 번호의 뜻은 <a href="../tojeong/gwae/">144괘 풀이</a>에 있습니다.</p>
        </div>`;
  const hubFaq = faqItems('../', ['what', 'when', 'jan', 'best', 'samjae', 'where', 'tojeong', 'baby', 'free']);
  const faqHtml = hubFaq.map(([q, a], i) => `        <details class="ics-help"${i ? '' : ' open'}><summary>${esc(q)}</summary><div class="ih-body"><p>${a}</p></div></details>`).join('\n');
  const faqLd = `  <script type="application/ld+json">${JSON.stringify(faq(hubFaq.map(([q, a]) => [q, stripTags(a)])))}</script>`;
  hub = replaceBetween(hub, '<!-- ny:ddi-table -->', '<!-- /ny:ddi-table -->', ddiTable);
  hub = replaceBetween(hub, '<!-- ny:ipchun -->', '<!-- /ny:ipchun -->', ipchunCard);
  hub = replaceBetween(hub, '<!-- ny:tojeong -->', '<!-- /ny:tojeong -->', tojeongCard);
  hub = replaceBetween(hub, '<!-- ny:faq -->', '<!-- /ny:faq -->', faqHtml);
  hub = replaceBetween(hub, '<!-- ny:faq-ld -->', '<!-- /ny:faq-ld -->', faqLd);
  hub = replaceBetween(hub, '<!-- ny:find -->', '<!-- /ny:find -->', FIND_HUB);
  hub = replaceBetween(hub, '<!-- ny:glance -->', '<!-- /ny:glance -->', glance);
  hub = replaceBetween(hub, '<!-- ny:year-links -->', '<!-- /ny:year-links -->', yearLinks);
  hub = replaceBetween(hub, '<!-- ny:ddi-cards -->', '<!-- /ny:ddi-cards -->', cards);
  hub = replaceBetween(hub, '<!-- ny:ilju-grid -->', '<!-- /ny:ilju-grid -->', grid);
  fs.writeFileSync(hubPath, hub);
}

/* ---------- 사이트맵 + robots ---------- */
fs.writeFileSync(path.join(DOCS, 'sitemap-2027.xml'), ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
  .concat(urls.map((u) => `  <url><loc>${u}</loc><lastmod>${u === SITE + '/2027/ddi/' ? MODIFIED_DDI_INDEX : u === SITE + '/2027/ilju/' ? MODIFIED_HUB : /\/2027\/ilju\/[a-z]+\/$/.test(u) ? MODIFIED_ILJU : MODIFIED}</lastmod></url>`)).concat(['</urlset>', '']).join('\n'));
const robotsPath = path.join(DOCS, 'robots.txt');
const robots = fs.readFileSync(robotsPath, 'utf8');
if (!robots.includes('sitemap-2027.xml')) fs.writeFileSync(robotsPath, robots.trimEnd() + '\nSitemap: https://sajucheop.com/sitemap-2027.xml\n');

/* 허브 페이지용 슬러그·점수 */
fs.writeFileSync(path.join(DOCS, 'js', 'ny2027-slugs.js'), '/* 2027 띠 slug·점수 — tools/build-2027.mjs 가 생성 */\nwindow.NY2027_DDI = ' + JSON.stringify(DDI.map((d) => d.slug)) + ';\nwindow.NY2027_SCORE = ' + JSON.stringify(SCORES) + ';\nwindow.NY2027_ONE = ' + JSON.stringify(DDI.map((d) => DDI_ONE[d.slug] || '')) + ';\n');   /* NY2027_ONE — 허브 '가족 2027 운세'(js/family2027.js)의 띠 한 줄 */
/* 오늘·내일의 띠별 운세(build-ddi-daily.mjs — 매일 봇이 돌림)의 '2027년 ○띠 운세' 상자용 요약. 이 파일도 커밋한다 */
fs.writeFileSync(path.join(ROOT_DIR, 'tools', 'ny2027-ddi.json'), JSON.stringify(DDI.map((d, b) => ({ slug: d.slug, animal: d.animal, score: SCORES[b], tail: ddiTail(d.slug), ...monthPickShort(b), years: yearsOf(b) })), null, 1) + '\n');
warnings.forEach((w) => console.warn('경고: ' + w));
console.log(`2027 정미년 운세 — 띠 ${DDI.length} + 출생연도 ${urls.length - 2 - DDI.length - 60} + 일주 60 + 인덱스 2 = ${urls.length}장, sitemap-2027.xml · 입춘 ${IPCHUN.y}-${IPCHUN.m}-${IPCHUN.d} ${pad2(IPCHUN.hh)}:${pad2(IPCHUN.mm)} · 월건 ${MONTHS.map((m) => M.STEMS[m.stem].han + M.BRANCHES[m.branch].han).join(' ')}`);
console.log('띠 점수: ' + DDI.map((d, b) => `${d.animal} ${SCORES[b]}`).join(' · '));
