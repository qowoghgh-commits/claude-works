// 학생 기기 화면. 학생 접속 화면(join.html)과 교사 화면의 '대신 하기'가 함께 쓴다. 이름은 다루지 않고 출석번호만 쓴다.
{
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const COL = ['#2b2540', '#ff6b57', '#ffb91f', '#3fae7f', '#5b8df5', '#a07be8'];
const css = `
.lv{--ink:#2b2540;--bg:#f5f2ec;font-family:Jua,'Noto Sans KR',sans-serif;color:var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(14px,2.6vmin,28px);text-align:center;width:100%;min-height:100%;word-break:keep-all;-webkit-user-select:none;user-select:none;touch-action:manipulation}
.lv *{box-sizing:border-box}.lv h1{font-size:clamp(30px,6vmin,58px);line-height:1.2;margin:0;font-weight:700}.lv p{font-size:clamp(20px,3.4vmin,30px);line-height:1.4;margin:0}.lv .err{background:#ffd3cc;border-radius:99px;padding:8px 26px}
.lv button{font:700 clamp(22px,3.8vmin,36px)/1.15 Jua,sans-serif;color:inherit;border:0;border-radius:28px;background:#fff;min-height:64px;min-width:64px;padding:10px 20px;cursor:pointer}.lv button:disabled{opacity:.3}.lv button.on{background:#ffd54a;box-shadow:0 0 0 5px var(--ink)}.lv button.go{background:var(--ink);color:#fff;min-height:84px;padding:0 56px;border-radius:99px}.lv button:focus-visible{outline:5px solid #5b8df5;outline-offset:3px}
.lv .big{font-size:clamp(90px,24vmin,230px);line-height:1.05;font-weight:700}
.lv .opts{display:grid;gap:clamp(10px,2vmin,20px);width:min(1100px,100%)}.lv .opts button{min-height:clamp(84px,17vmin,170px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}.lv .opts i{font-style:normal;font-size:clamp(44px,10vmin,96px);line-height:1.1}
.lv .cells{display:grid;gap:10px;width:min(1100px,100%)}.lv .cells button{min-height:clamp(58px,10.5vmin,92px);padding:4px}
.lv .duo{display:grid;grid-template-columns:3fr 2fr;gap:clamp(16px,3vmin,36px);width:100%;max-width:1240px}.lv .duo section{display:flex;flex-direction:column;gap:12px}.lv .duo .cells button{min-height:clamp(54px,9vmin,84px)}
.lv input{font:700 clamp(24px,4vmin,38px)/1.3 Jua,sans-serif;color:inherit;border:4px solid #dcd4ea;border-radius:24px;padding:14px 22px;width:100%;background:#fff;-webkit-user-select:text;user-select:text}.lv input::placeholder{color:#a79cbb;font-weight:400}.lv label{display:block;width:min(900px,100%);text-align:left;font-size:clamp(20px,3.2vmin,28px)}
.lv .talk{display:grid;gap:12px;width:min(900px,100%)}.lv .talk div{background:#fff;border-radius:30px;padding:18px 28px;font-size:clamp(24px,4.4vmin,42px);line-height:1.35;overflow-wrap:anywhere}
.lv .pad{background:#fff;border-radius:24px;touch-action:none;display:block;width:min(100%,calc((100dvh - 330px)*1.5));aspect-ratio:3/2}.lv .tools{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:center}.lv .tools .pen{width:58px;height:58px;min-height:58px;min-width:58px;border-radius:50%;padding:0}
.lv .full{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3vmin;padding:4vmin}
.lv .walk{display:flex;flex-wrap:wrap;gap:4vmin;align-items:center;justify-content:center;width:100%}.lv .maze{width:min(66vmin,100%);background:#fff;border-radius:24px;display:block}.lv .keys{display:grid;gap:16px}.lv .keys button{width:clamp(110px,22vmin,190px);height:clamp(110px,22vmin,190px);font-size:clamp(50px,10vmin,96px);background:#ffd54a}
.lv .tap{width:clamp(200px,40vmin,340px);height:clamp(200px,40vmin,340px);border-radius:50%;font-size:clamp(80px,18vmin,150px);background:#fff}.lv .tap:active{transform:scale(.93)}.lv .bar{width:min(700px,100%);height:34px;border-radius:99px;background:#fff;overflow:hidden}.lv .bar i{display:block;height:100%;background:#3fae7f;border-radius:99px;transition:width .3s}
.lv .pic{background:#fff;border-radius:24px;width:min(46vmin,90%);display:block}
@keyframes lvb{0%,100%{transform:translateY(0) scale(1.04,.96)}45%{transform:translateY(-14px)}}.lv .bob{animation:lvb 1.4s ease-in-out infinite;transform-origin:50% 100%}
@media (orientation:portrait){.lv .duo{grid-template-columns:1fr}.lv .pad{width:100%}}
@media (prefers-reduced-motion:reduce){.lv *{animation:none!important;transition:none!important}}`;
document.head.append(Object.assign(document.createElement('style'), { textContent: css }));

const chair = (c = '#8fb4ff', d = '#6690ee') => `<svg class="bob" viewBox="0 0 76 88" style="height:clamp(110px,26vmin,230px)" aria-hidden="true"><rect x="12" y="62" width="11" height="26" rx="5.5" fill="${d}"/><rect x="53" y="62" width="11" height="26" rx="5.5" fill="${d}"/><rect x="8" y="0" width="60" height="66" rx="24" fill="${c}"/><rect x="0" y="48" width="76" height="24" rx="12" fill="${d}"/><circle cx="28" cy="26" r="4" fill="#2b2540"/><circle cx="48" cy="26" r="4" fill="#2b2540"/><path d="M32 34q6 6 12 0" fill="none" stroke="#2b2540" stroke-width="3" stroke-linecap="round"/></svg>`;
// 그림: "색:x,y x,y;색:..." 좌표 0~300, 0~200. 남이 보낸 값이므로 숫자만 받아들인다
const okDraw = s => typeof s === 'string' && s.length < 30000 && /^([0-5]:\d{1,3},\d{1,3}( \d{1,3},\d{1,3})*(;|$))*$/.test(s);
const lines = (s, dy = 0) => okDraw(s) ? s.split(';').filter(Boolean).map(l => { const [c, p] = l.split(':'), a = p.split(' ').map(q => q.split(',').map(Number)); if (a.length === 1) a.push([a[0][0] + .5, a[0][1]]); return `<polyline points="${a.map(q => q[0] + ',' + (q[1] + dy)).join(' ')}" fill="none" stroke="${COL[c]}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`; }).join('') : '';
const picture = (parts, cls = 'pic') => `<svg class="${cls}" viewBox="0 0 300 ${200 * parts.length}" role="img" aria-label="함께 그린 그림">${parts.map((p, i) => `<svg y="${200 * i}" width="300" height="200" viewBox="0 0 300 200">${lines(p)}</svg>`).join('')}</svg>`;
const DIR = { L: [-1, 0, 8, '←', '왼쪽'], R: [1, 0, 2, '→', '오른쪽'], U: [0, -1, 1, '↑', '위'], D: [0, 1, 4, '↓', '아래'] };
const maze = (w, n, x, y) => { const s = 60; let p = ''; w.forEach((b, i) => { const a = i % n * s, c = Math.floor(i / n) * s; if (!(b & 1)) p += `M${a} ${c}h${s}`; if (!(b & 8)) p += `M${a} ${c}v${s}`; if (!(b & 2)) p += `M${a + s} ${c}v${s}`; if (!(b & 4)) p += `M${a} ${c + s}h${s}`; });
  return `<svg class="maze" viewBox="-10 -10 ${n * s + 20} ${n * s + 20}" role="img" aria-label="미로"><path d="${p}" stroke="#2b2540" stroke-width="7" stroke-linecap="round" fill="none"/><text x="${(n - .5) * s}" y="${(n - .5) * s}" font-size="40" text-anchor="middle" dominant-baseline="central">🏁</text><circle cx="${(x + .5) * s}" cy="${(y + .5) * s}" r="19" fill="#ff7f6b"/><circle cx="${(x + .5) * s - 6}" cy="${(y + .5) * s - 3}" r="3"/><circle cx="${(x + .5) * s + 6}" cy="${(y + .5) * s - 3}" r="3"/></svg>`; };
const PLANT = ['🟤', '🌱', '🌿', '🪴', '🌷'];
const cols = n => n > 24 ? 7 : n > 12 ? 6 : n > 6 ? 5 : 3;

// st: 지금 보여 줄 화면. send(v): 답 보내기
function render(el, st, send) {
  if (el._r === st.r && el._t === st.t) return; el._r = st.r; el._t = st.t;
  const sent = () => { el.innerHTML = `${chair()}<h1>보냈어요!</h1><p>${esc(st.after || '친구들을 기다리고 있어요.')}</p>`; };
  const q = s => el.querySelector(s), qa = s => [...el.querySelectorAll(s)], err = st.err ? `<p class="err" role="alert">${esc(st.err)}</p>` : '', note = st.note ? `<p>${esc(st.note)}</p>` : '';
  const one = (sel, f) => qa(sel).forEach(b => b.onclick = () => { qa(sel).forEach(x => x.classList.toggle('on', x === b)); f(b); });
  const T = {
    wait() { el.innerHTML = `${st.big ? `<div class="big">${esc(st.big)}</div>` : chair('#ffd54a', '#f0b91f')}<h1>${esc(st.title || '앞 화면을 봐요')}</h1>${note}`; },
    // 하나 고르기
    pick() { let v = null; const n = st.opts.length; el.innerHTML = `<h1>${esc(st.title)}</h1>${note}${err}<div class="${st.small ? 'cells' : 'opts'}" style="grid-template-columns:repeat(${st.small ? cols(n) : n > 4 ? Math.ceil(n / 2) : n > 2 && !st.row ? 2 : n},minmax(0,1fr))">${st.opts.map((o, i) => `<button data-v="${i}">${Array.isArray(o) ? `<i>${esc(o[0])}</i>${esc(o[1])}` : esc(o)}</button>`).join('')}</div><button class="go" disabled>정했어요!</button>`; one('[data-v]', b => { v = +b.dataset.v; q('.go').disabled = false; }); q('.go').onclick = () => { sent(); send(v); }; },
    // 자리와 숫자
    bid() { let s = null, b = null; const ok = () => q('.go').disabled = s == null || b == null; el.innerHTML = `<h1>${esc(st.title)}</h1>${note}<div class="duo"><section><p>어느 자리에?</p><div class="cells" style="grid-template-columns:repeat(${cols(st.seats.length)},minmax(0,1fr))">${st.seats.map(x => `<button data-s="${x}">${x}</button>`).join('')}</div></section><section><p>숫자는 몇?</p><div class="cells" style="grid-template-columns:repeat(${st.nums.length > 6 ? 3 : 2},minmax(0,1fr))">${st.nums.map(x => `<button data-b="${x}">${x}</button>`).join('')}</div></section></div><button class="go" disabled>몰래 내기</button>`; one('[data-s]', x => { s = +x.dataset.s; ok(); }); one('[data-b]', x => { b = +x.dataset.b; ok(); }); q('.go').onclick = () => { sent(); send({ s, b }); }; },
    // 글쓰기
    text() { el.innerHTML = `${st.got ? `<p>${esc(st.gotTitle)}</p><div class="talk">${st.got.map(x => `<div>${esc(x)}</div>`).join('')}</div>` : ''}<h1>${esc(st.title)}</h1>${note}${err}${st.fields.map((f, i) => `<label>${esc(f[0])}<input maxlength="${st.max || 30}" placeholder="예) ${esc(f[1])}" data-i="${i}" autocomplete="off" enterkeyhint="done"></label>`).join('')}<button class="go">보내기</button>`;
      (st.was || []).forEach((v, i) => { if (q(`[data-i="${i}"]`)) q(`[data-i="${i}"]`).value = v; }); q('.go').onclick = () => { const v = qa('input').map(i => i.value.trim()), k = v.findIndex(x => !x); if (k >= 0) return q(`[data-i="${k}"]`).focus(); sent(); send(v); }; },
    draw() { let c = 0, D = [], cur = null; const NS = 'http://www.w3.org/2000/svg', tick = y => `<path d="M118 ${y}h8M174 ${y}h8" stroke="#ff6b57" stroke-width="8"/>`;
      el.innerHTML = `<h1 style="font-size:clamp(24px,4.4vmin,42px)">${esc(st.title)}</h1><p>${esc(st.note)}</p><svg class="pad" viewBox="0 0 300 200" aria-label="그림판"><g></g>${st.up ? tick(4) : ''}${st.down ? tick(196) : ''}</svg><div class="tools">${COL.map((x, i) => `<button class="pen${i ? '' : ' on'}" data-c="${i}" style="background:${x}" aria-label="${['검정', '빨강', '노랑', '초록', '파랑', '보라'][i]}"></button>`).join('')}<button class="undo">한 줄 지우기</button><button class="go" style="min-height:64px">다 그렸어요</button></div>`;
      const pad = q('.pad'), g = q('.pad g'), pt = e => { const b = pad.getBoundingClientRect(); return [Math.round(Math.min(300, Math.max(0, (e.clientX - b.left) / b.width * 300))), Math.round(Math.min(200, Math.max(0, (e.clientY - b.top) / b.height * 200)))]; }; let node, size = 0;
      one('[data-c]', b => c = +b.dataset.c);
      pad.onpointerdown = e => { if (cur || size > 26000) return; e.preventDefault(); pad.setPointerCapture(e.pointerId); cur = { id: e.pointerId, c, p: [pt(e)] }; node = document.createElementNS(NS, 'polyline'); for (const [k, v] of Object.entries({ fill: 'none', stroke: COL[c], 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) node.setAttribute(k, v); g.append(node); show(); };
      const show = () => node.setAttribute('points', cur.p.map(x => x.join(',')).join(' ') + (cur.p.length < 2 ? ` ${cur.p[0][0] + .5},${cur.p[0][1]}` : ''));
      pad.onpointermove = e => { if (!cur || e.pointerId !== cur.id) return; const a = pt(e), l = cur.p.at(-1); if (Math.hypot(a[0] - l[0], a[1] - l[1]) < 2.5 || size + cur.p.length * 8 > 28000) return; cur.p.push(a); show(); };
      pad.onpointerup = pad.onpointercancel = e => { if (!cur || e.pointerId !== cur.id) return; const s = cur.c + ':' + cur.p.map(x => x.join(',')).join(' '); D.push(s); size += s.length + 1; cur = null; };
      q('.undo').onclick = () => { if (D.length) { size -= D.pop().length + 1; g.lastChild.remove(); } }; q('.go').onclick = () => { if (!D.length) return; sent(); send(D.join(';')); }; },
    // 색이나 소리로 짝을 찾고, 찾은 친구의 번호를 누른다
    find() { el.innerHTML = `<div class="full" style="background:${/^#[0-9a-f]{6}$/i.test(st.bg) ? st.bg : '#ffd54a'}"><div class="big">${esc(st.big)}</div><h1>${esc(st.title)}</h1>${note}<button class="go">찾았어요!</button></div>`;
      const ask = () => { el.innerHTML = `<h1>찾은 친구는 몇 번이에요?</h1>${err}<div class="cells" style="grid-template-columns:repeat(${cols(st.nums.length)},minmax(0,1fr))">${st.nums.map(x => `<button data-n="${x}">${x}</button>`).join('')}</div><button class="re">내 화면 다시 보기</button>`; qa('[data-n]').forEach(b => b.onclick = () => { sent(); send(+b.dataset.n); }); q('.re').onclick = () => { el._r = null; st.err = ''; render(el, st, send); }; };
      q('.go').onclick = ask; if (st.err) ask(); },
    path() { const old = q('.maze') && el._path; el.innerHTML = `<h1 style="font-size:clamp(24px,4.6vmin,44px)">${esc(st.title)}</h1><div class="walk">${maze(st.w, st.n, st.x, st.y)}<div class="keys" style="grid-template-columns:repeat(${st.dirs === 'UD' ? 1 : st.dirs.length},auto)">${[...st.dirs].map(d => `<button data-d="${d}" aria-label="${DIR[d][4]}">${DIR[d][3]}</button>`).join('')}</div></div>${note}`; el._path = 1; qa('[data-d]').forEach(b => b.onclick = () => { qa('[data-d]').forEach(x => x.disabled = true); setTimeout(() => qa('[data-d]').forEach(x => x.disabled = false), 1500); send(b.dataset.d); }); },
    plant() { el._n = el._g === st.g ? el._n || 0 : st.n || 0; el._g = st.g; clearInterval(el._i); let last = el._n; el.innerHTML = `<div style="font-size:clamp(80px,20vmin,180px);line-height:1.1">${PLANT[st.lv]}</div><div class="bar" role="progressbar" aria-valuenow="${st.pct}"><i style="width:${st.pct}%"></i></div><h1>${esc(st.title)}</h1><button class="tap"${st.full ? ' disabled' : ''} aria-label="${esc(st.act[1])} 주기">${esc(st.act[0])}</button>`;
      q('.tap').onclick = () => el._n++; el._i = setInterval(() => { if (!q('.tap')) return clearInterval(el._i); if (el._n !== last) send(last = el._n); }, 900); },
    done() { el.innerHTML = `${st.pic ? picture(st.pic) : `<div class="big">${st.seat}번</div>`}<h1>${st.pic ? st.seat + '번 ' : ''}자리로 가요!</h1>${st.mates?.length ? `<p>함께 앉을 친구는 ${st.mates.map(x => x + '번').join(', ')}이에요. 반갑게 인사해요!</p>` : ''}${st.got ? `<div class="talk">${st.got.map(x => `<div>${esc(x)}</div>`).join('')}</div>` : ''}`; }
  };
  (Object.hasOwn(T, st.t) ? T[st.t] : T.wait)();
}
window.LiveUI = { render, picture, okDraw, maze, DIR, PLANT, chair, esc };
}
