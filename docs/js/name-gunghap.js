/* 이름 궁합 — /gunghap/name/ (2026-12-26). 두 이름을 번갈아 놓고 획수를 더해 두 자리가 남을 때까지 줄이는 놀이.
 * 넣은 이름은 이 화면에서만 쓴다: 주소·분석 이벤트·저장소 어디에도 넣지 않는다(입력칸에 name 속성이 없어 폼이 보내져도 빠진다).
 * 획수표와 계산은 window.NameGunghap 으로 내보내 tools/build-name-gunghap.mjs 가 획수표·보기를 같은 값으로 그린다. */
(function () {
  'use strict';
  /* 손글씨 획수. 겹글자는 낱글자의 합 */
  var S = { 'ㄱ': 1, 'ㄴ': 1, 'ㄷ': 2, 'ㄹ': 3, 'ㅁ': 3, 'ㅂ': 4, 'ㅅ': 2, 'ㅇ': 1, 'ㅈ': 3, 'ㅊ': 4, 'ㅋ': 2, 'ㅌ': 3, 'ㅍ': 4, 'ㅎ': 3,
    'ㅏ': 2, 'ㅑ': 3, 'ㅓ': 2, 'ㅕ': 3, 'ㅗ': 2, 'ㅛ': 3, 'ㅜ': 2, 'ㅠ': 3, 'ㅡ': 1, 'ㅣ': 1, 'ㅐ': 3, 'ㅒ': 4, 'ㅔ': 3, 'ㅖ': 4 };
  var CHO = 'ㄱ ㄱㄱ ㄴ ㄷ ㄷㄷ ㄹ ㅁ ㅂ ㅂㅂ ㅅ ㅅㅅ ㅇ ㅈ ㅈㅈ ㅊ ㅋ ㅌ ㅍ ㅎ'.split(' ');
  var JUNG = 'ㅏ ㅐ ㅑ ㅒ ㅓ ㅔ ㅕ ㅖ ㅗ ㅗㅏ ㅗㅐ ㅗㅣ ㅛ ㅜ ㅜㅓ ㅜㅔ ㅜㅣ ㅠ ㅡ ㅡㅣ ㅣ'.split(' ');
  var JONG = ['', 'ㄱ', 'ㄱㄱ', 'ㄱㅅ', 'ㄴ', 'ㄴㅈ', 'ㄴㅎ', 'ㄷ', 'ㄹ', 'ㄹㄱ', 'ㄹㅁ', 'ㄹㅂ', 'ㄹㅅ', 'ㄹㅌ', 'ㄹㅍ', 'ㄹㅎ', 'ㅁ', 'ㅂ', 'ㅂㅅ', 'ㅅ', 'ㅅㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  function sum(j) { return j.split('').reduce(function (a, c) { return a + S[c]; }, 0); }
  function strokes(ch) {
    var c = ch.charCodeAt(0) - 0xAC00;
    return sum(CHO[Math.floor(c / 588)]) + sum(JUNG[Math.floor(c % 588 / 28)]) + (c % 28 ? sum(JONG[c % 28]) : 0);
  }
  /* 두 이름을 한 글자씩 번갈아 — 한쪽이 짧으면 긴 이름의 남은 글자를 뒤에 잇는다 */
  function play(a, b) {
    var seq = [], i, n = Math.max(a.length, b.length);
    for (i = 0; i < n; i++) { if (a[i]) seq.push({ ch: a[i], who: 0 }); if (b[i]) seq.push({ ch: b[i], who: 1 }); }
    var row = seq.map(function (s) { return strokes(s.ch); }), rows = [row];
    while (row.length > 2) {
      row = row.slice(1).map(function (v, k) { return (row[k] + v) % 10; });
      rows.push(row);
    }
    return { seq: seq, rows: rows, percent: row[0] * 10 + row[1] };
  }
  function clean(v) { v = String(v || ''); return (v.normalize ? v.normalize('NFC') : v).replace(/\s+/g, ''); }
  /* 못 쓰는 이름이면 안내 문장, 괜찮으면 '' */
  function problem(v, who) {
    if (!v) return who + ' 이름을 넣어 주세요.';
    if (!/^[가-힣]+$/.test(v)) return who + ' 이름은 한글로 적어 주세요. 획수를 한글로 세거든요.';
    if (v.length < 2 || v.length > 4) return who + ' 이름은 성까지 붙여 두 글자에서 네 글자로 적어 주세요.';
    return '';
  }
  var LINES = [
    '이름끼리 낯을 가리네요. 이런 사이가 오래 가기도 해요.',
    '점수는 짜지만, 커피 한 잔이면 뒤집힐 점수예요.',
    '아직 예고편이에요. 본편은 두 사람이 찍어야죠.',
    '처음엔 서먹, 세 번째 만남부터 수다가 터질 사이.',
    '반쯤 왔어요. 나머지 반은 먼저 연락하는 사람 몫!',
    '딱 반반. 짜장 하나, 짬뽕 하나 시켜 나눠 먹을 사이.',
    '은근히 잘 맞아요. 말 안 해도 메뉴가 통할걸요?',
    '꽤 높은데요? 주변에서 먼저 눈치챘을지도 몰라요.',
    '붙여 놓으면 하루가 짧은 두 이름이에요.',
    '학교였으면 벌써 소문났을 점수!'
  ];
  function line(p) { return LINES[Math.floor(p / 10)]; }

  if (typeof window !== 'undefined') window.NameGunghap = { S: S, strokes: strokes, play: play, clean: clean, problem: problem, line: line };
  if (typeof document === 'undefined') return;
  var root = document.getElementById('ng'), out = document.getElementById('ng-out');
  if (!root || !out) return;

  var inA = document.getElementById('ng-a'), inB = document.getElementById('ng-b'), msg = root.querySelector('.g2-msg');
  var first = 0, names = null;   /* first: 0 내가 먼저, 1 상대가 먼저 */
  function ev(n) { try { if (window.gtag) window.gtag('event', n); } catch (e) { /* 무시 */ } }

  function draw() {
    var swap = first === 1, g = play(names[first], names[1 - first]);
    var p = [play(names[0], names[1]).percent, play(names[1], names[0]).percent], gap = Math.abs(p[0] - p[1]);
    var step = 0.42, done = g.rows.length * step + 0.25;
    var html = '<div class="ng-pyr" aria-hidden="true"><div class="ng-row ng-names">' + g.seq.map(function (s) {
      return '<span class="' + ((s.who === 0) !== swap ? 'me' : 'you') + '">' + s.ch + '</span>'; }).join('') + '</div>';
    html += g.rows.map(function (r, i) {
      return '<div class="ng-row' + (i === g.rows.length - 1 ? ' last' : '') + '" style="animation-delay:' + (i * step + 0.2).toFixed(2) + 's">' +
        r.map(function (n) { return '<span>' + n + '</span>'; }).join('') + '</div>';
    }).join('') + '</div>';
    html += '<div class="ng-end" style="animation-delay:' + done.toFixed(2) + 's"><p class="ng-pct">' + g.percent + '<small>%</small></p>' +
      '<p class="ng-line">' + line(g.percent) + '</p>' +
      '<div class="ng-turn" role="group" aria-label="이름 놓는 순서">' + ['내가 먼저', '상대가 먼저'].map(function (t, i) {
        return '<button type="button" data-first="' + i + '" aria-pressed="' + (i === first) + '">' + t + ' <b>' + p[i] + '%</b></button>'; }).join('') + '</div>' +
      (gap ? '<p class="ng-gap">순서만 바꿔도 ' + gap + '점이 달라져요.</p>' : '<p class="ng-gap">순서를 바꿔도 점수가 같아요!</p>') +
      '<div class="ng-btns"><button type="button" data-do="copy">결과 복사</button><button type="button" data-do="again">다시 하기</button></div>' +
      '<p class="ng-said" role="status"></p>' +
      '<a class="ng-real" href="/gunghap/#g2"><b>이번엔 생일로 볼까요?</b><span>두 사람 생일로 보는 사주 궁합 →</span></a></div>';
    out.innerHTML = html;
    out.hidden = false;
  }

  function copyText() {
    var p = play(names[first], names[1 - first]).percent, q = play(names[1 - first], names[first]).percent;
    return names[first] + ' ♥ ' + names[1 - first] + ' 이름 궁합 ' + p + '%\n' + line(p) + '\n(순서를 바꾸면 ' + q + '%)\nhttps://sajucheop.com/gunghap/name/';
  }
  function copy(text, said) {
    function ok() { said.textContent = '복사했어요. 붙여 넣어 보내세요.'; ev('name_gunghap_copy'); }
    function old() {
      var t = document.createElement('textarea'), good = false;
      t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(t); t.select();
      try { good = document.execCommand('copy'); } catch (e) { /* 아래 안내로 */ }
      t.remove();
      if (good) ok(); else said.textContent = '복사가 안 되는 브라우저예요. 화면을 캡처해 주세요.';
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, old); else old();
  }

  root.querySelector('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var a = clean(inA.value), b = clean(inB.value), pa = problem(a, '내'), pb = pa ? '' : problem(b, '상대');
    msg.textContent = pa || pb;
    if (pa || pb) { out.hidden = true; (pa ? inA : inB).focus(); return; }
    names = [a, b]; first = 0;
    draw();
    if (document.activeElement) document.activeElement.blur();   /* 휴대폰 자판을 내려 피라미드가 보이게 */
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    out.focus({ preventScroll: true });
    ev('name_gunghap');
  });
  out.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-first')) {
      first = +b.getAttribute('data-first'); draw();
      out.querySelector('[data-first="' + first + '"]').focus({ preventScroll: true });
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (b.getAttribute('data-do') === 'copy') copy(copyText(), out.querySelector('.ng-said'));
    else {
      inA.value = inB.value = ''; names = null; out.hidden = true; out.innerHTML = '';
      root.scrollIntoView({ behavior: 'smooth', block: 'start' });
      inA.focus({ preventScroll: true });
    }
  });
})();
