"use strict";

const copy = {
  en: {
    lead: "Menus, orders and bookings for Budapest restaurants, cafés and barbershops. From €300. Ask for a preview in 24 hours.",
    t3Title: "Interactive 3D experience",
    antalyaLink: "Open demo ↗",
    starLink: "View site ↗",
    antalya: "Browse the menu in three languages",
    star: "Delivery, directions and a late-night menu",
    line3: "Coffee, brunch and pickup orders",
    work: "Selected work",
    demos: "WhatsApp preview ↗",
    prices: "Compare plans",
    plans: "Compare plans",
    tag0: "Fine dining",
    line0: "Tasting menu and wine pairings",
    open0: "Open demo ↗",
    tag1: "Barbershop",
    line1: "Cuts, prices and appointments",
    open1: "Try booking ↗",
    tag2: "Turkish grill",
    line2: "Charcoal grill and group dining",
    open2: "Open demo ↗",
    tag3: "Specialty café",
    open3: "Try pickup ↗",
    navAll: "3 Plans",
    eyebrow: "Budapest · Independent web studio",
    heroA: "Websites that",
    heroB: "bring guests in.",
    t1Badge: "PLAN 01 · LANDING + MENU",
    t1Time: "24–48 hours",
    t1Huf: "~120 000 Ft",
    t1Title: "Express Landing & Menu",
    t1Sub: "Clean mobile site with your full HUF menu, photos, and instant call / WhatsApp buttons.",
    t1F1: "Mobile-first landing page in HU / EN / TR",
    t1F2: "Interactive menu with verified HUF prices",
    t1F3: "1-tap Call, WhatsApp & Wolt / Salonic buttons",
    t1F4: "Counter QR code + 0 Ft/mo static hosting",
    t2Badge: "PLAN 02 · MAPS & GROWTH PRO",
    t2Time: "3–4 days",
    t2Huf: "~200 000 Ft",
    t2Title: "Google Maps + Custom Brand",
    t2Sub: "The full Star Kebab treatment: custom photography retouch, Google Maps optimization & .hu domain.",
    t2F1: "Everything in Plan 01 + Google Business Profile & Maps link setup",
    t2F2: "Retouched menu photography & dietary/team story section",
    t2F3: "Custom .hu domain, free Cloudflare HTTPS & Google Search Console",
    t2F4: "Schema.org local SEO + table/group WhatsApp reservation funnel",
    t3Badge: "PLAN 03 · ELITE 3D CINEMA",
    t3Time: "5–7 days",
    t3Huf: "~320 000 Ft+",
    t3Sub: "A custom 3D experience built around your signature dish, drink or service.",
    t3F1: "Everything in Plan 02, plus a 3D model of your product",
    t3F2: "A 14-second film guests can play on demand",
    t3F3: "Interactive lighting and product cards",
    t3F4: "Interactive 3D without a video download",
    t3Cta: "Watch the coffee demo ↗",
    ctaTitle: "Get a live preview in 24 hours",
    ctaSub: "Sanatbek Zhamurzaev · Budapest · 50% upfront, 50% on launch.",
    ctaWa: "WhatsApp Chat",
  },
  hu: {
    lead: "Étlap, rendelés és időpontfoglalás budapesti vállalkozásoknak. 120 000 Ft-tól. Kérj előnézetet 24 órán belül.",
    t3Title: "Interaktív 3D élmény",
    antalyaLink: "Demó ↗",
    starLink: "Weboldal ↗",
    antalya: "Étlap három nyelven",
    star: "Házhozszállítás, útvonal és éjszakai étlap",
    line3: "Kávé, brunch és elviteles rendelés",
    work: "Válogatott munkák",
    demos: "Előnézet WhatsAppon ↗",
    prices: "Csomagok",
    plans: "Csomagok",
    tag0: "Gasztronómia",
    line0: "Kóstolómenü és borpárosítás",
    open0: "Demó megnyitása ↗",
    tag1: "Borbélyszalon",
    line1: "Hajvágás, árak és időpontok",
    open1: "Időpontfoglalás ↗",
    tag2: "Török grill",
    line2: "Faszenes grill és csoportos étkezés",
    open2: "Demó megnyitása ↗",
    tag3: "Kávézó",
    open3: "Elviteles rendelés ↗",
    navAll: "3 Csomag",
    eyebrow: "Budapest · Független webstúdió",
    heroA: "Weboldalak,",
    heroB: "amik vendéget hoznak.",
    t1Badge: "01. TERV · LANDING + ÉTLAP",
    t1Time: "24–48 óra",
    t1Huf: "~120 000 Ft",
    t1Title: "Gyors Mobil Landing és Étlap",
    t1Sub: "Tiszta mobiloldal teljes HUF árlistával, fotókkal és 1 kattintásos hívás / WhatsApp gombokkal.",
    t1F1: "Mobilbarát landing oldal HU / EN / TR nyelven",
    t1F2: "Interaktív étlap és szolgáltatáslista HUF árakkal",
    t1F3: "1 koppintásos hívás, WhatsApp és Wolt / Salonic linkek",
    t1F4: "Pultra helyezhető QR-kód + 0 Ft/hó statikus tárhely",
    t2Badge: "02. TERV · TÉRKÉP ÉS NÖVEKEDÉS PRO",
    t2Time: "3–4 nap",
    t2Huf: "~200 000 Ft",
    t2Title: "Google Térkép + Egyedi Márka",
    t2Sub: "A teljes Star Kebab csomag: fotóretusálás, Google Térkép optimalizálás és saját .hu domain.",
    t2F1: "Minden a 01. Tervből + Google Cégprofil és Térkép beállítás",
    t2F2: "Retusált étel-/szalonfotók és csapatbemutató szekció",
    t2F3: "Saját .hu domain, ingyenes HTTPS és Google Search Console",
    t2F4: "Schema.org helyi SEO + csoportos WhatsApp asztalfoglalás",
    t3Badge: "03. TERV · ELIT 3D MOZI",
    t3Time: "5–7 nap",
    t3Huf: "~320 000 Ft+",
    t3Sub: "Egyedi 3D élmény a különleges ételed, italod vagy szolgáltatásod köré építve.",
    t3F1: "A 02. csomag tartalma és a terméked 3D modellje",
    t3F2: "14 másodperces, gombnyomásra induló film",
    t3F3: "Interaktív világítás és termékkártyák",
    t3F4: "Interaktív 3D videóletöltés nélkül",
    t3Cta: "Kávébemutató ↗",
    ctaTitle: "Élő előnézet 24 órán belül",
    ctaSub: "Zhamurzaev Sanatbek · Budapest · 50% előleg, 50% átadáskor.",
    ctaWa: "WhatsApp Üzenet",
  },
};

function setLang(lang) {
  const dict = copy[lang] || copy.en;
  document.documentElement.lang = lang;
  const hu = lang === 'hu';
  for (const link of document.querySelectorAll('a[href^="https://wa.me/"]')) {
    const plan = link.dataset.plan;
    const topic = plan ? (hu ? 'A ' + plan + ' csomag érdekel.' : 'I am interested in the ' + plan + ' package.') : '';
    const msg = hu ? 'Szia! ' + topic + ' Szeretnék egy előnézetet. A vállalkozásom neve: ' :
      'Hi Sanatbek! ' + topic + ' Could I get a preview? My business is ';
    const url = new URL(link.href);
    url.searchParams.set('text',msg);
    link.href = url.href;
    if (plan) link.textContent = hu ? 'Érdekel a csomag ↗' : 'Ask about this plan ↗';
  }
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.dataset.i18n;
    if (dict[k]) el.textContent = dict[k];
  });
  document.querySelectorAll("[data-lang]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
  });
}

document.querySelectorAll("[data-lang]").forEach((btn) => {
  btn.addEventListener("click", () => setLang(btn.dataset.lang));
});
setLang(navigator.language.startsWith("hu") ? "hu" : "en");

const art = document.querySelectorAll(".feature-art img");
const demos = document.querySelectorAll(".niche-card");
const preview = document.querySelector(".selector a");
let active = 0;
document.querySelectorAll(".selector button").forEach((button, index) => {
  button.onclick = () => {
    art[active].classList.remove("current");
    active = (active + (index ? 1 : -1) + demos.length) % demos.length;
    art[active].classList.add("current");
    const demo = demos[active];
    preview.href = demo.querySelector("a").href;
    preview.textContent = "0" + (active + 1) + " / 0" + demos.length + "　 " + demo.querySelector("h3").textContent.split(" ").slice(0,active<2?2:1).join(" ") + " ↗";
  };
});
for (const card of demos) {
  card.onpointermove = e => {
    if (e.pointerType !== "mouse") return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--turn", ((e.clientX - rect.left) / rect.width - .5) * 9 + "deg");
  };
  card.onpointerleave = () => card.style.removeProperty("--turn");
}
