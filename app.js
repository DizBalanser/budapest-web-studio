"use strict";

const copy = {
  en: {
    navAll: "Packages",
    eyebrow: "BUDAPEST HOSPITALITY & CAFÉ WEB CRAFT",
    heroA: "Three Web Tiers Built to",
    heroB: "Fill Your Tables.",
    lead: "Zero monthly agency fees. Fast mobile experience, real photography, Google Maps & search setup, and interactive 3D/4D motion designed for Budapest coffee shops, bakeries, and restaurants.",
    proof1: "⚡ Live Preview in 24h",
    proof2: "💳 0 Ft/Month Hosting",
    proof3: "📍 Budapest Local SEO + QR",
    t1Badge: "EXPRESS LAUNCH",
    t1Time: "24–48 hours",
    t1Huf: "~120 000 Ft",
    t1Title: "Fast Mobile Landing",
    t1Sub: "Everything needed to get guests calling, ordering, and walking in from Google Maps.",
    t1F1: "Clean mobile-first site in HU / EN",
    t1F2: "Visual menu with verified HUF prices",
    t1F3: "1-tap Call, WhatsApp booking & Wolt links",
    t1F4: "Counter QR code + Free 0 Ft/mo hosting",
    t2Badge: "MOST POPULAR",
    t2Time: "3–4 days",
    t2Huf: "~200 000 Ft",
    t2Title: "Brand & Café Pro",
    t2Sub: "Editorial specialty café & brunch experience with allergen filters, team story, and full Google SEO.",
    t2F1: "Everything in €300 + custom brand art direction",
    t2F2: "Retouched menu photography & dietary filters (Vegan, Oat, GF)",
    t2F3: "“Meet Our Baristas / Chefs” section & table/group booking",
    t2F4: "Google Search Console + Schema.org SEO + .hu domain setup",
    t2Cta: "Open Live €500 Café Demo →",
    t3Badge: "3D / 4D FLAGSHIP",
    t3Time: "5–7 days",
    t3Huf: "~320 000 Ft",
    t3Title: "4D Interactive Motion",
    t3Sub: "Immersive luxury coffee & patisserie showcase that turns tourists’ heads in 3 seconds.",
    t3F1: "Everything in €500 + live 3D Canvas aroma/particle physics",
    t3F2: "Scroll-choreographed 3D depth chapters at 60 FPS on mobile",
    t3F3: "Touch/pointer 3D tilt menu cards + specular glare",
    t3F4: "Live 3-mood Atmosphere Morph switcher + interactive 3D Gift Card",
    t3Cta: "Launch Live €800 3D/4D Experience →",
    ctaTitle: "Ready in 48h — Zero Risk to Preview",
    ctaSub: "Sanatbek Zhamurzaev · CS @ ELTE Budapest · Direct Cash / Revolut · 50% upfront, 50% on launch.",
    ctaWa: "WhatsApp Chat",
  },
  hu: {
    navAll: "Csomagok",
    eyebrow: "BUDAPESTI KÁVÉZÓ ÉS ÉTTEREM WEBSTÚDIÓ",
    heroA: "Három Webcsomag, Amely",
    heroB: "Megtölti az Asztalokat.",
    lead: "Nincs havi ügynökségi díj. Villámgyors mobilélmény, profi étlapfotók, Google Térkép + keresőoptimalizálás és prémium 3D/4D mozgás budapesti kávézóknak, pékségeknek és éttermeknek.",
    proof1: "⚡ Élő előnézet 24 órán belül",
    proof2: "💳 0 Ft/hó tárhelyköltség",
    proof3: "📍 Google SEO + QR-kód",
    t1Badge: "GYORS INDULÁS",
    t1Time: "24–48 óra",
    t1Huf: "~120 000 Ft",
    t1Title: "Mobilbarát Landing",
    t1Sub: "Minden alap, hogy a Google Térképről érkező vendégek azonnal hívjanak vagy rendeljenek.",
    t1F1: "Gyors mobiloldal HU / EN nyelven",
    t1F2: "Vizuális étlap valós HUF árakkal",
    t1F3: "1 koppintásos hívás, WhatsApp foglalás és Wolt link",
    t1F4: "Pultra helyezhető QR-kód + 0 Ft/hó tárhely",
    t2Badge: "LEGNÉPSZERŰBB",
    t2Time: "3–4 nap",
    t2Huf: "~200 000 Ft",
    t2Title: "Brand & Kávézó Pro",
    t2Sub: "Prémium specialty kávézó és brunch arculat szűrőkkel, csapatbemutatással és teljes Google SEO-val.",
    t2F1: "Minden a €300-ból + egyedi brand design",
    t2F2: "Retusált ételfotók és allergén szűrők (Vegán, Zabtej, GM)",
    t2F3: "„Csapatunk / Baristáink” szekció és csoportos asztalfoglalás",
    t2F4: "Google Search Console + Schema.org SEO + .hu domain",
    t2Cta: "Élő €500 Kávézó Demó Megnyitása →",
    t3Badge: "3D / 4D CSÚCSMODELL",
    t3Time: "5–7 nap",
    t3Huf: "~320 000 Ft",
    t3Title: "4D Interaktív Élmény",
    t3Sub: "Lenyűgöző 3D mozgás és görgetésre reagáló luxus bemutató, ami 3 másodperc alatt megfogja a vendéget.",
    t3F1: "Minden a €500-ból + valós idejű 3D Canvas részecske-fizika",
    t3F2: "Görgetésre animálódó 3D mélységi fejezetek 60 FPS-sel mobilon",
    t3F3: "Érintésre / egérre billenő 3D étlapkártyák csillanással",
    t3F4: "3 hangulatú élő Atmoszféra-váltó + interaktív 3D Ajándékkártya",
    t3Cta: "Élő €800 3D/4D Demó Indítása →",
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
    btn.setAttribute("aria-pressed", btn.dataset.lang === lang);
  });
}

document.querySelectorAll("[data-lang]").forEach((btn) => {
  btn.addEventListener("click", () => setLang(btn.dataset.lang));
});
setLang("en");
