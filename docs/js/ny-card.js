/* 2027 신년 인사 카드 — /2027/card/ (tools/build-2027-card.mjs). 캔버스로만 그리고 서버로 보내지 않는다.
 * 이벤트: nycard_make {ddi, theme} / nycard_save / nycard_share */
(function () {
  var f = document.getElementById('nyc-form');
  if (!f) return;
  var out = document.getElementById('nyc-out');
  var D = {}; try { D = JSON.parse(document.getElementById('nyc-data').textContent); } catch (e) {}
  var ONE = D.one || [], DDI = D.ddi || [];
  var HEAD = [['새해 복 많이', '받으세요'], ['근하신년', '謹賀新年'], ['행복한', '2027년 되세요']];
  var THEME = {
    red: { bg: ['#8E2A22', '#5E1814'], ink: '#FFF6E6', sub: '#F2D3A2', line: '#E3B76C', mark: 'rgba(255,240,220,.07)' },
    navy: { bg: ['#23305A', '#141B36'], ink: '#FFFFFF', sub: '#C9D3F2', line: '#E3C27A', mark: 'rgba(255,255,255,.06)' },
    ivory: { bg: ['#FBF6EC', '#EFE3CC'], ink: '#3A2A1E', sub: '#8A6A43', line: '#B8382D', mark: 'rgba(184,56,45,.07)' }
  };
  function ev(n, p) { try { if (window.gtag) gtag('event', n, p || {}); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var q = /[?&]d=(\d{1,2})(&|$)/.exec(location.search);
  if (q && +q[1] < 12) f.ddi.value = q[1];
  var ex = document.getElementById('nyc-ex');
  if (ex) ex.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { f.msg.value = b.textContent.slice(0, 44); f.scrollIntoView({ behavior: 'smooth' }); } });

  function wrap(x, text, maxW) {
    var words = String(text).split(' '), lines = [], cur = '';
    words.forEach(function (wd) {
      var t = cur ? cur + ' ' + wd : wd;
      if (x.measureText(t).width <= maxW) { cur = t; return; }
      if (cur) lines.push(cur);
      cur = wd;
      while (x.measureText(cur).width > maxW) { var i = cur.length; while (i > 1 && x.measureText(cur.slice(0, i)).width > maxW) i--; lines.push(cur.slice(0, i)); cur = cur.slice(i); }
    });
    if (cur) lines.push(cur);
    return lines;
  }
  function draw() {
    var S = 1080, c = document.createElement('canvas'); c.width = c.height = S;
    var x = c.getContext('2d'), th = THEME[f.theme.value] || THEME.red;
    var b = +f.ddi.value || 0, head = HEAD[+f.head.value] || HEAD[0], to = f.to.value.trim();
    var serif = '"Noto Serif KR", "Nanum Myeongjo", serif', sans = '"Noto Sans KR", sans-serif';
    var g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, th.bg[0]); g.addColorStop(1, th.bg[1]);
    x.fillStyle = g; x.fillRect(0, 0, S, S);
    /* 정미년 未 큰 글자 바탕 */
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = th.mark; x.font = '700 720px ' + serif; x.fillText('未', S / 2, S / 2 + 30);
    x.strokeStyle = th.line; x.lineWidth = 4; x.strokeRect(46, 46, S - 92, S - 92);
    x.lineWidth = 1.5; x.strokeRect(62, 62, S - 124, S - 124);
    [[62, 62], [S - 62, 62], [62, S - 62], [S - 62, S - 62]].forEach(function (p) { x.beginPath(); x.arc(p[0], p[1], 14, 0, Math.PI * 2); x.fillStyle = th.line; x.fill(); });
    x.fillStyle = th.sub; x.font = '600 38px ' + sans; x.fillText('2027 정미년 丁未年 · 붉은 양의 해', S / 2, 170);
    var y = 250;
    if (to) { x.fillStyle = th.ink; x.font = '600 52px ' + serif; x.fillText(to + '께', S / 2, y); y += 40; }
    x.fillStyle = th.ink; x.font = '700 104px ' + serif;
    x.fillText(head[0], S / 2, y + 110); x.fillText(head[1], S / 2, y + 240);
    y += 340;
    if (f.one.checked && ONE[b]) {
      x.fillStyle = th.line; x.fillRect(S / 2 - 40, y, 80, 3); y += 52;
      x.fillStyle = th.sub; x.font = '700 36px ' + sans; x.fillText(DDI[b] + '띠의 2027년', S / 2, y); y += 54;
      x.fillStyle = th.ink; x.font = '500 36px ' + sans;
      wrap(x, ONE[b], S - 280).slice(0, 2).forEach(function (l) { x.fillText(l, S / 2, y); y += 50; });
      y += 20;
    } else y += 40;
    x.fillStyle = th.ink; x.font = '500 38px ' + sans;
    wrap(x, f.msg.value.trim(), S - 260).slice(0, 2).forEach(function (l) { x.fillText(l, S / 2, Math.min(y, 900)); y += 54; });
    var from = f.from.value.trim();
    if (from) { x.fillStyle = th.sub; x.font = '600 36px ' + sans; x.fillText(from, S / 2, 976); }
    x.globalAlpha = 0.55; x.fillStyle = th.sub; x.font = '400 22px ' + sans; x.fillText('sajucheop.com/2027', S / 2, S - 26); x.globalAlpha = 1;
    return c;
  }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var go = function () {
      var c = draw(), url = c.toDataURL('image/png'), name = '2027-신년카드.png', d = f.ddi.value;
      out.innerHTML = '<img src="' + url + '" alt="' + esc((f.to.value.trim() || '') + ' 2027 신년 인사 카드') + '">' +
        '<div class="nyc-btns"><a class="nyc-dl" href="' + url + '" download="' + name + '">이미지 저장</a><button type="button" class="nyc-share">보내기</button></div>' +
        '<p class="form-microcopy">저장이 안 되면 카드 그림을 길게 눌러 "이미지 저장"을 고르세요.</p>';
      out.hidden = false;
      out.scrollIntoView({ block: 'start', behavior: 'smooth' });
      ev('nycard_make', { ddi: d, theme: f.theme.value });
      out.querySelector('.nyc-dl').addEventListener('click', function () { ev('nycard_save', { ddi: d }); });
      out.querySelector('.nyc-share').addEventListener('click', function () {
        c.toBlob(function (bl) {
          var file = bl && window.File ? new File([bl], name, { type: 'image/png' }) : null;
          if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({ files: [file], title: '2027 신년 인사 카드' }).then(function () { ev('nycard_share', { ddi: d }); }).catch(function () {});
          } else if (navigator.share) {
            navigator.share({ title: '2027 신년 인사 카드 만들기', url: location.origin + '/2027/card/?utm_source=share' }).catch(function () {});
          } else {
            window.alert('이 브라우저는 바로 보내기를 지원하지 않아요. 카드 그림을 저장한 뒤 카톡에서 보내 주세요.');
          }
        }, 'image/png');
      });
    };
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('700 104px "Noto Serif KR"', '새해복未근하신년'), document.fonts.load('500 36px "Noto Sans KR"', '띠의 해')]).then(go, go);
    else go();
  });
})();
