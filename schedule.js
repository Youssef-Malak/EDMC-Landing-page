// المواعيد الأساسية (مصدر واحد للموقع والسيرفر). days: الأحد=0
(g => {
  const BASE = [['اجتماع الصلاة',[6],'18:30'],['الجامعة والخريجين',[6],'19:30'],['كسر الخبز',[0],'19:00'],['الدراسة',[1,3],'19:00'],['المتابعة',[2],'19:00'],['إعدادي وثانوي',[4],'19:00'],['الأخوات',[4],'19:00'],['مدارس الأحد',[5],'13:00']];
  // إلغاءات ثابتة: رقم الاجتماع -> التاريخ (رأس السنة ٣١ ديسمبر)
  const OFF = { 5: '2026-12-31', 6: '2026-12-31' };
  const fmt = new Intl.DateTimeFormat('en-US',{timeZone:'Africa/Cairo',hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'});
  const off = t => { const p = Object.fromEntries(fmt.formatToParts(t).map(x => [x.type, +x.value])); return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second) - Math.floor(t/1000)*1000; };
  const info = (i, ov = {}) => { const [name, days, time] = BASE[i], o = ov[i] || {}; return { name, days: o.day === undefined || o.day === '' ? days : [+o.day], time: o.time || time, skip: [OFF[i], o.skip].filter(Boolean).join(',') }; };
  const occ = (i, from, ov) => { const m = info(i, ov), [h, mi] = m.time.split(':').map(Number), today = new Date(from + off(from)), out = [];
    for (let k = 0; k <= 15; k++) { const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + k, h, mi));
      if (!m.days.includes(d.getUTCDay()) || m.skip.includes(d.toISOString().slice(0,10))) continue;
      const wall = d.getTime(), at = wall - off(wall - off(wall)); if (at > from) out.push({ i, at, name: m.name }); }
    return out; };
  g.SCHEDULE = { BASE, info, occ, upcoming: (ov, from = Date.now()) => BASE.flatMap((_, i) => occ(i, from, ov)).sort((a, b) => a.at - b.at) };
})(globalThis);
