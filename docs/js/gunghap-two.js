/* 두 사람 생일로 바로 궁합 — /gunghap/ (2026-12-26)
 * 지금까지는 상대에게 링크를 보내야만 두 생일로 궁합을 볼 수 있었다. 여기서는 한 사람이 둘 다 넣고 바로 본다.
 * 점수·문장은 js/gunghap.js(첫 화면 궁합과 같은 계산) 그대로. 입력한 생일은 저장하지도 보내지도 않는다.
 * 첫 화면 명식첩에 끼워 둔 사람이 이 기기에 있으면 이름 단추로 불러온다(읽기만 한다). */
(function () {
  'use strict';
  var root = document.getElementById('g2'), out = document.getElementById('g2-out');
  var M = window.Manseryeok, G = window.Gunghap;
  if (!root || !out || !M || !G) return;
  var f = root.querySelector('form'), E = f.elements, msg = root.querySelector('.g2-msg');
  var SLUG = ['gapmok', 'eulmok', 'byeonghwa', 'jeonghwa', 'muto', 'gito', 'gyeonggeum', 'singeum', 'imsu', 'gyesu'];
  var TIMES = [['', '태어난 시간 모름'], ['00:30', '자시 23:30~01:29'], ['02:30', '축시 01:30~03:29'], ['04:30', '인시 03:30~05:29'],
    ['06:30', '묘시 05:30~07:29'], ['08:30', '진시 07:30~09:29'], ['10:30', '사시 09:30~11:29'], ['12:30', '오시 11:30~13:29'],
    ['14:30', '미시 13:30~15:29'], ['16:30', '신시 15:30~17:29'], ['18:30', '유시 17:30~19:29'], ['20:30', '술시 19:30~21:29'],
    ['22:30', '해시 21:30~23:29']];
  var esc = G.escapeHtml;
  function ev(n, p) { try { if (window.gtag) window.gtag('event', n, p || {}); } catch (e) { /* 무시 */ } }
  function fill(sel, list, val) {
    sel.innerHTML = list.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('');
    sel.value = String(val);
  }
  function range(a, b, suf) { var o = []; for (var i = a; i <= b; i++) o.push([i, i + suf]); return o; }
  function setCal(k, lunar) {
    f.querySelector('[name=' + k + 'c][value=' + (lunar ? 'lunar' : 'solar') + ']').checked = true;
    E[k + 'l'].parentNode.hidden = !lunar;
  }

  function book() {
    try { var a = JSON.parse(localStorage.getItem('sajucheop.book.v1') || '[]'); return Array.isArray(a) ? a.filter(function (p) { return p && p.year && p.month && p.day; }).slice(0, 10) : []; } catch (e) { return []; }
  }
  var saved = book(), used = { a: null, b: null };   /* 불러온 사람은 정확한 시각을 그대로 쓴다 */

  var years = []; for (var y = new Date().getFullYear(); y >= 1930; y--) years.push([y, y + '년']);
  ['a', 'b'].forEach(function (k) {
    fill(E[k + 'y'], years, 1990); fill(E[k + 'm'], range(1, 12, '월'), 1); fill(E[k + 'd'], range(1, 31, '일'), 1); fill(E[k + 't'], TIMES, '');
    var set = f.querySelector('[data-p=' + k + ']'), chips = set.querySelector('.g2-saved');
    set.addEventListener('change', function (e) {
      if (e.target.name !== k + 'n') used[k] = null;
      if (e.target.name === k + 'c') setCal(k, e.target.value === 'lunar');
    });
    chips.innerHTML = (saved.length ? '<span>저장한 사람</span>' : '') + saved.map(function (p, i) { return '<button type="button" data-i="' + i + '">' + esc(p.name || (p.self ? '나' : p.year + '.' + p.month + '.' + p.day)) + '</button>'; }).join('');
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var p = saved[+b.getAttribute('data-i')], lu = p.calMode === 'lunar' && p.lunar;
      E[k + 'n'].value = p.name || '';
      setCal(k, !!lu);
      E[k + 'l'].checked = !!(lu && lu.leap);
      E[k + 'y'].value = String(lu ? lu.y : p.year); E[k + 'm'].value = String(lu ? lu.m : p.month); E[k + 'd'].value = String(lu ? lu.d : p.day);
      E[k + 't'].value = p.unknownTime ? '' : TIMES[1 + Math.floor((p.hour * 60 + (p.minute || 0) + 30) / 120) % 12][0];
      used[k] = p;
    });
  });

  /* 입력 → 만세력. 없는 날짜면 안내 문장을 던진다 */
  function person(k, who) {
    if (used[k]) {
      var p = used[k];
      return M.compute({ year: p.year, month: p.month, day: p.day, hour: p.unknownTime ? 12 : p.hour, minute: p.unknownTime ? 0 : p.minute || 0, unknownTime: !!p.unknownTime, gender: p.gender || 'F', applySolarTime: p.applySolarTime !== false });
    }
    var Y = +E[k + 'y'].value, Mo = +E[k + 'm'].value, D = +E[k + 'd'].value, t = E[k + 't'].value;
    if (f.querySelector('[name=' + k + 'c]:checked').value === 'lunar') {
      var c = new window.KoreanLunarCalendar();
      if (!c.setLunarDate(Y, Mo, D, E[k + 'l'].checked)) throw { say: who + ' 음력 날짜가 달력에 없어요. 다시 확인해 주세요.' };
      var s = c.getSolarCalendar(); Y = s.year; Mo = s.month; D = s.day;
    } else if (new Date(Y, Mo - 1, D).getDate() !== D) throw { say: who + ' 생일을 확인해 주세요. ' + Mo + '월에는 ' + D + '일이 없어요.' };
    return M.compute({ year: Y, month: Mo, day: D, hour: t ? +t.split(':')[0] : 12, minute: t ? +t.split(':')[1] : 0, unknownTime: !t, gender: 'F', applySolarTime: true });
  }

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    msg.textContent = '';
    var me, you;
    try { me = person('a', '내'); you = person('b', '상대'); } catch (err) {
      out.hidden = true;
      msg.textContent = err && err.say ? err.say : '계산하지 못했어요. 생일을 다시 확인해 주세요.';
      return;
    }
    var nMe = E.an.value.trim() || '나', nYou = E.bn.value.trim() || '상대';
    var g = G.compute(you, me, nYou, nMe);   /* 첫 화면과 같은 순서: 상대, 나 */
    var a = me.pillars.day.stem, b = you.pillars.day.stem, sm = M.STEMS[a], sy = M.STEMS[b];
    /* stemRel.body·complement 는 gunghap.js 가 이름을 이미 이스케이프해서 준다 */
    out.innerHTML = '<p class="g2-names">' + esc(nMe) + ' · ' + esc(nYou) + '</p>' +
      '<p class="g2-score">' + g.score + '<small>점</small></p><p class="g2-tier">' + g.tier + '</p>' +
      '<dl><dt>' + g.stemRel.title + '</dt><dd>' + g.stemRel.body + '</dd>' +
      '<dt>' + g.branchRel.title + '</dt><dd>' + g.branchRel.body + '</dd>' +
      '<dt>서로에게 어떤 사람일까요?</dt><dd>' + esc(nMe) + '에게 ' + esc(nYou) + ': ' + g.sipseong.aboutA.line + '<br>' + esc(nYou) + '에게 ' + esc(nMe) + ': ' + g.sipseong.aboutB.line + '</dd>' +
      (g.complement.length ? '<dt>채워 주는 기운</dt><dd>' + g.complement.join('<br>') + '</dd>' : '') + '</dl>' +
      '<a class="wr-more" href="./' + SLUG[a] + '-' + SLUG[b] + '/">' + sm.kor + sm.el + ' × ' + sy.kor + sy.el + ' 궁합 자세히 보기 →</a>';
    out.hidden = false;
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    out.focus({ preventScroll: true });
    ev('gunghap_two', { saved: used.a || used.b ? 1 : 0 });
  });
})();
