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
    firebase.initializeApp(cfg.firebase); auth = firebase.auth(); db = firebase.firestore();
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
  async login(keep) {
    if (!live) { uid = 'demo'; Cloud.isOwner = true; L.user({ state: 'in', name: '체험', email: '' }); return demo.emit(); }
    await auth.setPersistence(keep ? 'local' : 'session');
    const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); await auth.signInWithPopup(p);
  },
  async logout() { if (live) await auth.signOut(); else { uid = null; L.user({ state: 'out' }); } },
  save(id, d) { return live ? mine().collection('classes').doc(id).set(d) : demo.set(id, d); },
  remove(id) { return live ? mine().collection('classes').doc(id).delete() : demo.del(id); },
  requests: async () => live ? (await db.collection('access').get()).docs.map(d => ({ id: d.id, ...d.data() })) : [],
  approve: (id, ok) => db.collection('access').doc(id).update({ ok }),
  reject: id => db.collection('access').doc(id).delete(),
  async wipe() {
    if (!live) { demo.all = {}; return Cloud.logout(); }
    off.forEach(f => f()); off = []; // 지우는 동안 빈 반이 새로 만들어지지 않게 먼저 끊는다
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
