(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ksh = (n) => "KSh " + Math.round(n).toLocaleString("en-KE");
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  // "2025-09-03" → that day; "2025" (day unknown) → 1 Jan of that year
  const parseDate = (s) => { const [y, m = 1, d = 1] = String(s).split("-").map(Number); return new Date(y, m - 1, d); };
  const yearOnly = (s) => /^\d{4}$/.test(String(s));
  const today = new Date(); today.setHours(0, 0, 0, 0);

  const OFFICIALS = window.OFFICIALS || [];
  const EVENTS = (window.EVENTS || []).slice().sort((a, b) => parseDate(b.date) - parseDate(a.date));
  const CATS0 = window.BBF_CATEGORIES || {};
  // A payment with no amount uses its category's standard rate
  const BBF = (window.BBF || []).map((r) => ({ ...r, amount: Number(r.amount ?? (CATS0[r.category] || {}).rate ?? 0) })).sort((a, b) => parseDate(b.date) - parseDate(a.date));
  const CATS = window.BBF_CATEGORIES || {};

  $("#year").textContent = new Date().getFullYear();

  // A tidy "coming soon" panel for content the branch hasn't supplied yet
  const COMING_ICONS = {
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>'
  };
  const coming = (icon, title, text) => `
    <div class="coming glass">
      <span class="coming-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${COMING_ICONS[icon]}</svg></span>
      <h3>${esc(title)}</h3>
      <p>${esc(text)}</p>
    </div>`;

  /* ---------- Branch details ---------- */
  const B = window.BRANCH || {};
  $("#stats").innerHTML = (window.STATS || []).map((s) =>
    `<div class="stat glass"><span class="stat-num">${esc(s.value)}</span><span class="stat-label">${esc(s.label)}</span></div>`).join("");
  $("#about-vision").textContent = B.vision || "";
  $("#about-mission").textContent = B.mission || "";
  $("#about-values").textContent = B.values || "";
  $("#about-values-list").innerHTML = (window.CORE_VALUES || []).map((v) => `<li>${esc(v)}</li>`).join("");
  const ICONS = [
    '<path d="M3 11l18-7-7 18-2.5-8.5z"/>',
    '<path d="M8 12l3 3 5-6"/><rect x="3" y="4" width="18" height="16" rx="3"/>',
    '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2 20c0-3 3-5 6-5s6 2 6 5M12 20c0-3 2.5-5 4-5 3 0 6 2 6 5"/>'
  ];
  $("#mandates").innerHTML = (window.MANDATES || []).map((m, i) => `
    <article class="mandate glass">
      <span class="mandate-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[i % ICONS.length]}</svg></span>
      <span class="mandate-no">0${i + 1}</span>
      <h3>${esc(m.title)}</h3>
      <p>${esc(m.text)}</p>
    </article>`).join("");
  $("#resources-grid").innerHTML = (window.RESOURCES || []).map((r) => `
    <article class="resource glass">
      <span class="resource-tag">${esc(r.tag || "Document")}</span>
      <h3>${esc(r.title)}</h3>
      <p>${esc(r.text)}</p>
      ${r.url
        ? `<a class="btn btn-glass btn-sm" href="${esc(r.url)}" target="_blank" rel="noopener">Read on kuppet-kenya.org ↗</a>`
        : `<span class="resource-note">Ask at the branch office</span>`}
    </article>`).join("");
  $("#foot-location").textContent = B.location || "";
  if (!B.location) $("#foot-location").remove();
  const hasContacts = (B.phones || []).length || B.email || B.whatsapp;
  if (!hasContacts) {
    const col = $("#foot-phones").closest(".foot-col");
    col.innerHTML = '<h4>Reach us</h4><p class="foot-pending">Contact details will be published here soon.</p>';
  }
  if (hasContacts) {
    $("#foot-phones").innerHTML = (B.phones || []).map((p) => `<a href="tel:+254${p.replace(/\D/g, "").replace(/^0/, "")}">${esc(p)}</a>`).join(" / ");
    if (!(B.phones || []).length) $("#foot-phones").parentElement.remove();
    if (B.email) { $("#foot-email").textContent = B.email; $("#foot-email").href = "mailto:" + B.email; } else $("#foot-email").parentElement.remove();
    if (B.whatsapp) $("#foot-whatsapp").href = "https://wa.me/" + B.whatsapp; else $("#foot-whatsapp").parentElement.remove();
  }

  const hours = $("#foot-hours");
  if (B.hours) hours.textContent = "Open " + B.hours; else hours.remove();

  /* ---------- How the branch is run ---------- */
  const ST = window.STRUCTURE || {};
  const tierItem = (x) => `<div class="tier-item"><b>${esc(x.short)}</b><span><strong>${esc(x.name)}</strong>${esc(x.text)}</span></div>`;
  $("#tier-national").innerHTML = (ST.national || []).map(tierItem).join("");
  $("#tier-branch").innerHTML = (ST.branch || []).map(tierItem).join("");
  $("#tier-region").innerHTML = `<div class="tier-region"><strong>${esc(ST.region || "")} region</strong>
    <div class="branch-chips">${(ST.regionBranches || []).map((b) => `<span class="${b === (B.name || "") ? "is-us" : ""}">${esc(b)}</span>`).join("")}</div></div>`;
  if (!ST.branch) $("#structure").remove();

  /* ---------- Membership ---------- */
  const M = window.MEMBERSHIP || {};
  $("#member-benefits").innerHTML = (M.benefits || []).map((b) => `<li>${esc(b)}</li>`).join("");
  $("#member-who").textContent = M.whoCanJoin || "";
  $("#member-fees").innerHTML = (M.fees || []).length
    ? M.fees.map((f) => `<div class="fee"><b>${esc(f.value)}</b><span><strong>${esc(f.label)}</strong>${esc(f.note || "")}</span></div>`).join("")
    : '<p class="fees-pending">Membership fees will be published here once confirmed by the branch.</p>';

  /* ---------- Nav ---------- */
  const onScroll = () => document.body.classList.toggle("scrolled", window.scrollY > 24);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const nav = $(".nav");
  const toggle = $(".nav-toggle");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  $$(".nav-links a").forEach((a) => a.addEventListener("click", () => { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }));

  /* ---------- Photo placeholder ---------- */
  const CAMERA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h1.7l1.3-2h7l1.3 2h1.7A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/><circle cx="12" cy="13" r="3.6"/></svg>';
  function placeholder(colors, label) {
    const div = document.createElement("div");
    div.className = "ph";
    div.style.setProperty("--c1", colors[0]);
    div.style.setProperty("--c2", colors[1]);
    div.innerHTML = CAMERA + (label ? `<small>${esc(label)}</small>` : "");
    return div;
  }
  // An <img> that turns into a coloured placeholder if the file is missing.
  function photo(src, alt, colors, label) {
    if (!src) return placeholder(colors, label);
    const img = new Image();
    img.alt = alt;
    img.loading = "lazy";
    img.addEventListener("error", () => img.replaceWith(placeholder(colors, label)), { once: true });
    img.src = src;
    return img;
  }

  /* ---------- Hero slideshow ---------- */
  (function heroSlideshow() {
    const wrap = $("#hero-slides"), dotsEl = $("#hero-dots"), cap = $("#hero-caption");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const slides = [];
    let current = 0, timer = null;

    function show(i) {
      if (!slides.length) return;
      current = (i + slides.length) % slides.length;
      slides.forEach((s, j) => s.el.classList.toggle("is-active", j === current));
      $$("button", dotsEl).forEach((d, j) => { d.classList.toggle("is-active", j === current); d.setAttribute("aria-current", j === current ? "true" : "false"); });
      cap.textContent = slides[current].caption || "";
    }
    function play() { stop(); if (!reduce && slides.length > 1) timer = setInterval(() => show(current + 1), 6000); }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    function rebuildDots() {
      dotsEl.innerHTML = "";
      if (slides.length < 2) return;
      slides.forEach((s, i) => {
        const d = document.createElement("button");
        d.type = "button";
        d.setAttribute("aria-label", `Show photo ${i + 1}: ${s.caption || ""}`);
        d.addEventListener("click", () => { show(i); play(); });
        dotsEl.appendChild(d);
      });
    }
    // Only photos that actually load become slides, in the order listed.
    const list = window.HERO_PHOTOS || [];
    const loaded = new Array(list.length);
    let pending = list.length;
    const done = () => {
      loaded.forEach((x) => { if (x) slides.push(x); });
      slides.forEach((x) => wrap.appendChild(x.el));
      document.querySelector(".hero").classList.toggle("has-photos", slides.length > 0);
      rebuildDots(); show(0); play();
    };
    if (!pending) return done();
    list.forEach((p, i) => {
      const img = new Image();
      img.onload = () => {
        const el = document.createElement("div");
        el.className = "hero-slide";
        el.style.backgroundImage = `url("${encodeURI(p.src)}")`;
        loaded[i] = { el, caption: p.caption };
        if (--pending === 0) done();
      };
      img.onerror = () => { if (--pending === 0) done(); };
      img.src = p.src;
    });
    const hero = $(".hero");
    hero.addEventListener("mouseenter", stop);
    hero.addEventListener("mouseleave", play);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : play()));
  })();

  /* ---------- Services ---------- */
  const SVC_ICONS = {
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    growth: '<path d="M4 19h16"/><path d="M6 15l4-4 3 3 5-6"/><path d="M15 8h3v3"/>',
    people: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M15 14.2c2.9-.3 6 1.4 6 4.8"/>'
  };
  $("#services").innerHTML = (window.SERVICES || []).map((sv) => `
    <article class="service">
      <span class="service-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVC_ICONS[sv.icon] || SVC_ICONS.shield}</svg></span>
      <h3>${esc(sv.title)}</h3>
      <p>${esc(sv.text)}</p>
    </article>`).join("");

  /* ---------- Officials: three featured, the rest as name tags ---------- */
  function initials(o) {
    const src = o.name || (o.role || "").replace(/^Secretary,?\s*/i, "") || "?";
    return src.split(/[\s,&]+/).filter((w) => w && /^[A-Za-z]/.test(w) && !/^(and|of)$/i.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  }
  const PERSON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true" style="width:48%;height:48%"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/></svg>';
  function avatar(o, cls) {
    const el = document.createElement("div");
    el.className = cls;
    if (o.name) el.textContent = initials(o); else el.innerHTML = PERSON;
    if (o.photo) {
      const img = new Image();
      img.alt = o.name || o.role || "Official";
      img.loading = "lazy";
      img.addEventListener("error", () => img.remove(), { once: true });
      img.src = o.photo;
      el.appendChild(img);
    }
    return el;
  }
  const telHref = (p) => "tel:+254" + String(p).replace(/\D/g, "").replace(/^(254|0)/, "");
  const featured = OFFICIALS.filter((o) => o.featured);
  const rest = OFFICIALS.filter((o) => !o.featured);
  const term = window.OFFICIALS_TERM ? "Term " + window.OFFICIALS_TERM : "Elected official";
  featured.forEach((o) => {
    const card = document.createElement("article");
    card.className = "leader glass reveal";
    card.innerHTML = `
      <div class="leader-top">
        <div class="leader-avatar-slot"></div>
        <div>
          <div class="official-name">${o.name ? esc(o.name) : '<span class="tba">To be announced</span>'}</div>
          <div class="official-role">${esc(o.role || "")}</div>
        </div>
      </div>
      ${o.phone || o.email ? `<div class="leader-contact">
        ${o.phone ? `<a href="${telHref(o.phone)}">📞 ${esc(o.phone)}</a>` : ""}
        ${o.email ? `<a href="mailto:${esc(o.email)}">✉ ${esc(o.email)}</a>` : ""}
      </div>` : ""}
      ${o.message ? `<blockquote class="leader-msg">${esc(o.message)}</blockquote>` : `<p class="leader-term">${esc(o.note || term)}</p>`}`;
    $(".leader-avatar-slot", card).replaceWith(avatar(o, "avatar leader-avatar"));
    $("#leaders-featured").appendChild(card);
  });
  rest.forEach((o) => {
    const tag = document.createElement("article");
    tag.className = "chip-official glass reveal";
    tag.innerHTML = `<div class="chip-text"><strong>${o.name ? esc(o.name) : '<span class="tba">To be announced</span>'}</strong><span>${esc(o.role || "Role to be added")}</span></div>`;
    tag.prepend(avatar(o, "avatar chip-avatar"));
    $("#leaders-rest").appendChild(tag);
  });
  $("#officials-count").textContent = OFFICIALS.length;

  /* ---------- Education news ---------- */
  (function newsFeed() {
    const url = window.NEWS_ENDPOINT;
    const section = $("#news"), grid = $("#news-grid");
    if (!url || !section) return;
    const KEY = "kuppetMombasaNews";
    const ago = (iso) => {
      const t = new Date(iso).getTime();
      if (!t) return "";
      const h = Math.round((Date.now() - t) / 36e5);
      if (h < 1) return "just now";
      if (h < 24) return h + " hr ago";
      const d = Math.round(h / 24);
      return d < 7 ? d + (d === 1 ? " day ago" : " days ago") : new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    };
    const safeLink = (u) => (/^https:\/\//i.test(u) ? u : "");
    function render(items) {
      items = (items || []).filter((n) => n && n.title && safeLink(n.link)).slice(0, 9);
      if (!items.length) return false;
      grid.innerHTML = items.map((n) => `
        <a class="news-card" href="${esc(safeLink(n.link))}" target="_blank" rel="noopener noreferrer">
          <span class="news-source">${esc(n.source || "News")}</span>
          <h3>${esc(n.title)}</h3>
          <span class="news-meta">${esc(ago(n.published))}<span>Read article ↗</span></span>
        </a>`).join("");
      section.hidden = false;
      $("[data-news-link]").hidden = false;
      return true;
    }
    async function load(force) {
      const cached = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if (!force && cached && Date.now() - cached.at < 30 * 60 * 1000 && render(cached.items)) return;
      const btn = $("#news-refresh");
      btn.disabled = true; btn.textContent = "Loading…";
      try {
        const res = await fetch(url + (url.includes("?") ? "&" : "?") + "kind=news" + (force ? "&fresh=1" : ""));
        const data = await res.json();
        if (data.ok && render(data.items)) sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), items: data.items }));
        else if (cached) render(cached.items);
      } catch (e) {
        if (cached) render(cached.items);
      } finally {
        btn.disabled = false; btn.textContent = "Refresh";
      }
    }
    $("#news-refresh").addEventListener("click", () => load(true));
    load(false);
  })();

  /* ---------- Events ---------- */
  const isUpcoming = (e) => yearOnly(e.date) ? Number(e.date) > today.getFullYear() : parseDate(e.date) >= today;
  const dateChip = (e, d) => yearOnly(e.date)
    ? `<div class="date-chip"><b>${d.getFullYear()}</b><span>Annual</span></div>`
    : `<div class="date-chip"><b>${d.getDate()}</b><span>${MONTHS[d.getMonth()]} ${d.getFullYear()}</span></div>`;
  const eventsGrid = $("#events-grid");
  function renderEvents(filter) {
    eventsGrid.innerHTML = "";
    const list = EVENTS.filter((e) => filter === "all" || (filter === "upcoming" ? isUpcoming(e) : !isUpcoming(e)));
    // Upcoming soonest first, then past most recent first
    list.sort((a, b) => {
      const ua = isUpcoming(a), ub = isUpcoming(b);
      if (ua !== ub) return ua ? -1 : 1;
      return ua ? parseDate(a.date) - parseDate(b.date) : parseDate(b.date) - parseDate(a.date);
    });
    if (!EVENTS.length) { eventsGrid.innerHTML = coming("calendar", "Events coming soon", "Branch meetings, trainings and celebrations will be posted here, with dates, venues and photos."); return; }
    if (!list.length) { eventsGrid.innerHTML = '<p class="empty glass">No events to show here yet.</p>'; return; }
    list.forEach((e) => {
      const d = parseDate(e.date);
      const up = isUpcoming(e);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "event glass";
      card.setAttribute("aria-label", `${e.title}, ${yearOnly(e.date) ? e.date : d.toDateString()}. Open details`);
      card.innerHTML = `
        <div class="event-media"></div>
        <div class="event-info">
          <span class="event-type">${esc(e.type)}</span>
          <h3>${esc(e.title)}</h3>
          <p>${esc(e.summary)}</p>
          <p class="event-where">📍 ${esc(e.venue)}</p>
        </div>`;
      const media = $(".event-media", card);
      media.appendChild(photo(e.photos && e.photos[0], e.title, e.colors || ["#009a4e", "#05612f"], "Photo coming soon"));
      media.insertAdjacentHTML("beforeend", `
        ${dateChip(e, d)}
        <span class="status-chip ${up ? "upcoming" : "past"}">${up ? "Upcoming" : "Held"}</span>
        ${e.photos && e.photos.length > 1 ? `<span class="photo-count">${e.photos.length} photos</span>` : ""}`);
      card.addEventListener("click", () => openEvent(e));
      eventsGrid.appendChild(card);
    });
  }
  $$(".tab").forEach((t) => t.addEventListener("click", () => {
    $$(".tab").forEach((x) => { x.classList.toggle("is-active", x === t); x.setAttribute("aria-selected", String(x === t)); });
    renderEvents(t.dataset.filter);
  }));
  renderEvents("all");
  if (!EVENTS.length) $("#events .tabs").style.display = "none";

  const eventModal = $("#event-modal");
  // Fills the dialog's big photo and thumbnails
  function fillGallery(list, title, colors) {
    const photos = list && list.length ? list : [""];
    const gallery = $("#event-gallery");
    const thumbs = $("#event-thumbs");
    const show = (i) => {
      gallery.innerHTML = "";
      gallery.appendChild(photo(photos[i], `${title}, photo ${i + 1}`, colors, photos[i] ? `Photo ${i + 1} of ${photos.length}` : "Photos coming soon"));
      $$("button", thumbs).forEach((b, j) => b.classList.toggle("is-active", i === j));
    };
    thumbs.innerHTML = "";
    if (photos.length > 1) {
      photos.forEach((p, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", `Show photo ${i + 1}`);
        b.appendChild(photo(p, "", colors));
        b.addEventListener("click", () => show(i));
        thumbs.appendChild(b);
      });
    }
    show(0);
  }
  function openEvent(e) {
    const d = parseDate(e.date);
    fillGallery(e.photos, e.title, e.colors || ["#009a4e", "#05612f"]);
    $("#event-when").textContent = `${e.type} · ${yearOnly(e.date) ? e.date : d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}`;
    $("#event-title").textContent = e.title;
    $("#event-venue").textContent = `📍 ${e.venue}` + (e.time ? ` · ${e.time}` : "");
    $("#event-body").innerHTML = `
      <p>${esc(e.summary)}</p>
      ${e.details && e.details.length ? `<h4>${isUpcoming(e) ? "Programme" : "Highlights"}</h4><ul>${e.details.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      <dl>
        <dt>Status</dt><dd>${isUpcoming(e) ? "Upcoming" : "Held"}</dd>
        ${e.bring && e.bring !== "-" ? `<dt>Bring</dt><dd>${esc(e.bring)}</dd>` : ""}
        ${e.contact ? `<dt>Contact</dt><dd>${esc(e.contact)}</dd>` : ""}
      </dl>`;
    eventModal.showModal();
  }

  /* ---------- Gallery: albums whose photos actually load ---------- */
  (function gallery() {
    const albums = [
      ...EVENTS.filter((e) => e.photos && e.photos.length).map((e) => ({ title: e.title, text: e.summary, photos: e.photos, colors: e.colors, event: e })),
      ...(window.GALLERY_ALBUMS || []).filter((a) => a.photos && a.photos.length)
    ];
    const loads = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(src); i.onerror = () => ok(null); i.src = src; });
    Promise.all(albums.map(async (a) => ({ ...a, photos: (await Promise.all(a.photos.map(loads))).filter(Boolean) }))).then((list) => {
      list = list.filter((a) => a.photos.length);
      if (!list.length) return;
      const grid = $("#albums");
      list.forEach((a) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "album";
        card.setAttribute("aria-label", `${a.title}: ${a.photos.length} photo${a.photos.length === 1 ? "" : "s"}. Open album`);
        card.innerHTML = `<span class="album-cover"></span><span class="album-count">${a.photos.length} photo${a.photos.length === 1 ? "" : "s"}</span><span class="album-title">${esc(a.title)}</span>`;
        $(".album-cover", card).style.backgroundImage = `url("${encodeURI(a.photos[0])}")`;
        card.addEventListener("click", () => {
          if (a.event) return openEvent({ ...a.event, photos: a.photos });
          fillGallery(a.photos, a.title, a.colors || ["#009a4e", "#05612f"]);
          $("#event-when").textContent = `Album · ${a.photos.length} photo${a.photos.length === 1 ? "" : "s"}`;
          $("#event-title").textContent = a.title;
          $("#event-venue").textContent = "";
          $("#event-body").innerHTML = a.text ? `<p>${esc(a.text)}</p>` : "";
          eventModal.showModal();
        });
        grid.appendChild(card);
      });
      $("#gallery").hidden = false;
    });
  })();

  /* ---------- BBF ---------- */
  $("#bbf-info").textContent = window.BBF_INFO || "";
  $("#bbf-rates").innerHTML = Object.values(CATS).map((c) => `
    <div class="rate glass"><span class="rate-k">${esc(c.label)}</span>${c.rate ? `<span class="rate-v">${ksh(c.rate)}</span>` : '<span class="rate-v rate-tba">Amount to be announced</span>'}<span class="rate-bar" style="background:${c.color}"></span></div>`).join("");
  $("#bbf-empty").hidden = BBF.length > 0;
  $("#bbf-data").hidden = BBF.length === 0;
  const total = BBF.reduce((s, r) => s + r.amount, 0);
  const cases = BBF.filter((r) => r.category !== "admin");
  const casesTotal = cases.reduce((s, r) => s + r.amount, 0);
  $("#bbf-period").textContent = window.BBF_PERIOD ? `Period: ${window.BBF_PERIOD}.` : "";
  $("#bbf-total").textContent = ksh(total);
  $("#bbf-cases").textContent = cases.length;
  $("#bbf-avg").textContent = cases.length ? ksh(casesTotal / cases.length) : "-";

  // By category
  const byCat = {};
  BBF.forEach((r) => { byCat[r.category] = (byCat[r.category] || 0) + r.amount; });
  const catMax = Math.max(1, ...Object.values(byCat));
  const bars = $("#bbf-bars");
  Object.entries(byCat).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => {
    const c = CATS[k] || { label: k, color: "#009a4e" };
    const count = BBF.filter((r) => r.category === k).length;
    bars.insertAdjacentHTML("beforeend", `
      <div class="bar-row">
        <span>${esc(c.label)} <small style="color:var(--muted);font-weight:500">· ${count} ${count === 1 ? "payment" : "payments"}</small></span>
        <span>${ksh(v)}</span>
        <div class="bar-track"><div class="bar-fill" data-w="${(v / catMax) * 100}" style="background:${c.color}"></div></div>
      </div>`);
  });

  // By month (calendar year of the latest payment)
  const year = BBF.length ? parseDate(BBF[0].date).getFullYear() : today.getFullYear();
  const byMonth = Array(12).fill(0);
  BBF.forEach((r) => { const d = parseDate(r.date); if (d.getFullYear() === year) byMonth[d.getMonth()] += r.amount; });
  const mMax = Math.max(1, ...byMonth);
  $("#bbf-months").innerHTML = byMonth.map((v, i) => `
    <div class="mcol"><div class="mbar" data-h="${(v / mMax) * 100}" data-v="${MONTHS[i]}: ${ksh(v)}"></div><span class="mlabel">${MONTHS[i]}</span></div>`).join("");

  // Table
  const tbody = $("#bbf-tbody");
  function renderTable(q) {
    q = (q || "").trim().toLowerCase();
    const rows = BBF.filter((r) => !q || [r.ref, r.subCounty, (CATS[r.category] || {}).label, r.date].join(" ").toLowerCase().includes(q));
    tbody.innerHTML = rows.length ? rows.map((r) => {
      const c = CATS[r.category] || { label: r.category, color: "#009a4e" };
      const d = parseDate(r.date);
      return `<tr>
        <td>${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}</td>
        <td class="ref">${esc(r.ref)}</td>
        <td><span class="cat-pill" style="background:${c.color}22;color:${c.color === "#c9a568" ? "#7a5c25" : c.color}">${esc(c.label)}</span></td>
        <td>${esc(r.subCounty)}</td>
        <td class="num">${Math.round(r.amount).toLocaleString("en-KE")}</td>
      </tr>`;
    }).join("") : '<tr><td colspan="5" class="empty">No payments match your search.</td></tr>';
    $("#bbf-foot").textContent = rows.reduce((s, r) => s + r.amount, 0).toLocaleString("en-KE");
  }
  renderTable("");
  $("#bbf-search").addEventListener("input", (e) => renderTable(e.target.value));

  // Animate charts when visible
  const animateCharts = () => {
    $$(".bar-fill").forEach((b) => (b.style.width = b.dataset.w + "%"));
    $$(".mbar").forEach((b) => (b.style.height = Math.max(Number(b.dataset.h), 2) + "%"));
  };

  /* ---------- Reveal on scroll ---------- */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      if (en.target.id === "bbf") animateCharts();
      io.unobserve(en.target);
    }), { threshold: 0.12 });
    $$(".reveal").forEach((el) => io.observe(el));
    io.observe($("#bbf"));
  } else {
    $$(".reveal").forEach((el) => el.classList.add("in"));
    animateCharts();
  }

  /* ---------- Modals ---------- */
  $$("dialog").forEach((dlg) => {
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); }); // click on backdrop
    $$("[data-close]", dlg).forEach((b) => b.addEventListener("click", () => dlg.close()));
  });

  /* ---------- Registration ---------- */
  const regModal = $("#register-modal");
  const form = $("#register-form");
  const success = $("#register-success");
  const select = form.elements.subCounty;
  (window.SUB_COUNTIES || []).forEach((s) => select.add(new Option(s, s)));

  $$("[data-open-register]").forEach((b) => b.addEventListener("click", () => {
    form.reset(); clearErrors();
    form.hidden = false; success.hidden = true;
    regModal.showModal();
    setTimeout(() => form.elements.fullName.focus(), 50);
  }));

  const normPhone = (v) => v.replace(/[\s-]/g, "");
  const RULES = {
    fullName: (v) => v.trim().length >= 3 && /\s/.test(v.trim()) ? "" : "Enter your full name (first and last name).",
    tscNo: (v) => /^\d{5,8}$/.test(v.trim()) ? "" : "TSC number should be 5 to 8 digits.",
    phone: (v) => /^(?:\+?254|0)(?:7|1)\d{8}$/.test(normPhone(v)) ? "" : "Enter a valid Kenyan number, e.g. 0712 345 678.",
    school: (v) => v.trim().length >= 3 ? "" : "Enter the name of your school.",
    subCounty: (v) => v ? "" : "Choose your sub-county.",
    email: (v) => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Enter a valid email or leave it blank.",
  };
  function setError(name, msg) {
    const el = form.elements[name];
    const field = el.closest(".field");
    if (field) { field.classList.toggle("invalid", !!msg); $(".err", field).textContent = msg; }
    el.setAttribute("aria-invalid", msg ? "true" : "false");
  }
  function clearErrors() {
    Object.keys(RULES).forEach((k) => setError(k, ""));
    $('[data-for="consent"]', form).textContent = "";
    $("#form-msg").textContent = "";
  }
  Object.keys(RULES).forEach((k) => {
    form.elements[k].addEventListener("blur", (e) => { if (e.target.value) setError(k, RULES[k](e.target.value)); });
    form.elements[k].addEventListener("input", (e) => { if (e.target.closest(".invalid")) setError(k, RULES[k](e.target.value)); });
  });

  // Sends a registration and returns the reply, e.g. { ok: true } or
  // { ok: false, error: "duplicate" }. Google Apps Script web apps take
  // text/plain (a JSON content type would be blocked by the browser).
  async function sendRegistration(data) {
    const url = window.REGISTER_ENDPOINT;
    if (!url) {
      // No endpoint set yet: keep it in this browser so the form can be tried out.
      if (data.website) return { ok: true };
      const key = "kuppetMombasaRegistrations";
      const list = JSON.parse(localStorage.getItem(key) || "[]");
      if (list.some((r) => r.tscNo === data.tscNo)) return { ok: false, error: "duplicate" };
      list.push(data);
      localStorage.setItem(key, JSON.stringify(list));
      return { ok: true };
    }
    const appsScript = /script\.google(usercontent)?\.com/.test(url);
    const res = await fetch(url, {
      method: "POST",
      headers: appsScript ? { "Content-Type": "text/plain;charset=utf-8" } : { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Server responded " + res.status);
    const reply = await res.json().catch(() => ({ ok: true }));
    return typeof reply.ok === "boolean" ? reply : { ok: true };
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let firstBad = null;
    Object.entries(RULES).forEach(([k, fn]) => {
      const msg = fn(form.elements[k].value);
      setError(k, msg);
      if (msg && !firstBad) firstBad = form.elements[k];
    });
    const consentMsg = form.elements.consent.checked ? "" : "Please tick to agree before submitting.";
    $('[data-for="consent"]', form).textContent = consentMsg;
    if (consentMsg && !firstBad) firstBad = form.elements.consent;
    if (firstBad) { firstBad.focus(); return; }

    const data = {
      fullName: form.elements.fullName.value.trim(),
      tscNo: form.elements.tscNo.value.trim(),
      phone: normPhone(form.elements.phone.value),
      school: form.elements.school.value.trim(),
      subCounty: form.elements.subCounty.value,
      email: form.elements.email.value.trim(),
      consent: form.elements.consent.checked,
      website: form.elements.website.value, // hidden spam trap
      submittedAt: new Date().toISOString(),
    };

    const btn = $('button[type="submit"]', form);
    const msg = $("#form-msg");
    msg.textContent = "";
    btn.disabled = true; btn.textContent = "Submitting…";
    try {
      const result = await sendRegistration(data);
      if (!result.ok) {
        if (result.error === "duplicate") {
          setError("tscNo", "This TSC number is already registered. Please contact the branch office.");
          form.elements.tscNo.focus();
        } else if (result.error === "invalid" && Array.isArray(result.fields)) {
          result.fields.forEach((f) => (f === "consent"
            ? ($('[data-for="consent"]', form).textContent = "Please tick to agree before submitting.")
            : RULES[f] && setError(f, RULES[f](form.elements[f].value) || "Please check this field.")));
        } else {
          msg.textContent = "The registration service is busy. Please try again in a minute.";
        }
        return;
      }
      $("#success-name").textContent = data.fullName.split(/\s+/)[0];
      $("#success-phone").textContent = data.phone;
      form.hidden = true; success.hidden = false;
    } catch (err) {
      msg.textContent = "We couldn't submit your registration. Please check your internet connection and try again.";
    } finally {
      btn.disabled = false; btn.textContent = "Submit registration";
    }
  });

  /* ---------- Get help: online forms ---------- */
  const FORMS = window.HELP_FORMS || [];
  const helpModal = $("#help-modal");
  const helpForm = $("#help-form");
  const helpOk = $("#help-success");
  let activeForm = null;

  $("#help-grid").innerHTML = FORMS.map((f) => `
    <article class="help-card glass">
      <span class="help-tag ${f.tag === "Confidential" ? "is-private" : ""}">${esc(f.tag)}</span>
      <h3>${esc(f.title)}</h3>
      <p>${esc(f.text)}</p>
      <button class="btn btn-primary btn-sm" type="button" data-help="${esc(f.id)}">${esc(f.button || "Open form")}</button>
    </article>`).join("") + `
    <article class="help-card help-call glass">
      <span class="help-tag">Talk to us</span>
      <h3>Prefer to talk?</h3>
      ${(B.phones || []).length
        ? `<p>Call or WhatsApp the branch office, or visit us at ${esc(B.location || "the branch office")}.</p>
      <p class="help-phones">${B.phones.map((p) => `<a href="tel:+254${p.replace(/\D/g, "").replace(/^0/, "")}">${esc(p)}</a>`).join("")}</p>`
        : "<p>The branch office's phone numbers and address will be published here soon.</p>"}
    </article>`;

  const optionList = (o) => o === "subCounties" ? (window.SUB_COUNTIES || [])
    : o === "bbfCategories" ? Object.values(window.BBF_CATEGORIES || {}).map((c) => c.label) : (o || []);
  const isName = (n) => /^(fullName|memberName)$/.test(n);
  function checkField(f, raw) {
    const v = String(raw || "").trim();
    if (!v) return f.required ? (f.type === "select" ? "Please choose one." : "This is required.") : "";
    if (f.type === "tel") return /^(?:\+?254|0)(?:7|1)\d{8}$/.test(v.replace(/[\s-]/g, "")) ? "" : "Enter a valid Kenyan number, e.g. 0712 345 678.";
    if (f.type === "tsc") return /^\d{5,8}$/.test(v) ? "" : "TSC number should be 5 to 8 digits.";
    if (f.type === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Enter a valid email.";
    if (f.type === "select") return optionList(f.options).includes(v) ? "" : "Please choose one.";
    if (f.type === "date") {
      const d = new Date(v + "T00:00:00");
      const min = new Date(today); min.setFullYear(min.getFullYear() - 2);
      const max = new Date(today); max.setFullYear(max.getFullYear() + 1);
      return !isNaN(d) && d >= min && d <= max ? "" : "Enter a date within the last two years.";
    }
    if (f.type === "textarea") {
      if (v.length > 3000) return "Please keep this under 3,000 characters.";
      return f.required && v.length < 10 ? "Please tell us a little more." : "";
    }
    if (isName(f.name) && !/\s/.test(v)) return "Enter the full name (first and last name).";
    return v.length > 120 ? "This is too long." : v.length < 2 ? "This is too short." : "";
  }
  function fieldHtml(f) {
    const id = "hf-" + f.name;
    const label = `<span>${esc(f.label)}${f.required ? " *" : ""}</span>`;
    const wide = f.type === "textarea" || isName(f.name) || f.name === "school" ? " span-2" : "";
    let input;
    if (f.type === "select") {
      input = `<select id="${id}" name="${esc(f.name)}"><option value="">Choose…</option>${optionList(f.options).map((o) => `<option>${esc(o)}</option>`).join("")}</select>`;
    } else if (f.type === "textarea") {
      input = `<textarea id="${id}" name="${esc(f.name)}" rows="4" maxlength="3000" placeholder="${esc(f.placeholder || "")}"></textarea>`;
    } else {
      const t = { tel: 'type="tel" autocomplete="tel" placeholder="07XX XXX XXX"', tsc: 'inputmode="numeric" placeholder="e.g. 123456"', email: 'type="email"', date: 'type="date"' }[f.type] || (f.name === "fullName" ? 'autocomplete="name"' : "");
      input = `<input id="${id}" name="${esc(f.name)}" ${t} maxlength="120">`;
    }
    return `<label class="field${wide}">${label}${input}<small class="err"></small></label>`;
  }
  function setHelpError(f, msg) {
    const el = helpForm.elements[f.name];
    el.closest(".field").classList.toggle("invalid", !!msg);
    $(".err", el.closest(".field")).textContent = msg;
    el.setAttribute("aria-invalid", msg ? "true" : "false");
  }
  function openHelp(id) {
    activeForm = FORMS.find((f) => f.id === id);
    if (!activeForm) return;
    helpForm.reset();
    $("#help-tag").textContent = activeForm.tag;
    $("#help-title").textContent = activeForm.title;
    $("#help-intro").textContent = activeForm.intro || "";
    $("#help-fields").innerHTML = activeForm.fields.map(fieldHtml).join("");
    activeForm.fields.forEach((f) => helpForm.elements[f.name].addEventListener("input", (e) => {
      if (e.target.closest(".invalid")) setHelpError(f, checkField(f, e.target.value));
    }));
    $('[data-for="help-consent"]').textContent = "";
    $("#help-msg").textContent = "";
    helpForm.hidden = false; helpOk.hidden = true;
    helpModal.showModal();
    setTimeout(() => helpForm.elements[activeForm.fields[0].name].focus(), 50);
  }
  $$("[data-help]").forEach((b) => b.addEventListener("click", () => openHelp(b.dataset.help)));

  const officeLine = () => (B.phones || []).length ? "Please call the branch office on " + B.phones.join(" or ") + "." : "Please contact the branch office directly.";
  helpForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = activeForm;
    let firstBad = null;
    const fields = {};
    f.fields.forEach((fd) => {
      const el = helpForm.elements[fd.name];
      const msg = checkField(fd, el.value);
      setHelpError(fd, msg);
      if (msg && !firstBad) firstBad = el;
      fields[fd.name] = fd.type === "tel" ? el.value.replace(/[\s-]/g, "") : el.value.trim();
    });
    const consentMsg = helpForm.elements.consent.checked ? "" : "Please tick to agree before sending.";
    $('[data-for="help-consent"]').textContent = consentMsg;
    if (consentMsg && !firstBad) firstBad = helpForm.elements.consent;
    if (firstBad) { firstBad.focus(); return; }

    const msg = $("#help-msg");
    const url = window.FORMS_ENDPOINT;
    // Never keep reports in the browser: without the online service, send people to the office.
    if (!url) { msg.textContent = "Online forms are not switched on yet. " + officeLine(); return; }

    const btn = $('button[type="submit"]', helpForm);
    btn.disabled = true; btn.textContent = "Sending…"; msg.textContent = "";
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ kind: "form", form: f.id, fields, consent: true, website: helpForm.elements.website.value, submittedAt: new Date().toISOString() }),
      });
      const reply = await res.json();
      if (!reply.ok) {
        if (reply.error === "invalid" && Array.isArray(reply.fields)) {
          reply.fields.forEach((n) => { const fd = f.fields.find((x) => x.name === n); if (fd) setHelpError(fd, checkField(fd, helpForm.elements[n].value) || "Please check this field."); });
          msg.textContent = "Please check the fields marked in red.";
        } else if (reply.error === "not_configured") {
          msg.textContent = "This form is not switched on yet. " + officeLine();
        } else {
          msg.textContent = "The service is busy. Please try again in a minute, or " + officeLine().charAt(0).toLowerCase() + officeLine().slice(1);
        }
        return;
      }
      $("#help-success-name").textContent = fields.fullName.split(/\s+/)[0];
      $("#help-success-phone").textContent = fields.phone;
      $("#help-ref").textContent = reply.ref || "";
      $(".ref-line", helpOk).hidden = !reply.ref;
      helpForm.reset();
      helpForm.hidden = true; helpOk.hidden = false;
    } catch (err) {
      msg.textContent = "We couldn't send this. Check your internet connection and try again, or " + officeLine().charAt(0).toLowerCase() + officeLine().slice(1);
    } finally {
      btn.disabled = false; btn.textContent = "Send";
    }
  });
})();
