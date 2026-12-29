const C = CONFIG.firebase, ROLES = { admin: 'أدمن', leader: 'مسؤول اجتماع', member: 'مستخدم عادي', pending: 'مستني الموافقة', rejected: 'مرفوض' };
const q = s => document.querySelector(s);
let api, me, uid, failed;
const ERR = { 'auth/email-already-in-use': 'الإيميل ده متسجل قبل كده', 'auth/invalid-email': 'اكتب الإيميل بشكل صحيح', 'auth/weak-password': 'كلمة السر لازم ٦ حروف على الأقل', 'auth/network-request-failed': 'النت فصل. جرّب تاني', 'auth/too-many-requests': 'محاولات كتير. استنى شوية وجرّب تاني', 'permission-denied': 'حسابك مالوش صلاحية للتعديل ده', unavailable: 'النت فصل. جرّب تاني' };

window.onView = () => {
  paint();
  extras();
  const box = q('#acc'); if (!box) return;
  if (!C.apiKey) { box.innerHTML = '<h2>الحسابات</h2><p>لسه Firebase ما اتربطش. حط البيانات في config.js</p>'; return; }
  if (failed) { box.innerHTML = '<h2>الحسابات</h2><p>التحميل ما تمش. اتأكد من النت وجرّب تاني.</p><button class="go" onclick="location.reload()">جرّب تاني</button>'; return; }
  if (!api) { box.innerHTML = '<p>جاري التحميل…</p>'; return; }
  const { A, F, auth, db } = api;
  if (!uid) {
    box.innerHTML = '<h2>دخول الحساب</h2><form id="in"><input name="n" placeholder="الاسم (للحساب الجديد)" hidden><input name="e" type="email" placeholder="الإيميل" required><input name="p" type="password" minlength="6" placeholder="كلمة السر" required><button class="go">دخول</button><p id="msg"></p></form><button class="go" id="sw">معنديش حساب، سجّلني</button>';
    let isNew = false; const f = q('#in');
    q('#sw').onclick = () => { isNew = !isNew; f.n.hidden = !isNew; f.n.required = isNew; f.querySelector('button').textContent = isNew ? 'ابعت الطلب' : 'دخول'; q('#sw').textContent = isNew ? 'عندي حساب' : 'معنديش حساب، سجّلني'; };
    f.onsubmit = async e => { e.preventDefault(); try {
      if (!isNew) return await A.signInWithEmailAndPassword(auth, f.e.value, f.p.value);
      window.NEWNAME = f.n.value.trim();
      await A.createUserWithEmailAndPassword(auth, f.e.value, f.p.value);
    } catch (err) { q('#msg').textContent = ERR[err.code] || (isNew ? 'التسجيل ما تمش. جرّب تاني' : 'الإيميل أو كلمة السر غلط'); } };
    return;
  }
  if (!me) {
    box.innerHTML = '<h2>طلب حساب</h2><form id="req"><input name="n" placeholder="الاسم" required><button class="go">ابعت الطلب</button></form><button class="go" id="out">خروج</button>';
    q('#out').onclick = () => A.signOut(auth);
    q('#req').onsubmit = e => { e.preventDefault(); request(e.target.n.value.trim()); };
    return;
  }
  box.innerHTML = `<div class="profile"><i data-user>${esc((me.name || '?')[0])}</i><span><b data-user>${esc(me.name)}</b><small>${ROLES[me.role]}${me.role === 'leader' ? ': ' + (me.meetings || []).map(i => M[i][0]).join('، ') : ''}</small></span><button type="button" id="out">خروج</button></div><div id="admin"></div>`;
  q('#out').onclick = () => A.signOut(auth);
  if (me?.role !== 'admin') return;
  const opts = sel => Object.entries(ROLES).map(([k, v]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${v}</option>`).join('');
  const TABS = { all: 'الكل', pending: 'طلبات جديدة', leader: 'المسؤولين', admin: 'الأدمن' }, STEP = 20;
  let users = [], tab = 'all', term = '', shown = STEP;
  q('#admin').innerHTML = '<h2>الحسابات</h2><input id="find" type="search" placeholder="دور بالاسم أو الإيميل"><div id="tabs" class="chips"></div><div id="list"><p>جاري التحميل…</p></div><button type="button" id="more" class="chip" hidden>اعرض أكتر</button>';
  const draw = () => {
    q('#tabs').innerHTML = Object.entries(TABS).map(([k, v]) => `<button type="button" class="chip ${k === tab ? 'on' : ''}" data-tab="${k}" aria-pressed="${k === tab}"><span>${v}</span> ${users.filter(u => k === 'all' || u.role === k).length}</button>`).join('');
    const found = users.filter(u => (tab === 'all' || u.role === tab) && `${u.name} ${u.email}`.toLowerCase().includes(term));
    q('#list').innerHTML = found.slice(0, shown).map(u => `<details class="user" data-id="${esc(u.id)}"><summary><i data-user>${esc((u.name || '?')[0])}</i><span><b data-user>${esc(u.name)}</b><small data-user>${esc(u.email)}</small></span><em class="${esc(u.role)}">${ROLES[u.role] || ''}</em></summary>
      <form><label>الصلاحية<select name="r">${opts(u.role === 'pending' ? 'member' : u.role)}</select></label><fieldset><legend>الاجتماعات المسؤول عنها</legend>${M.map((m, i) => `<label><input type="checkbox" value="${i}" ${(u.meetings || []).includes(String(i)) ? 'checked' : ''}><span>${m[0]}</span></label>`).join('')}</fieldset><button class="go">${u.role === 'pending' ? 'موافقة' : 'حفظ'}</button></form></details>`).join('') || '<p class="empty">مفيش حسابات هنا.</p>';
    q('#more').hidden = found.length <= shown;
  };
  const list = async () => {
    const snap = await F.getDocs(F.collection(db, 'users'));
    users = snap.docs.filter(d => d.id !== uid).map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.role === 'pending') - (a.role === 'pending') || String(a.name).localeCompare(String(b.name), 'ar'));
    draw();
  };
  q('#find').oninput = e => { term = e.target.value.trim().toLowerCase(); shown = STEP; draw(); };
  q('#tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (!b) return; tab = b.dataset.tab; shown = STEP; draw(); };
  q('#more').onclick = () => { shown += STEP; draw(); };
  q('#list').onsubmit = e => { e.preventDefault(); const f = e.target, role = f.r.value;
    const meetings = role === 'leader' ? [...f.querySelectorAll('input:checked')].map(c => c.value) : [];
    if (role === 'leader' && !meetings.length) return alert('اختار اجتماع واحد على الأقل للمسؤول');
    F.updateDoc(F.doc(db, 'users', f.closest('.user').dataset.id), { role, meetings }).then(() => { alert('اتحفظ'); return list(); }, () => alert('ما اتحفظش')); };
  list().catch(e => { console.error(e); q('#list').innerHTML = '<p class="empty">ما قدرناش نحمّل الحسابات. اتأكد من النت وافتح الصفحة تاني.</p>'; });
  scheduleAdmin(F, db);
};

const request = async name => { const { F, db, auth } = api;
  const data = { name, email: auth.currentUser.email, role: 'pending', meetings: [] };
  await F.setDoc(F.doc(db, 'users', uid), data).then(() => { me = data; onView(); }, () => alert('الطلب ما اتبعتش')); };

// ---- التعديل من جوه الموقع ----
const SAFE = /^data:image\/jpeg;base64,[A-Za-z0-9+\/]+={0,2}$/;
const TEXTS = {}, P0 = { ...CONFIG.photos };
const can = s => me?.role === 'admin' || (me?.role === 'leader' && s[0] === 'm' && me.meetings?.includes(s.slice(1)));
const hash = t => { let h = 5381; for (const c of t) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
window.isOff = (i, d) => { const t = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Cairo' }));
  t.setDate(t.getDate() + (d - t.getDay() + 7) % 7);
  const day = [t.getFullYear(), t.getMonth() + 1, t.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  return SCHEDULE.info(i, OV).skip.includes(day); };
function editToggle() { q('#edit')?.remove(); document.documentElement.classList.remove('editing');
  q('#tools')?.remove();
  if (me?.role !== 'admin' && me?.role !== 'leader') return;
  const b = document.createElement('button'); b.id = 'edit'; b.type = 'button'; b.textContent = 'وضع التعديل';
  b.onclick = () => { b.textContent = document.documentElement.classList.toggle('editing') ? 'خلصت تعديل' : 'وضع التعديل'; };
  document.body.append(b);
  q('#tools')?.remove(); const bar = el('div'); bar.id = 'tools';
  bar.append(btn('go', 'ضيف وعظة', () => addSermon(null)), btn('go', 'ضيف مناسبة', () => addEvent(''))); document.body.append(bar); }
function pen(parent, cls, label, fn) { const b = document.createElement('button'); b.type = 'button'; b.className = 'pen ' + cls; b.textContent = '✎'; b.title = label; b.setAttribute('aria-label', label);
  b.onclick = e => { e.preventDefault(); e.stopPropagation(); fn(); }; parent.append(b); }
function ask2(html, save) { const d = document.createElement('dialog');
  d.innerHTML = `<form>${html}<button class="go">حفظ</button><button type="button" class="go">إلغاء</button></form>`; document.body.append(d);
  const f = d.firstChild; f.lastChild.onclick = () => d.close(); d.onclose = () => d.remove();
  f.onsubmit = async e => { e.preventDefault(); try { await save(f); d.close(); } catch (err) { alert(err.message === 'link' ? 'الرابط لازم يبدأ بـ https://' : ERR[err.code] || 'ما اتحفظش. جرّب تاني'); } };
  d.showModal(); return f; }
async function shrink(file, w = 1400, max = 700000) { const img = await createImageBitmap(file); let out;
  do { const k = Math.min(1, w / img.width), c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); out = c.toDataURL('image/jpeg', .75); w *= .8; } while (out.length > max);
  return out; }
function photo(tag) { const i = M.findIndex(m => tag === 'صورة غلاف ' + m[0] || tag === 'صورة ' + m[0]);
  return i < 0 ? { id: 'p' + hash(tag), scope: 'site' } : { id: 'm' + i, scope: 'm' + i }; }
function editMeeting(i) { const { F, db } = api, c = window.CONTENT?.[i] || {}, days = SCHEDULE.info(i, OV).days, off = days.some(d => isOff(i, d));
  const f = ask2(`<h2>${M[i][0]}</h2><input name="topic" placeholder="موضوع الفترة دي"><textarea name="news" rows="3" placeholder="أخبار"></textarea><textarea name="event" rows="3" placeholder="حدث خاص"></textarea><label><input type="checkbox" name="off" style="width:auto"> الاجتماع ملغي الأسبوع ده</label>`, async f => {
    await F.setDoc(F.doc(db, 'meetings', String(i)), { topic: f.topic.value.trim(), news: f.news.value.trim(), event: f.event.value.trim() });
    if (f.off.checked === off) return;
    const t = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Cairo' })), skip = [], week = [];
    for (let k = 0; k < 7; k++, t.setDate(t.getDate() + 1)) if (days.includes(t.getDay())) week.push([t.getFullYear(), t.getMonth() + 1, t.getDate()].map(n => String(n).padStart(2, '0')).join('-'));
    skip.push(...(OV[i]?.skip || '').split(',').filter(d => d && !week.includes(d)));
    if (f.off.checked) skip.push(...week);
    await F.setDoc(F.doc(db, 'config', 'schedule'), { [i]: { day: OV[i]?.day || '', time: OV[i]?.time || '', skip: skip.join(',') } }, { merge: true });
  });
  f.topic.value = c.topic || ''; f.news.value = c.news || ''; f.event.value = c.event || ''; f.off.checked = off; }
function paint() {
  const route = location.hash.slice(1) || 'home', wrap = q('#wrap'), mi = /^m\d$/.test(route) ? +route[1] : null, scope = mi === null ? 'site' : route;
  if (route === 'account' || route === 'reminders') return;
  wrap.querySelectorAll('.pen, .meet-off').forEach(x => x.remove());
  wrap.querySelectorAll('p').forEach(el => {
    if (el.closest('.cd,.week,.row,.lead,.strip,footer,.tag,.off') || ![...el.childNodes].every(n => n.nodeType === 3 || n.nodeName === 'BR')) return;
    el.dataset.o ??= el.textContent; if (!el.dataset.o.trim()) return;
    const key = hash(route + '|' + el.dataset.o), val = TEXTS[scope]?.[key];
    el.textContent = val ?? el.dataset.o;
    if (can(scope)) pen(el, 'txt', 'تعديل الكتابة', () => { const f = ask2('<textarea name="t" rows="5"></textarea><small>سيبها فاضية علشان ترجع للأصل</small>',
      f => api.F.setDoc(api.F.doc(api.db, 'texts', scope), { [key]: f.t.value.trim() || api.F.deleteField() }, { merge: true })); f.t.value = val ?? el.dataset.o; });
  });
  wrap.querySelectorAll('[data-ph]').forEach(el => { if (el.classList.contains('mc')) return; const tag = el.dataset.ph, p = photo(tag);
    if (can(p.scope)) pen(el, 'img', 'تغيير الصورة', () => ask2('<input name="f" type="file" accept="image/*" required>',
      async f => api.F.setDoc(api.F.doc(api.db, 'media', p.id), { scope: p.scope, tag, data: await shrink(f.f.files[0]) })));
  });
  if (mi === null) return;
  const sec = wrap.querySelector('section:not(.leads)');
  if (SCHEDULE.info(mi, OV).days.some(d => isOff(mi, d))) sec.insertAdjacentHTML('afterbegin', '<p class="meet-off"><b class="off">الاجتماع ملغي الأسبوع ده</b></p>');
  if (can(route)) { const h = document.createElement('p'); h.className = 'meet-off'; h.textContent = 'الموضوع والأخبار والإلغاء '; pen(h, '', 'تعديل الاجتماع', () => editMeeting(mi)); sec.prepend(h); }
}

async function start() {
  const V = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-';
  const [{ initializeApp }, A, F] = await Promise.race([
    Promise.all(['app', 'auth', 'firestore'].map(n => import(V + n + '.js'))),
    new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 15000))
  ]);
  const app = initializeApp(C), auth = A.getAuth(app), db = F.getFirestore(app);
  api = { A, F, auth, db };
  F.onSnapshot(F.collection(db, 'meetings'), s => {
    window.CONTENT = Object.fromEntries(s.docs.map(d => [d.id, d.data()]));
    if (/^#m\d$/.test(location.hash)) show(true);
  });
  F.onSnapshot(F.collection(db, 'texts'), s => { s.docs.forEach(d => TEXTS[d.id] = d.data()); show(true); });
  F.onSnapshot(F.collection(db, 'media'), s => { s.docs.forEach(d => { const { tag, data } = d.data();
    if (typeof data !== 'string' || !SAFE.test(data)) return;
    if (d.id[0] === 'm') { const n = M[d.id.slice(1)]?.[0]; if (!n) return; CONFIG.photos['صورة ' + n] = CONFIG.photos['صورة غلاف ' + n] = data; } else CONFIG.photos[tag] = data; }); show(true); });
  F.onSnapshot(F.doc(db, 'config', 'schedule'), d => applySchedule(d.data()));
  F.onSnapshot(F.query(F.collection(db, 'sermons'), F.orderBy('date', 'desc'), F.limit(40)), s => { SERMONS = s.docs.map(d => ({ id: d.id, ...d.data() })); show(true); }, e => console.error(e));
  F.onSnapshot(F.query(F.collection(db, 'events'), F.where('date', '>=', today()), F.orderBy('date')), s => { EVENTS = s.docs.map(d => ({ id: d.id, ...d.data() })); show(true); }, e => { console.error(e); EVENTS = false; show(true); });
  A.onAuthStateChanged(auth, async user => {
    uid = user?.uid; me = null;
    if (user) me = (await F.getDoc(F.doc(db, 'users', uid)).catch(() => null))?.data() || null;
    window.ME = me && { name: me.name, role: ROLES[me.role] };
    if (user && !me && window.NEWNAME) { const n = window.NEWNAME; window.NEWNAME = ''; await request(n); }
    editToggle(); drawer(); show(true);
  });
}
// ---- الوعظات وألبومات الاجتماعات ----
var SERMONS = [], ALBUMS = {};
const LINK = /^https:\/\/[^\s"'<>]+$/, MAXPICS = 20;
const mine = () => M.map((m, i) => i).filter(i => can('m' + i));
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; };
const remove = (col, id, what) => btn('del', 'امسح', () => { if (confirm('تمسح ' + what + '؟')) api.F.deleteDoc(api.F.doc(api.db, col, id)).catch(e => alert(ERR[e.code] || 'ما اتمسحش. جرّب تاني')); });
function addSermon(only) { const { F, db } = api, list = only === null ? mine() : [only];
  const f = ask2(`<h2>وعظة جديدة</h2><input name="title" placeholder="عنوان الخدمة" maxlength="150" required><input name="speaker" placeholder="اسم الخادم" maxlength="80" required><select name="meeting">${list.map(i => `<option value="${i}">${M[i][0]}</option>`).join('')}</select><label>تاريخ الخدمة<input name="date" type="date" required></label><input name="url" type="url" placeholder="رابط الوعظة (https://)" maxlength="500" required>`, async f => {
    const url = f.url.value.trim();
    if (!LINK.test(url)) throw new Error('link');
    await F.addDoc(F.collection(db, 'sermons'), { title: f.title.value.trim(), speaker: f.speaker.value.trim(), meeting: f.meeting.value, date: f.date.value, url });
  });
  f.date.value = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date()); }
async function addPhotos(i, files) { const { F, db } = api, have = ALBUMS[i]?.length || 0;
  if (have + files.length > MAXPICS) return alert(`الألبوم آخره ${MAXPICS} صورة، وفيه دلوقتي ${have}`);
  let failed = 0;
  for (const file of files) try { await F.addDoc(F.collection(db, 'albums'), { meeting: String(i), at: Date.now(), data: await shrink(file, 1200, 300000) }); } catch (e) { console.error(e); failed++; }
  if (failed) alert(`${failed} صورة ما اترفعتش. اتأكد إنها JPG أو PNG وجرّب تاني`); }
function watchAlbum(i) { if (i in ALBUMS) return; ALBUMS[i] = null; const { F, db } = api;
  F.onSnapshot(F.query(F.collection(db, 'albums'), F.where('meeting', '==', String(i))), s => {
    ALBUMS[i] = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(p => SAFE.test(p.data)).sort((a, b) => b.at - a.at);
    if (location.hash === '#m' + i) show(true);
  }, e => console.error(e)); }
const user = e => { e.dataset.user = ''; e.dir = 'auto'; return e; };
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
var EVENTS = null;
function addEvent(only) { const { F, db } = api, list = mine(), admin = me?.role === 'admin';
  if (!admin && !list.length) return alert('حسابك مالوش صلاحية للتعديل ده');
  const f = ask2(`<h2>مناسبة جديدة</h2><input name="title" placeholder="اسم المناسبة" maxlength="120" required><textarea name="details" rows="4" placeholder="التفاصيل" maxlength="1500" required></textarea><label>تاريخ المناسبة<input name="date" type="date" min="${today()}" required></label><select name="meeting">${admin ? '<option value="">مناسبة عامة</option>' : ''}${list.map(i => `<option value="${i}">${M[i][0]}</option>`).join('')}</select><label>صورة (اختياري)<input name="pic" type="file" accept="image/*"></label>`, async f => {
    const data = f.pic.files[0] ? await shrink(f.pic.files[0], 1200, 300000) : '';
    await F.addDoc(F.collection(db, 'events'), { title: f.title.value.trim(), details: f.details.value.trim(), date: f.date.value, meeting: f.meeting.value, data });
  });
  if (only !== '' && only !== null) f.meeting.value = String(only); }
function events() { document.querySelectorAll('#wrap .evs').forEach(box => {
  const m = box.dataset.m, onMeeting = m !== undefined;
  box.replaceChildren();
  if (!api || !EVENTS) { if (!onMeeting) box.append(el('p', 'empty', failed || EVENTS === false ? 'ما قدرناش نحمّل المناسبات. اتأكد من النت وافتح الصفحة تاني.' : 'بيحمّل المناسبات…')); return; }
  let list = EVENTS.filter(e => e.date >= today() && (!onMeeting || e.meeting === m));
  if (box.dataset.max) list = list.slice(0, +box.dataset.max);
  if (onMeeting && list.length) box.append(el('h2', '', 'مناسبات الاجتماع'));
  if (!onMeeting && !list.length) box.append(el('p', 'empty', 'مفيش مناسبات قريبة'));
  list.forEach(e => { const card = el('article', 'ev'), d = new Date(e.date + 'T12:00'), time = el('time'), body = el('div');
    if (SAFE.test(e.data)) { const img = el('img'); img.src = e.data; img.alt = ''; card.append(img); }
    time.dateTime = e.date; time.append(el('b', '', d.toLocaleDateString(LOC, { day: 'numeric' })), d.toLocaleDateString(LOC, { month: 'short' }));
    body.append(user(el('h3', '', e.title)), el('small', '', d.toLocaleDateString(LOC, { weekday: 'long' })));
    if (M[e.meeting]) body.append(el('small', '', M[e.meeting][0]));
    body.append(user(el('p', '', e.details)));
    if (can('m' + e.meeting)) body.append(remove('events', e.id, 'المناسبة دي'));
    card.append(time, body); box.append(card); });
  if (onMeeting ? can('m' + m) : (me?.role === 'admin' || mine().length)) box.append(btn('go add', 'ضيف مناسبة', () => addEvent(onMeeting ? m : '')));
}); }
function extras() { events(); if (!api) return;
  document.querySelectorAll('#wrap .sermons').forEach(box => { const m = box.dataset.m, i = m === undefined ? null : +m;
    const list = SERMONS.filter(s => (i === null || s.meeting === m) && M[s.meeting] && LINK.test(s.url)).slice(0, 5);
    box.replaceChildren();
    if (list.length) box.append(el('h2', '', 'آخر الوعظات'));
    list.forEach(s => { const card = el('div', 'sm'), a = el('a'); a.href = s.url; a.target = '_blank'; a.rel = 'noopener';
      const info = el('small'); info.append(user(el('span', '', s.speaker)), el('span', '', ` · ${M[s.meeting][0]}`), ` · ${new Date(s.date + 'T12:00').toLocaleDateString(LOC, { day: 'numeric', month: 'long' })}`);
      a.append(user(el('b', '', s.title)), info, el('span', '', 'اسمع الوعظة'));
      card.append(a); if (can('m' + s.meeting)) card.append(remove('sermons', s.id, 'الوعظة دي')); box.append(card); });
    if (i === null ? mine().length : can('m' + i)) box.append(btn('go add', 'ضيف وعظة', () => addSermon(i)));
  });
  const box = q('#album'); if (!box) return;
  const i = +box.dataset.m, pics = ALBUMS[i] || [], edit = can('m' + i);
  watchAlbum(i); box.replaceChildren();
  if (pics.length) { const grid = el('div', 'album');
    pics.forEach(p => { const fig = el('figure'), img = el('img'); img.src = p.data; img.alt = 'صورة من ' + M[i][0]; img.loading = 'lazy';
      img.onclick = () => { const d = el('dialog', 'view'), big = el('img'); big.src = p.data; big.alt = img.alt; d.append(big, btn('go', 'اقفل', () => d.close())); d.onclose = () => d.remove(); document.body.append(d); d.showModal(); };
      fig.append(img); if (edit) fig.append(remove('albums', p.id, 'الصورة دي')); grid.append(fig); });
    box.append(el('h2', '', 'ألبوم الصور'), grid); }
  if (edit) { const input = el('input'); input.type = 'file'; input.accept = 'image/*'; input.multiple = true; input.hidden = true;
    const add = btn('go add', 'ضيف صور للألبوم', () => input.click());
    input.onchange = async () => { add.disabled = true; add.textContent = 'بيرفع الصور…'; await addPhotos(i, [...input.files]); add.disabled = false; add.textContent = 'ضيف صور للألبوم'; input.value = ''; };
    box.append(add, input); }
}

if (C.apiKey) start().catch(e => { console.error(e); failed = true; show(true); });
onView();
