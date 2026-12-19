/* Trusty Bites — vanilla JS app */
(() => {
  "use strict";

  const STORE_KEY = "trustyBites.bites.v1";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const restoById = Object.fromEntries(RESTAURANTS.map((r) => [r.id, r]));
  const dishById = Object.fromEntries(DISHES.map((d) => [d.id, d]));

  const state = { scope: "all", query: "", resto: "all", sort: "default" };

  /* ---------- Storage ---------- */
  function loadUserBites() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch { return []; }
  }
  function saveUserBites(list) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch { /* storage unavailable */ }
  }
  let userBites = loadUserBites();
  const allBites = () =>
    [...SEED_BITES, ...userBites]
      .filter((b) => dishById[b.dish])
      .sort((a, b) => new Date(b.date) - new Date(a.date));

  function statsFor(dishId) {
    const list = allBites().filter((b) => b.dish === dishId);
    const count = list.length;
    const avg = count ? list.reduce((s, b) => s + b.stars, 0) / count : 0;
    return { count, avg };
  }

  /* ---------- Helpers ---------- */
  const esc = (s = "") =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s = "") => String(s).toLowerCase().normalize("NFKD").replace(/[\u064B-\u065F]/g, "").trim();
  const fmt = (n) => (Number.isInteger(n) ? n : n.toFixed(1));
  const AVATAR_COLORS = ["#D4FF3A", "#FF8FC7", "#8FD3FF", "#FFD23F", "#FFB199", "#B8A6FF"];
  const avatarColor = (name) => AVATAR_COLORS[[...norm(name)].reduce((s, c) => s + c.charCodeAt(0), 0) % AVATAR_COLORS.length];
  const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => [...w][0]).join("").toUpperCase();

  function timeAgo(iso) {
    const s = (Date.now() - new Date(iso)) / 1000;
    if (s < 60) return "just now";
    if (s < 3600) return `${Math.floor(s / 60)}m ago`;
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
    if (s < 86400 * 30) return `${Math.floor(s / 86400)}d ago`;
    return new Date(iso).toLocaleDateString();
  }

  function starsHTML(avg) {
    const pct = Math.max(0, Math.min(100, (avg / 5) * 100));
    return `<span class="stars" aria-label="${avg.toFixed(1)} out of 5"><span class="bg">★★★★★</span><span class="fg" style="width:${pct}%">★★★★★</span></span>`;
  }

  function macrosHTML(d) {
    const parts = [];
    if (d.p != null) parts.push(`<span class="m p">${fmt(d.p)}g protein</span>`);
    if (d.c != null) parts.push(`<span class="m c">${fmt(d.c)}g carbs</span>`);
    if (d.f != null) parts.push(`<span class="m f">${fmt(d.f)}g fat</span>`);
    if (d.kcal != null) parts.push(`<span class="m k">${d.kcal} kcal</span>`);
    if (!parts.length) parts.push(`<span class="m na">Nutrition info coming soon</span>`);
    return `<div class="macros">${parts.join("")}</div>`;
  }

  function imgHTML(d) {
    const r = restoById[d.r];
    return `<img src="${d.img}" alt="${esc(d.name)}" loading="lazy"
      onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'img-fallback',textContent:'${r.emoji}'}))">`;
  }

  /* ---------- Card ---------- */
  function cardHTML(d, opts = {}) {
    const r = restoById[d.r];
    const { count, avg } = statsFor(d.id);
    const rating = count
      ? `${starsHTML(avg)} <b>${avg.toFixed(1)}</b> <span class="muted">(${count})</span>`
      : `${starsHTML(0)} <span class="muted">Be the first to rate</span>`;
    return `
      <article class="card" data-dish="${d.id}">
        <div class="card-img" data-open="${d.id}">
          ${imgHTML(d)}
          <span class="resto-tag">${r.emoji} ${esc(r.name)}</span>
          ${opts.badge ? `<span class="badge-best">${opts.badge}</span>` : ""}
          ${opts.rank ? `<span class="badge-rank">#${opts.rank}</span>` : ""}
        </div>
        <div class="card-body">
          <h3 class="card-title" data-open="${d.id}">${esc(d.name)}</h3>
          <div class="rating">${rating}</div>
          ${macrosHTML(d)}
          ${d.tip ? `<div class="tip" lang="ar" title="${esc(d.tip)}"><span>💡 ${esc(d.tip)}</span></div>` : ""}
          <button class="share-btn" data-share="${d.id}">Share your bite <span>شاركنا المذاق</span></button>
        </div>
      </article>`;
  }

  /* ---------- Best Bites ---------- */
  function renderBest() {
    const rated = DISHES.map((d) => ({ d, ...statsFor(d.id) }))
      .filter((x) => x.count > 0)
      // Bayesian-ish score so 1 review of 5★ doesn't beat 20 reviews of 4.8★
      .map((x) => ({ ...x, score: (x.avg * x.count + 3.5 * 2) / (x.count + 2) }))
      .sort((a, b) => b.score - a.score || b.count - a.count);

    const top = rated.slice(0, 8).map((x) => ({ d: x.d, badge: "★ BEST BITE" }));
    if (top.length < 6) {
      DISHES.filter((d) => d.pick && !top.some((t) => t.d.id === d.id))
        .slice(0, 6 - top.length)
        .forEach((d) => top.push({ d, badge: "TRUSTY PICK" }));
    }
    $("#bestHint").textContent = rated.length
      ? "Ranked by your ratings ⭐ · حسب تقييماتكم"
      : "Our protein picks until the ratings roll in · اختياراتنا لحد ما توصل تقييماتكم";
    $("#bestRow").innerHTML = top.map((t, i) => cardHTML(t.d, { badge: t.badge, rank: i + 1 })).join("");
  }

  /* ---------- Menu ---------- */
  function renderChips() {
    const chip = (id, label, n) =>
      `<button class="chip ${state.resto === id ? "active" : ""}" data-resto="${id}">${label} <span class="count">${n}</span></button>`;
    $("#restoChips").innerHTML =
      chip("all", "🍴 All", DISHES.length) +
      RESTAURANTS.map((r) => chip(r.id, `${r.emoji} ${esc(r.name)}`, DISHES.filter((d) => d.r === r.id).length)).join("");
  }

  function sortDishes(list) {
    const l = [...list];
    if (state.sort === "rating") l.sort((a, b) => statsFor(b.id).avg - statsFor(a.id).avg || statsFor(b.id).count - statsFor(a.id).count);
    if (state.sort === "protein") l.sort((a, b) => (b.p ?? -1) - (a.p ?? -1));
    if (state.sort === "kcal") l.sort((a, b) => (a.kcal ?? 1e9) - (b.kcal ?? 1e9));
    return l;
  }

  function renderMenu() {
    renderChips();
    const list = sortDishes(DISHES.filter((d) => state.resto === "all" || d.r === state.resto));
    $("#menuGrid").innerHTML = list.map((d) => cardHTML(d)).join("");
  }

  /* ---------- Wall ---------- */
  function biteHTML(b, showDish = true) {
    const d = dishById[b.dish];
    return `
      <div class="bite">
        <div class="bite-head">
          <span class="avatar" style="background:${avatarColor(b.name)}">${esc(initials(b.name))}</span>
          <div><div class="who">${esc(b.name)}</div><div class="when">${timeAgo(b.date)}</div></div>
          <div style="margin-inline-start:auto">${starsHTML(b.stars)}</div>
        </div>
        ${showDish ? `<div class="bite-dish" data-open="${d.id}">${esc(d.name)} · ${esc(restoById[d.r].name)}</div>` : ""}
        ${b.text ? `<p>${esc(b.text)}</p>` : ""}
      </div>`;
  }

  function renderWall() {
    const list = allBites().slice(0, 12);
    $("#wall").innerHTML = list.length
      ? list.map((b) => biteHTML(b)).join("")
      : `<p class="empty">No bites yet — be the first! 🍽️<br><span lang="ar">ولا تقييم لحد الآن، كن أول واحد يشاركنا المذاق</span></p>`;
  }

  /* ---------- Search ---------- */
  function runSearch() {
    const q = norm(state.query);
    const home = $("#homeSections"), res = $("#results");
    $("#clearSearch").classList.toggle("show", !!q);
    if (!q) { home.classList.remove("hidden"); res.classList.add("hidden"); return; }
    home.classList.add("hidden"); res.classList.remove("hidden");

    const s = state.scope;
    const dishMatches = new Set();
    const people = new Map();

    if (s === "all" || s === "dish")
      DISHES.forEach((d) => norm(d.name).includes(q) && dishMatches.add(d.id));
    if (s === "all" || s === "restaurant")
      DISHES.forEach((d) => norm(restoById[d.r].name).includes(q) && dishMatches.add(d.id));
    if (s === "all" || s === "person") {
      allBites().forEach((b) => {
        if (!norm(b.name).includes(q)) return;
        const key = norm(b.name);
        const p = people.get(key) || { name: b.name, bites: [] };
        p.bites.push(b);
        people.set(key, p);
        if (s === "person") dishMatches.add(b.dish);
      });
    }

    const scopeLabel = { all: "", restaurant: " in restaurants", person: " by people", dish: " in dishes" }[s];
    $("#resultsTitle").innerHTML = `Results for “${esc(state.query)}”<span class="ar-sub">${scopeLabel}</span>`;

    $("#peopleResults").innerHTML = [...people.values()].map((p) => {
      const avg = p.bites.reduce((a, b) => a + b.stars, 0) / p.bites.length;
      return `<div class="person"><span class="avatar" style="background:${avatarColor(p.name)}">${esc(initials(p.name))}</span>
        <div><b>${esc(p.name)}</b><small>${p.bites.length} bite${p.bites.length > 1 ? "s" : ""} · avg ${avg.toFixed(1)}★</small></div></div>`;
    }).join("");

    const dishes = [...dishMatches].map((id) => dishById[id]);
    $("#dishResults").innerHTML = dishes.map((d) => cardHTML(d)).join("");
    $("#noResults").classList.toggle("hidden", dishes.length > 0 || people.size > 0);
  }

  /* ---------- Modal ---------- */
  let pickedStars = 0;

  function openDish(id, focusForm = false) {
    const d = dishById[id], r = restoById[d.r];
    const { count, avg } = statsFor(id);
    const bites = allBites().filter((b) => b.dish === id);
    pickedStars = 0;

    $("#modalBody").innerHTML = `
      <div class="modal-hero">${imgHTML(d)}</div>
      <div class="modal-content">
        <div>
          <div class="modal-resto" data-filter-resto="${r.id}">${r.emoji} ${esc(r.name)}</div>
          <h3>${esc(d.name)}</h3>
        </div>
        <div class="rating">${starsHTML(avg)} ${count ? `<b>${avg.toFixed(1)}</b> <span class="muted">from ${count} bite${count > 1 ? "s" : ""}</span>` : `<span class="muted">No ratings yet</span>`}</div>
        ${macrosHTML(d)}
        ${d.tip ? `<div class="tip full" lang="ar"><span>💡 ${esc(d.tip)}</span></div>` : ""}

        <form class="form" id="biteForm" novalidate>
          <h4>Share your bite <span>شاركنا المذاق</span></h4>
          <div class="star-pick" role="radiogroup" aria-label="Your rating">
            ${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-star="${n}" aria-label="${n} star">★</button>`).join("")}
          </div>
          <input id="biteName" maxlength="40" placeholder="Your name · اسمك" />
          <textarea id="biteText" maxlength="400" placeholder="How was it? · كيف كان المذاق؟"></textarea>
          <div class="err" id="biteErr"></div>
          <button class="share-btn" type="submit">Post my bite <span>· انشر</span></button>
        </form>

        <div class="reviews">
          <h4>Bites (${bites.length})</h4>
          ${bites.length ? bites.map((b) => biteHTML(b, false)).join("") : `<p class="muted">No bites yet for this dish.</p>`}
        </div>
      </div>`;

    $("#modal").classList.remove("hidden");
    document.body.style.overflow = "hidden";
    if (focusForm) setTimeout(() => $("#biteForm").scrollIntoView({ behavior: "smooth", block: "center" }), 80);

    $$(".star-pick button").forEach((btn) => {
      btn.addEventListener("click", () => setStars(+btn.dataset.star));
      btn.addEventListener("mouseenter", () => paintStars(+btn.dataset.star));
    });
    $(".star-pick").addEventListener("mouseleave", () => paintStars(pickedStars));

    $("#biteForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#biteName").value.trim();
      const text = $("#biteText").value.trim();
      if (!pickedStars) return ($("#biteErr").textContent = "Pick your stars ⭐ · اختر التقييم");
      if (!name) return ($("#biteErr").textContent = "Add your name · اكتب اسمك");
      userBites.push({ dish: id, name, stars: pickedStars, text, date: new Date().toISOString() });
      saveUserBites(userBites);
      toast("Bite shared! شكراً على المذاق 🧡");
      renderAll();
      openDish(id);
    });
  }

  function paintStars(n) { $$(".star-pick button").forEach((b) => b.classList.toggle("on", +b.dataset.star <= n)); }
  function setStars(n) { pickedStars = n; paintStars(n); $("#biteErr").textContent = ""; }

  function closeModal() {
    $("#modal").classList.add("hidden");
    document.body.style.overflow = "";
  }

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
  }

  /* ---------- Events ---------- */
  function renderAll() { renderBest(); renderMenu(); renderWall(); runSearch(); }

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-open],[data-share],[data-resto],[data-close],[data-filter-resto],[data-home]");
    if (!t) return;
    if (t.dataset.share) return openDish(t.dataset.share, true);
    if (t.dataset.open) return openDish(t.dataset.open);
    if (t.hasAttribute("data-close")) return closeModal();
    if (t.dataset.resto) { state.resto = t.dataset.resto; return renderMenu(); }
    if (t.dataset.filterResto) {
      closeModal(); setQuery("");
      state.resto = t.dataset.filterResto; renderMenu();
      return $("#menu").scrollIntoView({ behavior: "smooth" });
    }
    if (t.hasAttribute("data-home")) { e.preventDefault(); setQuery(""); window.scrollTo({ top: 0, behavior: "smooth" }); }
  });

  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  function setQuery(v) { state.query = v; $("#search").value = v; runSearch(); }

  $("#search").addEventListener("input", (e) => { state.query = e.target.value; runSearch(); });
  $("#clearSearch").addEventListener("click", () => { setQuery(""); $("#search").focus(); });

  $$(".tab").forEach((tab) =>
    tab.addEventListener("click", () => {
      $$(".tab").forEach((x) => x.classList.remove("active"));
      tab.classList.add("active");
      state.scope = tab.dataset.scope;
      const ph = {
        all: "Search restaurant, person or dish…  ابحث هنا",
        restaurant: "e.g. Subway, Pick…  اسم المطعم",
        person: "Who shared the bite?  اسم الشخص",
        dish: "e.g. Caesar, wrap…  اسم الطبق",
      };
      $("#search").placeholder = ph[state.scope];
      runSearch();
      $("#search").focus();
    })
  );

  $("#sortSel").addEventListener("change", (e) => { state.sort = e.target.value; renderMenu(); });

  renderAll();
})();
