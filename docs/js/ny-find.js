/* 2027 허브 '태어난 해로 바로 찾기' (HTML 은 tools/ny-find.mjs)
 * 띠는 입춘에 바뀐다. 1월 1일~2월 5일생은 날짜를 받아 manseryeok.js 의 입춘 시각으로 가린다.
 * 고른 값은 화면 안에서만 쓴다 — 저장·전송·통계 없음. */
(function () {
  'use strict';
  var box = document.getElementById('ny-find'), M = window.Manseryeok, SL = window.NY2027_DDI, SC = window.NY2027_SCORE, ONE = window.NY2027_ONE;
  if (!box || !M || !SL || !SC || !ONE) return;
  var ANIMAL = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  var PAGE_FROM = 1945, PAGE_TO = 2010; /* 출생연도 페이지가 있는 범위(build-2027.mjs BIRTH_FROM·BIRTH_TO) */
  var $ = function (id) { return document.getElementById(id); };
  var ySel = $('nf-y'), early = $('nf-e'), dWrap = $('nf-dw'), dSel = $('nf-d'), out = $('nf-r');
  var branch = function (y) { return ((y - 4) % 12 + 12) % 12; };

  for (var y = new Date().getFullYear(); y >= 1930; y--) ySel.add(new Option(y + '년', y));
  for (var i = 1; i <= 36; i++) {
    var m = i > 31 ? 2 : 1, d = i > 31 ? i - 31 : i;
    dSel.add(new Option(m + '월 ' + d + '일', m + '-' + d));
  }

  /* 그해 입춘의 한국 시각. min = 1월 1일 0시부터 잰 분 */
  function ipchun(year) {
    var I = M._internals, jan1 = I.daysFromCivil(year, 1, 1);
    var min = Math.round((I.ipchunJd(year) - (jan1 + 2440587.5)) * 1440 + I.utcOffsetMinutes(year, 2, 4));
    var c = I.civilFromDays(jan1 + Math.floor(min / 1440)), t = Math.min(1430, Math.round((min % 1440) / 10) * 10), h = Math.floor(t / 60); /* 계산값이 발표 시각과 몇 분 달라서 10분 단위로 */
    return { min: min, day: c.m + '월 ' + c.d + '일', time: (h < 12 ? '오전 ' : '오후 ') + (h === 12 ? 12 : h % 12) + '시' + (t % 60 ? ' ' + (t % 60) + '분' : '') + '쯤' };
  }

  function add(tag, cls, text) {
    var el = document.createElement(tag);
    el.className = cls; el.textContent = text; out.appendChild(el);
    return el;
  }
  function answer(yy, lead) {
    var b = branch(yy), page = yy >= PAGE_FROM && yy <= PAGE_TO;
    if (lead) add('p', 'nf-w', lead).style.marginTop = out.children.length > 1 ? '16px' : '';
    add('p', 'nf-n', ANIMAL[b] + '띠').appendChild(document.createElement('i')).textContent = SC[b] + '점';
    add('p', '', ONE[b]);
    add('a', 'nf-go', (page ? String(yy).slice(2) + '년생 ' : '') + ANIMAL[b] + '띠 2027년 운세 보기').href =
      box.getAttribute('data-base') + SL[b] + '/' + (page ? yy + '/' : '');
  }

  function render() {
    dWrap.hidden = !early.checked;
    out.textContent = '';
    var yy = +ySel.value;
    out.hidden = !yy || (early.checked && !dSel.value);
    if (out.hidden) return;
    if (!early.checked) return answer(yy);
    var p = dSel.value.split('-'), ip = ipchun(yy);
    var start = ((+p[0] - 1) * 31 + (+p[1]) - 1) * 1440;
    if (ip.min >= start + 1440) answer(yy - 1, yy + '년 입춘(' + ip.day + ') 전에 태어나서 앞 해의 띠로 봐요.');
    else if (ip.min < start) answer(yy);
    else {
      answer(yy - 1, '이날 ' + ip.time + '에 입춘이 들었어요. 그 전에 태어났다면');
      answer(yy, '그 뒤에 태어났다면');
    }
  }
  [ySel, early, dSel].forEach(function (el) { el.addEventListener('change', render); });
  window.addEventListener('pageshow', render);
  render();
})();
