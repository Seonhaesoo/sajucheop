/* 이름 짓기 첫 화면 (/naming/) — 성·이름을 넣으면 그 자리에서 소리 오행, 한자를 고르면 획수·81수리까지 (2026-12-26)
 * 점수와 길흉은 js/naming.js(evaluate) 그대로. 한자 자료는 js/name-data.js(이름 풀이 645자와 같은 자료).
 * 넣은 이름·생일은 이 화면에서만 쓴다. 이름 풀이·한자 페이지로 넘길 때도 주소가 아니라 이 탭(sessionStorage)에 두고, 받은 쪽이 읽으면 지운다. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var M = window.Manseryeok, NM = window.Naming, DATA = window.NAME_DATA || { dict: {}, sur: {} };
  var ELW = { '목': '나무', '화': '불', '토': '흙', '금': '쇠', '수': '물' };
  var ELS = ['목', '화', '토', '금', '수'];
  var YV = [20, 2, 6, 12, 17, 7];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function track(n, p) { if (window.gtag) { try { window.gtag('event', n, p || {}); } catch (e) { /* 무시 */ } } }
  function isH(c) { return /^[가-힣]$/.test(c || ''); }
  /* 두음법칙으로 고친 음(련→연) — 이름 풀이와 같은 규칙 */
  function norm(s) {
    var c = s.charCodeAt(0) - 0xAC00, ini = Math.floor(c / 588), med = Math.floor((c % 588) / 28);
    if (ini === 5) ini = YV.indexOf(med) >= 0 ? 11 : 2; else if (ini === 2 && YV.indexOf(med) >= 0) ini = 11;
    return String.fromCharCode(0xAC00 + ini * 588 + med * 28 + c % 28);
  }
  function chars(i, r) {
    if (i === 0) {
      var l = DATA.sur[r] || DATA.sur[norm(r)];
      return l ? l.map(function (x) { return { h: x[0], r: r, s: x[1], e: null, m: '' }; })
        : NM.SURNAMES.filter(function (x) { return x.r === r; }).map(function (x) { return { h: x.h, r: r, s: x.s, e: null, m: '' }; });
    }
    return (DATA.dict[r] || DATA.dict[norm(r)] || []).map(function (x) { return { h: x[0], r: r, m: x[1], s: x[2], e: x[4], slug: x[5] }; });
  }

  /* got[i] = 고른 글자(성, 첫째, 둘째). open = 한자를 고르는 중인 칸 */
  var got = [null, null, null], syl = ['', '', ''], open = -1, asked = false;

  function readInput() {
    var s = $('#nc-sur').value.trim(), n = $('#nc-name').value.trim();
    var now = [s, n[0] || '', n[1] || ''];
    now.forEach(function (r, i) {
      if (r === syl[i]) return;
      syl[i] = r; got[i] = null;
      if (i === 0 && isH(r)) got[0] = chars(0, r)[0] || null;   /* 성은 가장 흔한 한자를 먼저 골라 둔다 */
    });
    if (open < 0 || !isH(syl[open]) || got[open]) open = [1, 2, 0].filter(function (i) { return isH(syl[i]) && !got[i]; }).concat(-1)[0];
    draw();
  }

  function lack() {
    var y = +$('#nc-y').value;
    if (!y) return null;
    var h = $('#nc-h').value;
    try {
      var r = M.compute({ year: y, month: +$('#nc-m').value, day: +$('#nc-d').value, hour: h === '' ? 12 : +h, minute: h === '0' ? 45 : 0, unknownTime: h === '', gender: 'M', applySolarTime: true });
      return ELS.filter(function (e) { return r.elements[e] === 0; });
    } catch (e) { return null; }
  }
  function words(list) { return list.map(function (e) { return ELW[e]; }).join('·'); }
  function P(w, a, b) { return (w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? a : b; }

  var REL = { 2: ['good', '살려 줘요'], 1: ['flat', '같아요'], 0: ['warn', '부딪혀요'] };
  function draw() {
    var idx = [0, 1, 2].filter(function (i) { return isH(syl[i]); });
    var ready = isH(syl[0]) && isH(syl[1]) && (!syl[2] || isH(syl[2]));
    $('#nc-hint').hidden = idx.length > 0;
    $('#nc-tiles').innerHTML = idx.map(function (i, k) {
      var c = got[i], e = NM.soundElOf(syl[i]), prev = k ? REL[NM.elRel(NM.soundElOf(syl[idx[k - 1]]), e)] : null;
      return (prev ? '<span class="nc-rel ' + prev[0] + '"><i aria-hidden="true"></i>' + prev[1] + '</span>' : '') +
        '<button type="button" class="nc-tile' + (i === open ? ' on' : '') + '" data-i="' + i + '" aria-expanded="' + (i === open) + '">' +
        '<b>' + esc(syl[i]) + '</b><em>' + (c ? (c.h || '직접') : '한자') + '</em><small>' + (c ? c.s + '획' : '고르기') + '</small><u class="el-' + e + '">소리 ' + ELW[e] + '</u></button>';
    }).join('');
    drawPick(); drawOut(ready);
  }

  function drawPick() {
    var box = $('#nc-pick');
    if (open < 0) { box.innerHTML = ''; return; }
    var r = syl[open], list = chars(open, r), cur = got[open], need = lack() || [];
    if (open > 0 && need.length) list = list.filter(function (c) { return need.indexOf(c.e) >= 0; }).concat(list.filter(function (c) { return need.indexOf(c.e) < 0; }));
    var slug = open > 0 && list[0] && list[0].slug;
    box.innerHTML = '<p class="nc-lab"><b>' + esc(r) + '</b> 한자를 골라 주세요</p><div class="nc-chips">' + list.map(function (c, i) {
      return '<button type="button" data-i="' + i + '" aria-pressed="' + !!(cur && cur.h === c.h) + '"><b>' + c.h + '</b><span>' + esc(c.m.split('·')[0] || '성씨') + '</span><small>' + c.s + '획' + (c.e ? ' · ' + ELW[c.e] : '') + (need.indexOf(c.e) >= 0 ? ' ★' : '') + '</small></button>';
    }).join('') + '<label><span>' + (list.length ? '여기 없으면' : '목록에 없어요') + '</span><input type="number" inputmode="numeric" min="1" max="40" placeholder="획수" aria-label="' + esc(r) + ' 한자 획수 직접 넣기" value="' + (cur && !cur.h ? cur.s : '') + '"></label></div>' +
      (slug ? '<a class="nc-more" href="hanja/' + slug + '/" data-hanja>' + esc(r) + ' 한자 뜻까지 자세히 보고 고르기 →</a>' : '');
    var take = function (c) { got[open] = c; };
    box.querySelectorAll('.nc-chips button').forEach(function (b) {
      b.onclick = function () {
        take(list[+b.getAttribute('data-i')]);
        open = [1, 2, 0].filter(function (i) { return isH(syl[i]) && !got[i]; }).concat(-1)[0];
        draw();
      };
    });
    var inp = box.querySelector('input');
    inp.oninput = function () { var n = Math.floor(+inp.value); take(n >= 1 && n <= 40 ? { h: '', r: r, s: n, e: null, m: '' } : null); drawOut(isH(syl[0]) && isH(syl[1])); };
    inp.onchange = function () { if (got[open]) { open = [1, 2, 0].filter(function (i) { return isH(syl[i]) && !got[i]; }).concat(-1)[0]; draw(); } };
    var a = box.querySelector('[data-hanja]');
    if (a) a.onclick = function () {
      /* 다른 글자를 이미 골랐으면 한자 페이지에서 고르자마자 이름 풀이로 이어진다 (js/hanja-list.js) */
      var c = [1, 2].map(function (i) { return [syl[i], i !== open && got[i] ? got[i].h : '']; });
      try { sessionStorage.setItem('sj.hanja.pick', JSON.stringify({ s: syl[0], c: c })); } catch (e) { /* 무시 */ }
    };
  }

  var ICON = { '대길': '아주 좋음', '길': '좋음', '평': '보통', '흉': '아쉬움' }, TONE = { '대길': 'good', '길': 'good', '평': 'flat', '흉': 'warn' };
  function drawOut(ready) {
    var out = $('#nc-out'), need = lack();
    if (!ready) { out.innerHTML = ''; return; }
    var use = syl[2] ? [1, 2] : [1], name = syl.join('');
    var els = [syl[0]].concat(use.map(function (i) { return syl[i]; })).map(function (r) { return NM.soundElOf(r); });
    var rel = els.slice(1).map(function (e, i) { return NM.elRel(els[i], e); });
    var sound = rel.indexOf(0) >= 0 ? '이어 부를 때 부딪히는 자리가 있어요. 전통 작명에서는 아쉽게 봐요.'
      : rel.every(function (v) { return v === 2; }) ? '글자끼리 서로 살려 주는 소리예요.'
      : rel.every(function (v) { return v === 1; }) ? '같은 기운이 나란히 이어지는 소리예요.' : '부딪히는 데 없이 무난하게 이어져요.';
    var row = function (k, v) { return '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>'; };
    var full = got[0] && use.every(function (i) { return got[i]; });
    if (!full) {
      out.innerHTML = '<dl class="nc-rows">' + row('소리', sound) + '</dl><p class="nc-wait">한자를 다 고르면 획수와 점수가 나와요.</p>';
      return;
    }
    var list = use.map(function (i) { return got[i]; });
    var ev = NM.evaluate(got[0], list, need);
    if (!asked) { asked = true; track('naming_eval', { page: 'standalone' }); }
    var all = [got[0]].concat(list), han = all.every(function (c) { return c.h; }) ? all.map(function (c) { return c.h; }).join('') : '';
    var mean = list.filter(function (c) { return c.h; }).map(function (c) { return esc(c.m.split('·')[0]) + ' ' + c.r; }).join(', ');
    var body = list.filter(function (c) { return c.e; }).map(function (c) { return c.h + ' ' + ELW[c.e]; }).join(', ');
    var fills = need && need.length ? list.filter(function (c) { return need.indexOf(c.e) >= 0; }) : [];
    out.innerHTML = '<div class="nc-head"><div><b>' + esc(name) + '</b><span>' + esc(han) + '</span></div><p><b>' + ev.total + '</b>점<small>' + ev.tier + '</small></p></div>' +
      '<div class="nc-gy">' + ev.gyeok.map(function (g) {
        return '<span class="' + TONE[g.su.tier] + '"><small>' + g.desc.split('·')[0] + '</small><b>' + g.su.v + '</b><em>' + ICON[g.su.tier] + '</em></span>';
      }).join('') + '</div>' +
      '<dl class="nc-rows">' + (mean ? row('뜻', mean) : '') + row('소리', sound) +
      row('획수', all.map(function (c) { return c.s; }).join(' + ') + ' = ' + all.reduce(function (a, c) { return a + c.s; }, 0) + '획. ' + (ev.eumyang.mixed ? '홀수와 짝수가 고루 섞였어요.' : '모두 ' + (all[0].s % 2 ? '홀수' : '짝수') + '라 한쪽으로 치우쳤어요.')) +
      (body ? row('한자 기운', body + (need ? need.length ? '. ' + (fills.length ? '사주에 없는 ' + words(need) + ' 가운데 ' + words(fills.map(function (c) { return c.e; }).filter(function (e, i, a) { return a.indexOf(e) === i; })) + ' 기운을 채워 줘요.' : '사주에 없는 ' + words(need) + ' 기운은 채우지 않아요.') : '. 아기 사주는 다섯 기운이 다 있어요.' : '')) : '') + '</dl>' +
      ev.warns.map(function (w) { return '<p class="notice" style="margin:10px 0 0">' + esc(w) + '</p>'; }).join('') +
      '<div class="nc-go"><a href="pulyi/" id="nc-pulyi">어떻게 계산했는지 보기</a><a href="../gunghap/name/">이름 궁합 보기</a></div>';
    $('#nc-pulyi').onclick = function () {
      var E = encodeURIComponent, q = 's=' + E(syl[0]) + '&sh=' + E(got[0].h || got[0].s) + '&n=' + E(list.map(function (c) { return c.r; }).join('')) + '&nh=' + E(list.map(function (c) { return c.h || c.s; }).join(','));
      if ($('#nc-y').value) q += '&b=' + $('#nc-y').value + '-' + $('#nc-m').value + '-' + $('#nc-d').value + ($('#nc-h').value ? 'T' + ('0' + $('#nc-h').value).slice(-2) + ($('#nc-h').value === '0' ? ':45' : ':00') : '');
      try { sessionStorage.setItem('sj.hanja.go', q); } catch (e) { /* 무시 */ }
    };
  }

  $('#nc-sur').addEventListener('input', readInput);
  $('#nc-name').addEventListener('input', readInput);
  $('#nc-form').addEventListener('submit', function (e) { e.preventDefault(); if (document.activeElement) document.activeElement.blur(); });
  $('#nc-tiles').addEventListener('click', function (e) {
    var b = e.target.closest('.nc-tile');
    if (!b) return;
    var i = +b.getAttribute('data-i');
    open = open === i ? -1 : i;
    draw();
  });

  /* ---------- 아기 생일 (선택) ---------- */
  var nowY = new Date().getFullYear(), h = '<option value="">태어난 해</option>', k;
  for (k = nowY + 1; k >= nowY - 60; k--) h += '<option value="' + k + '">' + k + '년</option>';
  $('#nc-y').innerHTML = h;
  for (h = '', k = 1; k <= 12; k++) h += '<option value="' + k + '">' + k + '월</option>';
  $('#nc-m').innerHTML = h;
  for (h = '<option value="">태어난 시각 (몰라도 돼요)</option>', k = 0; k < 24; k++) h += '<option value="' + k + '">' + ('0' + k).slice(-2) + '시</option>';
  $('#nc-h').innerHTML = h;
  function days() {
    var max = M._internals.daysInMonth(+$('#nc-y').value || 2024, +$('#nc-m').value), keep = Math.min(+$('#nc-d').value || 1, max);
    for (h = '', k = 1; k <= max; k++) h += '<option value="' + k + '">' + k + '일</option>';
    $('#nc-d').innerHTML = h; $('#nc-d').value = keep;
  }
  function birth() {
    days();
    var l = lack();
    $('#nc-saju').textContent = !l ? '생일(양력)을 넣으면 사주에 없는 기운을 채우는 한자에 ★를 붙여 드려요.'
      : l.length ? '아기 사주에 ' + words(l) + P(ELW[l[l.length - 1]], '이', '가') + ' 없어요. 채워 주는 한자에 ★를 붙였어요.' : '다섯 기운이 다 있는 사주예요. 뜻과 소리가 좋은 이름이면 돼요.';
    draw();
  }
  ['y', 'm', 'd', 'h'].forEach(function (x) { $('#nc-' + x).addEventListener('change', birth); });
  birth();

  /* ---------- 이름 추천 ---------- */
  function rec() {
    var sur = got[0], msg = $('#nc-rec-msg');
    msg.textContent = '';
    if (!sur) { msg.textContent = '맨 위에 성을 먼저 넣어 주세요.'; $('#nc-sur').focus(); return; }
    var g = document.querySelector('input[name="nc-g"]:checked').value;
    track('naming_rec', { page: 'standalone' });
    var list = NM.recommend(sur, g, lack(), 8);
    $('#nc-rec').innerHTML = list.map(function (it, i) {
      return '<button type="button" data-i="' + i + '"><b>' + esc(sur.r) + it.c1.r + it.c2.r + '</b><span>' + esc(sur.h) + it.c1.h + it.c2.h + '</span><small>' + it.c1.m.split('·')[0] + ' ' + it.c1.r + ', ' + it.c2.m.split('·')[0] + ' ' + it.c2.r + '</small><em>' + it.ev.total + '점</em></button>';
    }).join('') || '<p class="nc-wait">맞는 이름을 못 찾았어요. 성별을 바꿔 보세요.</p>';
    $('#nc-run').textContent = '다른 이름 뽑기';
    $('#nc-rec').querySelectorAll('button').forEach(function (b) {
      b.onclick = function () {
        var it = list[+b.getAttribute('data-i')];
        $('#nc-name').value = it.c1.r + it.c2.r;
        syl[1] = it.c1.r; syl[2] = it.c2.r; got[1] = it.c1; got[2] = it.c2; open = -1;
        draw();
        $('#nc-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    });
  }
  $('#nc-run').addEventListener('click', rec);
  /* 뒤로 가기로 돌아오면 칸에 남은 글자로 다시 그린다 */
  window.addEventListener('pageshow', function () { if ($('#nc-sur').value || $('#nc-name').value) { birth(); readInput(); } });
})();
