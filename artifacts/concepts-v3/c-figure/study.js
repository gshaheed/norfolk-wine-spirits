"use strict";

const query = new URLSearchParams(location.search);

function setDisclosure(button, open) {
  button.setAttribute("aria-expanded", String(open));
  document.getElementById(button.getAttribute("aria-controls")).hidden = !open;
}

const departments = [...document.querySelectorAll("[data-department]")];
for (const department of departments) {
  const trigger = department.querySelector("button");
  const link = department.querySelector("a");
  const open = () => {
    for (const other of departments) setDisclosure(other.querySelector("button"), other === department);
  };

  department.addEventListener("mouseenter", open);
  department.addEventListener("mouseleave", () => {
    if (!department.contains(document.activeElement)) setDisclosure(trigger, false);
  });
  link.addEventListener("focus", open);
  department.addEventListener("focusout", (event) => {
    if (!department.contains(event.relatedTarget) && !department.matches(":hover")) setDisclosure(trigger, false);
  });
  trigger.addEventListener("click", () => {
    if (trigger.getAttribute("aria-expanded") === "true") setDisclosure(trigger, false);
    else open();
  });
  department.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || trigger.getAttribute("aria-expanded") === "false") return;
    event.preventDefault();
    trigger.focus();
    setDisclosure(trigger, false);
  });
}

document.addEventListener("click", (event) => {
  for (const department of departments) {
    if (!department.contains(event.target)) setDisclosure(department.querySelector("button"), false);
  }
});

const menu = document.getElementById("mobile-menu");
const menuOpen = document.querySelector("[data-menu-open]");
const menuClose = document.querySelector("[data-menu-close]");
const mobile = matchMedia("(max-width: 880px)");

function openMenu(focusClose = true) {
  if (!mobile.matches || menu.open) return;
  menu.showModal();
  menuOpen.setAttribute("aria-expanded", "true");
  if (focusClose) menuClose.focus();
  else document.getElementById("menu-heading").focus();
}

menuOpen.addEventListener("click", () => openMenu());
menuClose.addEventListener("click", () => menu.close());
menu.addEventListener("close", () => {
  menuOpen.setAttribute("aria-expanded", "false");
  if (mobile.matches) menuOpen.focus();
  if (query.get("menu") === "open") {
    const url = new URL(location.href);
    url.searchParams.delete("menu");
    history.replaceState(null, "", url);
  }
});
mobile.addEventListener("change", () => {
  if (!mobile.matches && menu.open) menu.close();
});
for (const trigger of menu.querySelectorAll(".disclosure")) {
  trigger.addEventListener("click", () => setDisclosure(trigger, trigger.getAttribute("aria-expanded") === "false"));
}
if (query.get("menu") === "open") openMenu(false);

for (const form of document.querySelectorAll("[data-search]")) {
  const input = form.querySelector("input");
  if (query.has("s")) input.value = query.get("s");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const search = input.value.trim();
    if (search) location.href = "collection.html?" + new URLSearchParams({ s: search });
  });
}

for (const figure of document.querySelectorAll("[data-annotation]")) {
  const labels = [...figure.querySelectorAll("[data-fact]")];
  const markers = [...figure.querySelectorAll("[data-marker]")];
  const leaders = [...figure.querySelectorAll("[data-leader]")];
  let selection = "";
  let hovered = "";
  let focused = "";

  function paint() {
    const active = hovered || focused || selection;
    for (const leader of leaders) leader.classList.toggle("is-active", leader.dataset.leader === active);
    for (const button of [...labels, ...markers]) {
      const number = button.dataset.fact || button.dataset.marker;
      const row = button.closest(".spec-row") || button;
      row.classList.toggle("is-active", number === active);
      button.setAttribute("aria-pressed", String(number === selection));
    }
  }

  for (const button of [...labels, ...markers]) {
    const number = button.dataset.fact || button.dataset.marker;
    const row = button.closest(".spec-row") || button;
    row.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      hovered = number;
      paint();
    });
    row.addEventListener("pointerleave", () => {
      hovered = "";
      paint();
    });
    button.addEventListener("focus", () => {
      if (button.matches(":focus-visible")) focused = number;
      paint();
    });
    button.addEventListener("blur", () => {
      focused = "";
      paint();
    });
    button.addEventListener("click", () => {
      selection = selection === number ? "" : number;
      paint();
    });
  }
}

const cartButtons = [...document.querySelectorAll("[data-add]")];
let cart = {};
try {
  cart = JSON.parse(sessionStorage.getItem("norfolk-figure-cart") || "{}");
} catch {
  // The buttons still work when storage is unavailable.
}

function paintCart() {
  const total = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  for (const count of document.querySelectorAll("[data-cart-count]")) count.textContent = total;
  for (const button of cartButtons) {
    const added = Boolean(cart[button.dataset.add]);
    button.textContent = added ? "Added" : "Add to cart";
    button.setAttribute("aria-pressed", String(added));
  }
}

const quantity = document.getElementById("quantity");
function readQuantity() {
  return Math.max(1, Math.floor(quantity.valueAsNumber || 1));
}

for (const step of document.querySelectorAll("[data-step]")) {
  step.addEventListener("click", () => {
    quantity.value = Math.max(1, readQuantity() + Number(step.dataset.step));
  });
}
quantity?.addEventListener("change", () => {
  quantity.value = readQuantity();
});
for (const button of cartButtons) {
  button.addEventListener("click", () => {
    const id = button.dataset.add;
    if (cart[id]) delete cart[id];
    else cart[id] = button.hasAttribute("data-quantity") ? readQuantity() : 1;
    try {
      sessionStorage.setItem("norfolk-figure-cart", JSON.stringify(cart));
    } catch {
      // Keep the local state for the current page.
    }
    paintCart();
  });
}
paintCart();

const wishlist = document.getElementById("wishlist");
if (wishlist) {
  const trigger = document.querySelector(".wishlist-button");
  trigger.addEventListener("click", () => setDisclosure(trigger, wishlist.hidden));
  wishlist.addEventListener("submit", (event) => {
    event.preventDefault();
    setDisclosure(trigger, false);
    trigger.textContent = "Added to wishlist";
    trigger.focus();
    wishlist.reset();
  });
}

const filters = document.querySelector("[data-filters]");
if (filters) {
  const filterToggle = document.querySelector(".filter-toggle");
  const rail = document.getElementById("filters");
  const result = document.querySelector("[data-result-count]");
  const empty = document.querySelector("[data-no-results]");
  const remoteSort = document.querySelector("[data-remote-sort]");
  const grid = document.querySelector("[data-collection-grid]");
  const sort = document.querySelector("select[name=sort]");
  const cards = [...grid.children];
  const filterFields = ["maker", "country", "region", "category"];
  let search = (query.get("s") || "").trim();
  let picksOnly = query.get("pick") === "1";
  let min = 0;
  let max = Infinity;

  filterToggle.addEventListener("click", () => {
    const open = rail.classList.toggle("is-open");
    filterToggle.setAttribute("aria-expanded", String(open));
  });

  function refresh() {
    const choices = new FormData(filters);
    const matchText = search.toLowerCase();
    const visible = cards.filter((card) => {
      const data = card.dataset;
      return Number(data.price) >= min && Number(data.price) <= max
        && (!picksOnly || data.pick === "1")
        && (!matchText || card.querySelector(".figure-name").textContent.toLowerCase().includes(matchText))
        && filterFields.every((field) => {
          const value = choices.get(field);
          if (!value) return true;
          if (field === "category") return data.category.split(" ").includes(value);
          if (field === "region") return data.region.split(/,\s*/).includes(value);
          return data[field] === value;
        })
        && choices.getAll("spec").every((spec) => data.spec.includes(spec));
    });

    const priceSort = { low: 1, high: -1 }[sort.value];
    const sorted = priceSort
      ? [...cards].sort((a, b) => priceSort * (Number(a.dataset.price) - Number(b.dataset.price)))
      : cards;
    const includes = new Set(visible);
    for (const card of sorted) {
      card.hidden = !includes.has(card);
      grid.append(card);
    }

    const filtered = search || picksOnly || min > 0 || max < Infinity
      || filterFields.some((field) => choices.get(field)) || choices.has("spec");
    result.textContent = filtered
      ? visible.length + (visible.length === 1 ? " result in this study" : " results in this study")
      : "Showing 1–16 of 1572 results";
    empty.hidden = visible.length > 0;
    document.querySelector(".pagination").hidden = Boolean(filtered);

    remoteSort.hidden = sort.value !== "popularity" && sort.value !== "latest";
    if (!remoteSort.hidden) {
      remoteSort.href = "https://norfolkwineandspirits.com/product-category/spirits/whisky/?orderby=" + (sort.value === "latest" ? "date" : "popularity");
    }
  }

  const category = filters.elements.namedItem("category");
  if ([...category.options].some((option) => option.value === query.get("category"))) {
    category.value = query.get("category");
  }
  filters.addEventListener("change", (event) => {
    if (event.target.type !== "number") refresh();
  });
  filters.addEventListener("submit", (event) => {
    event.preventDefault();
    const minInput = filters.elements.namedItem("min");
    const maxInput = filters.elements.namedItem("max");
    const nextMin = minInput.valueAsNumber || 0;
    const nextMax = maxInput.value === "" ? Infinity : maxInput.valueAsNumber;
    if (nextMax < nextMin) {
      maxInput.setCustomValidity("Enter a maximum at or above the minimum.");
      maxInput.reportValidity();
      return;
    }
    min = nextMin;
    max = nextMax;
    refresh();
  });
  filters.elements.namedItem("max").addEventListener("input", (event) => event.target.setCustomValidity(""));
  filters.elements.namedItem("min").addEventListener("input", () => filters.elements.namedItem("max").setCustomValidity(""));
  filters.addEventListener("reset", () => {
    search = "";
    picksOnly = false;
    min = 0;
    max = Infinity;
    filters.elements.namedItem("max").setCustomValidity("");
    for (const form of document.querySelectorAll("[data-search]")) form.reset();
    history.replaceState(null, "", location.pathname);
    queueMicrotask(refresh);
  });
  sort.addEventListener("change", refresh);
  refresh();
}
