/* ==========================================================================
   AJO EVENTS, LAGOS
   Vanilla JavaScript. No dependencies, no build step.

   PLACEHOLDERS TO REPLACE BEFORE LAUNCH
   - WHATSAPP_NUMBER below, plus the wa.me / tel links in index.html
   - Everything else (prices, vendor names, people, venues) is fictional
     sample content for this design proposal.
   ========================================================================== */
(() => {
  "use strict";

  const WHATSAPP_NUMBER = "2348012345678";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const pad2 = (n) => String(n).padStart(2, "0");
  const naira = (n) => "₦" + Math.round(n).toLocaleString("en-NG");
  const roundK = (n) => Math.round(n / 1000) * 1000;
  const waLink = (text) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
  const parseDate = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); };
  const prettyDate = (iso) => parseDate(iso).toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
  const shortLabel = (text) => text.replace(/\s*\([^)]*\)\s*$/, "").trim();
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------- header */
  const header = $(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("is-stuck", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ------------------------------------------------- native dialog helpers */
  function openDialog(dialog) {
    if (!dialog || dialog.open) return;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }
  function closeDialog(dialog) {
    if (!dialog || !dialog.open) return;
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }
  // Light dismiss fallback for browsers without `closedby="any"` support.
  // The dialog box itself is transparent and only wraps a padded inner panel,
  // so a pointerdown + click landing on the dialog element means the backdrop.
  function addLightDismiss(dialog) {
    if (!dialog) return;
    if ("closedBy" in HTMLDialogElement.prototype) return;
    let downOnBackdrop = false;
    dialog.addEventListener("pointerdown", (e) => { downOnBackdrop = e.target === dialog; });
    dialog.addEventListener("click", (e) => {
      if (downOnBackdrop && e.target === dialog) closeDialog(dialog);
      downOnBackdrop = false;
    });
  }

  /* ------------------------------------------------------------ mobile menu */
  const menuDialog = $("#menu-dialog");
  const menuToggle = $("[data-open-menu]");
  if (menuDialog) {
    addLightDismiss(menuDialog);
    if (menuToggle) menuToggle.addEventListener("click", () => openDialog(menuDialog));
    const menuClose = $("[data-close-menu]", menuDialog);
    if (menuClose) menuClose.addEventListener("click", () => closeDialog(menuDialog));
    menuDialog.addEventListener("click", (e) => {
      if (e.target.closest('a[href^="#"]')) closeDialog(menuDialog);
    });
  }

  /* -------------------------------------------------------- reveal on scroll */
  const revealEls = $$(".reveal");
  if (revealEls.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-in"));
    } else {
      const io = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          obs.unobserve(entry.target);
        });
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
      revealEls.forEach((el) => io.observe(el));
    }
  }

  /* ----------------------------------------------------- services preview */
  const EVENT_LABEL = Object.fromEntries(
    Array.from(($("#pc-type") || { options: [] }).options).filter((o) => o.value).map((o) => [o.value, o.textContent.trim()])
  );
  const LOCATION_LABEL = Object.fromEntries(
    Array.from(($("#pc-location") || { options: [] }).options).filter((o) => o.value).map((o) => [o.value, o.textContent.trim()])
  );

  const FORM_LABEL = Object.fromEntries(
    Array.from(($("#pc-style") || { options: [] }).options).filter((o) => o.value).map((o) => [o.value, o.textContent.trim()])
  );

  const svcItems = $$(".svc");
  const previewImgs = $$(".preview-stack img");
  const previewTitle = $("#preview-title");
  const previewCount = $("#preview-count");

  function showSvc(index) {
    if (!previewImgs.length || index < 0 || index >= svcItems.length) return;
    svcItems.forEach((el, k) => el.classList.toggle("is-active", k === index));
    previewImgs.forEach((img, k) => img.classList.toggle("is-active", k === index));
    if (previewTitle) {
      previewTitle.textContent = previewImgs[index].dataset.title || svcItems[index].querySelector(".svc__title").textContent.trim();
    }
    if (previewCount) previewCount.textContent = `${pad2(index + 1)} / ${pad2(svcItems.length)}`;
  }
  svcItems.forEach((el, i) => {
    el.addEventListener("mouseenter", () => showSvc(i));
    el.addEventListener("focusin", () => showSvc(i));
  });
  if (svcItems.length) showSvc(0);

  // Service links prefill the Planner Check event type before jumping to it.
  $$("[data-svc-event]").forEach((link) => {
    link.addEventListener("click", () => {
      const sel = $("#pc-type");
      const value = link.dataset.svcEvent;
      if (!sel || !value) return;
      if (Array.from(sel.options).some((o) => o.value === value)) sel.value = value;
      if (planResult && !planResult.hidden) showPlannerForm(false);
    });
  });

  /* ---------------------------------------- group-chat rail auto-scroll + drag */
  const rail = $("#notes-rail");
  if (rail) {
    const firstSet = $(".notes__set", rail);
    if (firstSet) {
      // Clone twice so ultra-wide screens and reverse dragging always have cards ready.
      for (let i = 0; i < 2; i += 1) {
        const clone = firstSet.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        rail.appendChild(clone);
      }
    }

    const getLoopWidth = () => (firstSet ? firstSet.offsetWidth : 0);
    const wrapPos = (value, loopWidth) => {
      if (loopWidth <= 0) return value;
      let v = value;
      while (v >= loopWidth) v -= loopWidth;
      while (v < 0) v += loopWidth;
      return v;
    };

    let dragging = false, startX = 0, startLeft = 0, moved = 0, pointerId = null;
    let hovered = false, focused = false, touching = false, resumeTimer = null;
    let pos = 0, lastTs = 0;
    const SPEED_PX_PER_SEC = 34;

    const pauseForTouch = () => {
      touching = true;
      if (resumeTimer) window.clearTimeout(resumeTimer);
    };
    const scheduleTouchResume = () => {
      if (resumeTimer) window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        const loopWidth = getLoopWidth();
        pos = wrapPos(rail.scrollLeft, loopWidth);
        rail.scrollLeft = pos;
        touching = false;
        lastTs = 0;
      }, 1200);
    };

    rail.addEventListener("mouseenter", () => { hovered = true; });
    rail.addEventListener("mouseleave", () => {
      hovered = false;
      pos = wrapPos(rail.scrollLeft, getLoopWidth());
      lastTs = 0;
    });
    rail.addEventListener("focusin", () => { focused = true; });
    rail.addEventListener("focusout", () => {
      focused = false;
      pos = wrapPos(rail.scrollLeft, getLoopWidth());
      lastTs = 0;
    });
    rail.addEventListener("touchstart", pauseForTouch, { passive: true });
    rail.addEventListener("touchend", scheduleTouchResume, { passive: true });
    rail.addEventListener("touchcancel", scheduleTouchResume, { passive: true });

    rail.addEventListener("scroll", () => {
      if (!dragging && !touching && !hovered && !focused) return;
      const loopWidth = getLoopWidth();
      if (loopWidth <= 0) return;
      if (rail.scrollLeft >= loopWidth * 1.9) {
        rail.scrollLeft -= loopWidth;
      } else if (rail.scrollLeft <= 2 && touching) {
        rail.scrollLeft += loopWidth;
      }
      pos = wrapPos(rail.scrollLeft, loopWidth);
    }, { passive: true });

    rail.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      dragging = true; moved = 0; pointerId = e.pointerId;
      startX = e.clientX; startLeft = rail.scrollLeft;
      rail.classList.add("is-dragging");
      try { rail.setPointerCapture(pointerId); } catch (_) { /* noop */ }
    });
    rail.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      const loopWidth = getLoopWidth();
      let next = startLeft - dx;
      if (loopWidth > 0) {
        while (next >= loopWidth * 2) { next -= loopWidth; startLeft -= loopWidth; }
        while (next < 0) { next += loopWidth; startLeft += loopWidth; }
      }
      rail.scrollLeft = next;
      pos = wrapPos(next, loopWidth);
    });
    const stopDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      rail.classList.remove("is-dragging");
      pos = wrapPos(rail.scrollLeft, getLoopWidth());
      lastTs = 0;
      try { rail.releasePointerCapture(e.pointerId); } catch (_) { /* noop */ }
    };
    rail.addEventListener("pointerup", stopDrag);
    rail.addEventListener("pointercancel", stopDrag);
    // Swallow the click that ends a drag so nothing gets selected by accident.
    rail.addEventListener("click", (e) => {
      if (moved > 6) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    if (!reduceMotion && firstSet) {
      const tick = (ts) => {
        if (!dragging && !hovered && !focused && !touching && !document.hidden) {
          const loopWidth = getLoopWidth();
          if (loopWidth > 0) {
            if (lastTs) {
              const dt = Math.min(0.05, (ts - lastTs) / 1000);
              pos = wrapPos(pos + SPEED_PX_PER_SEC * dt, loopWidth);
              rail.scrollLeft = pos;
            }
            lastTs = ts;
          }
        } else {
          lastTs = 0;
        }
        window.requestAnimationFrame(tick);
      };
      window.requestAnimationFrame(tick);
    }
  }

  /* ------------------------------------------------------------ work filter */
  const chips = $$(".chip[data-filter]");
  const eventCards = $$("#work-grid .event");
  const workCount = $("#work-count");
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const filter = chip.dataset.filter;
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      let shown = 0;
      eventCards.forEach((card) => {
        const show = filter === "all" || card.dataset.cat === filter;
        card.hidden = !show;
        if (show) shown += 1;
      });
      if (workCount) {
        workCount.textContent = filter === "all"
          ? `Showing all ${shown} events`
          : `Showing ${shown} of ${eventCards.length} events`;
      }
    });
  });

  /* ------------------------------------------------------------------- FAQ */
  // <details name="faq"> already behaves as an accordion where supported.
  // This keeps the same behaviour in browsers that ignore the name attribute.
  const faqItems = $$(".faq__item");
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      faqItems.forEach((other) => { if (other !== item && other.open) other.open = false; });
    });
  });

  /* ------------------------------------------------------------- form utils */
  function setError(input, message) {
    if (!input) return;
    const err = document.getElementById(`${input.id}-err`);
    if (message) {
      input.setAttribute("aria-invalid", "true");
      if (err) err.textContent = message;
    } else {
      input.removeAttribute("aria-invalid");
      if (err) err.textContent = "";
    }
  }

  // Dates can never be in the past (the picker respects `min`).
  ["#pc-date", "#bf-date"].forEach((sel) => {
    const el = $(sel);
    if (el) el.min = todayISO();
  });

  /* ============================================================ PLANNER CHECK
     Realistic 2026 Lagos planning numbers for the prototype.
     Per-guest catering, venue + décor, photo/film/music and a package fee.
     ========================================================================= */
  const EVENT_CONFIG = {
    trad:       { package: "owambe", perGuest: 18000, venue: 650000,  decor: 750000, media: 450000, music: 400000 },
    white:      { package: "owambe", perGuest: 24000, venue: 900000,  decor: 900000, media: 650000, music: 450000 },
    engage:     { perGuest: 14000, venue: 350000,  decor: 450000, media: 300000, music: 250000 },
    corporate:  { package: "grand",  perGuest: 28000, venue: 1200000, decor: 800000, media: 700000, music: 650000 },
    conference: { package: "grand",  perGuest: 16000, venue: 900000,  decor: 450000, media: 550000, music: 300000 },
    launch:     { perGuest: 19000, venue: 700000,  decor: 650000, media: 600000, music: 400000 },
    birthday:   { perGuest: 17000, venue: 450000,  decor: 450000, media: 350000, music: 350000 },
    dinner:     { package: "intimate", perGuest: 32000, venue: 180000, decor: 250000, media: 250000, music: 180000 },
    naming:     { perGuest: 12000, venue: 300000,  decor: 350000, media: 200000, music: 200000 },
    culture:    { package: "grand",  perGuest: 13000, venue: 600000,  decor: 700000, media: 500000, music: 600000 }
  };

  const PACKAGES = {
    intimate: { label: "Intimate", fee: 450000, leadWeeks: 8, team: "A two-person Ajo team" },
    owambe:   { label: "The Owambe", fee: 1800000, leadWeeks: 16, team: "A four-person Ajo team led by Temi" },
    grand:    { label: "Grand & Corporate", fee: 3500000, leadWeeks: 20, team: "A six-person production team with a senior producer" }
  };

  const PLAN_COPY = {
    intimate: "a clear design idea and a tight guest list, so the budget goes where your people will actually notice it.",
    owambe: "full vendor management, two rehearsals and a 40-page run sheet, so your family can relax and enjoy the party.",
    grand: "a production desk covering stage, AV, guest logistics and VIP handling, with a senior producer on site from build to load-out."
  };

  const LOCATIONS = {
    mainland: { short: "Lagos Mainland", mult: 0.92 },
    island:   { short: "Lagos Island & Lekki", mult: 1.15 },
    ogun:     { short: "Ogun State", mult: 0.86 },
    ibadan:   { short: "Ibadan", mult: 0.83 },
    abuja:    { short: "Abuja", mult: 1.08 },
    ph:       { short: "Port Harcourt", mult: 0.95 },
    diaspora: { short: "Outside Nigeria", mult: 1.45 },
    unsure:   { short: "Location TBC", mult: 1.0 }
  };

  const STYLES = {
    simple:   { label: "Simple and sincere", mult: 0.86 },
    balanced: { label: "Balanced and polished", mult: 1.0 },
    grand:    { label: "Grand, with no apologies", mult: 1.3 }
  };

  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const SEASON_LOADING = { 9: 0.04, 10: 0.08, 11: 0.15 }; // Oct, Nov, Dec (0-based)
  const VAT_RATE = 0.075;

  function resolvePackage(type, guests) {
    const fixed = EVENT_CONFIG[type].package;
    if (fixed) return fixed;
    if (type === "dinner") return "intimate";
    if (type === "engage" || type === "birthday") return guests <= 80 ? "intimate" : "owambe";
    if (type === "naming") return guests <= 100 ? "intimate" : "owambe";
    if (type === "launch") return guests < 100 ? "owambe" : "grand";
    return "owambe";
  }

  function estimate({ type, guests, date, location, style }) {
    const cfg = EVENT_CONFIG[type];
    const loc = LOCATIONS[location] || LOCATIONS.unsure;
    const sty = STYLES[style] || STYLES.balanced;
    const pkgKey = resolvePackage(type, guests);
    const pkg = PACKAGES[pkgKey];
    const factor = loc.mult * sty.mult;

    const catering = roundK(cfg.perGuest * guests * factor);
    const venueDecor = roundK((cfg.venue + cfg.decor) * factor);
    const media = roundK((cfg.media + cfg.music) * factor);
    const feeMult = ((pkgKey === "owambe" && guests > 350) || (pkgKey === "grand" && guests > 500)) ? 1.25 : 1;
    const fee = roundK(pkg.fee * feeMult);

    const subtotal = catering + venueDecor + media + fee;
    const d = parseDate(date);
    const loadingRate = SEASON_LOADING[d.getMonth()] || 0;
    const loading = roundK(subtotal * loadingRate);
    const vat = roundK((subtotal + loading) * VAT_RATE);
    const total = subtotal + loading + vat;
    const deposit = roundK(fee * 0.5);
    const monthName = MONTHS[d.getMonth()];

    const lines = [
      [`Catering, drinks & small chops (${guests.toLocaleString("en-NG")} guests)`, catering, false],
      ["Venue, décor & styling", venueDecor, false],
      ["Photo, film, music & MC", media, false],
      [`Ajo planning fee (${pkg.label} package)`, fee, true]
    ];
    if (loading > 0) lines.push([`${monthName} peak-season loading (${Math.round(loadingRate * 100)}%)`, loading, false]);
    lines.push(["VAT (7.5%)", vat, false]);

    let note = `All-in estimate for ${prettyDate(date)}, ±10%. Reserve with ${naira(deposit)} (50% of the planning fee); vendors are paid from your event float 72 hours before the day.`;
    if (location === "diaspora") note += " Includes a travel loading for destination events.";
    if (location === "unsure") note += " Based on Lagos rates until you pick a venue.";

    return { type, guests, date, location, style, pkgKey, pkgLabel: pkg.label, monthName, subtotal, loading, vat, total, deposit, lines, note };
  }

  function buildPlanText(est) {
    const pkg = PACKAGES[est.pkgKey];
    const d = parseDate(est.date);
    const now = new Date(); now.setHours(0, 0, 0, 0);
    const daysAway = Math.max(0, Math.round((d - now) / 86400000));
    const weeksAway = Math.max(1, Math.round(daysAway / 7));
    const runway = daysAway < 14 ? `${daysAway} day${daysAway === 1 ? "" : "s"}` : `${weeksAway} week${weeksAway === 1 ? "" : "s"}`;

    let timing;
    if (daysAway < pkg.leadWeeks * 7) {
      const hurry = daysAway < 4 ? "24 hours" : "48 hours";
      timing = `You're ${runway} out, so we'd fast-track: deposit within ${hurry} and final guest numbers within five working days.`;
    } else {
      const startBy = new Date(d.getTime() - pkg.leadWeeks * 7 * 86400000);
      const startStr = startBy.toLocaleDateString("en-NG", { day: "numeric", month: "long" });
      timing = `You're ${runway} out, which is comfortably on time. Our usual start date for a party this size is ${startStr}.`;
    }
    return `${pkg.team} on the ground, ${PLAN_COPY[est.pkgKey]} Reserve with ${naira(est.deposit)} (50% of the planning fee) and settle the balance 14 days before. ${timing}`;
  }

  function estimateMessage(est) {
    return [
      "Hello Ajo Events, I used the Planner Check on your website.",
      `Event: ${shortLabel(EVENT_LABEL[est.type] || est.type)}`,
      `Guests: ${est.guests}`,
      `Date: ${prettyDate(est.date)}`,
      `Location: ${LOCATION_LABEL[est.location] || est.location}`,
      `Style: ${(STYLES[est.style] || STYLES.balanced).label}`,
      `Estimate: ${naira(est.total)} (${est.pkgLabel} package, ±10%)`,
      "Can we talk about my event?"
    ].join("\n");
  }

  const planForm = $("#plan-form");
  const planResult = $("#plan-result");
  const planResultSub = $("#plan-result-sub");
  const planTotal = $("#plan-total");
  const planPackage = $("#plan-package");
  const planLines = $("#plan-lines");
  const planNote = $("#plan-note");
  const planPlanText = $("#plan-plan-text");
  const planWa = $("#plan-wa");
  const planBook = $("#plan-book");
  const planEdit = $("#plan-edit");
  const pcType = $("#pc-type");
  const pcGuests = $("#pc-guests");
  const pcDate = $("#pc-date");
  const pcLocation = $("#pc-location");
  const pcStyle = $("#pc-style");
  let lastEstimate = null;

  function renderEstimate(est) {
    lastEstimate = est;
    planResultSub.textContent = `${shortLabel(EVENT_LABEL[est.type])} · ${est.guests.toLocaleString("en-NG")} guests · ${prettyDate(est.date)} · ${LOCATIONS[est.location].short}`;
    planTotal.textContent = naira(est.total);
    planPackage.textContent = est.pkgLabel;
    planLines.replaceChildren(...est.lines.map(([label, amount, isFee]) => {
      const li = document.createElement("li");
      if (isFee) li.className = "is-fee";
      const name = document.createElement("span");
      name.textContent = label;
      const value = document.createElement("span");
      value.textContent = naira(amount);
      li.append(name, value);
      return li;
    }));
    planNote.textContent = est.note;
    planPlanText.textContent = buildPlanText(est);
    planWa.href = waLink(estimateMessage(est));
  }

  function showPlannerResult(est) {
    renderEstimate(est);
    planForm.hidden = true;
    planResult.hidden = false;
    planResult.focus({ preventScroll: true });
    planResult.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  }

  function showPlannerForm(shouldFocus = true) {
    planResult.hidden = true;
    planForm.hidden = false;
    if (shouldFocus) {
      planForm.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      (pcGuests && !pcType.value ? pcType : pcGuests || pcType).focus({ preventScroll: true });
    }
  }

  if (planForm && planResult) {
    planForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const errors = [];
      setError(pcType, ""); setError(pcGuests, ""); setError(pcDate, ""); setError(pcLocation, "");

      if (!pcType.value || !EVENT_CONFIG[pcType.value]) {
        errors.push([pcType, "Pick the event type that fits best."]);
      }
      const guestsRaw = pcGuests.value.trim();
      const guests = Number(guestsRaw);
      if (!guestsRaw || !Number.isInteger(guests) || guests < 2 || guests > 5000) {
        errors.push([pcGuests, "Enter a guest count between 2 and 5,000."]);
      }
      if (!pcDate.value) {
        errors.push([pcDate, "Pick your event date so we can check the season."]);
      } else if (pcDate.value < todayISO()) {
        errors.push([pcDate, "Pick a date from today onwards."]);
      }
      if (!pcLocation.value || !LOCATIONS[pcLocation.value]) {
        errors.push([pcLocation, "Tell us where the event is happening."]);
      }

      if (errors.length) {
        errors.forEach(([input, message]) => setError(input, message));
        errors[0][0].focus();
        return;
      }

      const est = estimate({
        type: pcType.value,
        guests,
        date: pcDate.value,
        location: pcLocation.value,
        style: pcStyle.value || "balanced"
      });
      showPlannerResult(est);
    });

    // Clear a field's error as soon as the person fixes it.
    [pcType, pcGuests, pcDate, pcLocation].forEach((input) => {
      input.addEventListener("input", () => { if (input.getAttribute("aria-invalid") === "true") setError(input, ""); });
      input.addEventListener("change", () => { if (input.getAttribute("aria-invalid") === "true") setError(input, ""); });
    });

    if (planEdit) {
      planEdit.addEventListener("click", () => showPlannerForm(true));
    }
    if (planBook) {
      planBook.addEventListener("click", () => {
        if (!lastEstimate) { showPlannerForm(true); return; }
        const styleLabel = (STYLES[lastEstimate.style] || STYLES.balanced).label;
        openBooking({
          type: lastEstimate.type,
          guests: lastEstimate.guests,
          date: lastEstimate.date,
          location: lastEstimate.location,
          notes: `Style: ${styleLabel}. Planner Check estimate: ${naira(lastEstimate.total)} (${lastEstimate.pkgLabel} package, ±10%).`
        });
      });
    }
  }

  /* ========================================================= BOOKING DIALOG */
  const bookDialog = $("#book-dialog");
  const bookPanel = $("#book-panel");
  const bookForm = $("#book-form");
  const bookIntro = $("#book-intro");
  const bookSuccess = $("#book-success");
  const bookBrief = $("#book-brief");
  const bookWa = $("#book-wa");
  const bookEdit = $("#book-edit");

  const bookFields = {
    name: $("#bf-name"),
    phone: $("#bf-phone"),
    email: $("#bf-email"),
    type: $("#bf-type"),
    date: $("#bf-date"),
    guests: $("#bf-guests"),
    location: $("#bf-location"),
    budget: $("#bf-budget"),
    details: $("#bf-details")
  };

  function showBookForm() {
    if (!bookForm || !bookSuccess) return;
    bookForm.hidden = false;
    if (bookIntro) bookIntro.hidden = false;
    bookSuccess.hidden = true;
  }

  function resetBookErrors() {
    Object.values(bookFields).forEach((field) => setError(field, ""));
  }

  function applyBookPrefill(prefill) {
    if (!prefill) return;
    if (prefill.type && bookFields.type.querySelector(`option[value="${prefill.type}"]`)) bookFields.type.value = prefill.type;
    if (prefill.guests) bookFields.guests.value = String(prefill.guests);
    if (prefill.date) bookFields.date.value = prefill.date;
    if (prefill.location && LOCATIONS[prefill.location]) bookFields.location.value = prefill.location;
    if (prefill.notes) {
      const details = bookFields.details;
      if (!details.value.trim() || details.dataset.auto === "1") {
        details.value = prefill.notes;
        details.dataset.auto = "1";
      }
    }
  }

  function openBooking(prefill) {
    if (!bookDialog) return;
    if (menuDialog && menuDialog.open) closeDialog(menuDialog);
    resetBookErrors();
    showBookForm();
    // A note auto-filled from an earlier action (package or Planner Check) is
    // cleared when the dialog is opened fresh from a generic button.
    if (!prefill && bookFields.details.dataset.auto === "1") {
      bookFields.details.value = "";
      delete bookFields.details.dataset.auto;
    }
    applyBookPrefill(prefill);
    openDialog(bookDialog);
    if (bookPanel) bookPanel.scrollTop = 0;
    const firstEmpty = [bookFields.name, bookFields.phone, bookFields.type, bookFields.date, bookFields.guests, bookFields.location]
      .find((field) => !field.value);
    window.requestAnimationFrame(() => {
      (firstEmpty || bookFields.name).focus({ preventScroll: true });
    });
  }

  if (bookDialog) {
    addLightDismiss(bookDialog);
    $$("[data-close-book]").forEach((btn) => btn.addEventListener("click", () => closeDialog(bookDialog)));

    if (bookFields.details) {
      bookFields.details.addEventListener("input", () => { delete bookFields.details.dataset.auto; });
    }

    // Inline error clearing.
    Object.values(bookFields).forEach((field) => {
      if (!field) return;
      const clear = () => { if (field.getAttribute("aria-invalid") === "true") setError(field, ""); };
      field.addEventListener("input", clear);
      field.addEventListener("change", clear);
    });

    const validateBooking = () => {
      const errors = [];
      const name = bookFields.name.value.trim();
      if (name.length < 2) errors.push([bookFields.name, "Please tell us your name."]);

      const rawPhone = bookFields.phone.value.trim();
      const digits = rawPhone.replace(/[^\d+]/g, "");
      const plainDigits = digits.replace(/\D/g, "");
      if (!rawPhone) errors.push([bookFields.phone, "We need a WhatsApp number to reply."]);
      else if (!/^\+?\d{10,15}$/.test(digits) || plainDigits.length < 10) {
        errors.push([bookFields.phone, "Enter a valid number, e.g. 0801 234 5678 or +234 801 234 5678."]);
      }

      const email = bookFields.email.value.trim();
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        errors.push([bookFields.email, "That email doesn't look right. You can also leave it blank."]);
      }

      if (!bookFields.type.value || !EVENT_CONFIG[bookFields.type.value]) {
        errors.push([bookFields.type, "Pick the closest event type."]);
      }

      if (!bookFields.date.value) errors.push([bookFields.date, "Pick your event date."]);
      else if (bookFields.date.value < todayISO()) errors.push([bookFields.date, "Pick a date from today onwards."]);

      const guestsRaw = bookFields.guests.value.trim();
      const guests = Number(guestsRaw);
      if (!guestsRaw || !Number.isInteger(guests) || guests < 2 || guests > 5000) {
        errors.push([bookFields.guests, "Enter a guest count between 2 and 5,000."]);
      }

      if (!bookFields.location.value || !LOCATIONS[bookFields.location.value]) {
        errors.push([bookFields.location, "Tell us where the event is happening."]);
      }

      return errors;
    };

    if (bookForm) {
      bookForm.addEventListener("submit", (e) => {
        e.preventDefault();
        resetBookErrors();
        const errors = validateBooking();
        if (errors.length) {
          errors.forEach(([field, message]) => setError(field, message));
          errors[0][0].focus();
          return;
        }

        const data = {
          name: bookFields.name.value.trim().replace(/\s+/g, " "),
          phone: bookFields.phone.value.trim(),
          email: bookFields.email.value.trim(),
          type: bookFields.type.value,
          date: bookFields.date.value,
          guests: Number(bookFields.guests.value),
          location: bookFields.location.value,
          budget: bookFields.budget.value,
          details: bookFields.details.value.trim()
        };
        const eventName = shortLabel(EVENT_LABEL[data.type] || data.type);

        const rows = [
          ["Name", data.name],
          ["WhatsApp", data.phone],
          ["Event", eventName],
          ["Date", prettyDate(data.date)],
          ["Guests", `About ${data.guests.toLocaleString("en-NG")}`],
          ["Location", LOCATION_LABEL[data.location] || data.location],
          ["Budget", data.budget || "Not sure yet"]
        ];
        if (data.email) rows.push(["Email", data.email]);
        if (data.details) rows.push(["Notes", data.details]);

        bookBrief.replaceChildren(...rows.map(([label, value]) => {
          const li = document.createElement("li");
          const key = document.createElement("span");
          key.textContent = label;
          const val = document.createElement("span");
          val.textContent = value;
          li.append(key, val);
          return li;
        }));

        const message = [
          "Hello Ajo Events, I'd like to plan an event.",
          "",
          `Name: ${data.name}`,
          `WhatsApp: ${data.phone}`,
          `Event: ${eventName}`,
          `Date: ${prettyDate(data.date)}`,
          `Guests: About ${data.guests}`,
          `Location: ${LOCATION_LABEL[data.location] || data.location}`,
          `Budget: ${data.budget || "Not sure yet"}`,
          `Email: ${data.email || "Not provided"}`,
          `Notes: ${data.details || "None yet"}`
        ].join("\n");
        bookWa.href = waLink(message);

        bookForm.hidden = true;
        if (bookIntro) bookIntro.hidden = true;
        bookSuccess.hidden = false;
        if (bookPanel) bookPanel.scrollTop = 0;
        const title = $("#book-success-title");
        bookSuccess.focus({ preventScroll: true });
        if (title) title.focus({ preventScroll: true });
      });
    }

    if (bookEdit) {
      bookEdit.addEventListener("click", () => {
        showBookForm();
        if (bookPanel) bookPanel.scrollTop = 0;
        bookFields.name.focus({ preventScroll: true });
      });
    }
  }

  /* --------------------------------------------------- "open booking" CTAs */
  const PLATE_NOTES = {
    intimate: "I'm interested in the Intimate package (from ₦450,000).",
    owambe: "I'm interested in The Owambe package (from ₦1,800,000).",
    grand: "I'm interested in the Grand & Corporate package (from ₦3,500,000)."
  };

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-open-book]");
    if (!trigger) return;
    e.preventDefault();
    const prefill = trigger.dataset.plate && PLATE_NOTES[trigger.dataset.plate]
      ? { notes: PLATE_NOTES[trigger.dataset.plate] }
      : null;
    openBooking(prefill);
  });
})();
