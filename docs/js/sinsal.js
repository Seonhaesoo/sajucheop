/* 신살 찾기 — /sinsal/ (2026-12-26). 찾는 규칙은 js/shensha.js(첫 화면 결과·영문 명식과 같은 함수), 네 기둥은 js/manseryeok.js 그대로.
 * 넣은 생일은 이 화면에서만 쓴다: 저장하지도, 주소·분석 이벤트에 넣지도 않는다. 이 기기에 이미 저장된 내 사주·명식첩은 읽기만 한다.
 * 별마다의 말(STARS)은 window.Sinsal 로 내보내 첫 화면 결과와 tools/build-sinsal.mjs 가 같은 글을 쓴다. */
(function () {
  'use strict';
  /* of: 100명 중 몇 명에게 있나 — 1960~2020년 생일을 7일 간격·열두 시진으로 37,572번 세운 네 기둥에서 센 비율(반올림).
   * one: 한마디, good·bad: 좋은 면·아쉬운 면, year: 그 글자가 드는 해의 한마디(해마다 돌아오는 별만), guide: 서재 글 */
  var STARS = {
    peach: { ko: '도화살', han: '桃花', c: '桃', of: 39, one: '눈길을 끄는 매력', guide: 'dohwasal', year: '새로운 사람을 만날 일이 늘어나요',
      good: '애써 꾸미지 않아도 사람들이 먼저 말을 걸어요. 보여 주고 말하는 일에서 빛나요.', bad: '관심이 많은 만큼 오해도 잘 생겨요. 싫은 건 일찍, 분명하게 말해 두면 편해요.' },
    hongyeom: { ko: '홍염살', han: '紅艷', c: '艷', of: 34, one: '가까이서 더 느껴지는 매력', year: '마음이 통하는 사람을 만나기 좋아요',
      good: '도화가 여럿의 눈길이라면 홍염은 마주 앉은 한 사람에게 통하는 매력이에요. 감정 표현도 풍부해요.', bad: '좋고 싫은 게 얼굴에 다 드러나고 금방 뜨거워져요. 중요한 대답은 하룻밤 자고 하세요.' },
    horse: { ko: '역마살', han: '驛馬', c: '馬', of: 37, one: '움직일 때 풀리는 사람', guide: 'yeokmasal', year: '이사·이직·여행처럼 움직일 일이 생겨요',
      good: '자리가 바뀔 때 기회가 열려요. 낯선 곳에도 금방 적응하고, 돌아다니는 일에서 힘이 나요.', bad: '한곳에 오래 있으면 답답해져요. 떠나기 전에 하던 일부터 매듭지으면 아쉬움이 없어요.' },
    canopy: { ko: '화개살', han: '華蓋', c: '華', of: 39, one: '혼자 있을 때 깊어지는 재능', guide: 'hwagaesal', year: '넓히기보다 마무리하고 깊어지기 좋아요',
      good: '하나에 빠지면 끝까지 파고들어요. 공부, 예술, 기록하는 일과 잘 맞아요.', bad: '혼자만의 시간이 길어지면 사이가 뜸해져요. 가끔은 먼저 연락해 보세요.' },
    nobleman: { ko: '천을귀인', han: '天乙貴人', c: '貴', of: 68, one: '막힐 때 나타나는 도움', guide: 'cheoneul-gwiin', year: '도움을 청하면 잘 통해요',
      good: '어려울 때 길을 알려 주는 사람이 곁에 있어요. 혼자 끙끙대지 말고 물어보면 풀려요.', bad: '도움에 익숙해지면 고마움을 놓치기 쉬워요. 받은 만큼 인사를 챙기면 귀인이 오래 머물러요.' },
    munchang: { ko: '문창귀인', han: '文昌貴人', c: '文', of: 31, one: '글과 공부의 별', year: '공부·시험·글쓰기에 힘이 실려요',
      good: '배우는 속도가 빠르고 글이나 말로 정리를 잘해요. 시험과 자격증에도 힘이 되는 별로 봐요.', bad: '생각이 많아 시작이 늦어질 때가 있어요. 완벽하지 않아도 먼저 내보이세요.' },
    tiger: { ko: '백호살', han: '白虎', c: '虎', of: 12, one: '급할수록 침착한 집중력', guide: 'baekhosal',
      good: '한번 정하면 끝까지 밀어붙여요. 손끝의 기술이나 긴박한 현장을 다루는 일에서 힘이 나요.', bad: '이름이 무서울 뿐 사고를 뜻하지 않아요. 서두르는 버릇만 줄이면 충분해요.' },
    kui: { ko: '괴강살', han: '魁罡', c: '魁', of: 10, one: '앞장서는 우두머리 기운', guide: 'goegangsal',
      good: '판단이 빠르고 사람들 앞에서 방향을 잘 잡아요. 책임이 클수록 힘이 나요.', bad: '말이 세게 들릴 때가 있어요. 결론 앞에 이유 한마디만 붙여도 달라져요.' },
    blade: { ko: '양인살', han: '羊刃', c: '刃', of: 16, one: '지고는 못 사는 승부욕', guide: 'yanginsal',
      good: '중요한 순간에 물러서지 않고 자기 몫은 스스로 챙겨요. 겨루는 일에서 더 잘해요.', bad: '욱하면 손해 보기 쉬워요. 돈과 말은 한 박자 늦추세요.' },
    wonjin: { ko: '원진살', han: '怨嗔', c: '嗔', of: 40, one: '까닭 없이 서운해지는 사이', guide: 'wonjinsal',
      good: '작은 분위기 변화도 금방 알아채요. 남의 기분을 잘 읽는 섬세함으로 쓸 수 있어요.', bad: '별일 아닌데 서운함이 쌓일 때가 있어요. 그날 짧게 말하고 넘기는 게 좋아요.' },
    voidStar: { ko: '공망', han: '空亡', c: '空', of: 42, one: '비어 있어 가벼운 자리', guide: 'gongmang',
      good: '욕심이 덜해서 얽매이지 않아요. 남들이 안 가는 길도 편하게 가 봐요.', bad: '애쓴 만큼 티가 안 난다고 느낄 수 있어요. 한 일을 기록으로 남겨 두면 든든해요.' }
  };
  var ORDER = ['peach', 'hongyeom', 'horse', 'canopy', 'nobleman', 'munchang', 'tiger', 'kui', 'blade', 'wonjin', 'voidStar'];
  var PIL = { year: { n: '년주', in: '첫인상과 어린 시절' }, month: { n: '월주', in: '일터와 사회생활' }, day: { n: '일주', in: '나 자신과 가까운 사이' }, hour: { n: '시주', in: '나이 든 뒤와 내가 만든 결과물' } };
  var POS = ['year', 'month', 'day', 'hour'];
  window.Sinsal = { STARS: STARS, ORDER: ORDER, PIL: PIL };

  if (typeof document === 'undefined') return;
  var root = document.getElementById('ss'), out = document.getElementById('ss-out');
  var M = window.Manseryeok, S = window.Shensha;
  if (!root || !out || !M || !S) return;
  var f = root.querySelector('form'), E = f.elements, msg = root.querySelector('.g2-msg'), T = S.T;
  var TIMES = [['', '태어난 시간 모름'], ['01:00', '자시 23:30~01:29'], ['02:30', '축시 01:30~03:29'], ['04:30', '인시 03:30~05:29'],
    ['06:30', '묘시 05:30~07:29'], ['08:30', '진시 07:30~09:29'], ['10:30', '사시 09:30~11:29'], ['12:30', '오시 11:30~13:29'],
    ['14:30', '미시 13:30~15:29'], ['16:30', '신시 15:30~17:29'], ['18:30', '유시 17:30~19:29'], ['20:30', '술시 19:30~21:29'],
    ['22:30', '해시 21:30~23:29']];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fill(sel, list, val) { sel.innerHTML = list.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join(''); sel.value = String(val); }
  function range(a, b, suf) { var o = []; for (var i = a; i <= b; i++) o.push([i, i + suf]); return o; }
  function read(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function valid(p) { return !!(p && p.year && p.month && p.day); }
  function setCal(lunar) { f.querySelector('[name=cal][value=' + (lunar ? 'lunar' : 'solar') + ']').checked = true; E.leap.parentNode.hidden = !lunar; }

  var years = []; for (var y = new Date().getFullYear(); y >= 1930; y--) years.push([y, y + '년']);
  fill(E.y, years, 1990); fill(E.m, range(1, 12, '월'), 1); fill(E.d, range(1, 31, '일'), 1); fill(E.t, TIMES, '');

  /* 저장해 둔 사람 — 불러온 사람은 정확한 시각을 그대로 쓴다 */
  var used = null, me = read('sajucheop.profile.v1'), book = read('sajucheop.book.v1');
  if (!valid(me)) me = null;
  function load(p) {
    var lu = p.calMode === 'lunar' && p.lunar;
    setCal(!!lu); E.leap.checked = !!(lu && lu.leap);
    E.y.value = String(lu ? lu.y : p.year); E.m.value = String(lu ? lu.m : p.month); E.d.value = String(lu ? lu.d : p.day);
    E.t.value = p.unknownTime ? '' : TIMES[1 + Math.floor((p.hour * 60 + (p.minute || 0) + 30) / 120) % 12][0];
    used = p;
  }
  if (me) load(me);
  var saved = (Array.isArray(book) ? book : []).filter(valid).slice(0, 10), chips = root.querySelector('.g2-saved');
  chips.innerHTML = saved.length ? '<span>저장한 사람</span>' + saved.map(function (p, i) { return '<button type="button" data-i="' + i + '">' + esc(p.name || (p.self ? '나' : p.year + '.' + p.month + '.' + p.day)) + '</button>'; }).join('') : '';
  chips.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { load(saved[+b.getAttribute('data-i')]); run(true); } });
  f.addEventListener('change', function (e) { used = null; if (e.target.name === 'cal') setCal(e.target.value === 'lunar'); });

  function chart() {
    if (used) return M.compute({ year: used.year, month: used.month, day: used.day, hour: used.unknownTime ? 12 : used.hour, minute: used.unknownTime ? 0 : used.minute || 0, unknownTime: !!used.unknownTime, gender: used.gender || 'F', applySolarTime: used.applySolarTime !== false });
    var Y = +E.y.value, Mo = +E.m.value, D = +E.d.value, t = E.t.value;
    if (f.querySelector('[name=cal]:checked').value === 'lunar') {
      var c = new window.KoreanLunarCalendar();
      if (!c.setLunarDate(Y, Mo, D, E.leap.checked)) throw { say: '그 음력 날짜는 달력에 없어요. 다시 확인해 주세요.' };
      var s = c.getSolarCalendar(); Y = s.year; Mo = s.month; D = s.day;
    } else if (new Date(Y, Mo - 1, D).getDate() !== D) throw { say: Mo + '월에는 ' + D + '일이 없어요. 생일을 확인해 주세요.' };
    return M.compute({ year: Y, month: Mo, day: D, hour: t ? +t.split(':')[0] : 12, minute: t ? +t.split(':')[1] : 0, unknownTime: !t, gender: 'F', applySolarTime: true });
  }

  /* 해의 지지에 드는 별 — 도화·역마·화개는 띠와 일지, 천을귀인은 일간과 태어난 해 천간(위 사주 찾기와 같게), 나머지는 일간 */
  function starsOfYear(r, y) {
    var b = ((y - 4) % 12 + 12) % 12, yb = r.pillars.year.branch, db = r.pillars.day.branch, ds = r.pillars.day.stem;
    var on = { peach: T.PEACH, horse: T.HORSE, canopy: T.CANOPY };
    return ['peach', 'hongyeom', 'horse', 'canopy', 'nobleman', 'munchang'].filter(function (k) {
      if (on[k]) return on[k][T.GROUP[yb]] === b || on[k][T.GROUP[db]] === b;
      return (k === 'nobleman' ? T.NOBLE[ds].concat(T.NOBLE[r.pillars.year.stem]) : k === 'munchang' ? [T.MUNCHANG[ds]] : T.HONGYEOM[ds]).indexOf(b) >= 0;
    });
  }
  /* 지금부터 볼 해: 사주의 해는 입춘(2월 4일 무렵)에 바뀐다. 11월부터는 다음 해를 보여 준다 */
  function lookYear() { var d = new Date(), y = d.getFullYear(), m = d.getMonth() + 1; return m >= 11 ? y + 1 : y; }

  function where(o, r) {
    return o.hits.map(function (h) {
      if (o.key === 'wonjin') { var w = h.pos.split('–'); return '<b>' + PIL[w[0]].n + '와 ' + PIL[w[1]].n + '</b> 사이'; }
      var p = r.pillars[h.pos], whole = o.key === 'tiger' || o.key === 'kui';
      return '<b>' + PIL[h.pos].n + ' ' + (whole ? M.STEMS[p.stem].kor + M.BRANCHES[p.branch].kor : M.BRANCHES[p.branch].kor) + '</b> · ' + PIL[h.pos].in;
    }).join('<br>');
  }
  function also(r) {   /* 일주가 아닌 기둥의 백호·괴강 — 가볍게만 보는 자리 */
    var a = [];
    ['year', 'month', 'hour'].forEach(function (k) {
      var p = r.pillars[k]; if (!p) return;
      var g = M.STEMS[p.stem].han + M.BRANCHES[p.branch].han, n = [];
      if (T.TIGER.indexOf(g) >= 0) n.push('백호'); if (T.KUI[g] === 'core') n.push('괴강');
      if (n.length) a.push(PIL[k].n + ' ' + M.STEMS[p.stem].kor + M.BRANCHES[p.branch].kor + '(' + n.join('·') + ')');
    });
    return a;
  }

  function run(move) {
    msg.textContent = '';
    var r;
    try { r = chart(); } catch (err) { out.hidden = true; msg.textContent = err && err.say ? err.say : '계산하지 못했어요. 생일을 다시 확인해 주세요.'; return; }
    var got = {}, tags = { year: [], month: [], day: [], hour: [] };
    S.findKo(r).forEach(function (o) {
      got[o.key] = o;
      o.hits.forEach(function (h) { h.pos.split('–').forEach(function (p) { if (tags[p].indexOf(o.key) < 0) tags[p].push(o.key); }); });
    });
    var has = ORDER.filter(function (k) { return got[k]; }), none = ORDER.filter(function (k) { return !got[k]; });
    var ly = lookYear(), now = starsOfYear(r, ly), p = r.pillars, dg = M.STEMS[p.day.stem].han + M.BRANCHES[p.day.branch].han, more = also(r);
    var h = '<p class="ss-over">내 사주의 신살</p><p class="ss-top">' + (has.length ? has.map(function (k) { return '<span>' + STARS[k].ko + '</span>'; }).join(' ') + '<small>' + has.length + '가지가 있어요</small>' : '<span>신살이 없어요</span><small>이름 붙은 글자가 없는, 보기 드문 사주예요</small>') + '</p>';
    h += '<div class="ss-pil">' + POS.slice().reverse().map(function (k) {
      var q = p[k];
      return '<div' + (tags[k].length ? ' class="on"' : '') + '><small>' + PIL[k].n + '</small>' + (q ? '<b>' + M.STEMS[q.stem].han + '<br>' + M.BRANCHES[q.branch].han + '</b><em>' + M.STEMS[q.stem].kor + M.BRANCHES[q.branch].kor + '</em>' : '<b class="q">?</b><em>시간 모름</em>') +
        tags[k].map(function (t) { return '<i>' + STARS[t].ko.replace(/살$/, '') + '</i>'; }).join('') + '</div>';
    }).join('') + '</div>';
    if (has.length) h += '<ul class="ss-list">' + has.map(function (k) {
      var s = STARS[k], o = got[k];
      return '<li><span class="ss-c" aria-hidden="true">' + s.c + '</span><h3>' + s.ko + ' <small>' + s.han + '</small></h3><p class="ss-one">' + s.one + '</p>' +
        '<p class="ss-w">' + where(o, r) + '<br>100명 중 ' + s.of + '명꼴로 있어요</p>' +
        '<p class="ss-g"><b>좋은 면</b>' + s.good + '</p><p class="ss-b"><b>아쉬운 면</b>' + s.bad + '</p>' +
        (k === 'kui' && T.KUI[dg] !== 'core' ? '<p class="ss-w">무술·무진 일주는 괴강으로 보는 곳도, 안 보는 곳도 있어요.</p>' : '') +
        (k === 'hongyeom' && p.day.stem === 1 ? '<p class="ss-w">을목 일간은 오(午)로 보는 곳과 신(申)으로 보는 곳이 있어 둘 다 찾았어요.</p>' : '') +
        (s.guide ? '<a href="../guide/' + s.guide + '.html">' + s.ko + ' 더 읽기 →</a>' : '') + '</li>';
    }).join('') + '</ul>';
    h += '<div class="ss-year"><small>' + ly + '년에 들어오는 신살</small>' + (now.length ? now.map(function (k) { return '<p><b>' + STARS[k].ko + '</b> ' + STARS[k].year + '</p>'; }).join('') : '<p><b>없어요</b> 새 바람보다 하던 일이 이어지는 해예요</p>') + '</div>';
    if (none.length) h += '<div class="ss-no"><b>이 신살은 없어요</b><p>' + none.map(function (k) {
      var ny = 0; if (STARS[k].year) for (var i = ly; i < ly + 12 && !ny; i++) if (starsOfYear(r, i).indexOf(k) >= 0) ny = i;
      return '<span>' + STARS[k].ko + (ny ? '<small>' + ny + '년에 와요</small>' : '') + '</span>';
    }).join('') + '</p><p class="ss-w">없다고 모자란 게 아니에요. 매력도 공부 운도 사주 전체에서 나와요. 연도가 적힌 신살은 그해에 잠깐 들어와요.</p></div>';
    if (more.length) h += '<p class="ss-w ss-more">' + more.join(', ') + '도 있지만, 일주가 아닌 자리라 가볍게만 봐요.</p>';
    if (p.hour && r.time.summerTime) h += '<p class="ss-w ss-more">그때가 서머타임 기간이라 1시간 당겨 계산했어요.</p>';
    if (!p.hour) h += '<p class="ss-w ss-more">태어난 시간을 넣으면 시주까지 찾아요.</p>';
    h += '<div class="ss-btns"><a href="../">사주 전체 풀이 보기</a><button type="button">다른 생일 넣기</button></div>';
    out.innerHTML = h;
    out.querySelector('.ss-btns button').addEventListener('click', function () { root.scrollIntoView({ behavior: 'smooth', block: 'start' }); E.y.focus({ preventScroll: true }); });
    out.hidden = false;
    if (move) { out.scrollIntoView({ behavior: 'smooth', block: 'start' }); out.focus({ preventScroll: true }); }
    try { if (window.gtag) window.gtag('event', 'sinsal_find', { saved: used ? 1 : 0 }); } catch (e) { /* 무시 */ }
  }
  f.addEventListener('submit', function (e) { e.preventDefault(); run(true); try { history.replaceState({ ssRun: 1 }, ''); } catch (x) { /* 무시 */ } });
  /* 다른 페이지에 갔다가 '뒤로' 오면 칸만 되살아난다 — 결과를 봤던 자리였으면 다시 셈한다(넣은 값은 적지 않는다) */
  window.addEventListener('pageshow', function (e) { var nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0] || {}).type; if (!e.persisted && nav === 'back_forward' && history.state && history.state.ssRun) setTimeout(function () { if (out.hidden) run(false); }, 60); });
  /* 첫 화면 결과에서 넘어온 사람(#me) — 이 기기에 저장된 내 사주로 바로 보여 준다 */
  if (me && location.hash === '#me') run(true);
})();
