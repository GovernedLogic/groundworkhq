"use strict";

/* Groundwork post-gate showcase. Layout draft 1212.
   This file never reads, changes or replaces the gate in app.js. It waits for app.js to set
   body data-state to "presenting" after a correct code, then shows the showcase in place of
   the full-screen player. The DreamHome film stays one click away. */
(() => {
  const root = document.documentElement;
  const body = document.body;
  const showcase = document.getElementById("showcase");
  if (!showcase) return;

  const params = new URLSearchParams(location.search);
  if (params.get("accent") === "gold") root.dataset.accent = "gold";

  const film = document.getElementById("film");
  const primaryAction = document.getElementById("primary-action");
  const filmReturn = document.getElementById("gw-film-return");
  const menuToggle = document.getElementById("gw-menu-toggle");
  const drawer = document.getElementById("gw-drawer");
  const header = document.getElementById("gw-header");
  const hero = showcase.querySelector(".hero__reel");

  /* Find-and-replace slots. A slot film is attached only when its wrapper carries
     data-slot-ready="true", so an empty slot never requests a missing MP4.
     Until then the SVG poster stays and the slot controls stay hidden. */
  function attachSlot(wrapper) {
    if (!wrapper || wrapper.dataset.slotReady !== "true" || !wrapper.dataset.slotSrc) return false;
    const video = wrapper.querySelector("video");
    if (!video) return false;
    if (!video.querySelector("source")) {
      const source = document.createElement("source");
      source.src = wrapper.dataset.slotSrc;
      source.type = "video/mp4";
      video.appendChild(source);
    }
    return true;
  }
  const heroWrapper = showcase.querySelector('[data-slot="slot-01-hero"]');
  const heroReady = attachSlot(heroWrapper);
  const cards = Array.from(showcase.querySelectorAll(".film-card"));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const blockedKeys = new Set([" ", "k", "m", "f", "arrowleft", "arrowright"]);
  let opened = false;

  function view() { return body.dataset.view || ""; }

  let heroUserPaused = false;
  const heroMotion = document.getElementById("gw-hero-motion");
  function startHero() {
    if (!hero || reduceMotion || saveData || heroUserPaused) return;
    hero.preload = "auto";
    hero.muted = true;
    hero.play().catch(() => {});
  }

  function stopMedia() {
    if (hero) hero.pause();
    cards.forEach(card => card.querySelector("video").pause());
  }

  function openShowcase() {
    if (opened) return;
    opened = true;
    if (film) film.pause();
    body.dataset.view = "showcase";
    showcase.hidden = false;
    cards.forEach(card => { card.querySelector("video").preload = "metadata"; });
    window.scrollTo(0, 0);
    startHero();
    showcase.focus({ preventScroll: true });
  }

  /* Hold the film while the showcase is the active view. */
  if (film) film.addEventListener("play", () => { if (view() === "showcase") film.pause(); });

  new MutationObserver(() => {
    if (body.dataset.state === "presenting") openShowcase();
  }).observe(body, { attributes: true, attributeFilter: ["data-state"] });

  function syncHeroMotion() {
    if (!heroMotion || !hero) return;
    const paused = hero.paused;
    heroMotion.setAttribute("aria-pressed", String(paused));
    heroMotion.querySelector(".hero__motion-label").textContent = paused ? "Play background reel" : "Pause background reel";
  }
  if (heroMotion && hero && heroReady) {
    heroMotion.hidden = false;
    heroMotion.addEventListener("click", () => {
      if (hero.paused) {
        heroUserPaused = false;
        hero.muted = true;
        hero.play().catch(() => {});
      } else {
        heroUserPaused = true;
        hero.pause();
      }
      syncHeroMotion();
    });
    hero.addEventListener("play", syncHeroMotion);
    hero.addEventListener("pause", syncHeroMotion);
    if (reduceMotion || saveData) heroUserPaused = true;
    syncHeroMotion();
  }

  /* DreamHome film, opened from the showcase and closed back to it. */
  function openFilm() {
    closeDrawer();
    stopMedia();
    body.dataset.view = "film";
    const presentation = document.getElementById("presentation");
    if (presentation) presentation.hidden = false;
    filmReturn.hidden = false;
    window.scrollTo(0, 0);
    if (primaryAction) primaryAction.click();
    filmReturn.focus({ preventScroll: true });
  }
  function closeFilm() {
    if (film) film.pause();
    body.dataset.view = "showcase";
    filmReturn.hidden = true;
    startHero();
    const visible = el => Boolean(el) && (el.offsetParent !== null || el.getClientRects().length > 0) && el.getBoundingClientRect().width > 0;
    const opener = Array.from(showcase.querySelectorAll("[data-open-presentation]")).find(visible);
    const target = opener || (visible(menuToggle) ? menuToggle : showcase);
    target.focus({ preventScroll: true });
  }
  showcase.querySelectorAll("[data-open-presentation]").forEach(btn => btn.addEventListener("click", openFilm));
  filmReturn.addEventListener("click", closeFilm);

  /* Film cards play on click with native controls. One plays at a time. Missing files keep the poster. */
  cards.forEach(card => {
    const ready = attachSlot(card);
    if (!ready) card.classList.add("is-missing");
    const video = card.querySelector("video");
    const play = card.querySelector(".film-card__play");
    const source = video.querySelector("source");
    const markMissing = () => card.classList.add("is-missing");
    if (source) source.addEventListener("error", markMissing);
    video.addEventListener("error", markMissing);
    play.addEventListener("click", () => {
      cards.forEach(other => { if (other !== card) other.querySelector("video").pause(); });
      video.controls = true;
      card.classList.add("is-playing");
      video.play().catch(() => { card.classList.remove("is-playing"); });
    });
    video.addEventListener("play", () => card.classList.add("is-playing"));
  });

  /* Mobile drawer */
  function openDrawer() {
    const bottom = header.getBoundingClientRect().bottom;
    drawer.style.setProperty("--drawer-top", Math.max(0, Math.round(bottom)) + "px");
    drawer.hidden = false;
    menuToggle.setAttribute("aria-expanded", "true");
    body.style.overflow = "hidden";
  }
  function closeDrawer() {
    if (drawer.hidden) return;
    drawer.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
    body.style.overflow = "";
  }
  menuToggle.addEventListener("click", () => (drawer.hidden ? openDrawer() : closeDrawer()));
  drawer.querySelectorAll("a").forEach(link => link.addEventListener("click", closeDrawer));
  matchMedia("(min-width: 1081px)").addEventListener("change", event => { if (event.matches) closeDrawer(); });

  /* Keys. app.js listens on document for film shortcuts, so they are held at window level here
     while the showcase is open. Escape closes the drawer or the film. */
  window.addEventListener("keydown", event => {
    const mode = view();
    if (event.key === "Escape") {
      if (!drawer.hidden) { closeDrawer(); menuToggle.focus(); }
      else if (mode === "film") closeFilm();
      return;
    }
    if (mode === "showcase" && blockedKeys.has(event.key.toLowerCase())) {
      const onTab = event.target instanceof Element && event.target.closest(".dash-tab");
      const arrow = event.key === "ArrowLeft" || event.key === "ArrowRight";
      if (!(onTab && arrow)) event.stopPropagation();
    }
  }, true);

  /* Dashboard tabs */
  const tabs = Array.from(showcase.querySelectorAll(".dash-tab"));
  function select(tab, focus) {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => {
      select(tab, false);
      if (matchMedia("(max-width: 1080px)").matches) {
        const panel = document.getElementById(tab.getAttribute("aria-controls"));
        panel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }
    });
    tab.addEventListener("keydown", event => {
      const k = event.key;
      let next = -1;
      if (k === "ArrowDown" || k === "ArrowRight") next = (i + 1) % tabs.length;
      else if (k === "ArrowUp" || k === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
      else if (k === "Home") next = 0;
      else if (k === "End") next = tabs.length - 1;
      if (next < 0) return;
      event.preventDefault();
      select(tabs[next], true);
    });
  });

  /* Current section marked with an underline in the menus.
     Films sits inside the Home hero, so the section is chosen by scroll position:
     the last section whose top has passed a line just under the sticky header. */
  const links = Array.from(showcase.querySelectorAll(".site-nav a, .drawer__nav a"));
  const sections = ["gw-home", "gw-films", "gw-dashboard"].map(id => document.getElementById(id)).filter(Boolean);
  function updateCurrent() {
    if (view() !== "showcase") return;
    const line = header.getBoundingClientRect().bottom + 28;
    let current = sections[0];
    sections.forEach(s => { if (s.getBoundingClientRect().top <= line) current = s; });
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom && window.scrollY > 0) current = sections[sections.length - 1];
    links.forEach(a => {
      if (current && a.getAttribute("href") === "#" + current.id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }
  let ticking = false;
  function queueCurrent() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; updateCurrent(); });
  }
  window.addEventListener("scroll", queueCurrent, { passive: true });
  window.addEventListener("resize", queueCurrent);
  window.addEventListener("hashchange", () => setTimeout(updateCurrent, 50));
  showcase.addEventListener("click", event => { if (event.target.closest("a[href^='#']")) setTimeout(updateCurrent, 60); });
  new MutationObserver(queueCurrent).observe(body, { attributes: true, attributeFilter: ["data-view"] });
  updateCurrent();
})();
