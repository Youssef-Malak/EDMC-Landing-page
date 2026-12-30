// اللغة: العربي هو الأصل، والإنجليزي بيتترجم على الشاشة من القاموس ده
(() => {
let lang = 'ar';
try { lang = localStorage.lang === 'en' ? 'en' : 'ar'; } catch (e) {}
const EN = lang === 'en', R = document.documentElement;
window.LOC = EN ? 'en-US' : 'ar-EG';
window.setLang = () => { try { localStorage.lang = EN ? 'ar' : 'en'; } catch (e) {} location.reload(); };
window.tr = s => s;
if (!EN) return;
R.lang = 'en'; R.dir = 'ltr'; document.title = 'Brethren Church, Deir El-Malak';
const D = {
// الاجتماعات والأيام
'اجتماع الصلاة':'Prayer Meeting','الجامعة والخريجين':'University & Graduates','كسر الخبز':'Breaking of Bread','الدراسة':'Bible Study','المتابعة':'Follow-up Meeting','إعدادي وثانوي':'Preparatory & Secondary','الأخوات':"Sisters' Meeting",'مدارس الأحد':'Sunday School',
'السبت':'Saturday','الأحد':'Sunday','الاثنين':'Monday','الثلاثاء':'Tuesday','الأربعاء':'Wednesday','الخميس':'Thursday','الجمعة':'Friday','الاثنين والأربعاء':'Monday & Wednesday',
'يوم':'days','ساعة':'hours','دقيقة':'min','ثانية':'sec','نص ساعة':'30 minutes',
// التنقل
'كنيسة الإخوة بدير الملاك':'Brethren Church, Deir El-Malak','الرئيسية':'Home','الاجتماعات':'Meetings','الوعظات':'Sermons','المناسبات':'Events','زورنا':'Visit','التذكيرات':'Reminders','القايمة':'Menu','اللوجو':'Logo','لوجو الكنيسة':'Church logo','الوضع الفاتح أو الغامق':'Light or dark mode',
'دخول الحساب':'Sign in','سجّل أو ادخل':'Register or sign in','تواصل معنا':'Contact us','إيميل الكنيسة':'Church email','الخريطة':'Map','فيسبوك':'Facebook','إنستجرام':'Instagram','فولدر الوعظات':'Sermons folder','نظام الحضور':'Attendance system','افتح الخريطة':'Open map',
// الرئيسية
'«تَعَالَوْا إِلَيَّ يَا جَمِيعَ الْمُتْعَبِينَ وَالثَّقِيلِي الأَحْمَالِ، وَأَنَا أُرِيحُكُمْ»':'“Come to me, all you who labor and are heavily burdened, and I will give you rest.”','متى ١١: ٢٨':'Matthew 11:28','الاجتماع الجاي:':'Next meeting:','الاجتماع القادم':'Next meeting','فكّرني بالاجتماعات':'Remind me about meetings',
'أهلاً بيك':'Welcome','كنيسة الإخوة بدير الملاك عائلة تجتمع حول شخص الرب يسوع المسيح. نعبده، ونتعلم كلمته، ونشارك بعضنا الحياة. بابنا مفتوح لكل من يريد أن يعرفه أكثر.':'The Brethren Church in Deir El-Malak is a family gathered around the Lord Jesus Christ. We worship Him, learn His word and share life together. Our door is open to everyone who wants to know Him better.',
'مكانك وسطنا':'There is a place for you','مش محتاج تعرف أي حاجة قبل ما تيجي، ولا تحضّر حاجة. تعالى زي ما إنت، اسمع واتعرف علينا، وإحنا فرحانين بيك.':"You don't need to know or prepare anything before you come. Come as you are, listen and get to know us. We're glad to have you.",
'كلمنا واتساب':'Message us on WhatsApp','ابعت إيميل':'Send an email','مواعيد الأسبوع':'Weekly schedule','ملغي':'Cancelled','اسمع الوعظات على Drive':'Listen to sermons on Drive','كل الوعظات المسجلة في فولدر واحد.':'All recorded sermons in one folder.','كل المناسبات':'All events',
// صور
'تعديل الكتابة':'Edit text','٢: القاعة وقت الاجتماع':'The hall during a meeting','٣: الترحيب على الباب':'Welcome at the door','المنبر أو الكتاب المقدس':'Pulpit or Bible','مدخل الكنيسة':'Church entrance','مناسبة جماعية':'A group event','صورة: الكنيسة مجتمعة':'The church gathered',
// صفحة الاجتماع
'مسؤولو الاجتماعات':'Meeting leaders','موضوعنا الحالي':'Current topic','أخبار':'News','حدث خاص':'Special event','عن الاجتماع':'About this meeting','فكّرني بالاجتماع':'Remind me about this meeting','إزاي أوصل':'Directions','اسأل عن الاجتماع':'Ask about this meeting','الاجتماع ملغي الأسبوع ده':'No meeting this week',
'للكنيسة كلها. نرفع معًا طلباتنا وتشكراتنا من أجل الكنيسة والخدمة والبلد وكل محتاج.':'For the whole church. Together we bring our requests and thanks for the church, the ministry, the country and everyone in need.',
'لشباب الجامعة والخريجين. نناقش تحديات الدراسة والشغل والعلاقات في ضوء كلمة الله.':"For university students and graduates. We discuss study, work and relationships in the light of God's word.",
'لكل المؤمنين والعائلات. نجتمع حول مائدة الرب لنذكر موته، ونقدم له السجود والشكر.':"For all believers and families. We gather around the Lord's table to remember His death and offer Him worship and thanks.",
'لكل من يريد أن يفهم الكلمة بعمق. ندرس الكتاب المقدس بترتيب، ونربطه بحياتنا اليومية.':'For anyone who wants to understand the word deeply. We study the Bible in order and connect it to daily life.',
'للعيلة كلها. وقت تسبيح وكلمة تناسب كل الأعمار.':'For the whole family. A time of praise and a message for all ages.',
'لطلبة وطالبات إعدادي وثانوي. ترانيم وكلمة قريبة من أسئلتهم، وأنشطة وصداقات حول المسيح.':'For preparatory and secondary students. Hymns, a message that meets their questions, activities and friendships centred on Christ.',
'للسيدات والفتيات. وقت صلاة وتأمل في الكلمة وتشجيع متبادل.':'For women and girls. A time of prayer, meditation on the word and mutual encouragement.',
'للأطفال من KG1 لحد ٦ ابتدائي (من حوالي ٤ لـ١٢ سنة). قصص كتابية وترانيم وأنشطة تعرّف الطفل بالرب يسوع.':'For children from KG1 to Primary 6 (about ages 4 to 12). Bible stories, hymns and activities that introduce children to the Lord Jesus.',
'الأخ يسري سميح':'Brother Yousry Samih','الأخ منير سمير':'Brother Mounir Samir','الأخ ديفيد هاني':'Brother David Hany','الأخ بيبو أميل':'Brother Bebo Amil','الأخت سامية سمير':'Sister Samia Samir','الأخ إيهاب يؤانس':'Brother Ehab Yoannes',
// زورنا
'حارة الإخوة من شارع ترعة الجبل، دير الملاك، حدايق القبة':'Haret El-Ekhwa, off Teraat El-Gabal Street, Deir El-Malak, Hadayek El-Kobba','الاتجاهات على الخريطة':'Get directions','أول مرة تيجي؟':'First time here?','هتلاقي إيه؟':'What to expect','مين هيستقبلك؟':'Who will welcome you?',
'اجتماع بسيط وهادي فيه ترانيم وصلاة وكلمة من الكتاب المقدس. مدته حوالي ساعتين. مش هيتطلب منك تتكلم أو تشارك، ومفيش أي التزام.':"A simple, quiet meeting with hymns, prayer and a message from the Bible. It lasts about two hours. You won't be asked to speak or take part, and there is no commitment.",
'في اجتماع كسر الخبز، التناول من الخبز والكأس للمؤمنين المقبولين في الشركة، وإنت مرحب بيك تحضر وتشارك بقلبك.':'At the Breaking of Bread, the bread and cup are shared by believers received into fellowship. You are welcome to attend and take part in your heart.',
'هتلاقي مجموعة من الشباب والخدام على الباب. ولو حابب تسأل قبل ما تيجي:':"Young people and servants will meet you at the door. If you'd like to ask something before you come:",
'ووقت اجتماعات الكبار فيه مكان للأطفال.':'There is a place for children during the adult meetings.','عن الكنيسة':'About the church',
'نحن جماعة من المؤمنين بالرب يسوع المسيح في دير الملاك، نجتمع ببساطة كما نتعلم من العهد الجديد. مرجعنا الوحيد هو الكتاب المقدس، ومحور اجتماعنا هو المسيح نفسه.':'We are a group of believers in the Lord Jesus Christ in Deir El-Malak, meeting simply as we learn from the New Testament. The Bible is our only authority, and Christ Himself is the centre of our gathering.',
'نؤمن أن كل المؤمنين أعضاء في جسد واحد، ولكل واحد دور وموهبة يخدم بها الآخرين. ونجتمع أسبوعيًا لكسر الخبز لنذكر موت الرب إلى أن يجيء.':"We believe all believers are members of one body, each with a role and a gift for serving others. We meet weekly to break bread and remember the Lord's death until He comes.",
'عندنا اجتماعات للأطفال والشباب والأخوات والعائلة كلها. سواء كنت تعرف الرب من سنين أو عندك أسئلة لسه بتدور على إجابتها، أهلًا بيك.':"We have meetings for children, young people, sisters and the whole family. Whether you have known the Lord for years or are still looking for answers, you're welcome.",
'إيماننا':'What we believe','الكتاب المقدس':'The Bible','الله':'God','الرب يسوع المسيح':'The Lord Jesus Christ','الفداء':'Redemption','الإنسان':'Humanity','الخلاص':'Salvation','الروح القدس':'The Holy Spirit','الكنيسة':'The Church','عشاء الرب':"The Lord's Supper",'مجيء الرب':"The Lord's return",'الأبدية':'Eternity',
'نؤمن أنه كلمة الله الموحى بها، المعصومة، ومرجعنا الوحيد في الإيمان والحياة':'We believe it is the inspired and infallible word of God, our only authority for faith and life',
'نؤمن بإله واحد، مثلث الأقانيم: الآب والابن والروح القدس':'We believe in one God in three persons: the Father, the Son and the Holy Spirit',
'ابن الله الأزلي، الله الظاهر في الجسد، وُلد من العذراء، وعاش بلا خطية':'The eternal Son of God, God revealed in the flesh, born of the virgin, who lived without sin',
'مات على الصليب نيابة عنا، وقام من الأموات، وصعد إلى السماء، وهو شفيعنا الآن':'He died on the cross in our place, rose from the dead, ascended to heaven and is now our advocate',
'خُلق على صورة الله، وسقط، فصار الجميع خطاة محتاجين إلى الخلاص':'Created in the image of God, humanity fell, so all are sinners who need salvation',
'بالنعمة، بالإيمان بالمسيح وحده، وليس بالأعمال. ومن يؤمن ينال حياة أبدية لا تضيع':'By grace, through faith in Christ alone, not by works. Whoever believes receives eternal life that cannot be lost',
'يلد المؤمن ولادة جديدة، ويسكن فيه، ويقوده ليحيا حياة مقدسة':'He gives the believer new birth, lives in them and leads them into a holy life',
'جسد واحد رأسه المسيح، يضم كل المؤمنين الحقيقيين، وكلهم كهنة لله':'One body with Christ as its head, made up of all true believers, all of them priests to God',
'نصنعه أسبوعيًا تذكارًا لموته':'We keep it weekly in remembrance of His death',
'ننتظر مجيئه لاختطاف كنيسته، ثم ظهوره وملكه':'We await His coming to take up His church, then His appearing and reign',
'قيامة للجميع، حياة أبدية للمؤمنين، ودينونة لمن رفضوا المسيح':'A resurrection for all: eternal life for believers and judgement for those who rejected Christ',
// التذكيرات
'علّم على اجتماعاتك، واختيارك بيتحفظ على الموبايل ده من غير حساب. بعدها ضيفها للتقويم علشان يوصلك تنبيه حتى والموقع مقفول.':'Tick your meetings. Your choice is saved on this phone without an account.',
'المتصفح ده مش بيدعم الإشعارات. على آيفون: زرار المشاركة ثم «إضافة إلى الشاشة الرئيسية» وافتح الموقع من هناك.':'This browser does not support notifications. On iPhone: tap Share, then “Add to Home Screen”, and open the site from there.',
'الإشعارات مقفولة. افتحها من إعدادات المتصفح للموقع.':"Notifications are blocked. Allow them in your browser's site settings.",'✓ تذكيراتك متسجلة وهتتبعت حتى لو الموقع مقفول.':'✓ Your reminders are saved and will arrive even when the site is closed.','التسجيل في خدمة الإشعارات فشل. جرّب تاني وانت متصل بالنت.':'Could not register for notifications. Try again while online.','الإشعارات في الخلفية لسه مش متفعلة. التنبيه هنا شغال بس طول ما الموقع مفتوح.':'Background notifications are not on yet. Reminders work only while the site is open.',
'اسمح بالإشعارات':'Allow notifications','جرّب إشعار':'Test notification','صوت التنبيه':'Alert sound','مفيش ضمان ١٠٠٪: توفير البطارية أو انقطاع النت ممكن يأخر الإشعار. على آيفون لازم تضيف الموقع للشاشة الرئيسية. ونغمة الإشعار من إعدادات موبايلك.':'No 100% guarantee: battery saving or a lost connection can delay a notification. On iPhone, add the site to your Home Screen first. The sound comes from your phone settings.',
'اجتماعاتك':'Your meetings','التذكيرات الجاية':'Upcoming reminders','مفيش تذكيرات. فعّل اجتماع من فوق.':'No reminders yet. Turn on a meeting above.','وقت مخصص':'Custom time','إضافة':'Add','اختار وقت من دقيقة لحد ٧ أيام':'Choose a time from 1 minute to 7 days','الإشعارات مش مسموحة':'Notifications are not allowed','تقويم جوجل':'Google Calendar','آيفون: ضيف المختار للتقويم':'iPhone: add selected to calendar','لو شلت علامة، امسح الميعاد من التقويم كمان.':'If you untick a meeting, delete it from your calendar too.',
// الحسابات
'أدمن':'Admin','مسؤول اجتماع':'Meeting leader','مستخدم عادي':'Member','مستني الموافقة':'Pending approval','مرفوض':'Rejected','الإيميل ده متسجل قبل كده':'This email is already registered','اكتب الإيميل بشكل صحيح':'Enter a valid email','كلمة السر لازم ٦ حروف على الأقل':'Password needs at least 6 characters','النت فصل. جرّب تاني':'Connection lost. Try again','محاولات كتير. استنى شوية وجرّب تاني':'Too many attempts. Wait a little and try again','حسابك مالوش صلاحية للتعديل ده':'Your account is not allowed to make this change',
'الحسابات':'Accounts','لسه Firebase ما اتربطش. حط البيانات في config.js':'Firebase is not connected yet.','التحميل ما تمش. اتأكد من النت وجرّب تاني.':'Loading failed. Check your connection and try again.','جرّب تاني':'Try again','جاري التحميل…':'Loading…','الاسم (للحساب الجديد)':'Name (for a new account)','الإيميل':'Email','كلمة السر':'Password','دخول':'Sign in','معنديش حساب، سجّلني':'No account? Register','ابعت الطلب':'Send request','عندي حساب':'I have an account','التسجيل ما تمش. جرّب تاني':'Registration failed. Try again','الإيميل أو كلمة السر غلط':'Wrong email or password','طلب حساب':'Account request','الاسم':'Name','خروج':'Sign out','الطلبات والحسابات':'Requests and accounts','موافقة':'Approve','حفظ':'Save','مفيش طلبات.':'No requests.','ما اتحفظش':'Not saved','اتحفظ':'Saved','الطلب ما اتبعتش':'Request not sent',
'تغيير موعد أو إلغاء':'Change time or cancel','نفس اليوم':'Same day','ساعة جديدة':'New time','إلغاء يوم جديد':'Cancel a date','حفظ (الفاضي يرجع للأصلي)':'Save (empty returns to default)',
// التعديل
'وضع التعديل':'Edit mode','خلصت تعديل':'Done editing','تغيير الصورة':'Change photo','تعديل الاجتماع':'Edit meeting','الموضوع والأخبار والإلغاء':'Topic, news and cancellation','موضوع الفترة دي':'Current topic','الاجتماع ملغي الأسبوع ده':'No meeting this week','إلغاء':'Cancel','ما اتحفظش. جرّب تاني':'Not saved. Try again','الرابط لازم يبدأ بـ https://':'The link must start with https://','امسح':'Delete','ما اتمسحش. جرّب تاني':'Not deleted. Try again','تمسح الوعظة دي؟':'Delete this sermon?','تمسح الصورة دي؟':'Delete this photo?','تمسح المناسبة دي؟':'Delete this event?',
'آخر الوعظات':'Latest sermons','اسمع الوعظة':'Listen','ضيف وعظة':'Add sermon','وعظة جديدة':'New sermon','عنوان الخدمة':'Sermon title','اسم الخادم':'Speaker','تاريخ الخدمة':'Date','رابط الوعظة (https://)':'Sermon link (https://)','ألبوم الصور':'Photo album','ضيف صور للألبوم':'Add photos to album','بيرفع الصور…':'Uploading…','اقفل':'Close',
'ضيف مناسبة':'Add event','دليل كنائس الإخوة':'Brethren churches directory','دوّر على أقرب كنيسة ليك في كل محافظات مصر، بالخريطة والعنوان والتليفون.':'Find the Brethren church nearest you anywhere in Egypt, with map, address and phone.','افتح الدليل':'Open the directory','الكل':'All','طلبات جديدة':'New requests','المسؤولين':'Leaders','الأدمن':'Admins','دور بالاسم أو الإيميل':'Search by name or email','اعرض أكتر':'Show more','الصلاحية':'Role','الاجتماعات المسؤول عنها':'Meetings they lead','مفيش حسابات هنا.':'No accounts here.','اختار اجتماع واحد على الأقل للمسؤول':'Choose at least one meeting for a leader','ما قدرناش نحمّل الحسابات. اتأكد من النت وافتح الصفحة تاني.':'Could not load accounts. Check your connection and reopen the page.','مناسبة جديدة':'New event','اسم المناسبة':'Event name','التفاصيل':'Details','تاريخ المناسبة':'Event date','مناسبة عامة':'General event','صورة (اختياري)':'Photo (optional)','مفيش مناسبات قريبة':'No upcoming events','بيحمّل المناسبات…':'Loading events…','ما قدرناش نحمّل المناسبات. اتأكد من النت وافتح الصفحة تاني.':'Could not load events. Check your connection and reopen the page.','مناسبات الاجتماع':'Meeting events'
};
const BOOKS = {'تيموثاوس':'Timothy','متى':'Matthew','يوحنا':'John','كورنثوس':'Corinthians','رومية':'Romans','أفسس':'Ephesians','بطرس':'Peter','أعمال':'Acts','تسالونيكي':'Thessalonians'};
const digits = s => s.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632);
const ref = s => digits(s).replace(/[\u0621-\u064A]+/g, w => BOOKS[w] ?? (w === 'و' ? 'and ' : w)).replace(/،/g, ';');
function one(t) {
  if (D[t]) return D[t];
  let m;
  if ((m = t.match(/^([\d٠-٩]+)(?::([\d٠-٩]+))? (ص|م)$/))) return `${digits(m[1])}${m[2] ? ':' + digits(m[2]) : ':00'} ${m[3] === 'م' ? 'PM' : 'AM'}`;
  if (t.includes('·')) return t.split('·').map(x => x.trim() && one(x.trim())).join(' · ').trim();
  if ((m = t.match(/^(قبل|فاضل) (.+)$/))) { const n = digits(m[2]).replace(/(يوم|ساعة|دقيقة)$/, u => D[u]); return m[1] === 'قبل' ? `${D[m[2]] ?? n} before` : `${D[m[2]] ?? n} to go`; }
  if ((m = t.match(/^ملغي (\d{4}-\d\d-\d\d)$/))) return 'Cancelled ' + m[1];
  if ((m = t.match(/^(اتصال بـ|واتساب )(.+)$/))) return (m[1] === 'واتساب ' ? 'WhatsApp ' : 'Call ') + one(m[2]);
  if ((m = t.match(/^صورة (?:غلاف )?(.+)$/)) && D[m[1]]) return 'Photo: ' + D[m[1]];
  if ((m = t.match(/^صورة من (.+)$/))) return 'Photo from ' + one(m[1]);
  if ((m = t.match(/^(.+): (.+)$/)) && D[m[1]]) return D[m[1]] + ': ' + m[2].split('، ').map(one).join(', ');
  if ((m = t.match(/^الألبوم آخره (\d+) صورة، وفيه دلوقتي (\d+)$/))) return `An album holds ${m[1]} photos; this one has ${m[2]}`;
  if ((m = t.match(/^(\d+) صورة ما اترفعتش/))) return `${m[1]} photo(s) failed to upload. Use JPG or PNG and try again`;
  if ((m = t.match(/^(.+) \(([^()]+)\)\.$/)) && D[m[1]]) return `${D[m[1]]} (${ref(m[2])}).`;
  return t;
}
const AR = /[\u0600-\u06FF]/;
window.tr = s => { if (!AR.test(s)) return s; const t = s.trim(), v = one(t); return v === t ? s : s.replace(t, () => v); };
const A = ['placeholder', 'aria-label', 'title', 'alt'];
function walk(n) {
  if (n.nodeType === 3) { if (!n.parentElement?.closest('[data-user],script,style,textarea')) { const v = tr(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; } return; }
  if (n.nodeType !== 1 || n.matches('script,style')) return;
  for (const a of A) if (n.hasAttribute(a)) { const v = tr(n.getAttribute(a)); if (v !== n.getAttribute(a)) n.setAttribute(a, v); }
  n.childNodes.forEach(walk);
}
new MutationObserver(list => list.forEach(r => r.type === 'childList' ? r.addedNodes.forEach(walk) : walk(r.target)))
  .observe(R, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: A });
walk(document.body);
const al = window.alert, cf = window.confirm;
window.alert = m => al(tr(String(m))); window.confirm = m => cf(tr(String(m)));
})();
