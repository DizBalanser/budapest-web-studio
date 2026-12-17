"use strict";

const items = [
  {
    cat: "coffee", tags: ["OAT"],
    title: "Oat Flat White", price: "1 490 Ft", photo: "hero-latte-3d",
    desc: "Double ristretto of washed Ethiopian Heirloom micro-lot topped with silky Oatly Barista foam.",
  },
  {
    cat: "brunch", tags: ["VEGAN"],
    title: "Smashed Avocado Sourdough", price: "3 490 Ft", photo: "brunch-plate",
    desc: "Artisan sourdough, lime-chili smashed avocado, pickled radish, microgreens & optional poached eggs.",
  },
  {
    cat: "pastry", tags: ["BAKED 06:00"],
    title: "French Butter Croissant & Cortado", price: "2 190 Ft", photo: "croissant-espresso",
    desc: "48h laminated Normandy butter croissant paired with a balanced glass cortado.",
  },
  {
    cat: "coffee", tags: ["OAT", "VEGAN"],
    title: "Kyoto Iced Matcha Tonic", price: "1 790 Ft", photo: "brunch-plate",
    desc: "Ceremonial Uji matcha whisked over chilled oat milk or botanical tonic with yuzu peel.",
  },
  {
    cat: "coffee", tags: ["GF", "VEGAN"],
    title: "V60 Single-Origin Filter", price: "1 690 Ft", photo: "hero-latte-3d",
    desc: "Hand-poured jasmine & bergamot washed filter coffee brewed fresh to order.",
  },
  {
    cat: "pastry", tags: ["VEGAN"],
    title: "Cardamom Pistachio Bun", price: "1 290 Ft", photo: "croissant-espresso",
    desc: "Soft Swedish-style brioche swirl glazed with crushed roasted pistachios and organic cardamom.",
  },
];

const filters = [
  { id: "all", label: "All Items" },
  { id: "coffee", label: "Specialty Coffee" },
  { id: "brunch", label: "All-Day Brunch" },
  { id: "pastry", label: "Pastries" },
  { id: "VEGAN", label: "Vegan" },
  { id: "OAT", label: "Oat Milk" },
];

let activeFilter = "all";
const filterWrap = document.getElementById("cafeFilters");
const grid = document.getElementById("cafeGrid");

function renderFilters() {
  filterWrap.replaceChildren(...filters.map((f) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "filter-chip";
    b.textContent = f.label;
    b.setAttribute("aria-pressed", activeFilter === f.id);
    b.addEventListener("click", () => {
      activeFilter = f.id;
      renderFilters();
      renderCards();
    });
    return b;
  }));
}

function renderCards() {
  const list = items.filter((item) => {
    if (activeFilter === "all") return true;
    return item.cat === activeFilter || item.tags.includes(activeFilter);
  });
  grid.replaceChildren(...list.map((item) => {
    const li = document.createElement("li");
    li.className = "cafe-card";

    const img = document.createElement("img");
    img.src = "assets/" + item.photo + ".webp";
    img.alt = item.title;
    img.width = 960;
    img.height = 640;
    img.loading = "lazy";

    const body = document.createElement("div");
    body.className = "cafe-card-body";

    const top = document.createElement("div");
    top.className = "cafe-card-top";
    const h3 = document.createElement("h3");
    h3.textContent = item.title;
    const price = document.createElement("span");
    price.className = "cafe-price";
    price.textContent = item.price;
    top.append(h3, price);

    const p = document.createElement("p");
    p.textContent = item.desc;

    const tags = document.createElement("div");
    tags.className = "diet-row";
    item.tags.forEach((t) => {
      const span = document.createElement("span");
      span.className = "diet-pill";
      span.textContent = t;
      tags.append(span);
    });

    body.append(top, p, tags);
    li.append(img, body);
    return li;
  }));
}

const cDate = document.getElementById("cDate");
if (cDate) {
  cDate.min = cDate.value = new Intl.DateTimeFormat("sv-SE", {timeZone:"Europe/Budapest"}).format(new Date(Date.now() + 86400000));
}
document.getElementById("cafeForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const res = document.getElementById("cResult");
  res.textContent = `Demo only · ${document.getElementById("cGuests").value} seats for ${cDate.value} at ${document.getElementById("cTime").value} · No reservation sent.`;
  res.hidden = false;
});

renderFilters();
renderCards();
