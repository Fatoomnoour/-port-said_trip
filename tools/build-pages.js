/*
  يبني صفحة لكل مكان (places/<slug>/) وصفحات أنواع الرحلات (trips/<type>/)
  من نفس البيانات اللي في index.html، ويطلع assets/site.css من ستايل الصفحة الرئيسية.
  وكمان يبني النسخة الإنجليزي كلها في en/ من نفس الملفات، بالقاموس tools/i18n/en.json.
  التشغيل:  npm i jsdom@24  ثم  node tools/build-pages.js
*/
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const { translate } = require("./i18n/i18n.js");

const ROOT = path.resolve(__dirname, "..");
const BASE = "https://fatoomnoour.github.io/-port-said_trip/";
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");

/* 0) الترجمة: أي جملة عربي مش في القاموس بتتجمع في missing والبناء بيقف */
const EN = JSON.parse(fs.readFileSync(path.join(__dirname, "i18n/en.json"), "utf8"));
const missing = new Set();
function tr(s){
  let out = translate(s, EN.strings, missing);
  for(const [a, b] of EN.post) out = out.split(a).join(b);
  return out;
}

/* النسخة الإنجليزي من الصفحة الرئيسية: en/index.html */
function makeEnIndex(src){
  let s = tr(src);
  const swap = (a, b) => { if(!s.includes(a)) throw new Error("EN index: not found: " + a); s = s.split(a).join(b); };
  swap('<html lang="ar" dir="rtl">', '<html lang="en" dir="ltr">');
  swap('<link rel="canonical" href="' + BASE + '" />', '<link rel="canonical" href="' + BASE + 'en/" />');
  swap('<meta property="og:url" content="' + BASE + '" />', '<meta property="og:url" content="' + BASE + 'en/" />');
  swap('<meta property="og:locale" content="ar_EG" />', '<meta property="og:locale" content="en_US" />\n<meta property="og:locale:alternate" content="ar_EG" />');
  swap('"inLanguage":"ar-EG"', '"inLanguage":"en"');
  swap('href="llms.txt"', 'href="../llms.txt"');
  swap('<a class="lang-link" href="en/" hreflang="en" lang="en">English</a>', '<a class="lang-link" href="../" hreflang="ar" lang="ar">العربية</a>');
  s = s.replace(/(["'])assets\//g, "$1../assets/").replace(/hl=ar/g, "hl=en");
  return s;
}
const enHtml = makeEnIndex(html);

/* 1) نشغّل سكريبت الصفحة عشان ناخد البيانات زي ما هي */
function loadData(src, url){
  const dom = new JSDOM(src, {
    runScripts: "dangerously",
    url,
    beforeParse(w){ w.matchMedia = () => ({matches:false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; w.requestAnimationFrame = f => setTimeout(f, 0); w.Element.prototype.scrollIntoView = function(){}; }
  });
  const W = dom.window;
  if(!W.PLACES || W.PLACES.length !== 18) throw new Error("PLACES not loaded");
  return W;
}

/* 2) الستايل المشترك */
const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];
const subCss = `
/* ===== صفحات فرعية ===== */
.sub-main{padding-top:4px}
.crumbs{font-size:14px;color:var(--muted);margin:28px 0 14px}
.crumbs a{color:var(--muted)}
.sub-head{padding:0 0 28px;border-bottom:1px solid var(--line)}
.sub-head h1{font-size:clamp(30px,4.4vw,48px);letter-spacing:-.01em}
.sub-head .lede{font-size:18.5px;color:var(--muted);margin:14px 0 0;max-width:760px}
.sub-head .meta{margin:12px 0 0;color:var(--muted);font-size:15px}
.sub-grid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:44px;padding:36px 0 64px}
.sub-grid .gallery{aspect-ratio:4/3;border-radius:14px}
.sub-body p{margin:0 0 16px}
.sub-body h2{font-size:22px;margin:34px 0 12px}
.sub-aside .facts{margin-top:0}
.sub-aside .btn{width:100%;justify-content:center;margin-top:14px}
.map-frame.single{aspect-ratio:16/10;min-height:0;margin-top:18px}
.row-list{list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}
.row-list li{border-bottom:1px solid var(--line)}
.row-list a{display:flex;gap:14px;align-items:center;padding:12px 2px;color:var(--ink);text-decoration:none}
.row-list a:hover .rl-t{color:var(--coral-d)}
.row-list img,.row-list .thumb-ph{width:64px;height:48px;border-radius:8px;object-fit:cover;flex:none}
.rl-t{font-weight:600;display:block}
.rl-s{display:block;color:var(--muted);font-size:14px}
.lead-img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:14px}
.credits{font-size:13px;color:var(--muted);margin-top:10px}
.sub-tl{list-style:none;margin:0;padding:0;border-inline-start:2px solid var(--line)}
.sub-tl li{padding:0 18px 16px;position:relative}
.sub-tl li::before{content:"";position:absolute;inset-inline-start:-7px;top:9px;width:12px;height:12px;border-radius:50%;background:var(--bg);border:2px solid var(--coral)}
.sub-tl time{font-weight:700;color:var(--coral-d);margin-inline-end:8px}
.sub-tl small{display:block;color:var(--muted);font-size:14px}
.day-block{margin-bottom:26px}
.day-block h3{font-size:19px;margin-bottom:4px}
.day-block .ds{color:var(--muted);margin:0 0 12px;font-size:15px}
.cta-band{border-top:1px solid var(--line);padding:40px 0 56px}
.cta-band h2{font-size:clamp(24px,3vw,32px)}
.cta-band p{color:var(--muted);margin:10px 0 20px;max-width:640px}
@media (max-width:860px){.sub-grid{grid-template-columns:minmax(0,1fr);gap:28px}}
`;
fs.writeFileSync(path.join(ROOT, "assets/site.css"), css.trim() + "\n" + subCss);

/* 3) أدوات */
function buildSite(L){
const W = L.W;
const PLACES = W.PLACES, PROGRAMS = W.PROGRAMS, HOTELS = W.HOTELS, HOTEL_TIERS = W.HOTEL_TIERS, FOODS = W.FOODS;
const esc = s => String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
const mapsUrl = q => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
const embedUrl = q => "https://maps.google.com/maps?hl=" + L.lang + "&z=15&output=embed&q=" + encodeURIComponent(q);
const up = "../../";               // للروابط جوه نفس اللغة
const A = L.assets;                // لمجلد assets
const BASE = L.base;
const src = im => String(im).replace(/^(\.\.\/)+/, ""); // مسار الصورة من غير ../
/* نفس معرّف Google Analytics اللي في الصفحة الرئيسية، عشان صفحات الأماكن والرحلات تتقاس هي كمان */
const GA_ID = (L.html.match(/var GA_MEASUREMENT_ID = "(G-[A-Z0-9]+)"/) || [])[1];
const GA_TAG = GA_ID && GA_ID.indexOf("XXXX") === -1
  ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","${GA_ID}");</script>\n`
  : "";
const NAV_SVG = L.html.match(/<span class="fn-mark" aria-hidden="true">[\s\S]*?<\/svg><\/span>/)[0];
const CHEV = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const CAT_NAMES = {canal:"القناة وبورفؤاد", heritage:"تراث وتاريخ", food:"أكل وأسواق", family:"عيلة وبحر"};

function page({title, desc, canonical, alt, ogImage, jsonld, body}){
  const out = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<meta name="author" content="فاطمة نور" />
<meta name="robots" content="index, follow, max-image-preview:large" />
<meta name="theme-color" content="#052638" />
<link rel="canonical" href="${canonical}" />
<link rel="alternate" hreflang="ar" href="${L.lang === "ar" ? canonical : alt.abs}" />
<link rel="alternate" hreflang="en" href="${L.lang === "en" ? canonical : alt.abs}" />
<link rel="alternate" hreflang="x-default" href="${L.lang === "ar" ? canonical : alt.abs}" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="بورسعيد صد رد" />
<meta property="og:locale" content="ar_EG" />
<meta property="og:url" content="${canonical}" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:image" content="${ogImage}" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" type="image/svg+xml" href="${A}assets/favicon.svg" />
<link rel="apple-touch-icon" href="${A}assets/apple-touch-icon.png" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@500;600;700;800;900&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="${A}assets/site.css" />
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
${GA_TAG}</head>
<body>
<nav class="nav" aria-label="التنقل الرئيسي">
  <div class="wrap nav-in">
    <a class="brand" href="${up}" aria-label="بورسعيد صد رد، الصفحة الرئيسية">${NAV_SVG}<span><strong>بورسعيد صد رد</strong><small>بواسطة فاطمة نور</small></span></a>
    <div class="nav-links" id="navMenu">
      <a href="${up}#places">الأماكن</a><a href="${up}#map">الخريطة</a><a href="${up}#programs">البرامج</a><a href="${up}#hotels">الفنادق</a><a href="${up}#transport">المواصلات</a>
    </div>
    <a class="lang-link" href="${alt.rel}" hreflang="${L.lang === "ar" ? "en" : "ar"}" lang="${L.lang === "ar" ? "en" : "ar"}">${L.lang === "ar" ? "English" : "LANG_AR"}</a>
    <a class="btn btn-coral" href="${up}#planner">خطط زيارتك</a>
    <button type="button" class="nav-toggle" id="navToggle" aria-label="افتح القائمة" aria-expanded="false" aria-controls="navMenu">
      <svg class="i-open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
      <svg class="i-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
  </div>
</nav>
<main class="sub-main">
${body}
</main>
<footer>
  <div class="wrap">
    <span class="f-brand">${NAV_SVG}بورسعيد صد رد</span>
    <p>الأسعار والمواعيد تقريبية ومحدثة ديسمبر 2026، فاتأكد منها قبل السفر والحجز.</p>
    <p>© 2026 فاطمة نور</p>
  </div>
</footer>
<script>
(function(){
  var t=document.getElementById("navToggle"), m=document.getElementById("navMenu");
  if(t&&m) t.addEventListener("click",function(){ var o=document.body.classList.toggle("menu-open"); t.setAttribute("aria-expanded",String(o)); });
  Array.prototype.forEach.call(document.querySelectorAll(".gallery"),function(g){
    var imgs=g.querySelectorAll("img"), btns=g.querySelectorAll(".gal-nav button"), cr=g.querySelector(".photo-credit");
    Array.prototype.forEach.call(btns,function(b,i){ b.addEventListener("click",function(){
      Array.prototype.forEach.call(imgs,function(im,j){ im.classList.toggle("active",j===i); });
      Array.prototype.forEach.call(btns,function(x,j){ x.setAttribute("aria-current",String(j===i)); });
      if(cr) cr.textContent=imgs[i].getAttribute("data-credit")||"";
    }); });
  });
})();
</script>
</body>
</html>
`;
  return L.finish(out);
}

function galleryHtml(p){
  if(!(p.imgs && p.imgs.length)) return "";
  const slides = p.imgs.map((im,i) => `<img class="${i===0?"active":""}" src="${A}${src(im[0])}" alt="${esc(im[1])}" ${i===0?'fetchpriority="high"':'loading="lazy"'} style="object-position:${W.imgPos(im[0])}" data-credit="${esc(im[2]||"")}" />`).join("");
  const nav = p.imgs.length > 1 ? '<span class="gal-nav">' + p.imgs.map((im,i) => `<button type="button" aria-label="صورة ${i+1}" aria-current="${i===0}">${i+1}</button>`).join("") + "</span>" : "";
  return `<div class="gallery">${slides}${nav}<span class="photo-credit">${esc(p.imgs[0][2]||"")}</span></div>`;
}
function thumbHtml(p){
  return (p.imgs && p.imgs.length)
    ? `<img src="${A}${src(p.imgs[0][0])}" alt="" loading="lazy" style="object-position:${W.imgPos(p.imgs[0][0])}" />`
    : `<span class="thumb-ph" aria-hidden="true">${W.PANEL_ICONS[p.panel[2]] || ""}</span>`;
}
function placeRows(list){
  return '<ul class="row-list">' + list.map(p => `<li><a href="${up}places/${p.slug}/">${thumbHtml(p)}<span><span class="rl-t">${esc(p.name)}</span><span class="rl-s">${esc(p.area)} · ${esc(p.duration)}</span></span></a></li>`).join("") + "</ul>";
}
function write(rel, content){
  const f = path.join(ROOT, L.out, rel, "index.html");
  fs.mkdirSync(path.dirname(f), {recursive:true});
  fs.writeFileSync(f, content);
}

/* 4) صفحة لكل مكان */
PLACES.forEach((p, idx) => {
  const url = BASE + "places/" + p.slug + "/";
  const cats = (p.cats||"").split(" ").filter(Boolean);
  const related = PLACES.filter(o => o !== p && (o.cats||"").split(" ").some(c => cats.includes(c))).slice(0, 5);
  const img = p.imgs && p.imgs.length ? L.site + src(p.imgs[0][0]) : L.site + "assets/og-image.jpg";
  const credits = p.imgs && p.imgs.length ? '<p class="credits">الصور من ويكيميديا كومنز: ' + p.imgs.map(im => esc(im[2])).filter((v,i,a)=>a.indexOf(v)===i).join("، ") + "</p>" : "";
  const desc = (p.desc.length > 155 ? p.desc.slice(0, 152).replace(/\s+\S*$/,"") + "…" : p.desc);
  const jsonld = {"@context":"https://schema.org","@graph":[
    {"@type":"TouristAttraction","name":p.name,"description":p.desc,"url":url,
     "image":(p.imgs||[]).map(im => L.site + src(im[0])),
     "address":{"@type":"PostalAddress","streetAddress":p.loc,"addressLocality":/بورفؤاد|Port Fouad/.test(p.area)?"بورفؤاد":"بورسعيد","addressCountry":"EG"},
     "isAccessibleForFree": /^(مجانًا|Free)/.test(p.cost), "touristType":p.suits},
    {"@type":"BreadcrumbList","itemListElement":[
      {"@type":"ListItem","position":1,"name":"بورسعيد صد رد","item":BASE},
      {"@type":"ListItem","position":2,"name":"الأماكن","item":BASE+"#places"},
      {"@type":"ListItem","position":3,"name":p.name,"item":url}]}]};
  const body = `<div class="wrap">
  <p class="crumbs"><a href="${up}">بورسعيد صد رد</a> ‹ <a href="${up}#places">الأماكن</a> ‹ ${esc(p.name)}</p>
  <header class="sub-head">
    <h1>${esc(p.name)}</h1>
    <p class="meta">${esc(p.area)} · ${cats.map(c => CAT_NAMES[c]).filter(Boolean).join(" · ")}</p>
  </header>
  <div class="sub-grid">
    <div class="sub-body">
      ${galleryHtml(p)}
      ${credits}
      <h2>تعرف إيه قبل ما تروح</h2>
      <p>${esc(p.desc)}</p>
      ${p.tip ? `<p class="place-tip"><b>نصيحة:</b> ${esc(p.tip)}</p>` : ""}
      <h2>مكانه على الخريطة</h2>
      <p class="loc">${esc(p.loc)}</p>
      <div class="map-frame single"><iframe title="خريطة ${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${embedUrl(p.q)}"></iframe></div>
    </div>
    <aside class="sub-aside">
      <dl class="facts"><dt>مدة الزيارة</dt><dd>${esc(p.duration)}</dd><dt>التكلفة التقريبية</dt><dd>${esc(p.cost)}</dd><dt>أفضل وقت</dt><dd>${esc(p.best)}</dd><dt>مناسب لـ</dt><dd>${esc(p.suits)}</dd></dl>
      <a class="btn btn-coral" href="${up}#planner">حطه في خطة زيارتك</a>
      <a class="btn btn-line" href="${mapsUrl(p.q)}" target="_blank" rel="noopener">افتح على خرائط جوجل</a>
      <h2 style="font-size:19px;margin:34px 0 10px">أماكن قريبة من نفس النوع</h2>
      ${placeRows(related)}
    </aside>
  </div>
</div>`;
  write("places/" + p.slug, page({
    title: p.name + " | بورسعيد صد رد",
    desc, canonical: url, alt: L.alt("places/" + p.slug + "/"), ogImage: img, jsonld, body
  }));
});

/* 5) صفحات أنواع الرحلات */
const prog = id => W.programById(id);
function timeline(steps){
  return '<ol class="sub-tl">' + steps.map(s => `<li><time>${esc(s[0])}</time>${esc(s[1])}${s[2] ? `<small>${esc(s[2])}</small>` : ""}</li>`).join("") + "</ol>";
}
function progRows(list, extra){
  return '<ul class="row-list">' + list.map(p => `<li><a href="${up}?m=day&amp;i=${p.id}${extra||""}#planner"><img src="${A}${src(p.img)}" alt="" loading="lazy" style="object-position:${W.imgPos(p.img)}" /><span><span class="rl-t">${esc(p.name)}</span><span class="rl-s">${esc(p.forWho)} · من ${esc(p.start)} · ${esc(p.duration)} · ${esc(p.budgetRange)} للفرد</span></span></a></li>`).join("") + "</ul>";
}
function trip({slug, title, h1, lede, desc, img, main, aside, cta, ctaText}){
  const url = BASE + "trips/" + slug + "/";
  const jsonld = {"@context":"https://schema.org","@graph":[
    {"@type":"WebPage","name":h1,"description":desc,"url":url,"inLanguage":L.lang === "ar" ? "ar-EG" : "en",
     "about":{"@type":"TouristDestination","name":"بورسعيد وبورفؤاد"}},
    {"@type":"BreadcrumbList","itemListElement":[
      {"@type":"ListItem","position":1,"name":"بورسعيد صد رد","item":BASE},
      {"@type":"ListItem","position":2,"name":h1,"item":url}]}]};
  const body = `<div class="wrap">
  <p class="crumbs"><a href="${up}">بورسعيد صد رد</a> ‹ ${esc(h1)}</p>
  <header class="sub-head"><h1>${esc(h1)}</h1><p class="lede">${esc(lede)}</p></header>
  <div class="sub-grid">
    <div class="sub-body">${main}</div>
    <aside class="sub-aside">${aside}</aside>
  </div>
</div>
<section class="cta-band"><div class="wrap"><h2>${esc(ctaText[0])}</h2><p>${esc(ctaText[1])}</p><a class="btn btn-coral" href="${cta}">${esc(ctaText[2])}</a></div></section>`;
  write("trips/" + slug, page({title, desc, canonical:url, alt: L.alt("trips/" + slug + "/"), ogImage: L.site + src(img), jsonld, body}));
}

const classic = prog("classic"), family = prog("family");
const familyPlaces = PLACES.filter(p => /family/.test(p.cats));
const dayTop = ["ferry-port-fouad","canal-promenade","salt-mountains","fish-market","corniche-beach"].map(s => PLACES.find(p => p.slug === s));

trip({
  slug:"one-day", title:"بورسعيد في يوم واحد صد رد: البرنامج بالساعة | بورسعيد صد رد",
  h1:"بورسعيد في يوم واحد", desc:"خطة صد رد لبورسعيد وبورفؤاد بالساعة: المعدية والممشى وجبال الملح وسوق السمك والغروب، مع ميزانية تقريبية للفرد وثمانية برامج تختار منها.",
  lede:"يوم واحد كفاية تعدّي القناة وتاكل سمك وتشوف الغروب، لو بدأت بدري وعرفت ترتيبك.",
  img: classic.img,
  main: `<h2>اليوم الكلاسيكي بالساعة</h2><p>${esc(classic.desc)}</p>${timeline(classic.steps)}
    <p class="note">ميزانية الفرد داخل المدينة تقريبًا ${esc(classic.budgetRange)}، من غير مواصلات الطريق. الأسعار تقريبية ومحدثة ديسمبر 2026.</p>
    <h2>أهم خمس محطات في اليوم</h2>${placeRows(dayTop)}`,
  aside: `<h2 style="font-size:19px;margin:0 0 10px">اختار مزاج يومك</h2>${progRows(PROGRAMS)}
    <p class="note" style="margin-top:14px">لو الطريق أكتر من 3 ساعات ونص أو هتوصل بعد 11 الصبح، <a href="../stay/">الإقامة</a> أريح.</p>`,
  cta: up + "?m=day#planner",
  ctaText:["خطة يومك على مقاسك","اختار جاي منين وعددكم والميزانية، وخد الخطة واتساب أو لينك تبعته لأصحابك.","ابدأ خطة يوم واحد"]
});

trip({
  slug:"family", title:"بورسعيد مع العيلة والأطفال: برنامج وأماكن | بورسعيد صد رد",
  h1:"بورسعيد مع العيلة", desc:"برنامج يوم لبورسعيد مع الأطفال بمشي خفيف: المعدية والشاطئ والحدائق وساحة الحمام، مع أماكن مناسبة للعيلة وميزانية تقريبية للفرد.",
  lede:"مشي خفيف ومحطات راحة كتير، والأطفال يركبوا المعدية ويأكلوا الحمام ويلعبوا جنب البحر.",
  img: family.img,
  main: `<h2>برنامج العيلة بالساعة</h2><p>${esc(family.desc)}</p>${timeline(family.steps)}
    <p class="note">ميزانية الفرد داخل المدينة تقريبًا ${esc(family.budgetRange)}. المعدية لبورفؤاد مجانًا للمشاة.</p>`,
  aside: `<h2 style="font-size:19px;margin:0 0 10px">أماكن مناسبة للعيلة</h2>${placeRows(familyPlaces)}`,
  cta: up + "?v=family#planner",
  ctaText:["خطة العيلة على مقاسكم","قول عددكم وجايين منين، وهتاخد الخطة بالساعة والميزانية في دقيقة.","ابدأ خطة العيلة"]
});

const stayPlan = W.stayDays(classic, 3);
const tierName = t => (HOTEL_TIERS[t] && HOTEL_TIERS[t].name) || "";
trip({
  slug:"stay", title:"إقامة في بورسعيد يومين أو أكتر: البرنامج والفنادق | بورسعيد صد رد",
  h1:"إقامة في بورسعيد", desc:"برنامج إقامة 3 أيام في بورسعيد وبورفؤاد يوم بيوم، مع فنادق مقترحة بأسعار تقريبية لليلة، للجايين من بعيد أو من خارج مصر.",
  lede:"لو جاي من بعيد أو من بره مصر، ليلة أو اتنين يخلوا الزيارة على مهلك بدل صد رد مرهق.",
  img: "assets/img/p37-city-gate-night.webp",
  main: `<img class="lead-img" src="${A}assets/img/p37-city-gate-night.webp" alt="بوابة على طريق دخول بورسعيد بالليل" /><p class="credits">Hatem Moushir · CC BY-SA 4.0</p><h2>ثلاث أيام، يوم بيوم</h2>` + stayPlan.map((d,i) => `<div class="day-block"><h3>اليوم ${i+1}: ${esc(d.title)}</h3>${d.sub?`<p class="ds">${esc(d.sub)}</p>`:""}${timeline(d.steps)}</div>`).join(""),
  aside: `<h2 style="font-size:19px;margin:0 0 10px">فنادق مقترحة</h2><ul class="row-list">` +
    HOTELS.map(h => `<li><a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(h.q)}" target="_blank" rel="noopener"><span><span class="rl-t">${esc(h.name)}</span><span class="rl-s">${esc(tierName(h.tier))} · ${esc(h.area)} · ${esc(h.price)}</span></span></a></li>`).join("") +
    `</ul><p class="note" style="margin-top:12px">الأسعار لليلة لشخصين رُصدت في ديسمبر 2026 لليالي يناير 2027، وبتتغير حسب التاريخ والغرفة. اتأكد قبل الحجز.</p>`,
  cta: up + "?m=stay#planner",
  ctaText:["خطة إقامتك على مقاسك","اختار عدد الأيام ومستوى الفندق، وخد البرنامج يوم بيوم والميزانية.","ابدأ خطة الإقامة"]
});
}

const AR = loadData(html, BASE);
const ENW = loadData(enHtml, BASE + "en/");
buildSite({lang:"ar", W:AR, html, out:"", assets:"../../", base:BASE, site:BASE,
  alt: rel => ({rel: "../../en/" + rel, abs: BASE + "en/" + rel}), finish: s => s});
/* النسخة الإنجليزي: نفس الدالة بعد ترجمة نصوصها، والبيانات جاية إنجليزي من en/index.html */
const buildSiteEn = eval("(" + tr(buildSite.toString()) + ")");
buildSiteEn({lang:"en", W:ENW, html:enHtml, out:"en", assets:"../../../", base:BASE + "en/", site:BASE,
  alt: rel => ({rel: "../../../" + rel, abs: BASE + rel}),
  finish: s => s.replace('<html lang="ar" dir="rtl">', '<html lang="en" dir="ltr">')
                    .replace('<meta property="og:locale" content="ar_EG" />', '<meta property="og:locale" content="en_US" />')
                    .replace("LANG_AR", "العربية")});

if(missing.size){
  console.error("Missing English for " + missing.size + " Arabic strings (add them to tools/i18n/en.json):");
  for(const m of missing) console.error("  " + m);
  process.exit(1);
}
fs.mkdirSync(path.join(ROOT, "en"), {recursive:true});
fs.writeFileSync(path.join(ROOT, "en/index.html"), enHtml);

/* 6) sitemap */
const today = new Date().toISOString().slice(0,10);
const rels = [""].concat(AR.PLACES.map(p => "places/" + p.slug + "/"), ["one-day","family","stay"].map(t => "trips/" + t + "/"));
const urls = rels.map(r => BASE + r).concat(rels.map(r => BASE + "en/" + r));
fs.writeFileSync(path.join(ROOT, "sitemap.xml"),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(u => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join("\n") + "\n</urlset>\n");

console.log("built ar + en:", AR.PLACES.length, "place pages and 3 trip pages each, en/index.html, sitemap with", urls.length, "urls");
