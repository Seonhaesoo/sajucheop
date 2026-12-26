/* 2027 허브(/2027/, /2027/ddi/) 맨 위 '태어난 해로 바로 찾기' 상자 — build-2027.mjs 가 두 페이지에 넣는다.
 * 동작은 docs/js/ny-find.js. 생일은 화면 안에서만 계산하고 저장·전송·주소에 넣지 않는다. */
const STYLE = `<style>
.nf{margin:18px 0 0;padding:20px 18px;background:#FFFDF9;border:1px solid var(--line);border-radius:14px;scroll-margin-top:70px}
.nf .nf-t{margin:0 0 12px;font-weight:600;font-family:'Noto Serif KR',serif;font-size:19px;line-height:1.4;color:var(--ink);word-break:keep-all}
.nf-l{display:block;font-size:13px;font-weight:700;color:var(--muted)}
.nf select{display:block;width:100%;height:52px;margin-top:6px;padding:0 12px;font:inherit;font-size:17px;font-weight:700;color:var(--ink);background:#fff;border:1px solid var(--line);border-radius:10px}
.nf-early{display:flex;align-items:center;gap:10px;min-height:48px;margin-top:4px;font-size:15px;color:var(--ink);cursor:pointer}
.nf-early input{flex:none;width:22px;height:22px;margin:0;accent-color:var(--seal)}
.nf-early small{display:block;margin-top:2px;font-size:12.5px;color:var(--muted);word-break:keep-all}
.nf-early{margin-top:12px;line-height:1.4}
.nf-date{margin-bottom:6px}
.nf-r{margin-top:8px;padding:14px;border-radius:10px;background:#FBF3E4}
.nf .nf-r p{margin:0;word-break:keep-all;font-size:14.5px;line-height:1.55;color:var(--ink)}
.nf .nf-r .nf-n{font-size:18px;font-weight:700}.nf-n i{font-style:normal;color:var(--seal);margin-left:6px}
.nf .nf-r .nf-w{margin-bottom:8px;font-size:13.5px}
.nf .nf-go{display:flex;align-items:center;justify-content:center;min-height:50px;margin-top:10px;padding:0 12px;border-radius:10px;background:var(--seal);color:#fff;font-size:16px;font-weight:700;text-align:center;text-decoration:none}
.nf-q{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:10px 0 0}
.nf-q.three{grid-template-columns:repeat(3,1fr)}
.nf-q a{display:flex;align-items:center;justify-content:center;min-height:50px;padding:0 6px;border:1px solid var(--line);border-radius:10px;background:#FFFDF9;color:var(--ink);font-size:14.5px;font-weight:700;text-align:center;text-decoration:none;word-break:keep-all}
@media(min-width:640px){.nf-q{grid-template-columns:repeat(4,1fr)}}
.app>.nf,.app>.nf-q{margin-left:20px;margin-right:20px}
#y-mine,#y-pages{scroll-margin-top:70px}
</style>`;

/* base: 띠 페이지까지의 상대 주소, links: [주소, 글자][], scripts: 이 페이지에 아직 없는 스크립트 */
/* 제목은 h2 가 아니라 p — 본문 목차(h2)가 아니고, page-shell 이 h2 를 보고 광고 칸을 끼워 넣는다 */
export function nyFind({ base, links, scripts = [] }) {
  return `${STYLE}
<section class="nf" id="ny-find" data-base="${base}" aria-labelledby="nf-t">
<p class="nf-t" id="nf-t">태어난 해만 고르면 바로 나와요</p>
<form autocomplete="off" onsubmit="return false;">
<label class="nf-l">태어난 해(양력)<select id="nf-y"><option value="">여기를 눌러 고르세요</option></select></label>
<label class="nf-early"><input type="checkbox" id="nf-e"><span>생일이 1월 1일~2월 5일이에요<small>띠는 입춘(2월 4일쯤)에 바뀌어서 날짜를 봐야 해요</small></span></label>
<label class="nf-l nf-date" id="nf-dw" hidden>양력 생일<select id="nf-d"><option value="">날짜를 고르세요</option></select></label>
</form>
<div class="nf-r" id="nf-r" aria-live="polite" hidden></div>
<noscript><p>아래에서 내 띠를 눌러 주세요.</p></noscript>
</section>
<nav class="nf-q${links.length === 3 ? ' three' : ''}" aria-label="2027년 운세 바로 가기">
${links.map(([h, t]) => `<a href="${h}">${t}</a>`).join('\n')}
</nav>
${[...scripts, '/js/ny-find.js'].map((s) => `<script src="${s}" defer></script>`).join('\n')}`;
}

export const FIND_HUB = nyFind({ base: 'ddi/', links: [['#y-pages', '12띠 모두 보기'], ['../tojeong/', '토정비결'], ['../samjae/', '삼재'], ['#y-mine', '내 사주로 보기']] });
export const FIND_DDI = nyFind({ base: './', links: [['../../tojeong/', '토정비결'], ['../../samjae/', '삼재'], ['../#y-mine', '내 사주로 보기']], scripts: ['/js/ny2027-slugs.js', '/js/manseryeok.js'] });
