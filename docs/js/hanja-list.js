/* 이름 한자 음 페이지 — 거르기(오행·뜻·획수)와 고른 한자를 이름 풀이로 넘기기.
 * 고른 한자·성·이름은 주소·통계에 싣지 않는다. 다음 글자를 고르러 가는 동안만 이 탭(sessionStorage)에 두고, 이름 풀이가 읽으면 지운다. */
(function () {
  var L = document.querySelector('.hj-list'); if (!L) return;
  var S = L.getAttribute('data-s'), R = L.getAttribute('data-rel'), K = 'sj.hanja.pick', GO = 'sj.hanja.go';
  var li = [].slice.call(L.children), F = document.querySelector('.hj-f');
  var get = function () { try { return JSON.parse(sessionStorage.getItem(K) || 'null'); } catch (e) { return null; } };
  var put = function (k, v) { try { if (v) sessionStorage.setItem(k, v); else sessionStorage.removeItem(k); return true; } catch (e) { return false; } };
  var ev = function (n) { try { if (window.gtag) gtag('event', n); } catch (e) { /* 무시 */ } };
  var jb = function (w) { var c = w.charCodeAt(w.length - 1) - 44032; return c >= 0 && c < 11172 ? c % 28 : 0; };
  var el = function (tag, cls, txt) { var x = document.createElement(tag); if (cls) x.className = cls; if (txt) x.textContent = txt; return x; };

  var st = el('style');
  st.textContent = '.hj-list li{cursor:pointer}.hj-list li.on{background:#FBF3E6}'
    + '.hj-tip{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:40px;margin:0!important;font-size:13px!important;color:var(--muted)!important}'
    + '.hj-tip button{min-height:40px;padding:0 10px;border:0;background:none;color:var(--seal);font:600 13px inherit;cursor:pointer}'
    + '.hj-pickb{min-height:40px;padding:0 10px;margin-left:8px;border:1px solid var(--ink);border-radius:10px;background:#fff;color:var(--ink);font:inherit;font-size:13.5px;font-weight:600;cursor:pointer}'
    + '.hj-list li>.hj-r{display:flex;align-items:center}'
    + '.hj-try{grid-column:1/-1;margin:8px 0 2px;padding:12px;border-radius:12px;background:#FFFDF9;border:1px solid #E8D5B5;cursor:default}'
    + '.hj-try p{margin:0 0 8px!important;font-size:14.5px!important;font-weight:600;color:var(--ink)!important}'
    + '.hj-nm{display:flex;align-items:center;gap:6px}.hj-nm input{flex:1 1 0;width:0;min-width:0;min-height:48px;padding:0 4px;border:1px solid var(--line);border-radius:10px;background:#fff;font:18px inherit;font-size:18px;text-align:center}'
    + '.hj-nm b{flex:0 0 auto;min-width:64px;min-height:48px;display:flex;align-items:center;justify-content:center;border-radius:10px;background:#FBF3E6;font-size:18px!important}'
    + '.hj-bt{display:flex;gap:6px;margin-top:8px}.hj-bt button{flex:1 1 0;min-height:46px;padding:4px 8px;border-radius:10px;border:1px solid var(--ink);background:#fff;color:var(--ink);font:inherit;font-size:14px;font-weight:700;cursor:pointer}.hj-bt button.m{background:var(--ink);color:#fff}'
    + '.hj-sw{min-height:40px;margin-top:6px;padding:0 6px;border:0;background:none;color:var(--muted);font:inherit;font-size:13px;text-decoration:underline;cursor:pointer}'
    + '.hj-try small{display:block;margin-top:6px;font-size:12.5px;color:var(--seal)}'
    + '.hj-had{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 8px;padding:6px 6px 6px 12px;border:1px solid var(--seal);border-radius:12px;background:#FBF3E6;font-size:14.5px;color:var(--ink)}.hj-had button{flex:none;min-height:40px;padding:0 10px;border:0;background:none;color:var(--muted);font:inherit;font-size:13px;cursor:pointer}';
  document.head.appendChild(st);

  /* ---------- 거르기 — 세 조건이 함께 걸리고, 남는 글자가 없는 조건은 고를 수 없게 ---------- */
  var f = { el: '', t: '', w: '' };
  var tip = el('p', 'hj-tip'), tipT = el('span'), tipB = el('button', '', '조건 지우기');
  tipT.setAttribute('role', 'status'); tipB.type = 'button'; tip.appendChild(tipT); tip.appendChild(tipB); L.parentNode.insertBefore(tip, L);
  var has = { el: function (x, v) { return x.getAttribute('data-el') === v; }, w: function (x, v) { return x.getAttribute('data-w') === v; }, t: function (x, v) { return (' ' + x.getAttribute('data-t') + ' ').indexOf(' ' + v + ' ') >= 0; } };
  var num = function (k, v) { return li.filter(function (x) { return Object.keys(f).every(function (j) { var w = j === k ? v : f[j]; return !w || has[j](x, w); }); }).length; };
  function draw() {
    var n = num('', ''), any = f.el || f.t || f.w;
    li.forEach(function (x) { x.hidden = !Object.keys(f).every(function (j) { return !f[j] || has[j](x, f[j]); }); });
    tipT.textContent = any ? li.length + '자 중 ' + n + '자' : '마음에 드는 한자를 고르세요';
    tipB.hidden = !any;
    if (!F) return;
    [].forEach.call(F.querySelectorAll('button'), function (b) {
      var v = b.getAttribute('data-el'), c = num('el', v);
      b.setAttribute('aria-pressed', String(v === f.el));
      if (v) { b.querySelector('i').textContent = c; b.disabled = !c && v !== f.el; }
    });
    [].forEach.call(F.querySelectorAll('select'), function (s) {
      var k = s.getAttribute('data-f'); s.value = f[k]; s.className = f[k] ? 'on' : '';
      [].forEach.call(s.options, function (o) { if (!o.value) return; var c = num(k, o.value); o.textContent = o.textContent.replace(/\(\d+\)$/, '(' + c + ')'); o.disabled = !c && o.value !== f[k]; });
    });
  }
  if (F) {
    F.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { f.el = b.getAttribute('data-el'); draw(); } });
    F.addEventListener('change', function (e) { var k = e.target.getAttribute('data-f'); if (k) { f[k] = e.target.value; draw(); } });
  }
  tipB.addEventListener('click', function () { f = { el: '', t: '', w: '' }; draw(); });
  /* 뒤로 가기로 돌아오면 브라우저가 고르기 칸만 되살려 목록과 어긋난다 */
  window.addEventListener('pageshow', draw);
  draw();

  /* ---------- 고르기 ---------- */
  li.forEach(function (x) {
    var r = el('span', 'hj-r'), b = el('button', 'hj-pickb', '고르기'); b.type = 'button';
    b.setAttribute('aria-label', x.id.slice(2) + ' ' + x.querySelector('b').textContent + ' 고르기');
    r.appendChild(x.lastElementChild); r.appendChild(b); x.appendChild(r);
  });
  /* q = { s: 성, c: [[음, 한자|''], [음, 한자|'']] } — 이름 풀이가 읽는 꼴(#s=&n=&nh=)로 */
  function go(q) {
    var c = q.c.filter(function (x) { return x[0]; }), E = encodeURIComponent;
    var h = 's=' + E(q.s) + '&n=' + E(c.map(function (x) { return x[0]; }).join('')) + '&nh=' + E(c.map(function (x) { return x[1]; }).join(','));
    put(K, ''); ev('hanja_try_go');
    location.href = R + 'naming/pulyi/' + (put(GO, h) ? '' : '#' + h);
  }
  /* 다른 음 바둑판에서 그 음의 주소를 찾는다 */
  var page = function (r) { var a = [].filter.call(document.querySelectorAll('.hj-grid a'), function (x) { return x.querySelector('b').textContent === r; })[0]; return a && a.getAttribute('href'); };

  var had = get(), wait = -1;
  if (had && had.c && had.c.length === 2) wait = had.c[0][0] === S && !had.c[0][1] ? 0 : had.c[1][0] === S && !had.c[1][1] ? 1 : -1;
  if (wait >= 0) {
    var o = had.c[1 - wait], bar = el('div', 'hj-had'), x = el('button', '', '지우기'); x.type = 'button';
    bar.appendChild(el('span', '', had.s + ' ' + had.c.map(function (c) { return c[0] + (c[1] ? '(' + c[1] + ')' : ''); }).join(' ') + " — 이제 '" + S + "' 한자를 고르세요"));
    bar.appendChild(x); (F || tip).parentNode.insertBefore(bar, F || tip);
    x.addEventListener('click', function () { put(K, ''); wait = -1; bar.remove(); });
    if (!o[1]) { wait = -1; bar.remove(); }
  }

  var fm = el('form', 'hj-try'), first = true, cur = null;
  fm.noValidate = true; fm.autocomplete = 'off';
  fm.innerHTML = '<p></p><div class="hj-nm"><input name="s" maxlength="1" placeholder="성" aria-label="성"><b></b><input name="n" maxlength="1" placeholder="다른 자" aria-label="이름의 다른 글자"></div>'
    + '<button type="button" class="hj-sw"></button><div class="hj-bt"><button type="button" class="x" hidden></button><button type="submit" class="m">이름 풀이 보기</button></div><small role="status"></small>';
  var nm = fm.querySelector('.hj-nm'), me = nm.querySelector('b'), is = fm.elements.s, io = fm.elements.n, sw = fm.querySelector('.hj-sw'), nx = fm.querySelector('.x'), sm = fm.querySelector('small');
  function order() {
    if (first) nm.insertBefore(me, io); else nm.insertBefore(io, me);
    sw.textContent = "'" + S + "' 자를 " + (first ? '뒤로' : '앞으로') + ' 옮기기';
  }
  function next() { var r = io.value.trim(), p = /^[가-힣]$/.test(r) && page(r); nx.hidden = !p; if (p) nx.textContent = "'" + r + "' 한자도 고르기"; }
  function read(needN) {
    var s = is.value.trim(), r = io.value.trim();
    if (!/^[가-힣]$/.test(s)) { sm.textContent = '성을 한글 한 글자로 적어 주세요.'; is.focus(); return null; }
    if (r ? !/^[가-힣]$/.test(r) : needN) { sm.textContent = '이름의 다른 글자를 한글 한 글자로 적어 주세요.'; io.focus(); return null; }
    sm.textContent = '';
    var a = [S, cur], b = [r, ''];
    return { s: s, c: first ? [a, b] : [b, a] };
  }
  L.addEventListener('click', function (e) {
    if (e.target.closest('.hj-try')) return;
    var x = e.target.closest('li'); if (!x) return;
    cur = x.id.slice(2);
    if (wait >= 0) { had.c[wait][1] = cur; go(had); return; }
    li.forEach(function (y) { y.classList.toggle('on', y === x); });
    var rd = x.querySelector('b').textContent.trim();
    fm.querySelector('p').textContent = cur + ' ' + rd + (jb(rd) ? '을' : '를') + ' 넣은 이름';
    me.textContent = S + ' ' + cur; sm.textContent = '';
    if (fm.parentNode !== x) { x.appendChild(fm); ev('hanja_try'); }
    order(); next(); if (!is.value) is.focus();
  });
  sw.addEventListener('click', function () { first = !first; order(); });
  io.addEventListener('input', next);
  nx.addEventListener('click', function () {
    var q = read(true); if (!q) return;
    if (put(K, JSON.stringify(q))) location.href = page(io.value.trim()); else go(q);
  });
  fm.addEventListener('submit', function (e) { e.preventDefault(); var q = read(false); if (q) go(q); });
})();
