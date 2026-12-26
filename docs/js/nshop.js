/* 네이버 쇼핑커넥트 랜덤 상품 칸 — 사주첩·꿈첩·생일첩이 같이 쓴다.
 *  페이지에  <div class="nshop" data-nshop="선물"></div>  +  <script src="https://sajucheop.com/js/nshop.js" defer></script>
 *  상품 목록은 tools/build-nshop.mjs 가 구글 시트로 매일 만드는 /js/nshop-items.json.
 *  들어올 때마다 같은 분류부터 12개를 섞어 좌우로 넘기며 보여 주고(모자라면 다른 분류로 채움), 상품이 없으면 칸을 숨긴 채 둔다.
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
    s.textContent = '.nshop{box-sizing:border-box;max-width:720px;margin:28px auto;padding:14px;border:1px solid #E7E1D6;border-radius:14px;background:#FBF9F5}' +
      '.nshop .nshop-h{margin:0 0 10px;font-size:14px;font-weight:700;color:#3A332B;display:flex;align-items:center;gap:6px}' +
      '.nshop-ad{font-size:11px;font-weight:700;color:#03A94D;border:1px solid #9BDDB6;background:#EEF9F2;border-radius:5px;padding:1px 6px}' +
      '.nshop-g{position:relative;display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}.nshop-g::-webkit-scrollbar{display:none}' +
      '.nshop-g .nshop-i{flex:0 0 calc((100% - 16px)/3);min-width:0;box-sizing:border-box;scroll-snap-align:start}' +
      '.nshop .nshop-bs{margin-left:auto;display:flex;gap:6px}.nshop .nshop-b{width:36px;height:36px;margin:0;padding:0;border:1px solid #DDD4C5;border-radius:50%;background:#fff;color:#3A332B;display:flex;align-items:center;justify-content:center;cursor:pointer}.nshop .nshop-b:hover{border-color:#B5A891}.nshop .nshop-b svg{width:16px;height:16px;display:block}' +
      '.nshop-i{display:block;background:#fff;border:1px solid #ECE6DB;border-radius:10px;overflow:hidden;color:#2B2621;text-decoration:none}' +
      '.nshop-i:hover{border-color:#C9BBA4}' +
      '.nshop-im{aspect-ratio:1/1;background:#F3EFE8;display:flex;align-items:center;justify-content:center;color:#B5A891;font-size:26px}' +
      '.nshop-im img{width:100%;height:100%;object-fit:cover;display:block}' +
      '.nshop-t{padding:7px 8px 8px;font-size:12.5px;line-height:1.4}' +
      '.nshop-n{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:keep-all;min-height:35px}' +
      '.nshop-p{margin-top:3px;font-weight:700;font-size:13.5px;min-height:20px}.nshop-p span{white-space:nowrap}.nshop-r{color:#D6322B;margin-right:3px}' +
      '.nshop .nshop-note{margin:10px 0 0;font-size:11px;color:#8C8173;line-height:1.5}' +
      '@media(max-width:480px){.nshop-t{padding-left:7px;padding-right:5px}.nshop-p{font-size:12.5px;letter-spacing:-.4px}.nshop-r{margin-right:1px}}@media(max-width:480px){.nshop-g .nshop-i{flex-basis:calc((100% - 16px)/2.3)}}';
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
  /* 좌우로 넘기기: 버튼은 보이는 만큼, 가만히 두면 4초마다 하나씩. 손대는 동안·화면 밖·움직임 줄이기 설정에서는 저절로 넘기지 않는다 */
  function slide(g, h) {
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, hold = 0, over = false, seen = !window.IntersectionObserver;
    function w() { var a = g.children; return a.length > 1 ? a[1].offsetLeft - a[0].offsetLeft : g.clientWidth; }
    function go(n) {
      var max = g.scrollWidth - g.clientWidth, x = g.scrollLeft;
      if (max < 4) return;
      var to = n > 0 ? (x >= max - 4 ? 0 : Math.min(max, (Math.round(x / w()) + n) * w())) : (x <= 4 ? max : Math.max(0, (Math.round(x / w()) + n) * w()));
      g.scrollTo({ left: to, behavior: calm ? 'auto' : 'smooth' });
    }
    var bs = el('span', 'nshop-bs');
    [[-1, '이전 상품', 'M15 5l-7 7 7 7'], [1, '다음 상품', 'M9 5l7 7-7 7']].forEach(function (b) {
      var o = el('button', 'nshop-b'); o.type = 'button'; o.setAttribute('aria-label', b[1]);
      o.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + b[2] + '"/></svg>';
      o.addEventListener('click', function () { hold = Date.now() + 12000; go(b[0] * Math.max(1, Math.floor((g.clientWidth + 8) / w() + 0.1))); });
      bs.appendChild(o);
    });
    h.appendChild(bs);
    function rest() { hold = Date.now() + 12000; }
    ['touchstart', 'touchmove', 'wheel', 'pointerdown'].forEach(function (e) { g.addEventListener(e, rest, { passive: true }); });
    var box = g.parentNode;
    box.addEventListener('mouseenter', function () { over = true; }); box.addEventListener('mouseleave', function () { over = false; });
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }, { threshold: 0.5 }).observe(g);
    if (!calm) setInterval(function () { if (seen && !over && !document.hidden && Date.now() > hold && !box.contains(document.activeElement)) go(1); }, 4000);
  }
  function draw(box, all) {
    var cat = box.getAttribute('data-nshop') || '', L = pick(all, cat, 12), where = location.hostname + location.pathname;
    if (!L.length) return;
    css(); box.textContent = ''; box.classList.add('nshop');
    var h = el('p', 'nshop-h'); h.appendChild(el('span', 'nshop-ad', '광고')); h.appendChild(document.createTextNode('네이버 쇼핑 추천 상품')); box.appendChild(h);
    var g = el('div', 'nshop-g');
    L.forEach(function (x) {
      var a = el('a', 'nshop-i'); a.href = x.u; a.target = '_blank'; a.rel = 'sponsored nofollow noopener';
      var im = el('div', 'nshop-im');
      if (x.img) { var i = new Image(); i.alt = ''; i.loading = 'lazy'; i.referrerPolicy = 'no-referrer'; i.src = /(^|\/\/)shop-phinf\.pstatic\.net\//.test(x.img) ? x.img.split('?')[0] + '?type=f300' : x.img;   /* 작은 사진(약 18KB) */ i.onerror = function () { im.textContent = '🛍'; }; im.appendChild(i); } else im.textContent = '🛍';
      var t = el('div', 'nshop-t'); t.appendChild(el('div', 'nshop-n', x.n));
      if (fresh(x)) {
        var pr = el('div', 'nshop-p'); if (x.r > 0) pr.appendChild(el('span', 'nshop-r', x.r + '%'));
        pr.appendChild(document.createTextNode(' ')); pr.appendChild(el('span', '', Number(x.p).toLocaleString('ko-KR') + '원')); t.appendChild(pr);
      }
      a.appendChild(im); a.appendChild(t);
      a.addEventListener('click', function () { track('nshop_click', { item_name: x.n, item_category: x.c || '', where: where }); });
      g.appendChild(a);
    });
    box.appendChild(g); box.appendChild(el('p', 'nshop-note', NOTE)); box.hidden = false;
    if (L.length > 3) slide(g, h);
    track('nshop_view', { item_category: cat, where: where });
  }
  fetch(SRC).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    var all = (j && j.items || []).filter(function (x) { return x && x.u && x.n && /^https:\/\/([a-z0-9-]+\.)*(naver\.me|naver\.com)\//.test(x.u); });
    if (!all.length) { giveUp(); return; }
    Array.prototype.forEach.call(boxes, function (b) { draw(b, all); });
  }).catch(giveUp);
})();
