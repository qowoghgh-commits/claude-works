// 학생 접속: 코드 → 출석번호 → 놀이. 로그인 없이 익명으로 들어오며 이름은 받지 않는다.
{
const v = document.querySelector('#v'), me = document.querySelector('#me'), ch = document.querySelector('#ch'), { esc, chair } = LiveUI;
let auth, db, uid, code = '', no = null, room = null, seats = {}, mine = null, off = [], joined = false, was = false, picking = null;
const mem = { get() { try { return JSON.parse(sessionStorage.getItem('seat-join') || localStorage.getItem('seat-join') || '{}'); } catch { return {}; } }, set(o) { try { localStorage.setItem('seat-join', JSON.stringify(o)); } catch {} } };
const paint = h => { v._r = null; v._t = null; v.innerHTML = h; };
const side = document.querySelector('#side'); let sk = null;
// 내 양말: 전자칠판에서도 같은 양말을 찾으면 된다
const top = () => { me.innerHTML = no ? `${joined && sk != null ? `<span id="ms">${Sock.svg(sk)}</span>` : ''}${no}번` : '올댓자리뽑기'; ch.hidden = !joined; side.classList.toggle('on', joined && sk != null && mine?.t !== 'draw'); if (joined && sk != null && side._k !== sk) { side._k = sk; side.style.background = Sock.kid(sk).slice(0, 2).includes('#ff5a3c') ? '#6fd3ff' : '#ff5a3c'; side.innerHTML = `${Sock.svg(sk)}<b>${no}번</b><span>내 양말</span>`; } };
const drop = () => { off.forEach(f => f()); off = []; };
function askCode(msg) {
  drop(); room = null; no = null; joined = false; top();
  paint(`${chair()}<h1>앞 화면의 번호를 넣어요</h1>${msg ? `<p class="err" role="alert">${esc(msg)}</p>` : ''}<input id="code" inputmode="numeric" maxlength="6" autocomplete="off" aria-label="여섯 자리 번호"><button class="go">들어가기</button>`);
  const i = v.querySelector('#code'), go = () => /^\d{6}$/.test(i.value) ? enter(i.value) : i.focus(); i.oninput = () => { i.value = i.value.replace(/\D/g, ''); if (i.value.length === 6) go(); }; v.querySelector('.go').onclick = go;
}
const ref = () => db.collection('rooms').doc(code);
function enter(c) {
  drop(); code = c; room = null; seats = null; mine = null; const old = mem.get(); no = old.code === c ? old.no : null; joined = was = false;
  paint(`${chair()}<h1>들어가는 중이에요</h1>`); let r = 0;
  off.push(ref().onSnapshot(s => { if (!s.exists) { if (s.metadata?.fromCache) return; return askCode(was ? '연결이 끝났어요. 수고했어요!' : '번호를 다시 확인해 주세요.'); } room = s.data(); draw(); }, () => askCode('번호를 다시 확인해 주세요.')));
  off.push(ref().collection('seats').onSnapshot({ includeMetadataChanges: true }, s => { seats = Object.fromEntries(s.docs.filter(d => !d.metadata.hasPendingWrites).map(d => [d.id, d.data().uid])); check(); }, () => {}));
}
let outOff = null;
// 내 번호로 온 화면 듣기. 끊기면 잠시 뒤 다시 듣는다
function hear() {
  outOff?.(); const c = code, x = no;
  outOff = ref().collection('out').doc(String(no)).onSnapshot(s => { try { mine = s.exists ? JSON.parse(s.data().v) : null; } catch { mine = null; } draw(); }, () => setTimeout(() => { if (joined && code === c && no === x) hear(); }, 1500)); off.push(() => outOff?.());
}
function check() {
  const ok = no != null && seats[no] === uid;
  if (ok && !joined) { joined = was = true; mem.set({ code, no }); mine = null; hear(); }
  if (!ok && joined) { joined = false; outOff?.(); mine = null; no = null; v._r = null; }
  if (!ok && !joined && no != null && seats[no] && seats[no] !== uid) no = null;
  draw();
}
function draw() {
  if (!room || !seats) return; const pub = JSON.parse(room.pub || '{}'); sk = pub.socks?.[no] ?? mine?.k ?? null; if (sk != null) LiveUI.setSock(sk); top();
  if (!joined) return numbers();
  picking = null; const st = mine && mine.r >= (pub.r || 0) ? mine : { t: 'wait', ...pub };
  LiveUI.render(v, st, send);
}
let n = Date.now();
async function send(x) {
  const st = mine; if (!st) return; const d = { r: st.r, n: ++n, v: JSON.stringify(x) };
  for (let i = 0; i < 4; i++) try { return await ref().collection('in').doc(String(no)).set(d); } catch { await new Promise(r => setTimeout(r, 700 * (i + 1))); }
  v._r = null; draw(); alert2('보내지 못했어요. 다시 해 주세요.');
}
const alert2 = m => { const p = document.createElement('p'); p.className = 'err'; p.setAttribute('role', 'alert'); p.textContent = m; v.prepend(p); };
function numbers(msg) {
  const key = JSON.stringify([room.nums, Object.keys(seats), room.open, picking, msg]); if (v._t === 'nums' && v._k === key) return;
  if (!room.open) { paint(`${chair()}<h1>지금은 들어갈 수 없어요</h1><p>선생님께 말해 주세요.</p>`); }
  else if (picking) { paint(`<div class="big">${picking}번</div><h1>내 출석번호가 맞나요?</h1><div class="tools"><button class="go">맞아요!</button><button class="no">아니에요</button></div>`); v.querySelector('.go').onclick = e => { e.target.disabled = true; claim(picking); }; v.querySelector('.no').onclick = () => { picking = null; numbers(); }; }
  else { const c = room.nums.length > 24 ? 8 : 6; paint(`<h1>내 출석번호를 눌러요</h1>${msg ? `<p class="err" role="alert">${esc(msg)}</p>` : ''}<div class="cells" style="grid-template-columns:repeat(auto-fit,minmax(max(72px,${Math.floor(88 / c)}%),1fr))">${room.nums.map(x => `<button data-n="${x}"${seats[x] ? ' disabled' : ''}>${x}</button>`).join('')}</div>`); v.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { picking = +b.dataset.n; numbers(); }); }
  v._t = 'nums'; v._k = key;
}
async function claim(x) { try { no = x; await ref().collection('seats').doc(String(x)).set({ uid, at: Date.now() }); picking = null; } catch { no = null; picking = null; numbers('이미 누가 쓰는 번호예요. 다시 눌러 주세요.'); } }
ch.onclick = async () => { const x = no; ch.hidden = true; mem.set({}); try { await ref().collection('seats').doc(String(x)).delete(); } catch {} };
(async () => {
  top(); paint(`${chair()}<h1>준비하는 중이에요</h1>`);
  try { const app = firebase.initializeApp(SEAT_CONFIG.firebase, 'student'); auth = app.auth(); db = app.firestore(); await auth.setPersistence('local'); await new Promise(r => { const f = auth.onAuthStateChanged(u => { setTimeout(() => f(), 0); r(u); }); }); uid = (auth.currentUser || (await auth.signInAnonymously()).user).uid; }
  catch { return paint(`${chair()}<h1>연결하지 못했어요</h1><p>인터넷을 확인하고 새로고침해 주세요.</p>`); }
  const c = new URLSearchParams(location.search).get('c') || mem.get().code; /^\d{6}$/.test(c) ? enter(c) : askCode();
  try { let lock; const w = async () => { if (document.visibilityState === 'visible') lock = await navigator.wakeLock?.request('screen'); }; await w(); document.addEventListener('visibilitychange', () => w().catch(() => {})); } catch {}
})();
}
