/* 궁합 점수 카드 그림 (1080×1920) — 첫 화면(app.js)과 /gunghap/(gunghap-two.js)이 같이 쓴다 (2026-12-26 app.js 에서 옮김)
 * 그림에는 이름·일간·점수만 들어가고 생일은 들어가지 않는다. */
(function () {
  'use strict';
  var CARD_EL_COLOR = { '목': '#3B9C69', '화': '#BC3E28', '토': '#B98D28', '금': '#6297DC', '수': '#2C69A8' };
  var SERIF_STACK = '"Noto Serif KR", "Nanum Myeongjo", Batang, serif';
  var SANS_STACK = '"Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  function rr(ctx, x, y, w, h, r) {
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
    else { ctx.beginPath(); ctx.rect(x, y, w, h); }
  }

  /* g = { aHan, aEl, aName, bHan, bEl, bName, score, tier, title } → Promise<canvas> */
  function build(g) {
    var fonts = ['600 190px ' + SERIF_STACK, '600 280px ' + SERIF_STACK, '600 56px ' + SERIF_STACK,
      '600 44px ' + SERIF_STACK, '400 34px ' + SANS_STACK, '700 32px ' + SANS_STACK];
    return Promise.all(fonts.map(function (ff) {
      return document.fonts.load(ff, '사주첩四柱궁합' + g.aHan + g.bHan);
    })).catch(function () {}).then(function () {
      var cv = document.createElement('canvas');
      cv.width = 1080; cv.height = 1920;
      var ctx = cv.getContext('2d');
      ctx.fillStyle = '#F6F1E8'; ctx.fillRect(0, 0, 1080, 1920);
      ctx.strokeStyle = '#211C15'; ctx.lineWidth = 4; ctx.strokeRect(36, 36, 1008, 1848);
      ctx.strokeStyle = '#D8CDB9'; ctx.lineWidth = 1.5; ctx.strokeRect(56, 56, 968, 1808);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#B8382D';
      rr(ctx, 498, 110, 84, 84, 14); ctx.fill();
      ctx.fillStyle = '#F6F1E8';
      ctx.font = '600 30px ' + SERIF_STACK;
      ctx.fillText('四', 540, 148); ctx.fillText('柱', 540, 184);
      ctx.fillStyle = '#B8382D';
      ctx.font = '700 32px ' + SANS_STACK;
      try { ctx.letterSpacing = '8px'; } catch (e) { /* 무시 */ }
      ctx.fillText('두 사람의 궁합', 548, 268);
      try { ctx.letterSpacing = '0px'; } catch (e) { /* 무시 */ }

      /* 이름 */
      ctx.fillStyle = '#211C15';
      ctx.font = '600 56px ' + SERIF_STACK;
      ctx.fillText(g.bName + '  ×  ' + g.aName, 540, 400, 900);

      /* 두 일간 한자 */
      ctx.font = '600 190px ' + SERIF_STACK;
      ctx.fillStyle = CARD_EL_COLOR[g.bEl];
      ctx.fillText(g.bHan, 330, 660);
      ctx.fillStyle = '#C9BFAC';
      ctx.font = '400 90px ' + SANS_STACK;
      ctx.fillText('×', 540, 630);
      ctx.font = '600 190px ' + SERIF_STACK;
      ctx.fillStyle = CARD_EL_COLOR[g.aEl];
      ctx.fillText(g.aHan, 750, 660);

      /* 점수 */
      ctx.fillStyle = '#B8382D';
      ctx.font = '600 280px ' + SERIF_STACK;
      var sw = ctx.measureText(String(g.score)).width;
      ctx.fillText(String(g.score), 505, 1070);
      ctx.fillStyle = '#6E6455';
      ctx.font = '600 56px ' + SERIF_STACK;
      ctx.fillText('점', 505 + sw / 2 + 60, 1060);
      ctx.fillStyle = '#211C15';
      ctx.font = '600 64px ' + SERIF_STACK;
      ctx.fillText(g.tier, 540, 1200);
      ctx.fillStyle = '#6E6455';
      ctx.font = '400 34px ' + SANS_STACK;
      ctx.fillText(g.title, 540, 1280);

      ctx.strokeStyle = '#D8CDB9'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(200, 1420); ctx.lineTo(880, 1420); ctx.stroke();

      ctx.fillStyle = '#40372B';
      ctx.font = '400 36px ' + SANS_STACK;
      ctx.fillText('생일만 넣으면 우리 궁합도 10초', 540, 1530);
      ctx.fillStyle = '#B8382D';
      ctx.font = '700 44px ' + SANS_STACK;
      ctx.fillText('sajucheop.com', 540, 1610);
      ctx.fillStyle = '#9A8F7E';
      ctx.font = '400 30px ' + SANS_STACK;
      ctx.fillText('@sajucheop', 540, 1680);
      return cv;
    });
  }

  window.GunghapCard = { build: build };
})();
