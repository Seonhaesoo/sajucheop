/* 네이버 쇼핑커넥트 랜덤 상품 칸 — 사주첩·꿈첩·생일첩이 같이 쓴다.
 *  페이지에  <div class="nshop" data-nshop="선물"></div>  +  <script src="https://sajucheop.com/js/nshop.js" defer></script>
 *  상품 목록은 tools/build-nshop.mjs 가 구글 시트로 매일 만드는 /js/nshop-items.json.
 *  들어올 때마다 같은 분류에서 3개를 섞어 보여 주고(모자라면 다른 분류로 채움), 상품이 없으면 칸을 숨긴 채 둔다.
 *  쿠팡과 번갈아: 페이지에 광고 차례(window.__adN)가 있으면 네이버 차례에만 그린다(생일첩·꿈첩 build 의 AD_TURN).
 *  이벤트: nshop_view / nshop_click {item_name, item_category, where}
 */
(function () {
  var boxes = document.querySelectorAll('[data-nshop]');
  if (window.__adN === false) return;                    /* 이번엔 쿠팡 차례 */
  var turn = window.__adN === true, spot = turn && document.querySelector('.cp-dyn');
  function giveUp() { if (turn && window.__cpRun) window.__cpRun(); }   /* 네이버 상품을 못 그리면 쿠팡으로 */
  if (spot) {                                            /* 네이버 차례: 쿠팡 첫 자리(글 중간)에 한 칸만 */
    var one = boxes[0];
    if (!one) { one = document.createElement('div'); one.setAttribute('data-nshop', ''); one.hidden = true; }
    spot.parentNode.insertBefore(one, spot);
    boxes = [one];
  }
  if (!boxes.length) { giveUp(); return; }
  var SRC = 'https://sajucheop.com/js/nshop-items.json';
  var NOTE = '이 칸은 네이버 쇼핑 커넥트 활동의 일환으로, 판매 시 수수료를 제공받습니다.';
  function track(n, p) { try { if (window.gtag) gtag('event', n, p || {}); } catch (e) {} }
  function css() {
    if (document.getElementById('nshop-css')) return;
    var s = document.createElement('style'); s.id = 'nshop-css';
    s.textContent = '.nshop{margin:28px 0;padding:14px;border:1px solid #E7E1D6;border-radius:14px;background:#FBF9F5}' +
      '.nshop .nshop-h{margin:0 0 10px;font-size:14px;font-weight:700;color:#3A332B;display:flex;align-items:center;gap:6px}' +
      '.nshop-ad{font-size:11px;font-weight:700;color:#03A94D;border:1px solid #9BDDB6;background:#EEF9F2;border-radius:5px;padding:1px 6px}' +
      '.nshop-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}' +
      '.nshop-i{display:block;background:#fff;border:1px solid #ECE6DB;border-radius:10px;overflow:hidden;color:#2B2621;text-decoration:none}' +
      '.nshop-i:hover{border-color:#C9BBA4}' +
      '.nshop-im{aspect-ratio:1/1;background:#F3EFE8;display:flex;align-items:center;justify-content:center;color:#B5A891;font-size:26px}' +
      '.nshop-im img{width:100%;height:100%;object-fit:cover;display:block}' +
      '.nshop-t{padding:7px 8px 8px;font-size:12.5px;line-height:1.4}' +
      '.nshop-n{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:keep-all;min-height:35px}' +
      '.nshop-p{margin-top:3px;font-weight:700;font-size:13.5px;min-height:20px}.nshop-p span{white-space:nowrap}.nshop-r{color:#D6322B;margin-right:3px}' +
      '.nshop .nshop-note{margin:10px 0 0;font-size:11px;color:#8C8173;line-height:1.5}' +
      '@media(max-width:480px){.nshop-t{padding-left:7px;padding-right:5px}.nshop-p{font-size:12.5px;letter-spacing:-.4px}.nshop-r{margin-right:1px}}@media(max-width:380px){.nshop-g{gap:6px}.nshop-t{font-size:12px}}';
    document.head.appendChild(s);
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(all, cat, n) {
    var same = shuffle(all.filter(function (x) { return cat && x.c === cat; }));
    var rest = shuffle(all.filter(function (x) { return !cat || x.c !== cat; }));
    if (cat) rest = rest.filter(function (x) { return !x.c; }).concat(rest.filter(function (x) { return x.c; }));   /* 분류 없는 것 먼저 */
    return same.concat(rest).slice(0, n);
  }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  /* 가격은 읽은 지 7일까지만 보인다 — 오래된 가격이 남지 않게 */
  function fresh(x) { return x.p > 0 && /^\d{4}-\d\d-\d\d$/.test(x.pd || '') && Date.now() - Date.parse(x.pd + 'T00:00:00+09:00') < 8 * 864e5; }
  function draw(box, all) {
    var cat = box.getAttribute('data-nshop') || '', L = pick(all, cat, 3), where = location.hostname + location.pathname;
    if (!L.length) return;
    css(); box.textContent = ''; box.classList.add('nshop');
    var h = el('p', 'nshop-h'); h.appendChild(el('span', 'nshop-ad', '광고')); h.appendChild(document.createTextNode('네이버 쇼핑 추천 상품')); box.appendChild(h);
    var g = el('div', 'nshop-g'), day = '';
    L.forEach(function (x) {
      var a = el('a', 'nshop-i'); a.href = x.u; a.target = '_blank'; a.rel = 'sponsored nofollow noopener';
      var im = el('div', 'nshop-im');
      if (x.img) { var i = new Image(); i.alt = ''; i.loading = 'lazy'; i.referrerPolicy = 'no-referrer'; i.src = /(^|\/\/)shop-phinf\.pstatic\.net\//.test(x.img) ? x.img.split('?')[0] + '?type=f300' : x.img;   /* 작은 사진(약 18KB) */ i.onerror = function () { im.textContent = '🛍'; }; im.appendChild(i); } else im.textContent = '🛍';
      var t = el('div', 'nshop-t'); t.appendChild(el('div', 'nshop-n', x.n));
      if (fresh(x)) {
        var pr = el('div', 'nshop-p'); if (x.r > 0) pr.appendChild(el('span', 'nshop-r', x.r + '%'));
        pr.appendChild(document.createTextNode(' ')); pr.appendChild(el('span', '', Number(x.p).toLocaleString('ko-KR') + '원')); t.appendChild(pr);
        if (!day || x.pd < day) day = x.pd;
      }
      a.appendChild(im); a.appendChild(t);
      a.addEventListener('click', function () { track('nshop_click', { item_name: x.n, item_category: x.c || '', where: where }); });
      g.appendChild(a);
    });
    box.appendChild(g); box.appendChild(el('p', 'nshop-note', NOTE + (day ? ' 가격은 ' + (+day.slice(5, 7)) + '월 ' + (+day.slice(8, 10)) + '일 기준이라 달라질 수 있어요.' : ''))); box.hidden = false;
    track('nshop_view', { item_category: cat, where: where });
  }
  fetch(SRC).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    var all = (j && j.items || []).filter(function (x) { return x && x.u && x.n && /^https:\/\/([a-z0-9-]+\.)*(naver\.me|naver\.com)\//.test(x.u); });
    if (!all.length) { giveUp(); return; }
    Array.prototype.forEach.call(boxes, function (b) { draw(b, all); });
  }).catch(giveUp);
})();
