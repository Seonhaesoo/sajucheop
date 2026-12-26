/* Korean clock hint for the English and Japanese calculators (2026-12-26).
 * Those pages take a UTC offset. "UTC+9 · Seoul" is wrong for births inside Korean summer time (1948-51, 1955-60, 1987-88)
 * or the UTC+8:30 years (1954-61), so when UTC+9 is chosen for such a date we say so and offer the right offset in one tap.
 * The periods come from js/manseryeok.js, the same table the Korean pages use. */
(function () {
  'use strict';
  var M = window.Manseryeok;
  if (!M) return;
  var X = M._internals;
  var T = {
    en: function (u) { return ['Born in Korea? The clock there was on ' + u + ' that day.', 'Use ' + u]; },
    ja: function (u) { return ['韓国生まれの方へ：この日の韓国の時計は' + u + 'でした。', u + 'にする']; }
  };
  function label(min) { return 'UTC+' + Math.floor(min / 60) + (min % 60 ? ':' + min % 60 : ''); }
  /* read() → { y, m, d, h, mi, unknown }, tz: the offset <select>, inputs: elements to watch */
  window.KrClock = function (tz, inputs, read, lang) {
    var p = document.createElement('p'), btn = document.createElement('button'), span = document.createElement('span');
    p.className = 'notice'; p.setAttribute('role', 'status'); p.style.cssText = 'margin:8px 0 0'; p.hidden = true;
    btn.type = 'button'; btn.style.cssText = 'display:block;min-height:40px;margin-top:4px;padding:0 14px;border:1px solid currentColor;border-radius:10px;background:none;color:inherit;font:inherit;font-weight:700;cursor:pointer';
    p.appendChild(span); p.appendChild(btn);
    var host = tz.closest('.nm-row, .bz-row, .kn-row') || tz;
    host.parentNode.insertBefore(p, host.nextSibling);
    function draw() {
      var q = read(), off = q && !q.unknown && q.y ? X.utcOffsetMinutes(q.y, q.m, q.d) + X.summerTimeMinutes(q.y, q.m, q.d, q.h * 60 + q.mi) : 540;
      p.hidden = tz.value !== '540' || off === 540;
      if (p.hidden) return;
      var t = (T[lang] || T.en)(label(off));
      span.textContent = t[0]; btn.textContent = t[1];
      btn.onclick = function () {
        if (![].some.call(tz.options, function (o) { return o.value === String(off); })) tz.add(new Option(label(off), off));
        tz.value = String(off); draw();
        tz.dispatchEvent(new Event('change', { bubbles: true }));
      };
    }
    inputs.concat(tz).forEach(function (el) { if (el) el.addEventListener('change', draw); });
    draw();
  };
})();
