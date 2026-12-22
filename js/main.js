(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const EMAIL = "toothco.cebu@gmail.com";
  const MESSENGER = "https://m.me/100095293820240";

  /* Header shadow, mobile quick bar */
  const header = $(".site-header");
  const quickbar = $(".quickbar");
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 10);
    const contact = $("#contact").getBoundingClientRect();
    const inContact = contact.top < window.innerHeight && contact.bottom > 0;
    quickbar.classList.toggle("is-visible", y > 500 && !inContact);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  const toggle = $(".menu-toggle");
  const nav = $("#nav");
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  $$("a", nav).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", (e) => {
    if (nav.classList.contains("is-open") && !nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
  });

  /* Active nav link */
  const links = $$(".nav ul a");
  const sections = links.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => spy.observe(s));

  /* Reveal on scroll */
  const rev = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); rev.unobserve(en.target); } });
  }, { threshold: 0.12 });
  $$(".reveal").forEach((el) => rev.observe(el));

  /* Services: tabs on desktop, accordion on mobile */
  const svc = $("[data-svc]");
  const tabs = $$('[role="tab"]', svc);
  const panelsBox = $(".svc-panels", svc);
  const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
  const mq = window.matchMedia("(max-width: 900px)");

  const selectTab = (i, focus) => {
    tabs.forEach((t, k) => {
      const on = k === i;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      panels[k].hidden = !on;
    });
    if (focus) tabs[i].focus();
  };

  const toggleAcc = (i) => {
    const open = tabs[i].getAttribute("aria-expanded") !== "true";
    tabs.forEach((t, k) => {
      const on = k === i && open;
      t.setAttribute("aria-expanded", String(on));
      panels[k].hidden = !on;
    });
    if (open) setTimeout(() => tabs[i].scrollIntoView({ block: "start", behavior: "smooth" }), 60);
  };

  const applyMode = () => {
    if (mq.matches) {
      svc.dataset.mode = "accordion";
      tabs.forEach((t, k) => {
        t.removeAttribute("role"); t.tabIndex = 0; t.removeAttribute("aria-selected");
        t.setAttribute("aria-expanded", k === 0 ? "true" : "false");
        panels[k].removeAttribute("role");
        t.parentElement.appendChild(panels[k]);
        panels[k].hidden = k !== 0;
      });
      $(".svc-list", svc).removeAttribute("role");
    } else {
      svc.dataset.mode = "tabs";
      $(".svc-list", svc).setAttribute("role", "tablist");
      tabs.forEach((t, k) => {
        t.setAttribute("role", "tab"); t.removeAttribute("aria-expanded");
        panels[k].setAttribute("role", "tabpanel");
        panelsBox.appendChild(panels[k]);
      });
      selectTab(Math.max(0, panels.findIndex((p) => !p.hidden)));
    }
  };

  tabs.forEach((t, i) => {
    t.addEventListener("click", () => (svc.dataset.mode === "accordion" ? toggleAcc(i) : selectTab(i)));
    t.addEventListener("mouseenter", () => { if (svc.dataset.mode === "tabs" && window.matchMedia("(hover: hover)").matches) selectTab(i); });
    t.addEventListener("keydown", (e) => {
      if (svc.dataset.mode !== "tabs") return;
      const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); selectTab((i + k + tabs.length) % tabs.length, true); }
      if (e.key === "Home") { e.preventDefault(); selectTab(0, true); }
      if (e.key === "End") { e.preventDefault(); selectTab(tabs.length - 1, true); }
    });
  });
  applyMode();
  mq.addEventListener("change", applyMode);

  /* Gallery filters */
  const filters = $$(".filter");
  const items = $$("#masonry li");
  const applyFilter = (cat) => {
    filters.forEach((f) => {
      const on = f.dataset.filter === cat;
      f.classList.toggle("is-active", on);
      f.setAttribute("aria-pressed", String(on));
    });
    items.forEach((li) => { li.hidden = cat !== "all" && li.dataset.cat !== cat; });
  };
  filters.forEach((f) => f.addEventListener("click", () => applyFilter(f.dataset.filter)));
  $$("[data-gallery-jump]").forEach((a) => a.addEventListener("click", () => applyFilter(a.dataset.galleryJump)));

  /* Lightbox */
  const lb = $("#lightbox");
  const lbImg = $("img", lb);
  const lbCap = $("figcaption", lb);
  let current = 0, lastFocus = null;
  const visible = () => items.filter((li) => !li.hidden).map((li) => $(".g-item", li));
  const show = (i) => {
    const list = visible();
    current = (i + list.length) % list.length;
    const btn = list[current], img = $("img", btn);
    lbImg.src = btn.dataset.full;
    lbImg.alt = img.alt;
    lbCap.textContent = img.alt;
  };
  const openLb = (btn) => {
    lastFocus = btn;
    show(visible().indexOf(btn));
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    $(".lb-close", lb).focus();
  };
  const closeLb = () => {
    lb.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  };
  $$(".g-item").forEach((b) => b.addEventListener("click", () => openLb(b)));
  $(".lb-close", lb).addEventListener("click", closeLb);
  $(".lb-prev", lb).addEventListener("click", () => show(current - 1));
  $(".lb-next", lb).addEventListener("click", () => show(current + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
    if (e.key === "Tab") {
      const f = $$("button", lb);
      const idx = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(idx + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  let touchX = null;
  lb.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* Open / closed status (Asia/Manila, Mon–Sat 9:00–17:30) */
  const status = $("#status");
  const manilaNow = () => {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t).value;
    return { day: get("weekday"), mins: (parseInt(get("hour"), 10) % 24) * 60 + parseInt(get("minute"), 10) };
  };
  const updateStatus = () => {
    const { day, mins } = manilaNow();
    const workday = day !== "Sun";
    const open = workday && mins >= 540 && mins < 1050;
    status.classList.toggle("is-open", open);
    if (open) status.textContent = "Open now · until 5:30 PM today";
    else if (workday && mins < 540) status.textContent = "Closed now · opens 9:00 AM today";
    else status.textContent = day === "Sat" || day === "Sun" ? "Closed now · opens Monday 9:00 AM" : "Closed now · opens 9:00 AM tomorrow";
  };
  updateStatus();
  setInterval(updateStatus, 60000);

  /* Booking form */
  const form = $("#booking");
  const fb = $("#feedback");
  const dateIn = $("#f-date");
  const todayManila = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date());
  dateIn.min = todayManila();

  const setErr = (id, msg) => {
    const input = $("#f-" + id), err = $("#e-" + id);
    err.textContent = msg || "";
    if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    if (msg) input.setAttribute("aria-describedby", "e-" + id); else input.removeAttribute("aria-describedby");
    return !msg;
  };
  const validate = () => {
    const name = $("#f-name").value.trim();
    const phone = $("#f-phone").value.replace(/[\s\-()]/g, "");
    const date = dateIn.value;
    let ok = true, first = null;
    const check = (id, msg) => { if (!setErr(id, msg)) { ok = false; first = first || id; } };
    check("name", name.length < 2 ? "Please enter your name." : "");
    check("phone", !/^(09\d{9}|\+639\d{9}|639\d{9})$/.test(phone) ? "Please enter a valid PH mobile number, e.g. 0917 123 4567." : "");
    let dmsg = "";
    if (!date) dmsg = "Please choose a date.";
    else if (date < todayManila()) dmsg = "Please choose today or a later date.";
    else if (new Date(date + "T12:00:00").getDay() === 0) dmsg = "We're open Monday to Saturday. Please pick another day.";
    check("date", dmsg);
    if (first) $("#f-" + first).focus();
    return ok;
  };
  ["name", "phone", "date"].forEach((id) => $("#f-" + id).addEventListener("input", () => { if ($("#e-" + id).textContent) validate(); }));

  const compose = () => {
    const d = new Date(dateIn.value + "T12:00:00");
    const nice = d.toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
    const hmo = $("#f-hmo").value;
    const msg = $("#f-msg").value.trim();
    return [
      "Hello Tooth & Co.! I'd like to request an appointment.",
      "",
      "Name: " + $("#f-name").value.trim(),
      "Mobile: " + $("#f-phone").value.trim(),
      "Preferred date: " + nice,
      "Preferred time: " + $("#f-time").value,
      "Concern: " + $("#f-service").value,
      hmo ? "HMO: " + hmo : "HMO: none",
      msg ? "Message: " + msg : "",
    ].filter((l, i, a) => l !== "" || i === 1).join("\n");
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    fb.className = "form-feedback";
    fb.textContent = "";
    if (!validate()) {
      fb.classList.add("bad");
      fb.textContent = "Please check the highlighted fields.";
      return;
    }
    const via = (e.submitter && e.submitter.dataset.via) || "messenger";
    const text = compose();
    if (via === "email") {
      const href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Appointment request – " + $("#f-name").value.trim()) + "&body=" + encodeURIComponent(text);
      window.location.href = href;
      fb.classList.add("ok");
      fb.textContent = "Your email app should open with the request already written. Just press send. If nothing opens, email " + EMAIL + " or call 0969 015 2020.";
      return;
    }
    let copied = false;
    try { await navigator.clipboard.writeText(text); copied = true; } catch (_) { /* clipboard unavailable */ }
    window.open(MESSENGER, "_blank", "noopener");
    fb.classList.add("ok");
    fb.textContent = copied
      ? "Your request is copied. Messenger is opening in a new tab, so paste it into the chat with Tooth & Co. and press send."
      : "Messenger is opening in a new tab. Please send the clinic your name, mobile number, preferred date and concern, or call 0969 015 2020.";
  });

  $("#year").textContent = new Date().getFullYear();
  document.documentElement.classList.add("js");
})();
