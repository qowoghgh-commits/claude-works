// 로그인과 저장. 화면 코드는 window.Cloud만 쓴다.
{
const cfg = window.SEAT_CONFIG, live = !!cfg.firebase.apiKey;
const L = { user: () => {}, classes: () => {}, error: () => {} };
let auth, db, uid = null, off = [];
const mine = () => db.collection('teachers').doc(uid);
const Cloud = {
  live, on(k, f) { L[k] = f; }, isOwner: false,
  async start() {
    if (!live) return L.user({ state: 'out' });
    firebase.initializeApp(cfg.firebase); auth = firebase.auth(); db = firebase.firestore(); Cloud.warm().catch(() => {});
    auth.onAuthStateChanged(async u => {
      off.forEach(f => f()); off = []; uid = u?.uid || null;
      if (!u) return L.user({ state: 'out' });
      const me = { name: u.displayName || '선생님', email: u.email };
      // 신청 목록은 관리자만 읽을 수 있다. 읽히면 관리자다
      try { await db.collection('access').limit(1).get(); Cloud.isOwner = true; } catch (e) { Cloud.isOwner = false; if (e.code !== 'permission-denied') return L.error(e); }
      if (uid !== u.uid) return;
      if (Cloud.isOwner) return enter(me);
      const ref = db.collection('access').doc(uid);
      try { if (!(await ref.get()).exists) await ref.set({ email: u.email, name: me.name, ok: false, at: Date.now() }); } catch (e) { return L.error(e); }
      let entered = false;
      off.push(ref.onSnapshot(s => { const ok = s.exists && s.data().ok === true; if (ok && !entered) { entered = true; enter(me); } else if (!ok) { entered = false; L.user({ state: 'wait', ...me }); } }, L.error));
    });
  },
  // 로그인 창에 필요한 구글 부품을 미리 받아 둔다. 누른 뒤에 받으면 창이 늦게 열려 브라우저가 막는다
  ready: false,
  warm() {
    const a = auth._delegate, r = a?._popupRedirectResolver; if (!r?._initialize) { Cloud.ready = true; return Promise.resolve(); }
    return Cloud._w ??= r._initialize(a).then(() => { Cloud.ready = true; }, e => { Cloud._w = null; throw e; });
  },
  async login(keep) {
    if (!live) { uid = 'demo'; Cloud.isOwner = true; L.user({ state: 'in', name: '체험', email: '' }); return demo.emit(); }
    if (!Cloud.ready) { try { await Promise.race([Cloud.warm(), new Promise((_, n) => setTimeout(n, 20000, 0))]); } catch { throw { code: 'seat/no-google' }; } if (!navigator.userActivation?.isActive) throw { code: 'seat/again' }; }
    auth.setPersistence(keep ? 'local' : 'session').catch(() => {});
    const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); await auth.signInWithPopup(p);
  },
  async logout() { if (live) await auth.signOut(); else { uid = null; L.user({ state: 'out' }); } },
  save(id, d) { return live ? mine().collection('classes').doc(id).set(d) : demo.set(id, d); },
  remove(id) { return live ? mine().collection('classes').doc(id).delete() : demo.del(id); },
  requests: async () => live ? (await db.collection('access').get()).docs.map(d => ({ id: d.id, ...d.data() })) : [],
  approve: (id, ok) => db.collection('access').doc(id).update({ ok }),
  reject: id => db.collection('access').doc(id).delete(),
  // 실시간 놀이방
  room: {
    ref: null, uid: () => uid,
    async open(nums) {
      const all = db.collection('rooms'), q = await all.where('owner', '==', uid).get(), now = Date.now(); let code = null;
      for (const d of q.docs) if (!code && d.data().at > now - 36e6) code = d.id; else await Cloud.room.erase(d.ref);
      if (code) { Cloud.room.ref = all.doc(code); await Cloud.room.ref.update({ nums, open: true }); return code; }
      for (let i = 0; i < 6; i++) { code = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000); const ref = all.doc(code);
        try { if ((await ref.get()).exists) continue; await ref.set({ owner: uid, at: now, open: true, nums, pub: '{}' }); Cloud.room.ref = ref; return code; } catch (e) { if (i === 5) throw e; } }
      throw Error('room');
    },
    watch(onSeats, onIn, onErr) {
      const r = Cloud.room.ref, a = r.collection('seats').onSnapshot(s => onSeats(Object.fromEntries(s.docs.map(d => [d.id, d.data().uid]))), onErr);
      const b = r.collection('in').onSnapshot(s => s.docChanges().forEach(c => { if (c.type !== 'removed') onIn(c.doc.id, c.doc.data()); }), onErr); return () => { a(); b(); };
    },
    set: d => Cloud.room.ref.update(d),
    out(m) { const b = db.batch(); for (const [no, v] of Object.entries(m)) b.set(Cloud.room.ref.collection('out').doc(no), { v: JSON.stringify(v) }); return b.commit(); },
    kick: no => Cloud.room.ref.collection('seats').doc(String(no)).delete(),
    async clear(k, ref = Cloud.room.ref) { const q = await ref.collection(k).get(); if (q.docs.length) { const b = db.batch(); q.docs.forEach(d => b.delete(d.ref)); await b.commit(); } },
    async erase(ref = Cloud.room.ref) { for (const k of ['in', 'out', 'seats']) await Cloud.room.clear(k, ref); await ref.delete(); }
  },
  async wipe() {
    if (!live) { demo.all = {}; return Cloud.logout(); }
    off.forEach(f => f()); off = []; // 지우는 동안 빈 반이 새로 만들어지지 않게 먼저 끊는다
    for (const d of (await db.collection('rooms').where('owner', '==', uid).get()).docs) await Cloud.room.erase(d.ref);
    const q = await mine().collection('classes').get(); for (const d of q.docs) await d.ref.delete();
    if (!Cloud.isOwner) await db.collection('access').doc(uid).delete(); await auth.signOut();
  }
};
function enter(me) {
  L.user({ state: 'in', ...me });
  off.push(mine().collection('classes').onSnapshot(s => { if (!s.metadata.fromCache) L.classes(s.docs.map(d => ({ id: d.id, ...d.data() }))); }, L.error));
}
const demo = { all: {}, emit() { L.classes(Object.entries(demo.all).map(([id, d]) => ({ id, ...d }))); }, async set(id, d) { demo.all[id] = d; demo.emit(); }, async del(id) { delete demo.all[id]; demo.emit(); } };
window.Cloud = Cloud;
}
