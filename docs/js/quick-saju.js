/* 바로 사주 — 하위 페이지(이름 한자·2027·오늘 띠 운세·월운·띠 궁합…)의 생일 입력칸 (2026-12-13).
 * 방문자 대부분이 입력칸 없는 페이지로 들어와 사주까지 가는 사람이 1~2%뿐이었다(첫 화면 40%).
 * 여기서 생일을 받아 이 기기에 잠깐 두고(sajucheop.quick.v1) 첫 화면으로 보낸다 — 첫 화면(app.js)이 '#go=' 를 보고
 * 그 값으로 바로 계산해 결과나 오늘 운세 화면을 연다. 서버로는 아무것도 보내지 않는다. */
(function () {
  var QUICK_KEY = 'sajucheop.quick.v1';
  var TIMES = [['', '시간 모름'], ['00:30', '자시 23:30~01:29'], ['02:30', '축시 01:30~03:29'], ['04:30', '인시 03:30~05:29'],
    ['06:30', '묘시 05:30~07:29'], ['08:30', '진시 07:30~09:29'], ['10:30', '사시 09:30~11:29'], ['12:30', '오시 11:30~13:29'],
    ['14:30', '미시 13:30~15:29'], ['16:30', '신시 15:30~17:29'], ['18:30', '유시 17:30~19:29'], ['20:30', '술시 19:30~21:29'],
    ['22:30', '해시 21:30~23:29']];

  function opts(sel, list, val) {
    sel.innerHTML = list.map(function (o) { return '<option value="' + o[0] + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('');
  }
  function range(a, b, suf) { var o = []; for (var i = a; i <= b; i++) o.push([i, i + suf]); return o; }
  function saved() {
    try { return JSON.parse(localStorage.getItem('sajucheop.profile.v1') || 'null'); } catch (e) { return null; }
  }

  function init(box) {
    var f = box.querySelector('form');
    if (!f || f.getAttribute('data-ready')) return;
    f.setAttribute('data-ready', '1');
    var p = saved();
    var lunar = !!(p && p.calMode === 'lunar' && p.lunar);
    /* 2026-12-20 저장된 생일이 없으면 주소의 출생연도(/2027/ddi/horse/1978/ 등)를 먼저 골라 둔다 — 그 해 태어난 사람이 대부분 */
    var py = /\/ddi\/[a-z]+\/((?:19|20)\d\d)\/?$/.exec(location.pathname), pageY = py && +py[1] >= 1930 && +py[1] <= new Date().getFullYear() - 1 ? +py[1] : 0;
    var y = p ? (lunar ? p.lunar.y : p.year) : (pageY || 1990), m = p ? (lunar ? p.lunar.m : p.month) : 1, d = p ? (lunar ? p.lunar.d : p.day) : 1;
    var thisYear = new Date().getFullYear();
    var years = []; for (var i = thisYear; i >= 1930; i--) years.push([i, i + '년']);
    opts(f.elements.y, years, y);
    opts(f.elements.m, range(1, 12, '월'), m);
    opts(f.elements.d, range(1, 31, '일'), d);
    /* 저장된 시각 → 그 시각이 든 시진(자시 23:30~01:29 …) */
    var t = p && !p.unknownTime ? TIMES[1 + Math.floor(((p.hour * 60 + (p.minute || 0)) + 30) / 120) % 12][0] : '';
    opts(f.elements.t, TIMES, t);
    if (lunar) f.querySelector('[name=cal][value=lunar]').checked = true;
    if (p && p.gender === 'M') f.querySelector('[name=g][value=M]').checked = true;
    if (p) box.classList.add('qs-has');

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var cal = f.querySelector('[name=cal]:checked').value;
      var Y = +f.elements.y.value, M = +f.elements.m.value, D = +f.elements.d.value;
      if (cal === 'solar' && new Date(Y, M - 1, D).getDate() !== D) { alert(M + '월에는 ' + D + '일이 없어요. 날짜를 확인해 주세요.'); return; }
      var tv = f.elements.t.value;
      var q = {
        name: '', year: Y, month: M, day: D,
        hour: tv ? +tv.split(':')[0] : 12, minute: tv ? +tv.split(':')[1] : 0,
        unknownTime: !tv,
        gender: f.querySelector('[name=g]:checked').value,
        applySolarTime: true,
        calMode: cal,
        lunar: cal === 'lunar' ? { y: Y, m: M, d: D, leap: false } : null,
        ts: Date.now()
      };
      try { localStorage.setItem(QUICK_KEY, JSON.stringify(q)); } catch (e2) { /* 저장 불가 — 첫 화면에서 다시 입력 */ }
      var go = f.getAttribute('data-go') || 'result';
      var done = false;
      var leave = function () { if (done) return; done = true; location.href = '/#go=' + go; };
      if (typeof gtag === 'function') {
        gtag('event', 'quick_form', { go: go, page: location.pathname, event_callback: leave });
        setTimeout(leave, 700);
      } else leave();
    });
  }

  document.querySelectorAll('.quick-saju').forEach(init);
})();
