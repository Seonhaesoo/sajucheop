/* 롱테일 정적 페이지 생성 — 날짜별 일진(/day/), 월별 손없는날(/son/), 절기(/jeolgi/)
 * 엔진(docs/js)을 Node에서 그대로 돌려 올해 1월 1일 ~ 내년 12월 31일 범위를 만든다.
 * 출력은 결정적(같은 입력 → 같은 파일)이라 매일 다시 돌려도 오늘 표시가 있는 인덱스 외엔 diff가 없다.
 * 사용: node tools/build-pages.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { loadEngine, kstToday, ROOT_DIR } from './engine.mjs';
import { shell, esc, breadcrumb } from './page-shell.mjs';
import { TERM_LORE } from './jeolgi-data.mjs';
import { josa } from './ddi-data.mjs';
import { publishedTime, PUBLISHED } from './solar-terms-data.mjs';
import { coupangBox } from './coupang.mjs';

const { M, I, C, Q, Lunar } = loadEngine();
const SITE = 'https://sajucheop.com';
const DOCS = path.join(ROOT_DIR, 'docs');
const today = kstToday();
const Y0 = today.y, Y1 = today.y + 1;
const WD = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
const pad = (n) => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;

/* ---------- 절기 24 (황경 15° 간격, idx = 황경/15) ---------- */
const TERMS = [
  { i: 0, name: '춘분', han: '春分', slug: 'chunbun', kind: '중기', approx: [3, 20], desc: '낮과 밤의 길이가 같아지는 날. 이 날을 지나면 낮이 길어지기 시작해 봄이 완연해집니다.', tip: '균형의 절기입니다. 한쪽으로 기운 생활 리듬을 되돌리기 좋은 때입니다.' },
  { i: 1, name: '청명', han: '淸明', slug: 'cheongmyeong', kind: '절', month: 4, approx: [4, 5], desc: '하늘이 맑고 밝아진다는 뜻. 농사가 시작되고 성묘·나들이가 많은 절기입니다.', tip: '진월(辰月)이 열립니다. 새로 심는 일, 땅과 관련한 일을 시작하기에 좋은 달의 문턱입니다.' },
  { i: 2, name: '곡우', han: '穀雨', slug: 'gogu', kind: '중기', approx: [4, 20], desc: '곡식을 살찌우는 비가 내린다는 절기. 봄의 마지막 중기입니다.', tip: '뿌린 것에 물을 주는 시기입니다. 시작한 일을 꾸준히 돌보는 데 마음을 두세요.' },
  { i: 3, name: '입하', han: '立夏', slug: 'ipha', kind: '절', month: 5, approx: [5, 5], desc: '여름이 시작되는 날. 사주에서는 이 시각부터 사월(巳月)로 넘어갑니다.', tip: '불의 계절이 열립니다. 화(火) 일간은 기운이 오르고, 금(金) 일간은 더위를 대비할 때입니다.' },
  { i: 4, name: '소만', han: '小滿', slug: 'soman', kind: '중기', approx: [5, 21], desc: '만물이 점차 생장하여 가득 차기 시작한다는 뜻. 보리가 익어가는 절기입니다.', tip: '아직 다 차지 않은 때라 서둘러 거두기보다 기다리는 편이 어울립니다.' },
  { i: 5, name: '망종', han: '芒種', slug: 'mangjong', kind: '절', month: 6, approx: [6, 6], desc: '까끄라기 있는 곡식의 씨를 뿌린다는 절기. 사주의 오월(午月)이 이 시각에 시작됩니다.', tip: '한 해 중 양(陽)의 기운이 가장 강한 달의 문턱. 결단과 추진에 힘이 실립니다.' },
  { i: 6, name: '하지', han: '夏至', slug: 'haji', kind: '중기', approx: [6, 21], desc: '일 년 중 낮이 가장 긴 날. 이 날부터 밤이 조금씩 길어집니다.', tip: '정점이 곧 전환점입니다. 가장 밝을 때 다음 계절을 준비해 두세요.' },
  { i: 7, name: '소서', han: '小暑', slug: 'soseo', kind: '절', month: 7, approx: [7, 7], desc: '본격적인 더위가 시작되는 절기. 사주에서는 미월(未月)이 열리는 시각입니다.', tip: '토(土)의 달로 들어섭니다. 열기를 품은 흙처럼, 쌓아 둔 것을 숙성시키는 달입니다.' },
  { i: 8, name: '대서', han: '大暑', slug: 'daeseo', kind: '중기', approx: [7, 23], desc: '일 년 중 가장 더운 절기. 장마가 끝나고 무더위가 절정에 이릅니다.', tip: '무리하지 않는 게 실력인 때입니다. 체력을 잘 나눠 쓰면 운도 따라옵니다.' },
  { i: 9, name: '입추', han: '立秋', slug: 'ipchu', kind: '절', month: 8, approx: [8, 7], desc: '가을이 시작되는 날. 더위 속에서도 사주의 계절은 이 시각부터 신월(申月), 금(金)의 계절로 바뀝니다.', tip: '금(金) 일간은 힘을 얻고, 목(木) 일간은 결실을 다듬을 때. 정리와 마무리가 어울리는 달의 문턱이에요.' },
  { i: 10, name: '처서', han: '處暑', slug: 'cheoseo', kind: '중기', approx: [8, 23], desc: '더위가 물러간다는 뜻. 아침저녁으로 선선한 바람이 불기 시작합니다.', tip: '식히는 절기입니다. 달아올랐던 일과 관계를 한 김 식혀 보세요.' },
  { i: 11, name: '백로', han: '白露', slug: 'baekro', kind: '절', month: 9, approx: [9, 8], desc: '흰 이슬이 맺힌다는 절기. 사주에서는 유월(酉月)이 시작되는 시각입니다.', tip: '가장 예리한 금(金)의 달. 판단이 선명해지는 대신 말이 날카로워지기 쉬워요.' },
  { i: 12, name: '추분', han: '秋分', slug: 'chubun', kind: '중기', approx: [9, 23], desc: '낮과 밤의 길이가 다시 같아지는 날. 이 날을 지나면 밤이 길어집니다.', tip: '거두는 균형의 절기. 반년의 결산을 해보기 좋은 때입니다.' },
  { i: 13, name: '한로', han: '寒露', slug: 'hanro', kind: '절', month: 10, approx: [10, 8], desc: '찬 이슬이 맺히는 절기. 사주의 술월(戌月)이 이 시각에 열립니다.', tip: '가을의 흙, 토(土)가 창고를 채우는 달입니다. 모으고 갈무리하는 일에 힘이 붙습니다.' },
  { i: 14, name: '상강', han: '霜降', slug: 'sanggang', kind: '중기', approx: [10, 23], desc: '서리가 내리기 시작하는 절기. 가을의 마지막 중기입니다.', tip: '마지막으로 거두는 때입니다. 미뤄 둔 결정은 서리가 내리기 전에 끝내세요.' },
  { i: 15, name: '입동', han: '立冬', slug: 'ipdong', kind: '절', month: 11, approx: [11, 7], desc: '겨울이 시작되는 날. 사주에서는 해월(亥月), 수(水)의 계절이 이 시각부터 시작됩니다.', tip: '수(水) 일간은 기운이 오르고, 화(火) 일간은 불씨를 지킬 때. 안으로 모으는 계절의 문턱이에요.' },
  { i: 16, name: '소설', han: '小雪', slug: 'soseol', kind: '중기', approx: [11, 22], desc: '첫눈이 내린다는 절기. 땅이 얼기 시작하고 겨울 채비를 하는 때입니다.', tip: '겉으로 드러나는 일보다 안살림을 살피는 절기입니다.' },
  { i: 17, name: '대설', han: '大雪', slug: 'daeseol', kind: '절', month: 12, approx: [12, 7], desc: '큰 눈이 내린다는 절기. 사주의 자월(子月)이 이 시각에 열립니다.', tip: '한 해 중 음(陰)이 가장 깊은 달의 문턱. 생각이 깊어지고 결정은 신중해집니다.' },
  { i: 18, name: '동지', han: '冬至', slug: 'dongji', kind: '중기', approx: [12, 22], desc: '일 년 중 밤이 가장 긴 날. 팥죽을 먹는 날이고, 이 날부터 낮이 다시 길어집니다.', tip: '가장 어두운 날이 곧 빛이 돌아오는 날이에요. 새 계획의 씨앗을 심기 좋은 때예요.' },
  { i: 19, name: '소한', han: '小寒', slug: 'sohan', kind: '절', month: 1, approx: [1, 5], desc: '작은 추위라는 이름과 달리 한 해 중 가장 추운 무렵. 사주의 축월(丑月)이 이 시각에 시작됩니다.', tip: '얼어붙은 흙의 달. 움직임보다 다짐이 어울리고, 준비한 사람이 봄에 앞서갑니다.' },
  { i: 20, name: '대한', han: '大寒', slug: 'daehan', kind: '중기', approx: [1, 20], desc: '24절기의 마지막. 큰 추위라는 뜻이지만 봄이 멀지 않았다는 신호이기도 합니다.', tip: '한 해의 마지막 중기입니다. 사주의 새해(입춘)를 앞두고 묵은 것을 정리하세요.' },
  { i: 21, name: '입춘', han: '立春', slug: 'ipchun', kind: '절', month: 2, approx: [2, 4], desc: '봄이 시작되는 날이자 사주의 새해. 이 시각부터 년주(年柱)와 월주(月柱)가 함께 바뀝니다. 띠가 바뀌는 기준도 설날이 아니라 입춘입니다.', tip: '입춘 전에 태어났다면 사주에서는 전년도 띠와 년주로 계산됩니다. 1월생·2월 초 출생자는 꼭 확인하세요.' },
  { i: 22, name: '우수', han: '雨水', slug: 'usu', kind: '중기', approx: [2, 19], desc: '눈이 비로 바뀌고 얼음이 녹기 시작하는 절기입니다.', tip: '풀리는 절기입니다. 얼어 있던 관계와 계획도 이때 녹기 시작합니다.' },
  { i: 23, name: '경칩', han: '驚蟄', slug: 'gyeongchip', kind: '절', month: 3, approx: [3, 5], desc: '겨울잠 자던 벌레가 깨어나는 절기. 사주의 묘월(卯月)이 이 시각에 열립니다.', tip: '목(木)의 기운이 가장 부드럽게 퍼지는 달. 시작한 것을 키우기 좋은 문턱이에요.' }
];
const MONTH_BRANCH = { 2: '寅', 3: '卯', 4: '辰', 5: '巳', 6: '午', 7: '未', 8: '申', 9: '酉', 10: '戌', 11: '亥', 12: '子', 1: '丑' };

/* ---------- 오늘 천간이 각 일간에게 드는 십성 → 한 줄 ---------- */
const SIP_LINE = {
  '비견': '닮은 기운이 드는 날이라 내 속도대로 밀어붙이기 좋아요. 고집만 한 뼘 줄이면 돼요.',
  '겁재': '경쟁의 기운이 드는 날이에요. 추진력은 오르지만 돈과 약속은 남과 나눠 갖기 쉬워요. 큰 지출은 미루세요.',
  '식신': '표현과 여유의 날이에요. 말과 손에서 좋은 것이 나와요. 맛있는 것, 만드는 것에 운이 있어요.',
  '상관': '번뜩이는 날이라 아이디어와 말이 앞서요. 윗사람 앞에선 한 박자 늦게 말하세요.',
  '편재': '판이 커지는 날이라 기회와 씀씀이가 함께 와요. 즐기되 계산은 두 번 하세요.',
  '정재': '실속을 챙기는 날이에요. 숫자와 계획이 맞아떨어지니 미뤄 둔 정산과 정리를 끝내기 좋아요.',
  '편관': '압박이 드는 날이라 할 일이 몰리고 시험대에 서기 쉬워요. 단단히 버티되 무리하지는 마세요.',
  '정관': '틀이 잡히는 날이라 책임과 규칙이 힘이 돼요. 공식적인 자리와 문서에 유리해요.',
  '편인': '생각이 깊어지는 날이라 공부와 연구, 혼자만의 시간이 값져요. 결정은 내일로 미루세요.',
  '정인': '기댈 곳이 생기는 날이라 배우고 정리하고 문서를 챙기기 좋아요. 어른의 조언을 들어 보세요.'
};
const STEM_HAP = { 0: 5, 5: 0, 1: 6, 6: 1, 2: 7, 7: 2, 3: 8, 8: 3, 4: 9, 9: 4 };
const STEM_CHUNG = { 0: 6, 6: 0, 1: 7, 7: 1, 2: 8, 8: 2, 3: 9, 9: 3 };

/* ---------- 달력 유틸 ---------- */
function midnightJd(y, m, d) { return I.daysFromCivil(y, m, d) + I.JDN_EPOCH - 0.5 - 9 / 24; }
function weekday(y, m, d) { return ((I.daysFromCivil(y, m, d) + 4) % 7 + 7) % 7; }
function nextDay(y, m, d) { return I.civilFromDays(I.daysFromCivil(y, m, d) + 1); }
function prevDay(y, m, d) { return I.civilFromDays(I.daysFromCivil(y, m, d) - 1); }

/* 연도의 절기 24개 — KST 날짜·시각 */
const termCache = {};
function yearTerms(y) {
  if (termCache[y]) return termCache[y];
  const out = TERMS.map((t) => {
    const approx = midnightJd(y, t.approx[0], t.approx[1]);
    const jd = I.findTermJd(t.i * 15, approx - 6, approx + 6);
    const tk = jd - I.JDN_EPOCH + 0.5 + 9 / 24;            /* 1970-01-01 KST 기준 일수 */
    const dn = Math.floor(tk);
    const cv = I.civilFromDays(dn);
    let hh = Math.floor((tk - dn) * 24), mm = Math.round(((tk - dn) * 24 - hh) * 60);
    if (mm === 60) { hh += 1; mm = 0; }
    /* 발표 시각(천문연)이 있는 해는 그 값을 쓴다 — 엔진 계산은 몇 분 이르다(solar-terms-data.mjs). 20분 넘게 다르면 표의 오타로 보고 멈춘다 */
    const pub = publishedTime(y, t.i);
    if (pub) {
      const jdPub = midnightJd(pub.y, pub.m, pub.d) + (pub.hh * 60 + pub.mm) / 1440;
      if (Math.abs(jdPub - jd) * 1440 > 20) throw new Error(`절기 발표값과 엔진값이 20분 넘게 다름: ${y} ${t.name} 발표 ${pub.m}/${pub.d} ${pub.hh}:${pub.mm} vs 엔진 ${cv.m}/${cv.d} ${hh}:${mm}`);
      return Object.assign({}, t, { y: pub.y, m: pub.m, d: pub.d, hh: pub.hh, mm: pub.mm, jd: jdPub, published: true });
    }
    return Object.assign({}, t, { y: cv.y, m: cv.m, d: cv.d, hh, mm, jd });
  });
  termCache[y] = out;
  return out;
}
const termSource = (list) => (list.every((t) => t.published) ? '한국천문연구원 발표 시각' : '태양 황경으로 직접 계산');
function termsOn(y, m, d) { return yearTerms(y).filter((t) => t.m === m && t.d === d); }
function nextTermAfter(y, m, d) {
  const dn = I.daysFromCivil(y, m, d);
  const all = yearTerms(y).concat(yearTerms(y + 1));
  return all.filter((t) => I.daysFromCivil(t.y, t.m, t.d) > dn).sort((a, b) => a.jd - b.jd)[0];
}

function lunarOf(y, m, d) {
  if (!Lunar || !Lunar.setSolarDate(y, m, d)) return null;
  const l = Lunar.getLunarCalendar();
  const leap = !!(l.intercalation || l.isLeap || l.leap || l.leapMonth);
  return { y: l.year, m: l.month, d: l.day, leap, son: l.day % 10 === 9 || l.day % 10 === 0 };
}

function dayInfo(y, m, d) {
  const p = M.dayPillarOf(y, m, d);
  const g = M.ganjiName(p.stem, p.branch);
  const idx60 = I.dayPillarIndex(I.daysFromCivil(y, m, d) + I.JDN_EPOCH);
  const r = M.compute({ year: y, month: m, day: d, hour: 12, minute: 0, unknownTime: true, gender: 'M', applySolarTime: false });
  return { y, m, d, w: weekday(y, m, d), stem: p.stem, branch: p.branch, g, idx60, lun: lunarOf(y, m, d),
    yp: M.ganjiName(r.pillars.year.stem, r.pillars.year.branch), mp: M.ganjiName(r.pillars.month.stem, r.pillars.month.branch),
    terms: termsOn(y, m, d) };
}

const dayUrl = (y, m, d) => `/day/${iso(y, m, d)}/`;
const sonUrl = (y, m) => `/son/${y}-${pad(m)}/`;
const termUrl = (y, slug) => `/jeolgi/${y}/${slug}/`;
const NAV = (rel) => [{ href: rel, label: '사주 보기' }, { href: rel + 'manse/', label: '만세력' }, { href: rel + 'guide/', label: '서재' }];
const STYLE = `<style>
    .dp-table { width: 100%; border-collapse: collapse; font-size: 13.5px; margin: 6px 0 4px; }
    .dp-table th, .dp-table td { padding: 8px 6px; border-bottom: 1px solid var(--line-soft); text-align: left; vertical-align: top; }
    .dp-table th { font-weight: 500; color: var(--faint); font-size: 12px; }
    .dp-table .son { color: var(--seal); font-weight: 700; }
    .dp-table .term { color: var(--muted); font-size: 12px; }
    .dp-table tr.today td { background: #FBF3E6; }
    .dp-han { font-family: 'Noto Serif KR', serif; }
    .dp-list { list-style: none; padding: 0; margin: 6px 0 0; }
    .dp-list li { padding: 9px 0; border-bottom: 1px solid var(--line-soft); font-size: 14px; line-height: 1.6; }
    .dp-list li b { display: inline-block; min-width: 64px; }
    .dp-tag { font-size: 11px; padding: 1px 7px; border-radius: 999px; border: 1px solid var(--line); color: var(--muted); margin-left: 6px; vertical-align: 1px; }
    .dp-tag.hap { color: var(--seal); border-color: var(--seal); }
    .dp-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; margin: 8px 0 14px; }
    .dp-grid a, .dp-grid span { display: block; text-align: center; padding: 8px 0 6px; border-radius: 8px; background: #FFFDF9; border: 1px solid var(--line-soft); text-decoration: none; color: inherit; font-size: 13px; }
    .dp-grid a small { display: block; font-size: 10px; color: var(--faint); margin-top: 2px; }
    .dp-grid a.today { border-color: var(--seal); background: #FBF3E6; }
    .dp-grid a.son { color: var(--seal); font-weight: 700; }
    .dp-grid .wd { background: transparent; border: none; color: var(--faint); font-size: 11px; padding: 0; }
  </style>`;

function write(relPath, html) {
  const file = path.join(DOCS, relPath, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

const urls = [];
function addUrl(u, lastmod) { urls.push({ loc: SITE + u, lastmod }); }

/* ---------- 날짜별 일진 페이지 ---------- */
function buildDay(info) {
  const { y, m, d } = info;
  const rel = '../../';
  const st = M.STEMS[info.stem], br = M.BRANCHES[info.branch];
  const ch = C.of(st.han);
  const quote = Q.pick(info.stem, info.idx60);
  const hap = M.STEMS[STEM_HAP[info.stem]];
  const chung = STEM_CHUNG[info.stem] !== undefined ? M.STEMS[STEM_CHUNG[info.stem]] : null;
  const pv = prevDay(y, m, d), nx = nextDay(y, m, d);
  const pvI = M.ganjiName(M.dayPillarOf(pv.y, pv.m, pv.d).stem, M.dayPillarOf(pv.y, pv.m, pv.d).branch);
  const nxI = M.ganjiName(M.dayPillarOf(nx.y, nx.m, nx.d).stem, M.dayPillarOf(nx.y, nx.m, nx.d).branch);
  const lunTxt = info.lun ? `음력 ${info.lun.leap ? '윤' : ''}${info.lun.m}월 ${info.lun.d}일` : '';
  const sonTxt = info.lun ? (info.lun.son ? '손없는날' : '손없는날 아님') : '';
  const title = `${y}년 ${m}월 ${d}일 일진 — ${info.g.kor}(${info.g.han})일${info.lun && info.lun.son ? ' · 손없는날' : ''}`;
  const desc = `${y}년 ${m}월 ${d}일 ${WD[info.w]}의 일진은 ${info.g.kor}(${info.g.han})일. ${lunTxt}${sonTxt ? ', ' + sonTxt : ''}. ${st.kor}${st.el}의 기운이 흐르는 날입니다. 열 가지 일간별 오늘의 흐름과 합·충, 절기까지 담았습니다.`;

  /* 십성 10줄 */
  const rows = M.STEMS.map((s, i) => {
    const sip = M.sipseongOf(i, info.stem);
    const tag = i === STEM_HAP[info.stem] ? '<span class="dp-tag hap">오늘 가장 순한 일간</span>'
      : (chung && i === STEM_CHUNG[info.stem]) ? '<span class="dp-tag">한 템포 쉬어갈 일간</span>' : '';
    return `<li><b class="dp-han">${s.kor}${s.el}(${s.han})</b> <span class="dp-tag">${sip}</span>${tag}<br>${SIP_LINE[sip]}</li>`;
  }).join('\n        ');

  /* 일지 관계 */
  const chungB = M.BRANCHES.map((b, i) => i).filter((i) => M.branchRelation(info.branch, i) === '충').map((i) => M.BRANCHES[i]);
  const hapB = M.BRANCHES.map((b, i) => i).filter((i) => M.branchRelation(info.branch, i) === '육합').map((i) => M.BRANCHES[i]);
  const branchNote = josa(`일지(태어난 날의 지지)가 <b>${chungB.map((b) => b.kor + '(' + b.han + ')').join('·')}</b>인 분은 오늘 ${br.kor}(${br.han})와 충(沖)이 듭니다. 이동과 계획 변경이 잦은 날이니 중요한 서명은 미루세요. 반대로 일지가 <b>${hapB.map((b) => b.kor + '(' + b.han + ')').join('·')}</b>인 분은 합(合)이 드는 날이라 만남과 부탁이 순하게 풀립니다.`);

  /* 절기 */
  let termHtml;
  if (info.terms.length) {
    termHtml = info.terms.map((t) => `오늘 <b>${pad(t.hh)}:${pad(t.mm)}</b>에 <a href="${rel}jeolgi/${t.y}/${t.slug}/">${t.name}(${t.han})</a> 절기가 듭니다${t.kind === '절' ? `. 이 시각부터 월주가 ${MONTH_BRANCH[t.month]}월로 바뀝니다${t.slug === 'ipchun' ? ' (년주도 함께 바뀌는 사주의 새해)' : ''}` : ''}.`).join(' ');
  } else {
    const nt = nextTermAfter(y, m, d);
    /* 범위(Y0~Y1) 밖 해의 절기 페이지는 없다 — 12월 말엔 다음 해 소한이라 글자만 */
    termHtml = nt ? `다음 절기는 ${nt.y <= Y1 ? `<a href="${rel}jeolgi/${nt.y}/${nt.slug}/">${nt.name}(${nt.han})</a>` : `${nt.name}(${nt.han})`}, ${nt.m}월 ${nt.d}일 ${pad(nt.hh)}:${pad(nt.mm)}.` : '';
  }

  const body = `
  <article class="guide-article">
    <div class="ga-overline"><a href="${rel}day/" style="color: inherit; text-decoration: none;">날짜별 일진</a> · <a href="${rel}son/${y}-${pad(m)}/" style="color: inherit; text-decoration: none;">${y}년 ${m}월</a></div>
    <h1 class="ga-title">${y}년 ${m}월 ${d}일 ${WD[info.w]} —<br><span class="dp-han">${info.g.kor}(${info.g.han})일</span></h1>
    <p class="ga-meta">${lunTxt}${sonTxt ? ' · ' + (info.lun.son ? '<b style="color: var(--seal);">손없는날</b>' : sonTxt) : ''} · ${info.yp.kor}년 ${info.mp.kor}월 ${info.g.kor}일</p>
    <p class="ga-lead">「 ${esc(ch.metaphor)} 」 ${st.kor}${st.el}(${st.han})의 기운이 흐르는 ${br.kor}(${br.han})의 날. ${esc(quote)}</p>

    <div class="ga-body">
      <h2>이 날의 기둥</h2>
      <table class="dp-table">
        <tr><th>년주</th><td class="dp-han">${info.yp.kor}(${info.yp.han})</td><th>월주</th><td class="dp-han">${info.mp.kor}(${info.mp.han})</td><th>일주</th><td class="dp-han"><b>${info.g.kor}(${info.g.han})</b></td></tr>
      </table>
      <p>${termHtml} ${info.lun && info.lun.son ? `오늘은 음력 ${info.lun.d}일, 손(損)이 하늘로 올라가 쉬는 <b>손없는날</b>입니다. 이사·개업·계약을 잡기 좋은 날로 전해집니다. <a href="${rel}son/${y}-${pad(m)}/">이 달의 손없는날 전체 보기</a>` : ''}</p>

      <h2>일간별 오늘의 흐름</h2>
      <p>오늘의 천간 ${st.kor}${st.el}의 기운이 내 일간에게 어떤 십성으로 드는지에 따라 하루의 결이 달라집니다. 내 일간을 모르면 <a href="${rel}">생일만 넣으면 10초</a>에 나옵니다.</p>
      <ul class="dp-list">
        ${rows}
      </ul>

      <h2>일지가 ${chungB.map((b) => b.kor).join('·')}인 분은</h2>
      <p>${branchNote}</p>

      <p class="callout">${pv.y >= Y0 ? `← <a href="${rel}day/${iso(pv.y, pv.m, pv.d)}/">${pv.m}월 ${pv.d}일 ${pvI.kor}일</a> · ` : ''}${nx.y <= Y1 ? `<a href="${rel}day/${iso(nx.y, nx.m, nx.d)}/">${nx.m}월 ${nx.d}일 ${nxI.kor}일</a> → · ` : ''}<a href="${rel}son/${y}-${pad(m)}/">${m}월 손없는날</a> · <a href="${rel}jeolgi/${y}/">${y}년 절기</a> · <a href="${rel}manse/">만세력</a> · <a href="${rel}today/ddi/">띠별 운세</a> · <a href="${rel}2027/">2027 신년운세</a>${I.daysFromCivil(y, m, d) <= I.daysFromCivil(today.y, today.m, today.d) ? ' · <a href="https://saengil.sajucheop.com/' + y + '/' + pad(m) + '/' + pad(d) + '/">이 날 태어난 아기의 생일첩</a>' : ''}</p>
    </div>

    <div class="ga-cta">
      <a class="btn-primary" href="${rel}"><span class="seal-dot" aria-hidden="true"></span><span>내 사주로 오늘 점수 보기</span></a>
      <p class="form-microcopy" style="margin-top: 10px;">이 페이지는 모두에게 같은 일진입니다. 내 여덟 글자와 겹쳐 보면 오늘 점수와 시간대별 흐름이 나옵니다.</p>
    </div>
  </article>`;

  const url = dayUrl(y, m, d);
  /* 날짜별 일진 730장은 날짜만 바뀌는 페이지라 검색에서 뺀다(애드센스 '가치가 별로 없는 콘텐츠' 대비, 2026-09-13) —
     페이지는 그대로 두고 링크로는 계속 쓰며, 사이트맵에는 허브 /day/ 와 월별·절기 페이지만 남긴다 */
  write(url.slice(1), shell({
    rel, title, desc, canonical: SITE + url, nav: NAV(rel), ogTitle: `${m}월 ${d}일 일진 — ${info.g.kor}일`, noindex: true,
    extraHead: STYLE + `\n  <link rel="alternate" hreflang="ko" href="${SITE}${url}">\n  <link rel="alternate" hreflang="en" href="${SITE}/en/day/${iso(y, m, d)}/">`,
    jsonld: [breadcrumb([{ name: '사주첩', url: SITE + '/' }, { name: '날짜별 일진', url: SITE + '/day/' }, { name: `${y}년 ${m}월`, url: SITE + sonUrl(y, m) }, { name: `${m}월 ${d}일`, url: SITE + url }]),
      { '@context': 'https://schema.org', '@type': 'Article', headline: title, description: desc, datePublished: iso(y, m, d), dateModified: iso(y, m, d), inLanguage: 'ko', author: { '@type': 'Organization', name: '사주첩' }, publisher: { '@type': 'Organization', name: '사주첩' }, mainEntityOfPage: SITE + url }],
    body
  }));
}

/* ---------- 월별 손없는날 + 일진표 ---------- */
function buildMonth(y, m, days) {
  const rel = '../../';
  const sons = days.filter((x) => x.lun && x.lun.son);
  const terms = yearTerms(y).filter((t) => t.m === m);
  const pv = m === 1 ? { y: y - 1, m: 12 } : { y, m: m - 1 };
  const nx = m === 12 ? { y: y + 1, m: 1 } : { y, m: m + 1 };
  const title = `${y}년 ${m}월 손없는날 — 이사·개업·계약 좋은 날과 ${m}월 일진표`;
  const desc = `${y}년 ${m}월 손없는날은 ${sons.map((x) => x.d + '일').join(', ')} (총 ${sons.length}일). 날짜별 일진(60갑자)과 음력, ${m}월에 드는 절기 시각까지 한 표로.`;
  const sonList = sons.map((x) => `<li><b><a href="${rel}day/${iso(y, m, x.d)}/">${m}월 ${x.d}일 ${WD[x.w]}</a></b> — ${x.g.kor}(${x.g.han})일 · 음력 ${x.lun.leap ? '윤' : ''}${x.lun.m}월 ${x.lun.d}일</li>`).join('\n        ');
  const rowsHtml = days.map((x) => {
    const t = x.terms.length ? x.terms.map((tt) => `<a href="${rel}jeolgi/${tt.y}/${tt.slug}/">${tt.name} ${pad(tt.hh)}:${pad(tt.mm)}</a>`).join(' ') : '';
    const isToday = x.y === today.y && x.m === today.m && x.d === today.d;
    return `<tr${isToday ? ' class="today"' : ''}><td><a href="${rel}day/${iso(y, m, x.d)}/">${x.d}일</a> <span class="term">${WD[x.w].slice(0, 1)}</span></td><td class="dp-han">${x.g.kor}(${x.g.han})</td><td>${x.lun ? (x.lun.leap ? '윤' : '') + x.lun.m + '.' + x.lun.d : ''}</td><td>${x.lun && x.lun.son ? '<span class="son">손없는날</span>' : ''}${t ? ' <span class="term">' + t + '</span>' : ''}</td></tr>`;
  }).join('\n        ');
  const termHtml = terms.length ? terms.map((t) => `<li><b><a href="${rel}jeolgi/${t.y}/${t.slug}/">${t.name}(${t.han})</a></b> — ${t.m}월 ${t.d}일 ${pad(t.hh)}:${pad(t.mm)}${t.kind === '절' ? ` · 이 시각부터 ${MONTH_BRANCH[t.month]}월` : ' · 중기'}</li>`).join('\n        ') : '';

  const body = `
  <article class="guide-article">
    <div class="ga-overline"><a href="${rel}son/" style="color: inherit; text-decoration: none;">월별 손없는날</a> · ${y}년</div>
    <h1 class="ga-title">${y}년 ${m}월 손없는날 —<br>이사·개업·계약 좋은 날</h1>
    <p class="ga-meta">${m}월의 손없는날 ${sons.length}일 · 일진표 · 절기 ${terms.map((t) => t.name).join('·')}</p>
    <p class="ga-lead">${y}년 ${m}월의 손없는날은 <b>${sons.map((x) => x.d + '일(' + WD[x.w].slice(0, 1) + ')').join(', ')}</b>입니다. 음력 끝자리가 9·0인 날입니다. 손(損)이 하늘로 올라가 사람을 해치지 않는다고 전해져, 이사와 개업, 결혼과 계약을 잡는 날로 오래 쓰여 왔습니다.</p>

    <div class="ga-body">
      <h2>${m}월 손없는날</h2>
      <ul class="dp-list">
        ${sonList}
      </ul>
      <p>"모두의 손없는날"이 "나의 길일"과 같지는 않습니다. 내 일지와 충(沖)이 드는 날이면 손없는날이어도 흔들리는 날입니다. <a href="${rel}">내 사주를 넣으면</a> 손없는날 중 나에게도 트이는 날만 골라 드립니다.</p>

      <h2>${m}월 일진표</h2>
      <table class="dp-table">
        <tr><th>날짜</th><th>일진</th><th>음력</th><th>비고</th></tr>
        ${rowsHtml}
      </table>

      ${terms.length ? `<h2>${m}월에 드는 절기</h2>
      <ul class="dp-list">
        ${termHtml}
      </ul>
      <p>절(節)이 드는 시각부터 사주의 월주가 바뀝니다. 그 시각 앞뒤 두 시간 안에 태어났다면 <a href="${rel}manse/">절기 시각까지 계산하는 만세력</a>으로 월주를 확인하세요.</p>` : ''}

      <p class="callout">${pv.y >= Y0 ? `← <a href="${rel}son/${pv.y}-${pad(pv.m)}/">${pv.y}년 ${pv.m}월</a> · ` : ''}${nx.y <= Y1 ? `<a href="${rel}son/${nx.y}-${pad(nx.m)}/">${nx.y}년 ${nx.m}월</a> → · ` : ''}<a href="${rel}jeolgi/${y}/">${y}년 절기 전체</a> · <a href="${rel}lunar/">음력 기념일 변환</a></p>
    </div>

    ${coupangBox('son')}<div class="ga-cta">
      <a class="btn-primary" href="${rel}"><span class="seal-dot" aria-hidden="true"></span><span>내 사주 기준 이 달의 길일 찾기</span></a>
      <p class="form-microcopy" style="margin-top: 10px;">운세 캘린더가 손없는날과 나만의 길일이 겹치는 날을 표시해 줍니다. 캘린더 앱으로 내보낼 수도 있습니다.</p>
    </div>
  </article>`;

  const url = sonUrl(y, m);
  write(url.slice(1), shell({
    rel, title, desc, canonical: SITE + url, nav: NAV(rel), extraHead: STYLE, ogTitle: `${y}년 ${m}월 손없는날`,
    jsonld: [breadcrumb([{ name: '사주첩', url: SITE + '/' }, { name: '월별 손없는날', url: SITE + '/son/' }, { name: `${y}년 ${m}월`, url: SITE + url }]),
      { '@context': 'https://schema.org', '@type': 'Article', headline: title, description: desc, datePublished: iso(y, m, 1), inLanguage: 'ko', author: { '@type': 'Organization', name: '사주첩' }, publisher: { '@type': 'Organization', name: '사주첩' }, mainEntityOfPage: SITE + url }],
    body
  }));
  addUrl(url);
}

/* ---------- 절기 페이지의 경계 계산 (2026-11-02) ----------
 * 페이지마다 엔진으로 직접 뽑는 값: 그 시각 한 시간 앞·뒤 출생의 년주·월주, 절이 여는 달의 범위(다음 절까지), 중기가 든 달의 며칠째인지,
 * 발표 시각을 쓴 해에는 엔진 계산값과 몇 분 다른지. 틀 문장이 아니라 수치가 절기마다 달라 48장이 서로 다른 내용을 갖는다. */
const MODIFIED_TERM = '2026-11-02';   /* 절기 48장 — 경계 출생 예시·달의 범위·계산값 비교 절을 더함. 날짜별 일진·손없는날 페이지는 건드리지 않음 */
const gjOf = (p) => { const g = M.ganjiName(p.stem, p.branch); return `${g.kor}(${g.han})`; };
const iga = (name) => ((name.charCodeAt(name.length - 1) - 0xAC00) % 28 ? '이' : '가');
/* 간지 이름 뒤 (으)로 — 받침이 없거나 ㄹ이면 '로' (병오로·정미로·신축으로) */
const gjRo = (p) => { const g = M.ganjiName(p.stem, p.branch); const fin = (g.kor.charCodeAt(g.kor.length - 1) - 0xAC00) % 28; return `${g.kor}(${g.han})${fin === 0 || fin === 8 ? '로' : '으로'}`; };
/* y-m-d 0시부터 totalMin 분 뒤(음수·1440 이상이면 날짜를 넘김)에 태어난 명식 — 절기 판정은 표준시 그대로이므로 진태양시 보정은 끈다 */
function bornAt(y, m, d, totalMin) {
  const dn = I.daysFromCivil(y, m, d) + Math.floor(totalMin / 1440), mm = ((totalMin % 1440) + 1440) % 1440, c = I.civilFromDays(dn);
  return { c, hh: Math.floor(mm / 60), mm: mm % 60, r: M.compute({ year: c.y, month: c.m, day: c.d, hour: Math.floor(mm / 60), minute: mm % 60, gender: 'M', applySolarTime: false }) };
}
function termEdgeHtml(y, t, rel) {
  const jies = yearTerms(y - 1).concat(yearTerms(y), yearTerms(y + 1)).filter((x) => x.kind === '절').sort((a, b) => a.jd - b.jd);
  const nextJie = jies.find((x) => x.jd > t.jd + 1e-6);
  const prevJie = jies.filter((x) => x.jd <= t.jd + 1e-6).pop();
  const when = (x) => `${x.m}월 ${x.d}일 ${pad(x.hh)}:${pad(x.mm)}`;
  const span = (a, b) => { const days = Math.floor(b.jd - a.jd), hours = Math.round((b.jd - a.jd - days) * 24); return hours ? `${days}일 ${hours}시간` : `${days}일`; };
  const base = t.hh * 60 + t.mm;
  const before = bornAt(t.y, t.m, t.d, base - 60), after = bornAt(t.y, t.m, t.d, base + 60);
  const clock = (b) => `${b.c.m}월 ${b.c.d}일 ${pad(b.hh)}:${pad(b.mm)}`;
  const parts = [];
  if (t.kind === '절') {
    const sameYear = before.r.pillars.year.stem === after.r.pillars.year.stem && before.r.pillars.year.branch === after.r.pillars.year.branch;
    parts.push(`<p>경계가 분 단위라 같은 날이라도 결과가 갈립니다. ${clock(before)}에 태어나면 ${sameYear ? '' : `년주 ${gjOf(before.r.pillars.year)}·`}월주 <b class="dp-han">${gjOf(before.r.pillars.month)}</b>이고, 한 시간 뒤인 ${clock(after)}에 태어나면 ${sameYear ? '' : `년주 ${gjOf(after.r.pillars.year)}·`}월주 <b class="dp-han">${gjOf(after.r.pillars.month)}</b>입니다.${sameYear ? ' 년주는 두 경우 모두 ' + gjRo(after.r.pillars.year) + ' 같습니다.' : ' 입춘은 년주까지 함께 바뀌는 유일한 절이라 띠도 이 시각을 기준으로 갈립니다.'} 이 판정에는 진태양시 보정을 적용하지 않고 시계 시각(한국 표준시)을 그대로 씁니다.</p>`);
    if (nextJie) parts.push(`<p>${t.name}${iga(t.name)} 여는 <b class="dp-han">${MONTH_BRANCH[t.month]}</b>월(월주 ${gjOf(after.r.pillars.month)})은 ${when(t)}부터 다음 절인 ${nextJie.name} ${when(nextJie)} 직전까지 ${span(t, nextJie)} 동안 이어집니다. 이 사이에 태어난 사람은 시각과 관계없이 모두 같은 월주를 갖습니다.</p>`);
  } else {
    const dayN = Math.floor(t.jd - prevJie.jd) + 1;
    parts.push(`<p>${t.name}${iga(t.name) === '이' ? '은' : '는'} ${prevJie.name}(${when(prevJie)})이 연 <b class="dp-han">${MONTH_BRANCH[prevJie.month]}</b>월의 ${dayN}일째에 듭니다. 이 달은 ${nextJie ? `${nextJie.name} ${when(nextJie)} 직전까지 ${span(prevJie, nextJie)} 동안` : '다음 절까지'} 이어지고, 그 사이 태어난 사람의 월주는 모두 <b class="dp-han">${gjOf(after.r.pillars.month)}</b>입니다. 그래서 ${t.name} 당일 ${pad(before.hh)}:${pad(before.mm)}에 태어나도 ${pad(after.hh)}:${pad(after.mm)}에 태어나도 월주는 같고, 년주도 ${gjRo(after.r.pillars.year)} 같습니다.</p>`);
    parts.push(`<p>중기는 기둥을 바꾸지 않지만 황경 ${t.i * 15}°라는 위치 자체는 쓸모가 있습니다. 대운이 몇 살에 시작하는지 셀 때 출생 시각에서 앞뒤 절까지의 날수를 쓰는데, ${t.name} 무렵 출생이면 ${prevJie.name}까지 ${dayN - 1}일, ${nextJie ? `${nextJie.name}까지 ${Math.floor(nextJie.jd - t.jd)}일` : ''}이 그 기준이 됩니다(날수 ÷ 3이 대운수).</p>`);
  }
  if (t.published) {
    const approx = midnightJd(y, t.approx[0], t.approx[1]);
    const jd = I.findTermJd(t.i * 15, approx - 6, approx + 6);
    const tk = jd - I.JDN_EPOCH + 0.5 + 9 / 24, dn = Math.floor(tk), cv = I.civilFromDays(dn);
    let hh = Math.floor((tk - dn) * 24), mm = Math.round(((tk - dn) * 24 - hh) * 60); if (mm === 60) { hh += 1; mm = 0; }
    const diff = Math.round((t.jd - jd) * 1440);
    parts.push(`<p>이 페이지의 ${pad(t.hh)}:${pad(t.mm)}은 한국천문연구원 발표 시각입니다. 사주첩 엔진이 태양 황경으로 직접 계산하면 ${cv.m}월 ${cv.d}일 ${pad(hh)}:${pad(mm)}이라 발표값보다 ${diff === 0 ? '차이가 없고' : `${Math.abs(diff)}분 ${diff > 0 ? '이르고' : '늦고'}`}, 계산기에서도 발표값을 우선 씁니다. 공식과 출처는 <a href="${rel}about/method/">계산 방법</a>에 있습니다.</p>`);
  } else {
    parts.push(`<p>이 시각은 한국천문연구원 발표값이 아직 없어 사주첩 엔진이 태양 황경으로 직접 계산한 값입니다. 발표값보다 몇 분 이를 수 있으니 경계에 가까운 출생은 발표 뒤 다시 확인해 주세요(<a href="${rel}about/method/">계산 방법</a>).</p>`);
  }
  return parts.join('\n      ');
}

/* ---------- 절기 페이지 ---------- */
function buildTerm(y, t, list) {
  const rel = '../../../';
  const k = list.indexOf(t);
  const pv = k > 0 ? list[k - 1] : null, nx = k < list.length - 1 ? list[k + 1] : null;
  const dayI = M.ganjiName(M.dayPillarOf(t.y, t.m, t.d).stem, M.dayPillarOf(t.y, t.m, t.d).branch);
  const lore = TERM_LORE[t.slug];
  if (!lore) throw new Error('절기 풍습 자료 없음: ' + t.slug);
  const wdShort = WD[weekday(t.y, t.m, t.d)].slice(0, 1);
  const eun = (t.name.charCodeAt(t.name.length - 1) - 0xAC00) % 28 ? '은' : '는';   /* 입춘은 · 한로는 */
  const title = `${y}년 ${t.name}${eun} ${t.m}월 ${t.d}일(${wdShort}) — 뜻·시각·풍습·먹는 음식`;
  const desc = `${y}년 ${t.name}(${t.han})${eun} ${t.m}월 ${t.d}일 ${WD[weekday(t.y, t.m, t.d)]} ${pad(t.hh)}:${pad(t.mm)}에 듭니다. ${t.desc} 이 무렵 풍습과 먹는 음식(${lore.food.replace(/\.$/, '')}), 속담, 사주에서 ${t.name} 절기가 하는 일까지 쉬운 말로.`;
  /* '무슨 뜻'·'무엇을 먹나요'는 본문 첫 문단·풍습·음식 절을 그대로 되풀이해 뺐다 (2026-10-24 감사: 틀 반복 문장) */
  const faq = [
    [`${y}년 ${t.name}${eun} 언제인가요?`, `${y}년 ${t.m}월 ${t.d}일 ${WD[weekday(t.y, t.m, t.d)]}이고, 정확한 시각은 ${pad(t.hh)}:${pad(t.mm)}(한국 시간)입니다. 절기는 태양의 위치(황경 ${t.i * 15}°)로 정해져서 해마다 하루쯤 앞뒤로 움직입니다.`],
    [`${t.name}${eun} 사주에서 어떤 날인가요?`, t.kind === '절' ? `열두 절(節) 중 하나예요. 사주에서 달은 1일이 아니라 절이 드는 시각에 바뀌어서, ${y}년 ${t.m}월 ${t.d}일 ${pad(t.hh)}:${pad(t.mm)}부터 월주가 ${MONTH_BRANCH[t.month]}월로 넘어가요.${t.slug === 'ipchun' ? ' 입춘은 년주와 띠까지 바뀌는 사주의 새해예요.' : ''}` : `열두 중기(中氣) 중 하나예요. 계절의 한가운데를 알리는 절기로, 중기에는 사주의 기둥이 바뀌지 않아요.`]
  ];
  const roleHtml = t.kind === '절'
    ? `<p>${t.name} 절기는 열두 절(節) 중 하나입니다. 사주에서 달은 1일이 아니라 절이 드는 <b>시각</b>에 바뀌므로, ${y}년 ${t.m}월 ${t.d}일 ${pad(t.hh)}:${pad(t.mm)}을 기점으로 월주(月柱)의 지지가 <b class="dp-han">${MONTH_BRANCH[t.month]}</b>로 넘어갑니다.${t.slug === 'ipchun' ? ' 입춘은 특별히 <b>년주(年柱)까지 바뀌는 사주의 새해</b>입니다. 띠도 이 시각을 기준으로 바뀝니다.' : ''}</p>
      <p>이 시각 앞뒤로 두 시간 안에 태어났다면 월주가 경계에 걸립니다. 출생 시각이 확실하면 <a href="${rel}manse/">절기 시각까지 계산하는 만세력</a>으로 확인하세요.</p>`
    : `<p>${t.name} 절기는 열두 중기(中氣) 중 하나로, 계절의 한가운데를 알리는 절기입니다. 중기에는 사주의 기둥이 바뀌지 않습니다. 월주는 절(節)이 드는 시각에 바뀝니다.</p>`;

  const body = `
  <article class="guide-article">
    <div class="ga-overline"><a href="${rel}jeolgi/" style="color: inherit; text-decoration: none;">절기</a> · <a href="${rel}jeolgi/${y}/" style="color: inherit; text-decoration: none;">${y}년</a></div>
    <h1 class="ga-title">${y}년 ${t.name}(${t.han})${eun} ${t.m}월 ${t.d}일 —<br>${pad(t.hh)}:${pad(t.mm)}, 뜻과 풍습</h1>
    <p class="ga-meta">${WD[weekday(t.y, t.m, t.d)]} · 황경 ${t.i * 15}° · ${t.kind === '절' ? '절(節), 월주가 바뀌는 절기' : '중기(中氣)'} · 그날의 일진 <a href="${rel}day/${iso(t.y, t.m, t.d)}/">${dayI.kor}(${dayI.han})일</a></p>
    <p class="ga-lead">${t.desc}</p>

    <div class="ga-body">
      <h2>${t.name} 절기가 사주에서 하는 일</h2>
      ${roleHtml}

      <h2>${t.kind === '절' ? `${t.name} 시각 앞뒤에 태어났다면` : `${t.name}${iga(t.name) === '이' ? '은' : '는'} 사주의 어느 달에 드나`}</h2>
      ${termEdgeHtml(y, t, rel)}

      <h2>이 절기의 결</h2>
      <p>${t.tip}</p>

      <h2>${t.name} 무렵의 자연과 농사</h2>
      <p>${esc(lore.nature)}</p>
      <h2>${t.name}의 풍습</h2>
      <p>${esc(lore.custom)}</p>
      <h2>${t.name}에 먹는 음식</h2>
      <p>${esc(lore.food)}</p>
      <h2>${t.name} 속담</h2>
      <ul>
        ${lore.saying.map((x) => `<li>${esc(x)}</li>`).join('\n        ')}
      </ul>

      <h2>자주 묻는 질문</h2>
      ${faq.map(([q, a]) => `<h3>${esc(q)}</h3>\n      <p>${esc(a)}</p>`).join('\n      ')}

      <p class="callout">${pv ? `← <a href="${rel}jeolgi/${pv.y}/${pv.slug}/">${pv.name} ${pv.m}/${pv.d}</a>` : ''}${pv && nx ? ' · ' : ''}${nx ? `<a href="${rel}jeolgi/${nx.y}/${nx.slug}/">${nx.name} ${nx.m}/${nx.d}</a> →` : ''} · <a href="${rel}jeolgi/${y}/">${y}년 절기 전체</a> · <a href="${rel}guide/jeolgi.html">절기력이란</a></p>
    </div>

    <div class="ga-cta">
      <a class="btn-primary" href="${rel}"><span class="seal-dot" aria-hidden="true"></span><span>절기 시각 기준으로 내 사주 세우기</span></a>
    </div>
  </article>`;

  const url = termUrl(y, t.slug);
  write(url.slice(1), shell({
    rel, title, desc, canonical: SITE + url, nav: NAV(rel), extraHead: STYLE, ogTitle: `${y}년 ${t.name}${eun} ${t.m}월 ${t.d}일 ${pad(t.hh)}:${pad(t.mm)} — 뜻·풍습·음식`,
    jsonld: [breadcrumb([{ name: '사주첩', url: SITE + '/' }, { name: '절기', url: SITE + '/jeolgi/' }, { name: `${y}년`, url: SITE + `/jeolgi/${y}/` }, { name: t.name, url: SITE + url }]),
      { '@context': 'https://schema.org', '@type': 'Article', headline: title, description: desc, datePublished: iso(t.y, t.m, t.d), dateModified: MODIFIED_TERM >= iso(t.y, t.m, t.d) ? MODIFIED_TERM : undefined /* 아직 오지 않은 절기는 발행일(그 날)이 수정일보다 뒤라 수정일을 적지 않는다 */, inLanguage: 'ko', author: { '@type': 'Organization', name: '사주첩' }, publisher: { '@type': 'Organization', name: '사주첩' }, mainEntityOfPage: SITE + url },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
    body
  }));
  addUrl(url, MODIFIED_TERM);
}

function buildTermYear(y, list) {
  const rel = '../../';
  const rows = list.map((t) => `<tr><td><b><a href="${rel}jeolgi/${y}/${t.slug}/">${t.name}</a></b> <span class="dp-han term">${t.han}</span></td><td><a href="${rel}day/${iso(t.y, t.m, t.d)}/">${t.m}월 ${t.d}일</a> ${WD[weekday(t.y, t.m, t.d)].slice(0, 1)}</td><td>${pad(t.hh)}:${pad(t.mm)}</td><td>${t.kind === '절' ? '<span class="son">절</span> → ' + MONTH_BRANCH[t.month] + '월' : '중기'}</td></tr>`).join('\n        ');
  const ipchun = list.find((t) => t.slug === 'ipchun');
  const title = `${y}년 24절기 날짜와 시각 — 입춘 ${ipchun.m}월 ${ipchun.d}일 ${pad(ipchun.hh)}:${pad(ipchun.mm)}`;
  const desc = `${y}년 24절기의 정확한 날짜와 시각(한국 시간). 입춘 ${ipchun.m}월 ${ipchun.d}일 ${pad(ipchun.hh)}:${pad(ipchun.mm)}부터 동지까지, 사주의 월주가 바뀌는 열두 절과 열두 중기를 담았습니다.`;
  const body = `
  <article class="guide-article">
    <div class="ga-overline"><a href="${rel}jeolgi/" style="color: inherit; text-decoration: none;">절기</a></div>
    <h1 class="ga-title">${y}년 24절기 —<br>날짜와 시각</h1>
    <p class="ga-meta">한국 시간(KST) 기준 · ${termSource(list)} · 사주의 새해는 입춘 ${ipchun.m}월 ${ipchun.d}일 ${pad(ipchun.hh)}:${pad(ipchun.mm)}</p>
    <p class="ga-lead">사주는 달력의 달이 아니라 절기로 달을 셉니다. 아래 절(節)이 드는 시각마다 월주가 바뀌고, 입춘에는 년주까지 바뀝니다.</p>
    <div class="ga-body">
      <table class="dp-table">
        <tr><th>절기</th><th>날짜</th><th>시각</th><th>구분</th></tr>
        ${rows}
      </table>
      <p class="callout">${y - 1 >= Y0 ? `<a href="${rel}jeolgi/${y - 1}/">${y - 1}년</a> · ` : ''}${y + 1 <= Y1 ? `<a href="${rel}jeolgi/${y + 1}/">${y + 1}년</a> · ` : ''}<a href="${rel}guide/jeolgi.html">절기력이란</a> · <a href="${rel}manse/">만세력</a>${PUBLISHED[y] ? ` · <a href="${rel}en/solar-terms/${y}/" hreflang="en">English</a>` : ''}</p>
    </div>
    <div class="ga-cta">
      <a class="btn-primary" href="${rel}"><span class="seal-dot" aria-hidden="true"></span><span>절기 시각 기준으로 내 사주 세우기</span></a>
    </div>
  </article>`;
  const url = `/jeolgi/${y}/`;
  write(url.slice(1), shell({ rel, title, desc, canonical: SITE + url, nav: NAV(rel), ogTitle: `${y}년 24절기 시각`,
    extraHead: STYLE + (PUBLISHED[y] ? `\n  <link rel="alternate" hreflang="ko" href="${SITE}${url}">\n  <link rel="alternate" hreflang="en" href="${SITE}/en/solar-terms/${y}/">` : ''),
    jsonld: breadcrumb([{ name: '사주첩', url: SITE + '/' }, { name: '절기', url: SITE + '/jeolgi/' }, { name: `${y}년`, url: SITE + url }]), body }));
  addUrl(url, iso(today.y, today.m, today.d));
}

/* ---------- 인덱스 페이지 ---------- */
function monthGrid(y, m, days, rel) {
  const first = weekday(y, m, 1);
  let cells = ['일', '월', '화', '수', '목', '금', '토'].map((w) => `<span class="wd">${w}</span>`).join('');
  for (let i = 0; i < first; i++) cells += '<span style="border: none; background: transparent;"></span>';
  cells += days.map((x) => {
    const isToday = x.y === today.y && x.m === today.m && x.d === today.d;
    return `<a href="${rel}day/${iso(y, m, x.d)}/" class="${isToday ? 'today' : ''}${x.lun && x.lun.son ? ' son' : ''}">${x.d}<small>${x.g.kor}</small></a>`;
  }).join('');
  return `<h2>${y}년 ${m}월 <a href="${rel}son/${y}-${pad(m)}/" style="font-size: 13px; font-weight: 400; margin-left: 8px;">손없는날 →</a></h2><div class="dp-grid">${cells}</div>`;
}

function buildDayIndex(byMonth) {
  const rel = '../';
  const keys = Object.keys(byMonth).sort();
  const cur = `${today.y}-${pad(today.m)}`;
  const at = Math.max(0, keys.indexOf(cur));
  const show = keys.slice(at, at + 3);
  const grids = show.map((k) => { const [y, m] = k.split('-').map(Number); return monthGrid(y, m, byMonth[k], rel); }).join('\n');
  const todayInfo = byMonth[cur] ? byMonth[cur].find((x) => x.d === today.d) : null;
  const title = '날짜별 일진 — 오늘의 일진과 60갑자 달력';
  const desc = `오늘 ${today.m}월 ${today.d}일의 일진은 ${todayInfo ? todayInfo.g.kor + '(' + todayInfo.g.han + ')일' : ''}. 날짜를 누르면 그날의 일진과 음력, 손없는날, 일간별 흐름이 열립니다.`;
  const body = `
  <article class="guide-article">
    <div class="ga-overline">날짜별 일진</div>
    <h1 class="ga-title">오늘의 일진 —<br><span class="dp-han">${todayInfo ? todayInfo.g.kor + '(' + todayInfo.g.han + ')일' : ''}</span></h1>
    <p class="ga-meta">${today.y}년 ${today.m}월 ${today.d}일 ${todayInfo ? WD[todayInfo.w] : ''} · 손없는날은 붉게 표시</p>
    <p class="ga-lead">날마다 두 글자의 기운이 바뀝니다. 날짜를 누르면 그날의 일진과 음력, 손없는날, 열 가지 일간별 흐름이 열립니다.${todayInfo ? ` <a href="${rel}day/${iso(today.y, today.m, today.d)}/">오늘 일진 자세히 보기 →</a>` : ''}</p>
    <div class="ga-body">
      ${grids}
      <p class="callout"><a href="${rel}son/">월별 손없는날</a> · <a href="${rel}jeolgi/${today.y}/">${today.y}년 절기</a> · <a href="${rel}manse/">만세력 달력</a></p>
    </div>
    <div class="ga-cta">
      <a class="btn-primary" href="${rel}"><span class="seal-dot" aria-hidden="true"></span><span>내 사주로 오늘 점수 보기</span></a>
    </div>
  </article>`;
  write('day', shell({ rel, title, desc, canonical: SITE + '/day/', nav: NAV(rel), extraHead: STYLE + `\n  <link rel="alternate" hreflang="ko" href="${SITE}/day/">\n  <link rel="alternate" hreflang="en" href="${SITE}/en/day/">`, jsonld: breadcrumb([{ name: '사주첩', url: SITE + '/' }, { name: '날짜별 일진', url: SITE + '/day/' }]), body }));
  addUrl('/day/', iso(today.y, today.m, today.d));
}

function buildSonIndex(byMonth) {
  const rel = '../';
  const YF = today.m >= 11 ? Y1 : Y0;   /* 11월부터는 다음 해를 찾는 사람이 많다 */
  const line = (k) => `<li><b><a href="${rel}son/${k}/">${k.slice(0, 4)}년 ${+k.slice(5)}월</a></b> — ${byMonth[k].filter((x) => x.lun && x.lun.son).map((x) => x.d + '일').join(', ')}</li>`;
  const list = (y) => `<ul class="dp-list">\n        ${Object.keys(byMonth).sort().filter((k) => k.startsWith(y + '-')).map(line).join('\n        ')}\n      </ul>`;
  /* 첫 화면 답 (2026-12-26) — 이달부터 석 달, 요일까지. 지난 날은 아래 스크립트가 흐리게 하고 다음 날을 맨 위에 적는다 */
  const keys = Object.keys(byMonth).sort(), at = keys.indexOf(`${today.y}-${pad(today.m)}`);
  const near = keys.slice(at, at + 3).map((k) => `<div class="sn-m"><a href="${rel}son/${k}/">${k.startsWith(today.y + '-') ? '' : k.slice(0, 4) + '년 '}${+k.slice(5)}월</a><p>${byMonth[k].filter((x) => x.lun && x.lun.son).map((x) => `<span data-d="${iso(x.y, x.m, x.d)}"${x.w % 6 ? '' : ' class="we"'}><b>${x.d}</b>${WD[x.w][0]}</span>`).join('')}</p></div>`).join('\n      ');
  const nx = keys.slice(at, at + 2).flatMap((k) => byMonth[k]).find((x) => x.lun && x.lun.son && iso(x.y, x.m, x.d) >= iso(today.y, today.m, today.d));
  const title = `${YF}년 손없는날 — 이사·개업 좋은 날 월별 달력`;
  const desc = `${YF}년 손없는날을 1월부터 12월까지 요일과 함께. 다음 손없는날이 며칠인지 바로 보이고, 음력 끝자리 9·0일을 양력으로 계산했어요. 각 달의 일진표와 절기도 함께 봅니다.`;
  const css = `<style>
    .sn-next { margin: 14px 0 10px; padding: 14px 18px; background: var(--seal); color: #F6F1E8; border-radius: 14px; }
    .sn-next small { display: block; font-size: 13px; color: #FBE3C4; }
    .sn-next b { font-family: var(--serif); font-size: 24px; line-height: 1.4; }
    .sn-next span { margin-left: 8px; font-size: 14.5px; }
    .sn-m { display: flex; align-items: center; gap: 10px; padding: 9px 0; border-bottom: 1px solid var(--line); }
    .sn-m > a { flex: 0 0 62px; padding: 10px 0; font-weight: 700; font-size: 15.5px; line-height: 1.35; color: var(--seal); text-decoration: none; word-break: keep-all; }
    .sn-m p { flex: 1; display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; margin: 0; }
    .sn-m span { padding: 5px 0; text-align: center; font-size: 12px; line-height: 1.35; color: var(--muted); background: #FFFDF9; border: 1px solid var(--line-soft); border-radius: 9px; }
    .sn-m span b { display: block; font-size: 17px; color: var(--ink); }
    .sn-m .we, .sn-m .we b { color: var(--seal); }
    .sn-m .past { opacity: .38; }
    .sn-key { margin: 8px 0 18px; font-size: 13px; color: var(--muted); word-break: keep-all; }
    .sn-old summary { padding: 12px 0; cursor: pointer; font-weight: 700; }
    .sn-go { display: flex; align-items: center; justify-content: center; min-height: 48px; margin: 0 0 6px; border: 1px solid var(--line); border-radius: 12px; background: #fff; color: var(--ink); font-size: 15px; font-weight: 700; text-decoration: none; }
  </style>`;
  const body = `
  <article class="guide-article">
    <div class="ga-overline">손없는날</div>
    <h1 class="ga-title">${YF}년 손없는날</h1>
    ${nx ? `<div class="sn-next" id="sn-next"><small>다음 손없는날</small><b>${nx.m}월 ${nx.d}일 ${WD[nx.w]}</b><span></span></div>` : ''}
    <div id="sn-near">
      ${near}
    </div>
    <p class="sn-key">붉은 숫자는 주말이에요. 달 이름을 누르면 그달의 일진과 절기까지 나와요.</p>
    <a class="sn-go" href="${rel}taegil/">내 띠와 부딪히는 날 빼고 고르기 →</a>
    <script>
(function () {
  var n = new Date(), p = function (x) { return (x < 10 ? '0' : '') + x; }, t = n.getFullYear() + '-' + p(n.getMonth() + 1) + '-' + p(n.getDate()), next = null;
  document.querySelectorAll('#sn-near [data-d]').forEach(function (e) { var d = e.getAttribute('data-d'); if (d < t) e.classList.add('past'); else if (!next) next = d; });
  var box = document.getElementById('sn-next'); if (!box || !next) return;
  var a = next.split('-'), left = Math.round((Date.UTC(+a[0], a[1] - 1, +a[2]) - Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5);
  box.querySelector('b').textContent = +a[1] + '월 ' + +a[2] + '일 ' + '일월화수목금토'[new Date(+a[0], a[1] - 1, +a[2]).getDay()] + '요일';
  box.querySelector('span').textContent = left === 0 ? '바로 오늘이에요' : left === 1 ? '내일이에요' : left + '일 남았어요';
})();
    </script>
    <div class="ga-body">
      <h2>${YF}년 달마다 손없는날</h2>
      ${list(YF)}
      <details class="sn-old"><summary>${YF === Y0 ? Y1 : Y0}년 손없는날 보기</summary>
      ${list(YF === Y0 ? Y1 : Y0)}
      </details>
      <h2>손없는날이란</h2>
      <p>음력 날짜가 9와 0으로 끝나는 날이에요. 사람을 따라다니며 방해하던 손(損)이 이날은 하늘로 올라가 쉰다고 해서, 이사나 개업 날로 오래 골라 왔어요. 이삿짐센터는 이날 예약이 먼저 차요.</p>
      <p class="callout"><a href="${rel}guide/son-eomneun-nal.html">손없는날 계산법</a> · <a href="${rel}day/">날짜별 일진</a> · <a href="${rel}jeolgi/${YF}/">${YF}년 절기</a> · <a href="${rel}lunar/">음력 기념일 변환</a></p>
    </div>
    ${coupangBox('son')}<div class="ga-cta">
      <a class="btn-primary" href="${rel}taegil/"><span class="seal-dot" aria-hidden="true"></span><span>내 띠까지 넣어 날짜 고르기</span></a>
    </div>
  </article>`;
  write('son', shell({ rel, noMid: true, title, desc, canonical: SITE + '/son/', nav: NAV(rel), extraHead: STYLE + css, jsonld: breadcrumb([{ name: '사주첩', url: SITE + '/' }, { name: '월별 손없는날', url: SITE + '/son/' }]), body }));
  addUrl('/son/', iso(today.y, today.m, today.d));
}

function buildTermIndex() {
  const rel = '../';
  const years = [Y0, Y1].map((y) => {
    const ip = yearTerms(y).find((t) => t.slug === 'ipchun');
    return `<li><b><a href="${rel}jeolgi/${y}/">${y}년 24절기</a></b> — 입춘 ${ip.m}월 ${ip.d}일 ${pad(ip.hh)}:${pad(ip.mm)}</li>`;
  }).join('\n        ');
  const title = '24절기 날짜와 시각 — 절기 뜻·순서·풍습, 사주의 달이 바뀌는 순간';
  const desc = `${Y0}년·${Y1}년 24절기의 정확한 시각(KST)과 스물네 절기의 뜻·순서·대략 날짜를 한 표로. 입춘·경칩·청명 등 열두 절이 드는 시각마다 사주의 월주가 바뀌고, 절기마다 풍습과 먹는 음식이 이어집니다.`;
  const ORDER24 = ['소한', '대한', '입춘', '우수', '경칩', '춘분', '청명', '곡우', '입하', '소만', '망종', '하지', '소서', '대서', '입추', '처서', '백로', '추분', '한로', '상강', '입동', '소설', '대설', '동지'];
  const cur = yearTerms(Y0);
  /* 다음 절기 카드와 철마다 여섯 칸 (2026-12-26). 카드는 방문한 날 기준으로 브라우저가 다시 고른다 */
  const YF = today.m === 12 ? Y1 : Y0, tileTerms = yearTerms(YF), now = `${today.y}-${pad(today.m)}-${pad(today.d)}`;
  const ahead = [Y0, Y1].flatMap((y) => yearTerms(y).map((t) => ({ y, n: t.name, d: `${t.y}-${pad(t.m)}-${pad(t.d)}`, t: `${pad(t.hh)}:${pad(t.mm)}`, u: `${rel}jeolgi/${t.y}/${t.slug}/` }))).filter((t) => t.d >= now).sort((a, b) => (a.d < b.d ? -1 : 1));
  const nx = ahead[0], WDAY = (d) => '일월화수목금토'[new Date(d + 'T00:00:00Z').getUTCDay()];
  const tiles = [['봄', 2, 8, 'sp'], ['여름', 8, 14, 'su'], ['가을', 14, 20, 'fa'], ['겨울', 20, 26, 'wi']].map(([w, a, b, k]) => `<div class="jt jt-${k}"><b>${w}</b><div>${ORDER24.concat(ORDER24.slice(0, 2)).slice(a, b).map((name) => { const t = tileTerms.find((x) => x.name === name); return `<a href="${rel}jeolgi/${t.y}/${t.slug}/">${name}<small>${t.m}월 ${t.d}일</small></a>`; }).join('')}</div></div>`).join('\n      ');
  const termRows = ORDER24.map((name, i) => {
    const t = TERMS.find((x) => x.name === name), c = cur.find((x) => x.slug === t.slug);
    return `<tr><td><b><a href="${rel}jeolgi/${c.y}/${t.slug}/">${t.name}</a></b> <span class="dp-han term">${t.han}</span></td><td>${t.kind === '절' ? '<span class="son">절</span>' : '중기'}</td><td>${t.desc.split(/(?<=[.다요])\s/)[0]}</td></tr>`;
  }).join('\n        ');
  const faq = [
    ['24절기는 어떻게 정해지나요?', '태양이 하늘을 도는 길(황도)을 15도씩 스물네 칸으로 나누고, 태양이 각 칸에 들어서는 순간을 절기로 삼습니다. 그래서 절기는 양력 날짜와 거의 맞고, 해마다 하루쯤만 앞뒤로 움직입니다. 음력과는 관계가 없습니다.'],
    ['절(節)과 중기(中氣)는 무엇이 다른가요?', '스물네 절기를 번갈아 절과 중기로 부릅니다. 입춘·경칩·청명·입하·망종·소서·입추·백로·한로·입동·대설·소한 열두 절은 사주에서 달이 바뀌는 문턱이고, 우수·춘분·곡우 같은 열두 중기는 계절의 한가운데를 알립니다.'],
    ['절기 시각이 왜 중요한가요?', '사주는 달을 1일이 아니라 절이 드는 시각에 바꿉니다. 같은 날이라도 절기 시각 앞에 태어났으면 앞달의 월주, 뒤에 태어났으면 새 달의 월주가 되고, 입춘은 년주와 띠까지 바꿉니다. 그래서 사주첩은 분 단위 시각을 씁니다.'],
    ['절기 시각은 어디서 나온 값인가요?', '한국천문연구원이 발표한 시각(한국 시간)을 쓰고, 아직 발표되지 않은 해는 같은 천문 계산으로 구한 값을 씁니다. 발표값과 계산값은 보통 몇 분 안에서 맞습니다.']
  ];
  const body = `
  <article class="guide-article">
    <div class="ga-overline">절기</div>
    <h1 class="ga-title">24절기</h1>
    <a class="jt-next" id="jt-next" href="${nx.u}"><small>다음 절기</small><b>${nx.n}</b><span>${+nx.d.slice(5, 7)}월 ${+nx.d.slice(8)}일 ${WDAY(nx.d)}요일 ${nx.t}</span></a>
    <script type="application/json" id="jt-data">${JSON.stringify(ahead.map((t) => [t.n, t.d, t.t, t.u]))}</script>
    <script>
(function () {
  var L = JSON.parse(document.getElementById('jt-data').textContent), n = new Date(), p = function (x) { return (x < 10 ? '0' : '') + x; }, t = n.getFullYear() + '-' + p(n.getMonth() + 1) + '-' + p(n.getDate());
  var x = L.filter(function (a) { return a[1] >= t; })[0], box = document.getElementById('jt-next'); if (!x) return;
  var d = x[1].split('-'), left = Math.round((Date.UTC(+d[0], d[1] - 1, +d[2]) - Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5);
  box.href = x[3]; box.querySelector('b').textContent = x[0];
  box.querySelector('small').textContent = left === 0 ? '오늘은' : '다음 절기 · ' + (left === 1 ? '내일' : left + '일 뒤');
  box.querySelector('span').textContent = +d[1] + '월 ' + +d[2] + '일 ' + '일월화수목금토'[new Date(+d[0], d[1] - 1, +d[2]).getDay()] + '요일 ' + x[2];
})();
    </script>
    <div class="ga-body">
      <h2>${YF}년 절기 날짜</h2>
      ${tiles}
      <p class="jt-key">이름을 누르면 드는 시각과 뜻, 먹는 음식이 나와요.</p>
      <ul class="dp-list">
        ${years}
      </ul>
      <h2>스물네 절기의 뜻</h2>
      <p>사주는 열두 절(節)이 드는 시각에 달이 바뀌고, 입춘에는 해까지 바뀌어요. 날짜와 시각은 ${termSource(yearTerms(Y0).concat(yearTerms(Y1)))}, 한국 시간입니다.</p>
      <div class="tw"><table class="dp-table">
        <tr><th>절기</th><th>구분</th><th>뜻</th></tr>
        ${termRows}
      </table></div>
      <h2>자주 묻는 질문</h2>
      ${faq.map(([q, a]) => `<h3>${q}</h3>\n      <p>${a}</p>`).join('\n      ')}
      <p class="callout"><a href="${rel}guide/jeolgi.html">절기력이란 — 서재</a> · <a href="${rel}day/">날짜별 일진</a> · <a href="${rel}manse/">만세력</a></p>
    </div>
    <div class="ga-cta">
      <a class="btn-primary" href="${rel}"><span class="seal-dot" aria-hidden="true"></span><span>절기 시각 기준으로 내 사주 세우기</span></a>
    </div>
  </article>`;
  write('jeolgi', shell({ rel, title, desc, canonical: SITE + '/jeolgi/', nav: NAV(rel), extraHead: STYLE + `\n  <link rel="alternate" hreflang="ko" href="${SITE}/jeolgi/">\n  <link rel="alternate" hreflang="en" href="${SITE}/en/solar-terms/">`, jsonld: [breadcrumb([{ name: '사주첩', url: SITE + '/' }, { name: '절기', url: SITE + '/jeolgi/' }]), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }], body }));
  addUrl('/jeolgi/', iso(today.y, today.m, today.d));
}

/* ---------- 실행 ---------- */
const byMonth = {};
let nDays = 0;
for (const y of [Y0, Y1]) {
  for (let m = 1; m <= 12; m++) {
    const days = [];
    for (let d = 1; d <= I.daysInMonth(y, m); d++) {
      const info = dayInfo(y, m, d);
      days.push(info);
      buildDay(info);
      nDays++;
    }
    byMonth[`${y}-${pad(m)}`] = days;
    buildMonth(y, m, days);
  }
  const list = yearTerms(y).slice().sort((a, b) => a.jd - b.jd);
  list.forEach((t) => buildTerm(y, t, list));
  buildTermYear(y, list);
}
buildDayIndex(byMonth);
buildSonIndex(byMonth);
buildTermIndex();

/* 사이트맵 + robots */
const sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
  .concat(urls.map((u) => `  <url><loc>${u.loc}</loc>${u.lastmod ? '<lastmod>' + u.lastmod + '</lastmod>' : ''}</url>`))
  .concat(['</urlset>', '']).join('\n');
fs.writeFileSync(path.join(DOCS, 'sitemap-pages.xml'), sm);
const robotsPath = path.join(DOCS, 'robots.txt');
let robots = fs.readFileSync(robotsPath, 'utf8');
if (!robots.includes('sitemap-pages.xml')) {
  robots = robots.trimEnd() + '\nSitemap: https://sajucheop.com/sitemap-pages.xml\n';
  fs.writeFileSync(robotsPath, robots);
}
console.log(`생성 완료 — 일진 ${nDays}장, 월 ${Object.keys(byMonth).length}장, 절기 ${2 * 24 + 2}장, 인덱스 3장 · sitemap-pages.xml ${urls.length} URL`);
