#!/usr/bin/env python3
"""Build unified site-wide search index (assets/data/search-index.json) for عطارة كنوز الأرض."""
import glob, html, json, os, re, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "data", "search-index.json")
os.makedirs(os.path.dirname(OUT), exist_ok=True)

def strip_tags(s):
    s = re.sub(r"<script\b[^>]*>.*?</script>", " ", s, flags=re.S | re.I)
    s = re.sub(r"<style\b[^>]*>.*?</style>", " ", s, flags=re.S | re.I)
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()

def extract_meta(path):
    raw = open(path, encoding="utf-8", errors="ignore").read()
    t = re.search(r"<title>(.*?)</title>", raw, re.S | re.I)
    title = html.unescape(t.group(1)).split("|")[0].strip() if t else os.path.basename(path)
    d = re.search(r'<meta\s+name=["\']description["\']\s+content=["\'](.*?)["\']', raw, re.S | re.I)
    desc = html.unescape(d.group(1)).strip() if d else ""
    heads = " ".join(strip_tags(m) for m in re.findall(r"<h[1-3][^>]*>(.*?)</h[1-3]>", raw, re.S | re.I))
    # Pull first chunk of main/article prose (trimmed) so searching words inside works
    main_m = re.search(r"<main[^>]*>(.*?)</main>", raw, re.S | re.I)
    body = strip_tags(main_m.group(1)) if main_m else ""
    return title, desc, heads[:450], body[:600]

items = []

# 1. Tools, Services & Direct Site Features (rich synonyms for effortless discovery)
TOOLS = [
    ("مواقيت الصلاة واتجاه القبلة", "prayer.html", "tool", "🕌", "مواعيد الصلاة اليوم مع عدّاد تنازلي للصلاة القادمة واتجاه القبلة حسب موقعك", "اذان أذان فجر ظهر عصر مغرب عشاء صلاة صلاه قبلة قبله أوقات اوقات"),
    ("إمساكية رمضان 1448 هـ", "prayer.html#imsakiyah", "tool", "🌙", "جدول إمساكية شهر رمضان المبارك كاملاً بمواعيد السحور والإفطار وقابل للطباعة", "رمضان سحور إفطار افطار امساكية إمساكية صيام جدول 1448 طباعة"),
    ("المصحف الشريف وختمة رمضان", "quran.html", "tool", "📖", "114 سورة بخط عثماني واضح مع حفظ آخر آية وصلت إليها وجدول ختمة 30 جزءاً", "قرآن قران مصحف سورة سوره آية اية ختمة ختمه جزء أجزاء الكهف يس الملك البقرة الفاتحة تلاوة"),
    ("جدول ختمة رمضان (30 جزءاً)", "quran.html#khatma", "tool", "🌙", "تتبّع إنجازك اليومي في ختم القرآن الكريم بجدول تفاعلي محفوظ على جهازك", "ختمة ختمه رمضان أجزاء اجزاء مصحف قران قرآن"),
    ("راديو إذاعة القرآن الكريم (بث مباشر)", "quran.html", "feature", "📻", "شغّل البث المباشر لإذاعة القرآن الكريم من القاهرة والحصري والمنشاوي وعبد الباسط", "راديو إذاعة اذاعة اذاعه بث مباشر قرآن قران قارئ حصري منشاوي عبد الباسط صوت استماع", "radio"),
    ("السبحة الإلكترونية والأذكار اليومية", "adhkar.html", "tool", "📿", "سبحة باللمس مع حفظ تلقائي واهتزاز، وأذكار الصباح والمساء والنوم وأدعية رمضان", "سبحة سبحه تسبيح أذكار اذكار الصباح المساء النوم استغفار الحمد لله الله أكبر ذكر"),
    ("الرقية الشرعية والأدعية اليومية", "ruqyah.html", "tool", "🤲", "آيات الرقية الشرعية وأدعية الرزق والشفاء وتفريج الهم والسفر والامتحان مع عدّاد", "رقية رقيه شرعية دعاء أدعية ادعيه رزق شفاء فرج هم كرب سفر امتحان استخارة عين حسد"),
    ("التقويم الهجري والميلادي وعدّاد المناسبات", "hijri.html", "tool", "📅", "تحويل فوري بين التاريخ الهجري والميلادي وعدّاد تنازلي لرمضان وعيد الفطر وعرفة والأضحى", "هجري ميلادي تقويم تاريخ تحويل مناسبات عيد الفطر الأضحى عرفة المولد النبوي"),
    ("أسعار الذهب والعملات لحظياً", "rates.html", "tool", "🪙", "أسعار الذهب عيار 24 و21 و18 وأسعار الدولار والريال واليورو والدرهم ومحوّل العملات", "ذهب عملات دولار ريال يورو درهم دينار جنيه استرليني صرف تحويل أسعار اسعار سوق عيار 21 24 18"),
    ("حاسبة زكاة المال والذهب والمصنعية", "rates.html#zakatCalcSection", "tool", "🧮", "احسب نصاب الزكاة (85 جم عيار 21) وقيمة الزكاة 2.5% وسعر الذهب بالمصنعية تلقائياً", "زكاة زكاه نصاب مصنعية مصنعيه ذهب دمغة دمغه جرام 2.5 مال"),
    ("حاسبة كرتونة وشنطة رمضان الذكية", "ramadan-box.html", "tool", "🧺", "اختر عدد أفراد الأسرة ومستوى الكرتونة بأسعار المتجر الفعلية واطلبها واتساب", "كرتونة كرتونه شنطة شنطه رمضان تموين تبرع صدقة أسعار اسعار"),
    ("هتطبخ إيه النهارده؟ (فطار وسحور)", "recipes-picker.html", "tool", "🍲", "اقتراحات أكلات مصرية وفطار وسحور رمضان بالمكونات والأسعار الفعلية", "طبخ أكل اكل أكلات اكلات غداء فطار سحور وصفات وصفة اقتراح وجبات"),
    ("موسوعة خلطات العطارة والبيت الطبيعية", "blends.html", "tool", "🧪", "16 خلطة للتتبيلات والمشروبات الصحية والعناية بالشعر والبشرة مع طلب المكونات", "خلطات خلطة تتبيلات تتبيلة مشويات بانيه سمك سبع بهارات بطاطس شعر بشرة ماسك برد هضم كركديه روزماري لبان دكر"),
    ("حاسبات المطبخ والصحة وميزانية البيت", "calculators.html", "tool", "⚖️", "محوّل الكوب والجرام والملعقة، حاسبة الوزن المثالي والسعرات BMI، وحاسبة ميزانية الشهر", "حاسبة حاسبه مطبخ مقادير كوب جرام ملعقة معلقة سعرات bmi وزن مثالي تخسيس دايت ميزانية ميزانيه مصروف مرتب"),
    ("مفكرة نواقص البيت الذكية (قائمة المشتريات)", "shopping-list.html", "tool", "📋", "سجّل طلبات البيت والبقالة والعطارة وعلّم عليها عند الشراء أو اطلبها واتساب", "نواقص قائمة قائمه مشتريات تسوق مفكرة مفكره طلبات بيت"),
    ("حالة الطقس اليوم وتوقعات الأسبوع", "weather.html", "tool", "☀️", "درجة الحرارة والرطوبة والرياح وتوقعات 7 أيام لمحافظتك مع نصائح مشروبات الموسم", "طقس جو حرارة حراره رطوبة رياح أمطار مطر أسبوع اسبوع أسوان إدفو القاهرة إسكندرية"),
    ("صانع بطاقات التهنئة باسمك", "cards.html", "tool", "🎨", "صمّم بطاقة تهنئة لرمضان والعام الجديد 2027 وجمعة مباركة وصباح الخير وعيد الفطر", "بطاقة بطاقه تهنئة تهنئه تصميم اسمك جمعة مباركة رمضان صباح الخير عيد عام جديد 2027"),
    ("بطاقة تهنئة العام الجديد 2027 (جاهزة للتحميل)", "assets/store/newyear-2027-card.png", "feature", "🎆", "صورة بطاقة تهنئة رسمية عالية الجودة باسم عطارة كنوز الأرض للعام الجديد 2027", "2027 عام جديد راس السنة رأس السنة تهنئة بطاقة جاهزة صورة"),
    ("فوازير وألغاز ومسابقات يومية", "quiz.html", "tool", "🧠", "فزورة اليوم + 40 سؤالاً في فوازير رمضان والدين ومصر والتوابل والمطبخ", "فوازير فزورة ألغاز الغاز مسابقات مسابقة أسئلة اسئله لعب لعبة اختبار ذكاء تحدي"),
    ("رسالة اليوم وحِكم وأمثال مصرية", "daily-quote.html", "tool", "💬", "أدعية ورسائل طمأنينة وحِكم وأمثال شعبية مصرية جاهزة للنسخ وحالات واتساب", "رسالة رساله اليوم حكمة حكمه حِكم أمثال امثال مثل شعبي مصري حالة واتساب اقتباسات"),
    ("عجلة الحظ اليومية وخصومات المتجر", "spin-wheel.html", "tool", "🎡", "أدر العجلة يومياً لربح كود خصم 5% أو 10% أو عينة بهارات مجانية", "عجلة عجله حظ خصم كوبون كود هدية مجانية مسابقة"),
    ("صانع الفواتير وعروض الأسعار (PDF)", "invoice.html", "tool", "🧾", "أنشئ فاتورة بيع أو عرض سعر رسمي باسم المحل مع طباعة PDF وإرسال واتساب", "فاتورة فاتوره عرض سعر pdf طباعة إيصال ايصال مبيعات جملة حساب"),
    ("جدول رمضان للأطفال والأسرة (شجرة النجوم)", "kids-ramadan.html", "tool", "🌟", "شجّع أطفالك بجمع النجوم طوال 30 يوماً مع شهادة تقدير قابلة للتحميل باسم الطفل", "أطفال اطفال طفل شجرة نجوم شهادة شهاده تقدير صيام الأطفال أسرة اسره رمضان"),
    ("بنك منشورات فيسبوك وواتساب (30 يوماً)", "social-plan.html", "tool", "📣", "30 منشوراً جاهزاً للنسخ والنشر اليومي بروابط الموقع ومتابعة التقدّم", "منشورات منشور فيسبوك خطة نشر تسويق بوستات 30 يوم"),
    ("دليل كل الأدوات والخدمات المجانية (24 أداة)", "tools.html", "tool", "🧭", "دليل واحد مرتّب يجمع كل أدوات وخدمات عطارة كنوز الأرض في صفحة واحدة", "أدوات ادوات خدمات دليل كل الصفحات قائمة فهرس"),
    ("شريط الأخبار اللحظية", "index.html#newsTickerBar", "feature", "📰", "شريط أحدث العناوين العربية أعلى الموقع مع التحديث التلقائي", "أخبار اخبار عاجل عناوين نشرة", "news"),
    ("دليل الأعشاب والمقالات (20 مقالاً)", "articles/index.html", "article", "📚", "تصفّح جميع مقالات فوائد الأعشاب والتوابل والزيوت والعسل والبقوليات", "مقالات مقال دليل أعشاب اعشاب مدونة فوائد"),
    ("قصص وحكايات وروايات حصرية (40 فصلاً)", "stories/index.html", "story", "📖", "5 روايات طويلة كاملة + 6 قصص قصيرة (رعب، غموض، دراما صعيدية)", "قصص قصة روايات رواية حكايات رعب دراما صعيدي"),
    ("متجر عطارة كنوز الأرض (164 منتجاً)", "index.html#shop", "category", "🛒", "تسوّق جميع أصناف العطارة والبقالة والغلال والزيوت والسمنة والمنظفات", "متجر تسوق شراء منتجات أصناف اصناف بقالة عطارة أسعار اسعار"),
    ("طلبات الجملة للمطاعم والكافيهات والمحلات", "index.html#wholesale", "feature", "📦", "أرسل طلب عرض سعر جملة للبهارات والكركديه والبقوليات مباشرة عبر واتساب", "جملة جمله مطاعم كافيهات محلات توريد شكاير كميات"),
    ("تتبّع طلبك", "index.html#track", "feature", "🚚", "تابع حالة شحنتك وطلباتك السابقة برقم الطلب", "تتبع شحنة شحنه طلب طلبات توصيل"),
    ("من نحن — عنوان ومواعيد العمل", "about.html", "info", "ℹ️", "تعرف على عطارة كنوز الأرض: أسوان مركز إدفو الكلح شرق نجع الشهيد صلاح نصر — هاتف 01009552444", "من نحن عنوان إدفو ادفو أسوان اسوان مواعيد العمل هاتف تليفون تواصل رقم"),
    ("سياسة الخصوصية", "privacy.html", "info", "🔒", "سياسة الخصوصية واستخدام ملفات تعريف الارتباط والإعلانات في الموقع", "خصوصية خصوصيه سياسة أمان بيانات"),
    ("الشروط والأحكام", "terms.html", "info", "📜", "شروط الاستخدام والبيع والشحن والاستبدال في عطارة كنوز الأرض", "شروط أحكام احكام استبدال استرجاع سياسة"),
    ("تواصل واتساب مباشر (01115988939)", "https://wa.me/201115988939", "contact", "💬", "تواصل فوراً مع عطارة كنوز الأرض للطلبات والاستفسارات عبر واتساب", "واتساب واتس تواصل رسالة شات 01115988939 رقم"),
    ("صفحتنا الرسمية على فيسبوك", "https://www.facebook.com/share/1EJD18QJiK/", "contact", "📘", "تابع أحدث العروض والمنتجات والمنشورات اليومية على صفحة فيسبوك", "فيسبوك فيس بوك صفحة تواصل عروض"),
]
for entry in TOOLS:
    obj = {
        "t": entry[0], "u": entry[1], "k": entry[2],
        "i": entry[3], "d": entry[4], "q": entry[5],
    }
    if len(entry) > 6:
        obj["a"] = entry[6]
    items.append(obj)

# 2. Extract CATEGORIES and PRODUCTS directly from js/data.js via Node
node_script = """
const fs = require('fs');
const vm = require('vm');
const code = fs.readFileSync('js/data.js', 'utf8');
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(code + '; this.__out = {cats: CATEGORIES, prods: PRODUCTS};', sandbox);
console.log(JSON.stringify(sandbox.__out));
"""
res = subprocess.check_output(["node", "-e", node_script], cwd=ROOT, text=True)
data = json.loads(res)

cat_map = {}
for c in data["cats"]:
    cat_map[c["id"]] = c["name"]
    if c["id"] == "all":
        continue
    items.append({
        "t": f"قسم: {c['name']}",
        "u": f"index.html?cat={c['id']}#shop",
        "k": "category",
        "i": "📂",
        "d": c.get("subtitle", "") + f" ({c.get('count', '')} صنف)",
        "q": f"{c['name']} {c.get('shortName','')} {c.get('subtitle','')}"
    })

for p in data["prods"]:
    prices = [v["price"] for v in p.get("variants", []) if isinstance(v.get("price"), (int, float))]
    price_txt = f"{min(prices)} ج.م" if prices and min(prices) == max(prices) else (f"من {min(prices)} إلى {max(prices)} ج.م" if prices else "")
    cat_name = cat_map.get(p.get("category"), "")
    v_labels = " ".join(v.get("label", "") for v in p.get("variants", []))
    items.append({
        "t": p["name"],
        "u": f"index.html?q={p['name']}#shop",
        "k": "product",
        "i": "🛒",
        "d": f"{p.get('shortDesc','')} — {price_txt}".strip(" —"),
        "q": f"{p['name']} {p.get('shortDesc','')} {cat_name} {p.get('origin','')} {v_labels} {price_txt}",
        "pq": p["name"],
    })

# 3. Extract all Articles (20+)
for ap in sorted(glob.glob(os.path.join(ROOT, "articles", "*.html"))):
    rel = os.path.relpath(ap, ROOT).replace("\\", "/")
    if rel == "articles/index.html":
        continue
    title, desc, heads, body = extract_meta(ap)
    items.append({
        "t": title,
        "u": rel,
        "k": "article",
        "i": "📰",
        "d": desc or body[:130],
        "q": f"{title} {desc} {heads} {body[:350]}"
    })

# 4. Extract all Stories & Novels (40+)
for sp in sorted(glob.glob(os.path.join(ROOT, "stories", "*.html"))):
    rel = os.path.relpath(sp, ROOT).replace("\\", "/")
    if rel == "stories/index.html":
        continue
    title, desc, heads, body = extract_meta(sp)
    items.append({
        "t": title,
        "u": rel,
        "k": "story",
        "i": "📖",
        "d": desc or body[:130],
        "q": f"{title} {desc} {heads}"
    })

with open(OUT, "w", encoding="utf-8") as f:
    json.dump({"v": 1, "items": items}, f, ensure_ascii=False, separators=(",", ":"))

counts = {}
for it in items:
    counts[it["k"]] = counts.get(it["k"], 0) + 1
print(f"Indexed total={len(items)} bytes={os.path.getsize(OUT)} breakdown={counts}")
