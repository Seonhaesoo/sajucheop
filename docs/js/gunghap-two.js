/* 두 사람 생일로 바로 궁합 — /gunghap/ (2026-12-26)
 * 지금까지는 상대에게 링크를 보내야만 두 생일로 궁합을 볼 수 있었다. 여기서는 한 사람이 둘 다 넣고 바로 본다.
 * 점수·문장은 js/gunghap.js(첫 화면 궁합과 같은 계산) 그대로. 입력한 생일은 저장하지도 보내지도 않는다.
 * 첫 화면 명식첩에 끼워 둔 사람이 이 기기에 있으면 이름 단추로 불러온다(읽기만 한다). */
(function () {
  'use strict';
  var root = document.getElementById('g2'), out = document.getElementById('g2-out');
  var M = window.Manseryeok, G = window.Gunghap;
  if (!root || !out || !M || !G) return;
  var f = root.querySelector('form'), E = f.elements, msg = root.querySelector('.g2-msg');
  var SLUG = ['gapmok', 'eulmok', 'byeonghwa', 'jeonghwa', 'muto', 'gito', 'gyeonggeum', 'singeum', 'imsu', 'gyesu'];
  var TIMES = [['', '태어난 시간 모름'], ['00:30', '자시 23:30~01:29'], ['02:30', '축시 01:30~03:29'], ['04:30', '인시 03:30~05:29'],
    ['06:30', '묘시 05:30~07:29'], ['08:30', '진시 07:30~09:29'], ['10:30', '사시 09:30~11:29'], ['12:30', '오시 11:30~13:29'],
    ['14:30', '미시 13:30~15:29'], ['16:30', '신시 15:30~17:29'], ['18:30', '유시 17:30~19:29'], ['20:30', '술시 19:30~21:29'],
    ['22:30', '해시 21:30~23:29']];
  var esc = G.escapeHtml;
  function ev(n, p) { try { if (window.gtag) window.gtag('event', n, p || {}); } catch (e) { /* 무시 */ } }
  function fill(sel, list, val) {
    sel.innerHTML = list.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('');
    sel.value = String(val);
  }
  function range(a, b, suf) { var o = []; for (var i = a; i <= b; i++) o.push([i, i + suf]); return o; }
  function setCal(k, lunar) {
    f.querySelector('[name=' + k + 'c][value=' + (lunar ? 'lunar' : 'solar') + ']').checked = true;
    E[k + 'l'].parentNode.hidden = !lunar;
  }

  function book() {
    try { var a = JSON.parse(localStorage.getItem('sajucheop.book.v1') || '[]'); return Array.isArray(a) ? a.filter(function (p) { return p && p.year && p.month && p.day; }).slice(0, 10) : []; } catch (e) { return []; }
  }
  var saved = book(), used = { a: null, b: null };   /* 불러온 사람은 정확한 시각을 그대로 쓴다 */

  var years = []; for (var y = new Date().getFullYear(); y >= 1930; y--) years.push([y, y + '년']);
  ['a', 'b'].forEach(function (k) {
    fill(E[k + 'y'], years, 1990); fill(E[k + 'm'], range(1, 12, '월'), 1); fill(E[k + 'd'], range(1, 31, '일'), 1); fill(E[k + 't'], TIMES, '');
    var set = f.querySelector('[data-p=' + k + ']'), chips = set.querySelector('.g2-saved');
    set.addEventListener('change', function (e) {
      if (e.target.name !== k + 'n') used[k] = null;
      if (e.target.name === k + 'c') setCal(k, e.target.value === 'lunar');
    });
    chips.innerHTML = (saved.length ? '<span>저장한 사람</span>' : '') + saved.map(function (p, i) { return '<button type="button" data-i="' + i + '">' + esc(p.name || (p.self ? '나' : p.year + '.' + p.month + '.' + p.day)) + '</button>'; }).join('');
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var p = saved[+b.getAttribute('data-i')], lu = p.calMode === 'lunar' && p.lunar;
      E[k + 'n'].value = p.name || '';
      setCal(k, !!lu);
      E[k + 'l'].checked = !!(lu && lu.leap);
      E[k + 'y'].value = String(lu ? lu.y : p.year); E[k + 'm'].value = String(lu ? lu.m : p.month); E[k + 'd'].value = String(lu ? lu.d : p.day);
      E[k + 't'].value = p.unknownTime ? '' : TIMES[1 + Math.floor((p.hour * 60 + (p.minute || 0) + 30) / 120) % 12][0];
      used[k] = p;
    });
  });

  /* 입력 → 만세력. 없는 날짜면 안내 문장을 던진다 */
  function person(k, who) {
    if (used[k]) {
      var p = used[k];
      return M.compute({ year: p.year, month: p.month, day: p.day, hour: p.unknownTime ? 12 : p.hour, minute: p.unknownTime ? 0 : p.minute || 0, unknownTime: !!p.unknownTime, gender: p.gender || 'F', applySolarTime: p.applySolarTime !== false });
    }
    var Y = +E[k + 'y'].value, Mo = +E[k + 'm'].value, D = +E[k + 'd'].value, t = E[k + 't'].value;
    if (f.querySelector('[name=' + k + 'c]:checked').value === 'lunar') {
      var c = new window.KoreanLunarCalendar();
      if (!c.setLunarDate(Y, Mo, D, E[k + 'l'].checked)) throw { say: who + ' 음력 날짜가 달력에 없어요. 다시 확인해 주세요.' };
      var s = c.getSolarCalendar(); Y = s.year; Mo = s.month; D = s.day;
    } else if (new Date(Y, Mo - 1, D).getDate() !== D) throw { say: who + ' 생일을 확인해 주세요. ' + Mo + '월에는 ' + D + '일이 없어요.' };
    return M.compute({ year: Y, month: Mo, day: D, hour: t ? +t.split(':')[0] : 12, minute: t ? +t.split(':')[1] : 0, unknownTime: !t, gender: 'F', applySolarTime: true });
  }

  /* 결과 보내기 — 그림은 첫 화면과 같은 카드, 링크는 첫 화면이 이미 쓰는 #g= (주소의 # 뒤는 서버로 가지 않는다) */
  var last = null;
  function say(t) { var p = out.querySelector('.g2-say'); if (p) p.textContent = t; }
  function sendImage(btn) {
    var c = last.card; btn.disabled = true;
    window.GunghapCard.build(c).then(function (cv) {
      cv.toBlob(function (blob) {
        btn.disabled = false;
        if (!blob || !last || last.card !== c) return;
        var name = '사주첩-궁합-' + c.score + '점.jpg', pic = out.querySelector('.g2-pic'), file = null, can = false;
        pic.innerHTML = '<img alt="' + esc(c.bName + ' × ' + c.aName) + ' 궁합 ' + c.score + '점" src="' + cv.toDataURL('image/jpeg', 0.92) + '">';
        pic.hidden = false;
        try { file = new File([blob], name, { type: blob.type }); can = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) && !!(navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) { can = false; }
        if (can) { say('그림을 길게 누르면 저장할 수도 있어요.'); navigator.share({ files: [file], title: '사주첩 — 궁합 카드' }).catch(function () { /* 닫음 */ }); return; }
        if (/Instagram|FBAN|FBAV|FB_IAB|KAKAOTALK|NAVER\(inapp|Line\/|DaumApps/i.test(navigator.userAgent)) { say('아래 그림을 길게 눌러 저장한 뒤 보내 주세요.'); return; }
        var url = URL.createObjectURL(blob), a = document.createElement('a');
        a.download = name; a.href = url; a.click();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        say('그림을 저장했어요. 대화방에 올려 보내세요.');
      }, 'image/jpeg', 0.92);
    }).catch(function () { btn.disabled = false; say('그림을 만들지 못했어요. 다시 눌러 주세요.'); });
  }
  function sendLink() {
    var url = location.origin + '/#g=' + G.encodePair(Object.assign({}, last.me, { name: last.nMe }), Object.assign({}, last.you, { name: last.nYou }));
    var text = last.nMe + ' × ' + last.nYou + ' 궁합 ' + last.card.score + '점 「' + last.card.tier + '」';
    if (navigator.share) { navigator.share({ title: '사주첩 — 궁합 결과', text: text, url: url }).catch(function () { /* 닫음 */ }); return; }
    var no = function () { say('복사가 막혀 있어요. 그림으로 보내 주세요.'); };
    if (navigator.clipboard) navigator.clipboard.writeText(text + '\n' + url).then(function () { say('링크를 복사했어요. 받은 사람은 입력 없이 바로 결과를 봐요.'); }).catch(no); else no();
  }
  out.addEventListener('click', function (e) {
    var b = e.target.closest('[data-s]'); if (!b || !last) return;
    var k = b.getAttribute('data-s');
    ev('gunghap_two_send', { kind: k });
    if (k === 'img') sendImage(b); else sendLink();
  });

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    msg.textContent = '';
    var me, you;
    try { me = person('a', '내'); you = person('b', '상대'); } catch (err) {
      out.hidden = true; last = null;
      msg.textContent = err && err.say ? err.say : '계산하지 못했어요. 생일을 다시 확인해 주세요.';
      return;
    }
    var nMe = E.an.value.trim() || '나', nYou = E.bn.value.trim() || '상대';
    var g = G.compute(you, me, nYou, nMe);   /* 첫 화면과 같은 순서: 상대, 나 */
    var a = me.pillars.day.stem, b = you.pillars.day.stem, sm = M.STEMS[a], sy = M.STEMS[b];
    /* stemRel.body·complement 는 gunghap.js 가 이름을 이미 이스케이프해서 준다 */
    out.innerHTML = '<p class="g2-names">' + esc(nMe) + ' · ' + esc(nYou) + '</p>' +
      '<p class="g2-score">' + g.score + '<small>점</small></p><p class="g2-tier">' + g.tier + '</p>' +
      [[nMe, me], [nYou, you]].map(function (x) { return x[1].time.summerTime && !x[1].input.unknownTime ? '<p class="g2-names">' + esc(x[0]) + ': 그때가 서머타임 기간이라 1시간 당겨 계산했어요.</p>' : ''; }).join('') +
      '<dl><dt>' + g.stemRel.title + '</dt><dd>' + g.stemRel.body + '</dd>' +
      '<dt>' + g.branchRel.title + '</dt><dd>' + g.branchRel.body + '</dd>' +
      '<dt>서로에게 어떤 사람일까요?</dt><dd>' + esc(nMe) + '에게 ' + esc(nYou) + ': ' + g.sipseong.aboutA.line + '<br>' + esc(nYou) + '에게 ' + esc(nMe) + ': ' + g.sipseong.aboutB.line + '</dd>' +
      (g.complement.length ? '<dt>채워 주는 기운</dt><dd>' + g.complement.join('<br>') + '</dd>' : '') + '</dl>' +
      '<a class="wr-more" href="./' + SLUG[a] + '-' + SLUG[b] + '/">' + sm.kor + sm.el + ' × ' + sy.kor + sy.el + ' 궁합 자세히 보기 →</a>' +
      '<div class="g2-send"><button type="button" data-s="img">그림으로 보내기</button><button type="button" data-s="link">링크로 보내기</button></div>' +
      '<p class="g2-say" role="status">그림에는 이름과 점수만 나와요. 링크에는 두 사람 생일이 담겨 있어요.</p><div class="g2-pic" hidden></div>';
    last = { card: { aHan: sy.han, aEl: sy.el, aName: nYou, bHan: sm.han, bEl: sm.el, bName: nMe, score: g.score, tier: g.tier, title: g.stemRel.title }, me: me.input, you: you.input, nMe: nMe, nYou: nYou };
    out.hidden = false;
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    out.focus({ preventScroll: true });
    ev('gunghap_two', { saved: used.a || used.b ? 1 : 0 });
  });
})();
