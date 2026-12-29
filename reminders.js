let OV = {}, PUSH = 'off';
const PRE = [[30,'نص ساعة'],[60,'ساعة'],[1440,'يوم']];
const load = () => { try { return JSON.parse(localStorage.rem2) || {sound:true,m:{}}; } catch (e) { return window.REM2 || {sound:true,m:{}}; } };
const save = s => { window.REM2 = s; try { localStorage.rem2 = JSON.stringify(s); } catch (e) {} sync(); show(true); };
const before = o => (PRE.find(p => p[0] === o)?.[1]) || (o % 1440 === 0 ? o/1440+' يوم' : o % 60 === 0 ? o/60+' ساعة' : o+' دقيقة');
const when = t => new Date(t).toLocaleString(LOC, { timeZone:'Africa/Cairo', weekday:'long', day:'numeric', month:'short', hour:'numeric', minute:'2-digit' });
function alerts() { const s = load(), now = Date.now();
  return SCHEDULE.upcoming(OV).flatMap(x => { const r = s.m[x.i]; return r?.on ? r.o.map(o => ({ ...x, o, fire: x.at - o*60000 })) : []; }).filter(a => a.fire > now).sort((a,b) => a.fire - b.fire); }
function change(i, fn) { const s = load(), r = s.m[i] || { on:false, o:[] }; fn(r); r.o = [...new Set(r.o)].sort((a,b)=>a-b); s.m[i] = r; save(s); }
const toggle = (i,on) => change(i, r => { r.on = on; if (on && !r.o.length) r.o = [60]; if (on) ask(); });
const chip = (i,o) => change(i, r => { r.o = r.o.includes(o) ? r.o.filter(x => x !== o) : [...r.o, o]; r.on = r.o.length > 0; if (r.on) ask(); });
function custom(i) { const n = +document.querySelector('#n'+i).value, u = +document.querySelector('#u'+i).value, o = Math.round(n*u);
  if (o < 1 || o > 10080) return alert('اختار وقت من دقيقة لحد ٧ أيام'); change(i, r => { r.o.push(o); r.on = true; }); ask(); }
function beep() { try { const c = new AudioContext(), o = c.createOscillator(); o.connect(c.destination); o.frequency.value = 880; o.start(); o.stop(c.currentTime + .4); } catch (e) {} }
async function ask() { if (!('Notification' in window)) return; if (Notification.permission === 'default') await Notification.requestPermission(); await sync(); show(true); }
async function sync() { try {
  if (!CONFIG.vapid || !('serviceWorker' in navigator) || !('PushManager' in window) || Notification.permission !== 'granted') return;
  const reg = await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready;
  const key = Uint8Array.from(atob(CONFIG.vapid.replace(/-/g,'+').replace(/_/g,'/')), c => c.charCodeAt(0));
  const sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:key });
  const s = load(), keys = Object.entries(s.m).flatMap(([i,r]) => r.on ? r.o.map(o => i+':'+o) : []);
  const res = await fetch('/api/subscribe', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ sub, keys, sound:s.sound }) });
  PUSH = res.ok ? 'on' : 'error';
} catch (e) { PUSH = 'error'; } if (location.hash === '#reminders') show(true); }
async function test() { await ask(); if (window.Notification?.permission !== 'granted') return alert('الإشعارات مش مسموحة');
  const reg = await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready;
  reg.showNotification('تجربة التذكير', { body:'الإشعارات شغالة على الجهاز ده', icon:'icon-192.png', silent:!load().sound }); if (load().sound) beep(); }
V.reminders = () => { const s = load(), perm = window.Notification?.permission || 'none';
  const state = perm === 'none' ? 'المتصفح ده مش بيدعم الإشعارات. على آيفون: زرار المشاركة ثم «إضافة إلى الشاشة الرئيسية» وافتح الموقع من هناك.'
    : perm === 'denied' ? 'الإشعارات مقفولة. افتحها من إعدادات المتصفح للموقع.'
    : PUSH === 'on' ? '✓ تذكيراتك متسجلة وهتتبعت حتى لو الموقع مقفول.'
    : PUSH === 'error' ? 'التسجيل في خدمة الإشعارات فشل. جرّب تاني وانت متصل بالنت.'
    : 'الإشعارات في الخلفية لسه مش متفعلة. التنبيه هنا شغال بس طول ما الموقع مفتوح.';
  return `<section style="padding-top:96px;min-height:80vh"><h1>التذكيرات</h1><div class="card"><p>${state}</p><div class="btns">${perm==='default'?'<button class="go" onclick="ask()">اسمح بالإشعارات</button>':''}<button class="go" onclick="test()">جرّب إشعار</button></div>
  <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" style="width:22px;margin:0" ${s.sound?'checked':''} onchange="const s=load();s.sound=this.checked;save(s)">صوت التنبيه</label></div>
  <p><small>مفيش ضمان ١٠٠٪: توفير البطارية أو انقطاع النت ممكن يأخر الإشعار. على آيفون لازم تضيف الموقع للشاشة الرئيسية. ونغمة الإشعار من إعدادات موبايلك.</small></p>
  <h2>اجتماعاتك</h2>${SCHEDULE.BASE.map((_,i) => { const r = s.m[i] || {on:false,o:[]}, m = SCHEDULE.info(i,OV), all = [...new Set([30,60,1440,...r.o])];
    return `<div class="row" style="display:block"><label style="display:flex;justify-content:space-between;gap:10px"><span><b>${m.name}</b><small>${M[i][1]} · ${M[i][2]}</small></span><input type="checkbox" style="width:26px;height:26px;margin:0" ${r.on?'checked':''} onchange="toggle(${i},this.checked)"></label>
    ${r.on ? `<div class="chips">${all.map(o => `<button class="chip ${r.o.includes(o)?'on':''}" onclick="chip(${i},${o})">قبل ${before(o)}</button>`).join('')}</div><div style="display:flex;gap:8px"><input id="n${i}" type="number" min="1" inputmode="numeric" placeholder="وقت مخصص"><select id="u${i}"><option value="1">دقيقة</option><option value="60">ساعة</option><option value="1440">يوم</option></select><button class="chip" onclick="custom(${i})">إضافة</button></div>` : ''}</div>`; }).join('')}
  <h2 style="margin-top:28px">التذكيرات الجاية</h2>${alerts().slice(0,8).map(a => `<div class="row"><span><b>${a.name}</b><small>قبل ${before(a.o)} · ${when(a.fire)}</small></span></div>`).join('') || '<p>مفيش تذكيرات. فعّل اجتماع من فوق.</p>'}</section>`; };
function applySchedule(ov) { OV = ov || {}; SCHEDULE.BASE.forEach((_,i) => { const m = SCHEDULE.info(i,OV), [h,mi] = m.time.split(':').map(Number);
  M[i][5] = m.days; M[i][6] = h + mi/60; M[i][2] = (h%12||12).toLocaleString('ar-EG') + (mi ? ':' + mi.toLocaleString('ar-EG',{minimumIntegerDigits:2}) : '') + (h<12?' ص':' م');
  M[i][1] = m.days.map(d => ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'][d]).join(' و'); }); show(true); }
next = () => SCHEDULE.upcoming(OV)[0].i;
tick = () => { const el = document.querySelector('#cd'); if (!el) return; const x = SCHEDULE.upcoming(OV)[0], t = Math.round((x.at - Date.now())/1000);
  el.innerHTML = [[t/86400,'يوم'],[t/3600%24,'ساعة'],[t/60%60,'دقيقة'],[t%60,'ثانية']].map(([v,l]) => `<span><b>${Math.floor(v).toLocaleString(LOC)}</b>${l}</span>`).join(''); };
function scheduleAdmin(F, db) { const box = document.querySelector('#admin'); box.insertAdjacentHTML('beforeend', `<details class="fold"><summary>تغيير موعد أو إلغاء</summary><form id="sch"><select name="i">${SCHEDULE.BASE.map((b,i)=>`<option value="${i}">${b[0]}</option>`).join('')}</select><select name="day"><option value="">نفس اليوم</option>${['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'].map((d,i)=>`<option value="${i}">${d}</option>`).join('')}</select><label>ساعة جديدة<input name="time" type="time"></label><div id="skips" class="checks"></div><label>إلغاء يوم جديد<input name="skip" type="date"></label><button class="go">حفظ (الفاضي يرجع للأصلي)</button></form></details>`);
  const f = document.querySelector('#sch'), fill = () => { const o = OV[f.i.value] || {}; f.day.value = o.day ?? ''; f.time.value = o.time || ''; f.skip.value = '';
    document.querySelector('#skips').innerHTML = (o.skip || '').split(',').filter(Boolean).map(d => `<label><input type="checkbox" name="keep" value="${esc(d)}" checked>ملغي ${esc(d)}</label>`).join(''); }; f.i.onchange = fill; fill();
  f.onsubmit = e => { e.preventDefault(); const skip = [...new Set([...f.querySelectorAll('[name=keep]:checked')].map(c => c.value).concat(f.skip.value).filter(Boolean))].sort().join(',');
    F.setDoc(F.doc(db,'config','schedule'), { ...OV, [f.i.value]: { day:f.day.value, time:f.time.value, skip } }).then(() => { OV[f.i.value] = { day:f.day.value, time:f.time.value, skip }; fill(); alert('اتحفظ'); }, () => alert('ما اتحفظش')); }; }
let seen = Date.now();
setInterval(() => { const now = Date.now(), s = load(); SCHEDULE.upcoming(OV, seen).forEach(x => (s.m[x.i]?.on ? s.m[x.i].o : []).forEach(o => { const f = x.at - o*60000;
  if (f > seen && f <= now) { if (s.sound) beep(); if (PUSH !== 'on' && window.Notification?.permission === 'granted') navigator.serviceWorker?.ready.then(r => r.showNotification(x.name, { body:'فاضل ' + before(o), silent:!s.sound })); } })); seen = now; }, 20000);
applySchedule({}); sync();
