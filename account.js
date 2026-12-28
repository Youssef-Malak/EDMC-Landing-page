const C = CONFIG.firebase, ROLES = { admin: 'أدمن', leader: 'مسؤول اجتماع', member: 'خادم' };
const q = s => document.querySelector(s);
let api, me, uid;

window.onView = () => {
  const box = q('#acc'); if (!box) return;
  if (!C.apiKey) { box.innerHTML = '<h2>الحسابات</h2><p>لسه Firebase ما اتربطش. حط البيانات في config.js</p>'; return; }
  if (!api) { box.innerHTML = '<p>جاري التحميل…</p>'; return; }
  const { A, F, auth, db, app2 } = api;
  if (!uid) {
    box.innerHTML = '<h2>دخول الحساب</h2><form id="in"><input name="e" type="email" placeholder="الإيميل" required><input name="p" type="password" placeholder="كلمة السر" required><button class="go">دخول</button><p id="msg"></p></form>';
    q('#in').onsubmit = e => { e.preventDefault(); const f = e.target;
      A.signInWithEmailAndPassword(auth, f.e.value, f.p.value).catch(() => q('#msg').textContent = 'الإيميل أو كلمة السر غلط'); };
    return;
  }
  box.innerHTML = `<h2>${me ? esc(me.name) : 'مفيش صلاحية لسه'}</h2><p>${me ? ROLES[me.role] : 'UID: ' + uid}</p><button class="go" id="out">خروج</button><div id="admin"></div>`;
  q('#out').onclick = () => A.signOut(auth);
  if (me?.role !== 'admin') return;
  const opts = (o, sel) => Object.entries(o).map(([k, v]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${v}</option>`).join('');
  const meets = Object.fromEntries(M.map((m, i) => [i, m[0]]));
  q('#admin').innerHTML = `<h2>محتوى الاجتماعات</h2><form id="content"><select name="m">${opts(meets)}</select><input name="topic" placeholder="الموضوع الحالي (اختياري)"><textarea name="news" rows="3" placeholder="الأخبار (اختياري)"></textarea><button class="go">حفظ</button></form>
  <h2>حساب جديد</h2><form id="add"><input name="n" placeholder="الاسم" required><input name="e" type="email" placeholder="الإيميل" required><input name="p" type="password" minlength="6" placeholder="كلمة السر" required><select name="r">${opts(ROLES, 'member')}</select><select name="m">${opts(meets)}</select><button class="go">إضافة</button></form><p id="msg"></p><h2>الحسابات</h2><div id="list"></div>`;
  const say = t => q('#msg').textContent = t;
  const form = q('#content');
  const fill = () => { const c = (window.CONTENT || {})[form.m.value] || {}; form.topic.value = c.topic || ''; form.news.value = c.news || ''; };
  form.m.onchange = fill; fill();
  form.onsubmit = e => { e.preventDefault();
    F.setDoc(F.doc(db, 'meetings', form.m.value), { topic: form.topic.value.trim(), news: form.news.value.trim() })
      .then(() => alert('اتحفظ'), () => alert('ما اتحفظش، راجع الصلاحيات')); };
  const list = async () => {
    const snap = await F.getDocs(F.collection(db, 'users'));
    q('#list').innerHTML = snap.docs.map(d => { const u = d.data(), self = d.id === uid ? 'disabled' : '';
      return `<div class="card"><b>${esc(u.name)}</b><br><small>${esc(u.email)}</small><select data-role="${d.id}" ${self}>${opts(ROLES, u.role)}</select><button class="go" data-del="${d.id}" ${self}>شيل الصلاحية</button></div>`; }).join('');
    q('#list').onchange = e => F.updateDoc(F.doc(db, 'users', e.target.dataset.role), { role: e.target.value }).catch(() => say('ما اتغيرش'));
    q('#list').onclick = e => { const id = e.target.dataset.del;
      if (id && confirm('متأكد؟')) F.deleteDoc(F.doc(db, 'users', id)).then(list); };
  };
  q('#add').onsubmit = async e => { e.preventDefault(); const f = e.target;
    try {
      const r = await A.createUserWithEmailAndPassword(app2, f.e.value, f.p.value);
      await F.setDoc(F.doc(db, 'users', r.user.uid), { name: f.n.value, email: f.e.value, role: f.r.value, meeting: Number(f.m.value) });
      await A.signOut(app2); f.reset(); say('اتضاف'); list();
    } catch (err) { say('ما اتضافش: ' + err.code); } };
  list();
  scheduleAdmin(F, db);
};

if (C.apiKey) {
  const V = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-';
  const [{ initializeApp }, A, F] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(V + n + '.js')));
  const app = initializeApp(C), auth = A.getAuth(app), db = F.getFirestore(app);
  const app2 = A.initializeAuth(initializeApp(C, 'second'), { persistence: A.inMemoryPersistence });
  api = { A, F, auth, db, app2 };
  F.onSnapshot(F.collection(db, 'meetings'), s => {
    window.CONTENT = Object.fromEntries(s.docs.map(d => [d.id, d.data()]));
    if (/^#m\d$/.test(location.hash)) show(true);
  });
  F.onSnapshot(F.doc(db, 'config', 'schedule'), d => applySchedule(d.data()));
  A.onAuthStateChanged(auth, async user => {
    uid = user?.uid; me = null;
    if (user) me = (await F.getDoc(F.doc(db, 'users', uid)).catch(() => null))?.data() || null;
    window.ME = me && { name: me.name, role: ROLES[me.role] };
    drawer(); onView();
  });
}
onView();
