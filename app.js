"use strict";

const copy = {
  en: {
    navAll: "3 Plans",
    eyebrow: "BUDAPEST HOSPITALITY, BARBER & FINE DINING STUDIO",
    heroA: "Three Web Plans Built to",
    heroB: "Fill Your Tables.",
    lead: "Zero monthly agency fees. Pick your exact growth level — from a 24h mobile menu landing page to Google Maps optimization & custom Michelin-grade 3D WebGL scroll cinema tailored to your venue.",
    proof1: "⚡ Live Preview in 24h",
    proof2: "💳 0 Ft/Month Hosting",
    proof3: "📍 Budapest Local SEO + 3D",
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
    t3Title: "Awwwards / Michelin 3D WebGL",
    t3Sub: "Custom scroll-choreographed 3D sculpture & architectural reveal engineered per industry below.",
    t3F1: "Everything in Plan 02 + bespoke Three.js 3D WebGL hero sculpture",
    t3F2: "Apple-style 5-act scroll explode & Play 14s Scroll Film mode",
    t3F3: "Studio HDR lighting morph + 3D tilt dish/service cards",
    t3F4: "Zero heavy video lag — 60 FPS instant load on mobile 4G",
    t3Cta: "Pick Niche 3D Demo Below ↓",
    ctaTitle: "Ready in 48h — Zero Risk to Preview",
    ctaSub: "Sanatbek Zhamurzaev · CS @ ELTE Budapest · Direct Cash / Revolut · 50% upfront, 50% on launch.",
    ctaWa: "WhatsApp Chat",
  },
  hu: {
    navAll: "3 Csomag",
    eyebrow: "BUDAPESTI ÉTTEREM, BARBER ÉS FINE DINING WEBSTÚDIÓ",
    heroA: "Három Webcsomag, Amely",
    heroB: "Megtölti az Asztalokat.",
    lead: "Nincs havi ügynökségi díj. Válaszd ki a pontos növekedési szintet — a 24 órás mobil étlaptól a Google Térkép + .hu SEO csomagon át a Michelin-szintű 3D WebGL filmélményig.",
    proof1: "⚡ Élő előnézet 24 órán belül",
    proof2: "💳 0 Ft/hó tárhelyköltség",
    proof3: "📍 Helyi SEO + Valós 3D",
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
    t3Title: "Awwwards / Michelin 3D WebGL",
    t3Sub: "Iparágra szabott, görgetésre felnyíló 3D WebGL szobor és filmes bemutató az alábbi demókban.",
    t3F1: "Minden a 02. Tervből + egyedi Three.js 3D WebGL főszobor",
    t3F2: "Apple-stílusú 5 felvonásos 3D robbantott nézet + Automata Film",
    t3F3: "Élő stúdió fényváltás + 3D billenő kártyák",
    t3F4: "Nincs nehéz videófájl — azonnali 60 FPS mobilon is",
    t3Cta: "Válassz 3D Iparági Demót Lent ↓",
    ctaTitle: "48 órán belül élő · Kockázatmentes előnézet",
    ctaSub: "Zhamurzaev Sanatbek · ELTE Informatika · Készpénz / Revolut · 50% előleg, 50% átadáskor.",
    ctaWa: "WhatsApp Üzenet",
  },
};

function setLang(lang) {
  const dict = copy[lang] || copy.en;
  document.documentElement.lang = lang;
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
setLang("en");
