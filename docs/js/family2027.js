/* 2027 허브 '가족 2027 신년운세 한 번에' (2026-12-13)
 * 가족 생일을 명식첩(sajucheop.book.v1, 이 기기에만·최대 10명 — 첫 화면 명식첩과 같은 목록)에 넣고,
 * 사람마다 띠 점수·한 줄(js/ny2027-slugs.js)과 일간이 정화(丁)를 맞는 십성(허브 '내 사주로 보는 2027'과 같은 계산)을 카드로 보여 준다.
 * 새 풀이는 없다 — 띠 한 줄은 띠별 페이지, 십성 한 줄은 허브 풀이를 줄인 것. 음력은 korean-lunar-calendar 로 양력으로 바꿔 저장. */
(function () {
  'use strict';
  var root = document.getElementById('fam27');
  var M = window.Manseryeok;
  if (!root || !M) return;
  var KEY = 'sajucheop.book.v1', MAX = 10;
  var ZODIAC = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  var SLUG = window.NY2027_DDI || ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'];
  var SCORE = window.NY2027_SCORE || [], ONE = window.NY2027_ONE || [];
  var SIP = {
    '비견': '내 중심을 다시 세우는 해 · 홀로서기에 힘',
    '겁재': '경쟁에 불이 붙는 해 · 보증·큰돈 빌려주기는 피하기',
    '식신': '먹을 복과 여유가 차오르는 해',
    '상관': '아이디어와 말솜씨가 빛나는 해 · 윗사람과 부딪힘은 조심',
    '편재': '큰돈이 움직이는 해 · 들어올 곳·나갈 곳을 미리 정하기',
    '정재': '성실한 만큼 쌓이는 해 · 저축과 결실에 좋음',
    '편관': '압박과 시험의 해 · 버티면 몸값이 오름',
    '정관': '인정받고 승진하는 해',
    '편인': '색다른 공부와 깊은 생각의 해',
    '정인': '문서와 귀인의 해 · 합격·계약에 좋음'
  };
  var $ = function (s) { return root.querySelector(s); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ev(n, p) { try { if (window.gtag) window.gtag('event', n, p || {}); } catch (e) { /* 무시 */ } }
  function load() { try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); return true; } catch (e) { return false; } }
  function msg(t) { var el = $('#fam27-msg'); el.textContent = t; el.hidden = !t; }

  function reading(p) {
    var r = M.compute({ year: p.year, month: p.month, day: p.day, hour: 12, minute: 0, unknownTime: true, gender: p.gender || 'F', applySolarTime: true });
    var yb = r.pillars.year.branch, yy = p.year;
    if (((yy - 4) % 12 + 12) % 12 !== yb) yy = p.year - 1;   /* 입춘 전 생일은 전년도 띠 */
    var ds = r.pillars.day.stem, db = r.pillars.day.branch, sip = M.sipseongOf(ds, 3), idx = -1;
    for (var k = 0; k < 60; k++) if (k % 10 === ds && k % 12 === db) { idx = k; break; }
    return {
      yb: yb, yy: yy, score: SCORE[yb] || 0, one: ONE[yb] || '', sip: sip, sipLine: SIP[sip] || '',
      ilju: M.ganjiName(ds, db).kor, iljuHref: window.ILJU_SLUGS && idx >= 0 ? 'ilju/' + window.ILJU_SLUGS[idx] + '/' : 'ilju/',
      ddiHref: 'ddi/' + SLUG[yb] + '/' + (yy >= 1945 && yy <= 2010 ? yy + '/' : '')
    };
  }

  var seen = false;
  function render() {
    var list = load(), rows = [];
    list.forEach(function (p, i) { try { rows.push({ p: p, i: i, r: reading(p) }); } catch (e) { /* 잘못된 항목은 건너뜀 */ } });
    var out = $('#fam27-list');
    if (!rows.length) { out.innerHTML = '<p class="fam27-empty">아직 아무도 없어요. 아래에 첫 번째 가족을 넣어 보세요.</p>'; return; }
    var best = rows.slice().sort(function (a, b) { return b.r.score - a.r.score; })[0];
    var h = rows.length > 1 ? '<p class="fam27-best">우리 가족 2027년 띠 점수 1등은 <b>' + esc(best.p.name || ZODIAC[best.r.yb] + '띠') + '</b> · ' + ZODIAC[best.r.yb] + '띠 ' + best.r.score + '점</p>' : '';
    h += rows.map(function (x) {
      var p = x.p, r = x.r, nm = p.name || (p.self ? '나' : ZODIAC[r.yb] + '띠');
      return '<div class="fam27-card">' +
        '<div class="fam27-top"><b class="fam27-nm">' + esc(nm) + (p.self && p.name ? ' <i>나</i>' : '') + '</b><span class="fam27-bd">' + p.year + '.' + p.month + '.' + p.day + (p.calMode === 'lunar' && p.lunar ? ' (음력 ' + p.lunar.m + '.' + p.lunar.d + ')' : '') + '</span>' +
        '<button type="button" class="fam27-x" data-i="' + x.i + '" aria-label="' + esc(nm) + ' 빼기">×</button></div>' +
        '<div class="fam27-row"><span class="fam27-score">' + r.score + '<small>점</small></span><span><b>' + ZODIAC[r.yb] + '띠</b> ' + esc(r.one) + '</span></div>' +
        '<div class="fam27-row"><span class="fam27-sip">' + esc(r.sip) + '</span><span><b>' + esc(r.ilju) + '일주</b> ' + esc(r.sipLine) + '</span></div>' +
        '<div class="fam27-links"><a href="' + r.ddiHref + '">' + (r.yy >= 1945 && r.yy <= 2010 ? String(r.yy).slice(2) + '년생 ' : '') + ZODIAC[r.yb] + '띠 월별 흐름 →</a><a href="' + r.iljuHref + '">' + esc(r.ilju) + '일주 자세히 →</a></div>' +
        '</div>';
    }).join('');
    out.innerHTML = h;
    if (!seen) { seen = true; ev('fam27_view', { n: rows.length }); }
  }

  /* 입력 상자 */
  var f = $('#fam27-form'), now = new Date().getFullYear(), o = '';
  for (var y = now; y >= 1930; y--) o += '<option value="' + y + '">' + y + '년</option>';
  f.y.innerHTML = o; f.y.value = '1965';
  o = ''; for (var m = 1; m <= 12; m++) o += '<option value="' + m + '">' + m + '월</option>';
  f.m.innerHTML = o;
  o = ''; for (var d = 1; d <= 31; d++) o += '<option value="' + d + '">' + d + '일</option>';
  f.d.innerHTML = o;
  f.cal.addEventListener('change', function () { $('#fam27-leap').hidden = f.cal.value !== 'lunar'; if (f.cal.value === 'lunar') lunarLib(); });

  var lib = null;
  function lunarLib() {
    if (window.KoreanLunarCalendar) return Promise.resolve(new window.KoreanLunarCalendar());
    if (lib) return lib;
    lib = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = '/js/vendor-korean-lunar.js'; s.onload = function () { ok(new window.KoreanLunarCalendar()); }; s.onerror = no; document.head.appendChild(s); });
    return lib;
  }
  function solarOf(y, m, d) { var t = new Date(y, m - 1, d); return t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d; }

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var list = load();
    if (list.length >= MAX) { msg('명식첩에는 ' + MAX + '명까지 넣을 수 있어요. 한 명을 빼고 다시 넣어 주세요.'); return; }
    var y = +f.y.value, m = +f.m.value, d = +f.d.value, name = f.nm.value.trim().slice(0, 12), lunar = f.cal.value === 'lunar', leap = lunar && f.leap.checked;
    var finish = function (sy, sm, sd, lun) {
      var p = { id: 'b' + Date.now(), name: name, year: sy, month: sm, day: sd, hour: 12, minute: 0, unknownTime: true, gender: f.g.value, applySolarTime: true, calMode: lun ? 'lunar' : 'solar', lunar: lun };
      var key = [sy, sm, sd, 'u', p.gender].join('-');
      if (list.some(function (q) { return [q.year, q.month, q.day, q.unknownTime ? 'u' : q.hour + ':' + q.minute, q.gender].join('-') === key; })) { msg('이미 들어 있는 생일이에요.'); return; }
      list.push(p);
      if (!save(list)) { msg('이 브라우저에서는 저장할 수 없어요.'); return; }
      msg(''); f.nm.value = ''; render(); ev('fam27_add', { n: list.length, cal: lun ? 'lunar' : 'solar' });
    };
    if (!lunar) { if (!solarOf(y, m, d)) { msg('없는 날짜예요. 날짜를 확인해 주세요.'); return; } finish(y, m, d, null); return; }
    lunarLib().then(function (cal) {
      if (!cal.setLunarDate(y, m, d, leap)) { msg('음력으로 없는 날짜예요. 윤달 여부를 확인해 주세요.'); return; }
      var s = cal.getSolarCalendar();
      finish(s.year, s.month, s.day, { y: y, m: m, d: d, leap: leap });
    }).catch(function () { msg('음력 변환을 불러오지 못했어요. 잠시 뒤 다시 해 주세요.'); });
  });

  $('#fam27-list').addEventListener('click', function (e) {
    var b = e.target.closest('.fam27-x'); if (!b) return;
    var list = load(), i = +b.getAttribute('data-i'), p = list[i]; if (!p) return;
    if (!window.confirm((p.name || '이 사람') + '을(를) 뺄까요? 첫 화면 명식첩에서도 함께 빠져요.')) return;
    list.splice(i, 1); save(list); render(); ev('fam27_remove');
  });
  render();
})();
