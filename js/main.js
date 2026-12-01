/* Griha Pravesh invitation: rendering, illustrations and motion.
   Event details live in js/content.js. */
(() => {
  const C = window.INVITATION;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gsap = window.gsap;
  const animate = !reduceMotion && !!gsap; // no GSAP (offline CDN) → still version
  if (animate) document.documentElement.classList.add("motion-ok");

  /* ================= Content ================= */
  const start = new Date(C.start);
  const end = new Date(C.end);
  const part = (opts) => new Intl.DateTimeFormat("en-GB", { timeZone: C.timeZone, ...opts }).format(start);
  const clock = (d) =>
    new Intl.DateTimeFormat("en-US", { timeZone: C.timeZone, hour: "numeric", minute: "2-digit", hour12: true }).format(d);

  const derived = {
    weekday: part({ weekday: "long" }),
    day: part({ day: "numeric" }),
    month: part({ month: "long" }),
    year: part({ year: "numeric" }),
    timeRange: `${clock(start)} – ${clock(end)}`,
  };

  $$("[data-content]").forEach((el) => { el.textContent = C[el.dataset.content] ?? ""; });
  $("#date-weekday").textContent = derived.weekday;
  $("#date-day").textContent = derived.day;
  $("#date-month").innerHTML = "";
  $("#date-month").append(derived.month, document.createElement("br"), derived.year);
  $("#time-range").textContent = derived.timeRange;
  const venue = $("#venue");
  C.venueLines.forEach((line, i) => {
    if (i) venue.append(document.createElement("br"));
    venue.append(line);
  });
  $("#map-link").href = C.mapUrl;
  $("#countdown-to").textContent = `${derived.day} ${derived.month} · ${clock(start)} IST`;
  $("#timer-done").textContent = C.countdownDoneMessage;

  /* ================= Illustrations ================= */
  const NS = "http://www.w3.org/2000/svg";
  const svg = (viewBox, inner, attrs = "") =>
    `<svg xmlns="${NS}" viewBox="${viewBox}" ${attrs} aria-hidden="true" focusable="false">${inner}</svg>`;

  // A pointed petal from radius r1 to r2, pointing up, then rotated.
  const petal = (r1, r2, w, deg, fill, stroke = "none", sw = 0) => {
    const m = (r1 + r2) / 2;
    return `<path transform="rotate(${deg})" d="M0 ${-r1}Q${w} ${-m} 0 ${-r2}Q${-w} ${-m} 0 ${-r1}Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  };
  const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn((360 / n) * i, i)).join("");
  const dotAt = (deg, r, size, fill) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `<circle cx="${(Math.cos(a) * r).toFixed(2)}" cy="${(Math.sin(a) * r).toFixed(2)}" r="${size}" fill="${fill}"/>`;
  };

  function rangoli(mono) {
    if (mono) {
      const s = "#A8803E";
      return svg(
        "-100 -100 200 200",
        `<g fill="none" stroke="${s}" stroke-width="1">` +
          ring(16, (d) => petal(62, 92, 10, d, "none", s, 1)) +
          `<circle r="58"/><circle r="54" stroke-dasharray="1 5"/>` +
          ring(12, (d) => petal(28, 52, 11, d + 15, "none", s, 1)) +
          ring(8, (d) => petal(8, 24, 7, d, "none", s, 1)) +
          `<circle r="5"/></g><g fill="${s}">` +
          ring(32, (d) => dotAt(d + 5.6, 97, 1.4, s)) +
          ring(12, (d) => dotAt(d, 42, 1.6, s)) +
          `</g>`
      );
    }
    const red = "#B23A26", yellow = "#E8B33A", orange = "#E0901F", green = "#5B7A3E", white = "#FFF8EC", rose = "#C9566B";
    return svg(
      "-100 -100 200 200",
      ring(36, (d, i) => dotAt(d, 94, 3.2, i % 2 ? white : red)) +
        ring(16, (d, i) => petal(58, 88, 11, d, i % 2 ? orange : rose, white, 1)) +
        `<circle r="57" fill="${yellow}"/><circle r="50" fill="${red}"/>` +
        ring(12, (d) => petal(22, 48, 11, d + 15, orange, yellow, 1)) +
        ring(12, (d) => dotAt(d, 40, 2.4, white)) +
        ring(8, (d) => petal(6, 22, 7, d, white)) +
        `<circle r="7" fill="${green}"/><circle r="3" fill="${yellow}"/>`,
      'preserveAspectRatio="none"'
    );
  }

  const marigold = (x, y, r = 6.2) =>
    `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#E0901F"/>` +
    ring(8, (d) => dotAt(d, r * 0.55, r * 0.42, "#F2B23A")) +
    `<circle r="${r * 0.3}" fill="#C4620F"/></g>`;

  const mangoLeaf = (x, y, deg) =>
    `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="M0 0C6 6 6 17 0 25C-6 17-6 6 0 0Z" fill="#56703C"/>` +
    `<path d="M0 2V22" stroke="#8FA866" stroke-width=".7"/></g>`;

  function toran() {
    const W = 300;
    const cordY = (x) => { const t = x / W; return 8 + 56 * t * (1 - t); };
    let strands = "", leaves = "", flowers = "";
    for (let i = 0; i < 15; i++) {
      const x = 10 + i * 20;
      const y = cordY(x);
      const len = i === 1 || i === 13 ? 5 : i === 7 ? 3 : 0;
      for (let k = 1; k <= len; k++) strands += marigold(x, y + 4 + k * 11, 5);
      if (len) strands += `<path d="M${x} ${y}V${y + 4 + len * 11}" stroke="#7A4A2C" stroke-width=".8"/>`;
      if (i % 2 === 0) leaves += mangoLeaf(x, y, i % 4 === 0 ? -6 : 6);
      else flowers += marigold(x, y + 3);
    }
    return svg(
      "0 0 300 86",
      strands + `<path d="M0 8Q150 64 300 8" fill="none" stroke="#7A4A2C" stroke-width="1.4"/>` + leaves + flowers
    );
  }

  function strand(n) {
    let s = `<path d="M7 0V${n * 12 + 4}" stroke="#7A4A2C" stroke-width=".8"/>`;
    for (let k = 0; k < n; k++) s += marigold(7, 8 + k * 12, 5.4);
    s += mangoLeaf(7, n * 12 + 4, 0);
    return svg(`0 0 14 ${n * 12 + 30}`, s);
  }

  const diya = () =>
    svg(
      "0 0 40 40",
      `<ellipse class="flame" cx="20" cy="12" rx="5" ry="11" fill="url(#g-flame)"/>` +
        `<path d="M20 7c2 3 2 7 0 10-2-3-2-7 0-10Z" fill="#FFF6D8"/>` +
        `<path d="M3 22h34c-2 9-9 13-17 13S5 31 3 22Z" fill="#9A5A2A"/>` +
        `<path d="M3 22h34" stroke="#E2C27E" stroke-width="1.4"/>`
    );

  function leaf(side) {
    const studs = (y) => [16, 33, 50, 67, 84].map((x) => `<circle cx="${x}" cy="${y}" r="2.3"/>`).join("");
    const art =
      `<rect width="100" height="320" fill="url(#g-wood)"/>` +
      `<path d="M14 0V320M38 0V320M63 0V320M86 0V320" stroke="#3A1F10" stroke-opacity=".18" stroke-width=".6"/>` +
      `<g fill="url(#g-panel)" stroke="#2F190D" stroke-opacity=".6" stroke-width=".8">` +
      `<path d="M16 150V96Q16 78 50 74Q84 78 84 96V150Z"/><rect x="16" y="162" width="68" height="82" rx="2"/><rect x="16" y="256" width="68" height="50" rx="2"/></g>` +
      `<g fill="none" stroke="#D8B56E" stroke-opacity=".75" stroke-width=".7">` +
      `<path d="M21 145V98Q21 83 50 79Q79 83 79 98V145Z"/><rect x="21" y="167" width="58" height="72" rx="1.5"/><rect x="21" y="261" width="58" height="40" rx="1.5"/>` +
      `<circle cx="50" cy="116" r="14"/><path d="M50 104c5 5 5 15 0 22-5-7-5-17 0-22Z"/>` +
      `<path d="M50 126c-8-3-12-9-12-15 6 2 10 7 12 15ZM50 126c8-3 12-9 12-15-6 2-10 7-12 15Z"/>` +
      `<path d="M50 176l20 27-20 27-20-27Z"/><path d="M50 189l10 14-10 14-10-14Z"/>` +
      `<path d="M30 281h40M38 274h24M38 288h24"/></g>` +
      `<g fill="url(#g-brass)">${studs(156)}${studs(250)}${studs(312)}<circle cx="50" cy="203" r="2.6"/><circle cx="50" cy="281" r="2.4"/></g>` +
      `<rect x="96" width="4" height="320" fill="#2A160B" opacity=".45"/>` +
      `<circle cx="88" cy="200" r="3" fill="url(#g-brass)"/><circle cx="88" cy="208" r="6" fill="none" stroke="#C99A45" stroke-width="1.8"/>`;
    const inner = side === "r" ? `<g transform="matrix(-1 0 0 1 100 0)">${art}</g>` : art;
    return svg("0 0 100 320", inner, 'preserveAspectRatio="none"');
  }

  const ornament = svg(
    "0 0 200 24",
    `<g fill="none" stroke="currentColor" stroke-width="1"><path d="M0 12H80M120 12H200"/>` +
      `<path d="M100 3c4 5 4 12 0 17-4-5-4-12 0-17Z"/><path d="M100 20c-6-2-12-6-14-12 6 1 11 5 14 12ZM100 20c6-2 12-6 14-12-6 1-11 5-14 12Z"/></g>` +
      `<g fill="currentColor"><circle cx="74" cy="12" r="1.8"/><circle cx="126" cy="12" r="1.8"/><circle cx="66" cy="12" r="1"/><circle cx="134" cy="12" r="1"/></g>`
  );

  $("#toran").innerHTML = toran();
  $$("[data-leaf]").forEach((el) => el.insertAdjacentHTML("afterbegin", leaf(el.dataset.leaf)));
  $$("[data-rangoli]").forEach((el) => { el.innerHTML = rangoli(el.dataset.rangoli === "mono"); });
  $$("[data-strand]").forEach((el) => { el.innerHTML = strand(+el.dataset.strand); });
  $$(".diya").forEach((el) => { el.innerHTML = diya(); });
  $$(".ornament").forEach((el) => { el.innerHTML = ornament; });

  const PETAL_COLORS = ["#E0901F", "#F2B23A", "#C9566B", "#E0901F", "#D9A441"];
  const petalSvg = (c) =>
    svg("0 0 20 28", `<path d="M10 0C18 8 18 20 10 28 2 20 2 8 10 0Z" fill="${c}"/><path d="M10 4V24" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>`);

  /* ================= Ambient petals & sparks ================= */
  if (!reduceMotion) {
    const ambient = $("#ambient");
    const rand = (a, b) => a + Math.random() * (b - a);
    let html = "";
    for (let i = 0; i < 9; i++) {
      const c = PETAL_COLORS[i % PETAL_COLORS.length];
      html += `<span class="petal" style="--x:${rand(2, 96).toFixed(1)}%;--dur:${rand(16, 26).toFixed(1)}s;--delay:${(-rand(0, 26)).toFixed(1)}s;--sway:${rand(2.6, 4.2).toFixed(1)}s;--s:${rand(9, 14).toFixed(0)}px;--o:${rand(0.55, 0.85).toFixed(2)}">` +
        petalSvg(c) + `</span>`;
    }
    for (let i = 0; i < 12; i++) {
      html += `<span class="spark" style="--x:${rand(4, 96).toFixed(1)}%;--y:${rand(8, 92).toFixed(1)}%;--dur:${rand(4, 7).toFixed(1)}s;--delay:${(-rand(0, 7)).toFixed(1)}s"></span>`;
    }
    ambient.innerHTML = html;
  }

  /* ================= Opening scene ================= */
  const intro = $("#intro");
  const stage = $("#stage");
  const main = $("#invitation");
  const veil = $("#veil");
  const bell = $("#bell");
  const skip = $("#skip");
  const hint = $("#hint");
  const title = $("#title");
  const revealItems = $$(".card [data-reveal]");
  const card = $(".card");

  main.inert = true;
  if (animate) {
    gsap.set(revealItems, { opacity: 0, y: 18 });
    gsap.set(card, { opacity: 0, scale: 0.97 });
  }

  let state = "closed"; // closed → opening → done
  let doorTl = null;
  let showered = false;

  // A shower of marigold and rose petals: thrown up from (x, y), then drifting down.
  function petalBurst(x, y, count, spreadX, rise) {
    showered = true;
    const layer = document.createElement("div");
    layer.className = "burst";
    layer.setAttribute("aria-hidden", "true");
    document.body.append(layer);
    let longest = 0;
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "burst__petal";
      p.innerHTML = petalSvg(PETAL_COLORS[i % PETAL_COLORS.length]);
      layer.append(p);
      const up = rise * (0.5 + Math.random() * 0.7);
      const fall = window.innerHeight * (0.55 + Math.random() * 0.5);
      const t1 = 0.5 + Math.random() * 0.3;
      const t2 = 2 + Math.random() * 1.4;
      gsap.set(p, { x, y, rotate: Math.random() * 360, scale: 0.6 + Math.random() * 0.7 });
      gsap.timeline()
        .to(p, { x: x + (Math.random() * 2 - 1) * spreadX, duration: t1 + t2, ease: "power2.out" }, 0)
        .to(p, { y: y - up, duration: t1, ease: "power2.out" }, 0)
        .to(p, { y: y - up + fall, duration: t2, ease: "sine.in" }, t1)
        .to(p, { rotate: `+=${(Math.random() * 2 - 1) * 540}`, duration: t1 + t2, ease: "none" }, 0)
        .to(p, { opacity: 0, duration: 0.6, ease: "power1.out" }, t1 + t2 - 0.6);
      longest = Math.max(longest, t1 + t2);
    }
    setTimeout(() => layer.remove(), (longest + 0.3) * 1000);
  }

  const dayEl = $("#date-day");
  const cardItems = revealItems.filter((el) => el !== title);

  function revealCard() {
    dayEl.textContent = "1";
    const counter = { v: 1 };
    gsap.timeline()
      .to(card, { opacity: 1, scale: 1, duration: 1.1, ease: "power3.out" }, 0)
      .to(cardItems, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.09 }, 0.25)
      // "Griha Pravesh" is written in, left to right, like a pen stroke.
      .fromTo(title,
        { opacity: 1, y: 0, clipPath: "inset(-30% 100% -30% -15%)" },
        { clipPath: "inset(-30% -15% -30% -15%)", duration: 1.8, ease: "power2.inOut", clearProps: "clipPath" }, 0.4)
      .to(counter, {
        v: +derived.day, duration: 1.4, ease: "power2.out",
        onUpdate: () => { dayEl.textContent = Math.round(counter.v); },
      }, 0.95);
  }

  function finishIntro({ fromVeil }) {
    if (state === "done") return;
    state = "done";
    if (doorTl) doorTl.kill();
    intro.hidden = true;
    document.body.classList.remove("is-locked");
    main.inert = false;
    window.scrollTo(0, 0);
    title.focus({ preventScroll: true });

    if (!animate) return;
    if (fromVeil) gsap.to(veil, { opacity: 0, duration: 1.1, ease: "power2.out" });
    revealCard();
    if (!showered) petalBurst(window.innerWidth / 2, -30, 30, window.innerWidth * 0.6, -20);
  }

  function ringBell() {
    if (state !== "closed") return;
    state = "opening";
    bell.classList.add("is-rung");
    window.Sound.chime();
    welcomeMusic(0.9); // swells in as the doors begin to open
    skip.textContent = "Skip animation";

    if (!animate) {
      // Still version: let the chime sound, then show the invitation.
      setTimeout(() => finishIntro({ fromVeil: false }), 1100);
      return;
    }

    const rect = $("#doorway").getBoundingClientRect();
    const sRect = stage.getBoundingClientRect();
    gsap.set(stage, {
      transformOrigin: `${rect.left - sRect.left + rect.width / 2}px ${rect.top - sRect.top + rect.height * 0.58}px`,
    });

    doorTl = gsap.timeline({ onComplete: () => finishIntro({ fromVeil: true }) });
    doorTl
      .to(".bell__push", { scale: 0.84, duration: 0.1, ease: "power2.out" }, 0)
      .to(".bell__push", { scale: 1, duration: 0.4, ease: "back.out(3)" }, 0.1)
      .to(".bell__icon", { keyframes: { rotate: [0, 16, -14, 10, -6, 0] }, duration: 0.9, ease: "sine.inOut" }, 0)
      .to(hint, { opacity: 0, y: 6, duration: 0.35, ease: "power2.out" }, 0.1)
      .addLabel("open", 0.9)
      .to("#leaf-l", { rotateY: 80, duration: 2.4, ease: "power2.inOut" }, "open")
      .to("#leaf-r", { rotateY: -80, duration: 2.4, ease: "power2.inOut" }, "open+=0.07")
      .to(".leaf__shade", { opacity: 1, duration: 2.2, ease: "power1.inOut" }, "open")
      .to("#shade", { opacity: 0, duration: 1.8, ease: "power2.out" }, "open+=0.15")
      .to("#wall-glow", { opacity: 1, duration: 2, ease: "power2.out" }, "open+=0.3")
      .to("#spill", { opacity: 1, duration: 1.8, ease: "power2.out" }, "open+=0.4")
      .add(() => petalBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.12, 36, rect.width * 1.3, 130), "open+=0.35")
      .addLabel("enter", "open+=2.05")
      .to(stage, { scale: 3.3, duration: 1.7, ease: "power2.inOut" }, "enter")
      .to(veil, { opacity: 1, duration: 0.7, ease: "sine.inOut" }, "enter+=1.05");
  }

  function skipIntro() {
    if (state === "done") return;
    welcomeMusic(0.2);
    if (!animate) return finishIntro({ fromVeil: false });
    if (doorTl) doorTl.kill();
    gsap.to(veil, { opacity: 1, duration: 0.3, ease: "power2.out", onComplete: () => finishIntro({ fromVeil: true }) });
  }

  bell.addEventListener("click", ringBell);
  // Guests often tap the door itself; treat that as ringing too.
  $("#doorway").addEventListener("click", ringBell);
  skip.addEventListener("click", skipIntro);

  /* ================= Music ================= */
  const musicBtn = $("#music");
  const musicLabel = $(".music__label", musicBtn);
  let userPaused = false; // a guest who paused the music keeps it paused

  function welcomeMusic(delay) {
    if (!userPaused) window.Sound.play(delay);
  }

  window.Sound.onChange((on) => {
    musicBtn.setAttribute("aria-pressed", String(on));
    musicLabel.textContent = on ? "Pause music" : "Play music";
  });
  musicBtn.addEventListener("click", () => {
    if (window.Sound.isPlaying) { userPaused = true; window.Sound.pause(); }
    else { userPaused = false; window.Sound.play(); }
  });
  // Collapse to an icon while reading so it doesn't cover the details.
  let compact = false;
  window.addEventListener("scroll", () => {
    const next = window.scrollY > 120;
    if (next !== compact) { compact = next; musicBtn.classList.toggle("is-compact", next); }
  }, { passive: true });

  /* ================= Lakshmi footprints: scroll progress ================= */
  const steps = $("#steps");
  const STEP_COUNT = 14;
  const foot = svg(
    "0 0 20 36",
    `<path d="M10 13c5 0 7 4 6.5 9-.5 6-3 12-6.5 12S5 30 4.6 25C4.2 19 5 13 10 13Z"/>` +
      `<circle cx="6.4" cy="5" r="2.7"/><circle cx="10.6" cy="3.6" r="2"/><circle cx="14" cy="4.6" r="1.8"/><circle cx="16.6" cy="7" r="1.5"/><circle cx="18" cy="10.2" r="1.3"/>`
  );
  steps.innerHTML = Array.from({ length: STEP_COUNT }, (_, i) => `<span class="step step--${i % 2 ? "r" : "l"}">${foot}</span>`).join("");
  const stepEls = [...steps.children];
  let shownSteps = -1, stepQueued = false;
  function updateSteps() {
    stepQueued = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, window.scrollY / max) : 1;
    const n = 1 + Math.round(progress * (STEP_COUNT - 1));
    if (n === shownSteps) return;
    shownSteps = n;
    stepEls.forEach((el, i) => el.classList.toggle("is-on", i < n));
  }
  window.addEventListener("scroll", () => {
    if (!stepQueued) { stepQueued = true; requestAnimationFrame(updateSteps); }
  }, { passive: true });
  updateSteps();

  /* ================= Countdown ================= */
  const timer = $("#timer");
  const done = $("#timer-done");
  const out = { d: $("#t-days"), h: $("#t-hours"), m: $("#t-mins"), s: $("#t-secs") };
  const pad = (n) => String(n).padStart(2, "0");
  let tickId = null;

  function tick() {
    const diff = start.getTime() - Date.now();
    if (diff <= 0) {
      clearInterval(tickId);
      timer.hidden = true;
      done.hidden = false;
      return;
    }
    const s = Math.floor(diff / 1000);
    const vals = { d: pad(Math.floor(s / 86400)), h: pad(Math.floor((s % 86400) / 3600)), m: pad(Math.floor((s % 3600) / 60)), s: pad(s % 60) };
    for (const k in vals) if (out[k].textContent !== vals[k]) out[k].textContent = vals[k];
  }
  tick();
  tickId = setInterval(tick, 1000);

  /* ================= Scroll reveals ================= */
  if (animate && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      }),
      { threshold: 0.2 }
    );
    $$("[data-scroll]").forEach((el) => io.observe(el));
  } else {
    $$("[data-scroll]").forEach((el) => el.classList.add("is-in"));
  }
})();
