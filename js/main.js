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
  [].concat(C.closingMessage).forEach((text) => {
    const p = document.createElement("p");
    p.textContent = text;
    $("#closing-message").append(p);
  });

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

  // Repeatable "randomness", so the wood grain is the same on every visit.
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // The front door: a grid of raised square panels, each with a brass pyramid
  // stud, and a smart lock on the left (the door is hinged on the right).
  function door() {
    const W = 188, H = 358, COLS = 4, ROWS = 7, GX = 12, GY = 14;
    const cw = (W - 2 * GX) / COLS, ch = (H - 2 * GY) / ROWS;
    const LOCK_ROWS = [4, 5]; // left column, where the lock sits
    const f = (n) => n.toFixed(1);

    let grain = "";
    for (let i = 0; i < 19; i++) {
      const x = 4 + i * 10 + rnd() * 4;
      let d = `M${f(x)} 0`;
      for (let y = 45; y <= 360; y += 45) d += `Q${f(x + rnd() * 7 - 3.5)} ${y - 22} ${f(x + rnd() * 3 - 1.5)} ${y}`;
      grain += `<path d="${d}"/>`;
    }

    const stud = (cx, cy, s = 3.6) =>
      `<path d="M${f(cx - s)} ${f(cy - s)}H${f(cx + s)}L${f(cx)} ${f(cy)}Z" fill="#F3DC9C"/>` +
      `<path d="M${f(cx - s)} ${f(cy - s)}L${f(cx)} ${f(cy)}L${f(cx - s)} ${f(cy + s)}Z" fill="#D4AE5E"/>` +
      `<path d="M${f(cx + s)} ${f(cy - s)}V${f(cy + s)}L${f(cx)} ${f(cy)}Z" fill="#A07834"/>` +
      `<path d="M${f(cx - s)} ${f(cy + s)}L${f(cx)} ${f(cy)}L${f(cx + s)} ${f(cy + s)}Z" fill="#7E5B22"/>`;

    const panel = (x, y, w, h) =>
      `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="#2C170B" fill-opacity=".55"/>` +
      `<rect x="${f(x + 1.3)}" y="${f(y + 1.3)}" width="${f(w - 2.6)}" height="${f(h - 2.6)}" fill="url(#g-door)"/>` +
      `<path d="M${f(x + 1.3)} ${f(y + h - 1.3)}V${f(y + 1.3)}H${f(x + w - 1.3)}" fill="none" stroke="#B9875A" stroke-opacity=".55" stroke-width="1"/>` +
      `<path d="M${f(x + w - 1.3)} ${f(y + 1.3)}V${f(y + h - 1.3)}H${f(x + 1.3)}" fill="none" stroke="#1E0F06" stroke-opacity=".55" stroke-width="1"/>` +
      `<rect x="${f(x + 6)}" y="${f(y + 6)}" width="${f(w - 12)}" height="${f(h - 12)}" fill="none" stroke="#2C170B" stroke-opacity=".3" stroke-width=".8"/>` +
      stud(x + w / 2, y + h / 2);

    let panels = "";
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (c === 0 && LOCK_ROWS.includes(r)) continue;
        panels += panel(GX + c * cw + 2.5, GY + r * ch + 2.5, cw - 5, ch - 5);
      }
    }

    // Smart lock: a dark plate with a keypad glass and a lever handle.
    const lx = GX + 9, ly = GY + LOCK_ROWS[0] * ch + 10;
    const lock =
      `<rect x="${f(lx)}" y="${f(ly)}" width="11" height="50" rx="2.6" fill="#1B1715"/>` +
      `<rect x="${f(lx + 2)}" y="${f(ly + 5)}" width="7" height="15" rx="1.2" fill="#2F2B28"/>` +
      `<path d="M${f(lx + 0.8)} ${f(ly + 2)}V${f(ly + 48)}" stroke="#5A524C" stroke-width=".7"/>` +
      `<circle cx="${f(lx + 5.5)}" cy="${f(ly + 29)}" r="3" fill="#2F2B28" stroke="#5A524C" stroke-width=".6"/>` +
      `<rect x="${f(lx + 4)}" y="${f(ly + 27.4)}" width="24" height="3.4" rx="1.7" fill="#1B1715"/>` +
      `<path d="M${f(lx + 6)} ${f(ly + 27.9)}H${f(lx + 26)}" stroke="#6A625B" stroke-width=".6" stroke-linecap="round"/>`;

    return svg(
      `0 0 ${W} ${H}`,
      `<rect width="${W}" height="${H}" fill="url(#g-door)"/>` +
        `<g fill="none" stroke="#2C170B" stroke-opacity=".13" stroke-width=".7">${grain}</g>` +
        panels + lock +
        `<rect x="1.5" y="1.5" width="${W - 3}" height="${H - 3}" fill="none" stroke="#1E0F06" stroke-opacity=".5" stroke-width="3"/>`,
      'preserveAspectRatio="none"'
    );
  }

  // One banana leaf: a midrib along a cubic Bézier P (crown → tip), a bare
  // stalk up to T0, then a broad blade with veins and a few tears.
  function bananaLeaf(P, wa, wb, { T0 = 0.16, fill = "url(#g-banana)", tears = [0.42, 0.58, 0.72, 0.85] } = {}) {
    const at = (t) => {
      const u = 1 - t;
      const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      const dk = [-3 * u * u, 3 * u * u - 6 * u * t, 6 * u * t - 3 * t * t, 3 * t * t];
      const p = [0, 0], dp = [0, 0];
      P.forEach(([x, y], i) => { p[0] += k[i] * x; p[1] += k[i] * y; dp[0] += dk[i] * x; dp[1] += dk[i] * y; });
      const len = Math.hypot(dp[0], dp[1]);
      return { x: p[0], y: p[1], nx: -dp[1] / len, ny: dp[0] / len };
    };
    // Broad and paddle-shaped: widens fast, stays wide, ends in a rounded tip.
    const half = (t, w) => {
      const u = (t - T0) / (1 - T0);
      if (u <= 0) return 0;
      const rise = Math.pow(Math.sin(Math.min(u / 0.22, 1) * Math.PI / 2), 0.7);
      const tip = u > 0.78 ? Math.sqrt(Math.max(0, 1 - ((u - 0.78) / 0.22) ** 2)) : 1;
      return w * rise * tip * (1 - 0.12 * u);
    };
    const f = (n) => n.toFixed(1);
    const sideA = [], sideB = [];
    for (let i = 0; i <= 48; i++) {
      const t = T0 + ((1 - T0) * i) / 48;
      const m = at(t);
      sideA.push(`${f(m.x + m.nx * half(t, wa))} ${f(m.y + m.ny * half(t, wa))}`);
      sideB.push(`${f(m.x - m.nx * half(t, wb))} ${f(m.y - m.ny * half(t, wb))}`);
    }
    const blade = `M${sideA.join("L")}L${sideB.reverse().join("L")}Z`;
    let veins = "", cuts = "";
    for (let t = T0 + 0.04; t < 0.96; t += 0.04) {
      const m = at(t), e = at(t + 0.04);
      const a = half(t + 0.04, wa) * 0.94, b = half(t + 0.04, wb) * 0.94;
      veins += `M${f(m.x)} ${f(m.y)}L${f(e.x + e.nx * a)} ${f(e.y + e.ny * a)}M${f(m.x)} ${f(m.y)}L${f(e.x - e.nx * b)} ${f(e.y - e.ny * b)}`;
    }
    for (const t of tears) {
      const m = at(t), e = at(t + 0.04), w = half(t + 0.04, wb);
      const ex = e.x - e.nx * w, ey = e.y - e.ny * w;
      cuts += `M${f(ex)} ${f(ey)}L${f(ex + (m.x - ex) * 0.6)} ${f(ey + (m.y - ey) * 0.6)}`;
    }
    const mid = `M${P[0].join(" ")}C${P[1].join(" ")} ${P[2].join(" ")} ${P[3].join(" ")}`;
    return (
      `<path d="${mid}" fill="none" stroke="#5E7A34" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="${blade}" fill="${fill}"/>` +
      `<path d="${veins}" stroke="#D6DFA6" stroke-opacity=".26" stroke-width=".5"/>` +
      `<path d="${blade}" fill="none" stroke="#3F5A22" stroke-opacity=".45" stroke-width=".6"/>` +
      `<path d="${cuts}" stroke="#34491C" stroke-opacity=".55" stroke-width=".8" stroke-linecap="round"/>` +
      `<path d="${mid}" fill="none" stroke="#D3DB9E" stroke-width="1.2" stroke-linecap="round"/>`
    );
  }

  // A banana tree for the doorway, drawn for the left side (the door is to
  // its right); the right-hand tree is its mirror image.
  function bananaTree(side) {
    const C = [92, 214]; // the crown, where the leaves fan out
    // Each leaf sways gently about the crown, at its own pace, so the two
    // trees never move in step. (SMIL rotates about the crown in the leaf's
    // own coordinates, which keeps working inside the mirrored right tree.)
    let n = side === "r" ? 3 : 0;
    const sway = (amp) => {
      if (reduceMotion) return "";
      const dur = 4.6 + ((n * 1.7) % 2.6);
      const begin = -((n++ * 1.3) % dur);
      const v = (a) => `${a} ${C[0]} ${C[1]}`;
      const ease = "0.45 0 0.55 1";
      return `<animateTransform attributeName="transform" type="rotate" dur="${dur.toFixed(1)}s" begin="${begin.toFixed(1)}s"` +
        ` repeatCount="indefinite" calcMode="spline" keyTimes="0;0.4;0.8;1" keySplines="${ease};${ease};${ease}"` +
        ` values="${v(0)};${v(amp)};${v(-amp * 0.55)};${v(0)}"/>`;
    };
    const leaf = (p1, p2, tip, wa, wb, opts, amp = 2) =>
      `<g>${bananaLeaf([C, p1, p2, tip], wa, wb, opts)}${sway(amp)}</g>`;

    const trunk =
      `<path d="M80 435C82 370 85 290 85 210H100C100 290 104 370 112 435Z" fill="url(#g-trunk)"/>` +
      `<g fill="none" stroke="#3F5222" stroke-opacity=".45" stroke-width=".8">` +
      `<path d="M87 432C88 370 89 300 89 226"/><path d="M95 433C95 372 94 300 94 224"/><path d="M103 434C102 390 99 330 98 280"/>` +
      `<path d="M83 400Q96 393 110 400M84 350Q95 344 106 350M85 300Q94 295 103 300" stroke-opacity=".3"/></g>` +
      `<path d="M80 435C82 410 86 394 91 380 94 402 97 420 101 435Z" fill="#9B7A46" fill-opacity=".85"/>` +
      `<path d="M88 435C89 418 91 406 93 398" fill="none" stroke="#6E5230" stroke-width=".7"/>`;

    const art =
      trunk +
      leaf([102, 172], [122, 116], [128, 78], 17, 24, {}, 1.2) +                                 // toward the door, behind the frame
      leaf([100, 140], [112, 62], [106, 18], 22, 26, { tears: [0.45, 0.62] }, 1.6) +         // up, behind
      leaf([94, 140], [84, 52], [56, 18], 27, 31, {}, 2.2) +                                      // tall, arching out
      leaf([74, 190], [30, 196], [8, 268], 23, 27, { fill: "url(#g-banana-old)", tears: [0.5, 0.66, 0.8] }, 3) + // older, drooping
      leaf([84, 150], [40, 92], [8, 96], 27, 31, { tears: [0.42, 0.58, 0.72] }, 2.6) +        // arching outward
      // the sheaths that wrap the crown
      `<path d="M84 224C85 210 89 199 93 192 97 200 101 212 101 224Z" fill="url(#g-trunk)"/>`;

    const inner = side === "r" ? `<g transform="matrix(-1 0 0 1 140 0)">${art}</g>` : art;
    return svg("0 0 140 435", inner, 'preserveAspectRatio="xMidYMax meet"');
  }

  const ornament = svg(
    "0 0 200 24",
    `<g fill="none" stroke="currentColor" stroke-width="1"><path d="M0 12H80M120 12H200"/>` +
      `<path d="M100 3c4 5 4 12 0 17-4-5-4-12 0-17Z"/><path d="M100 20c-6-2-12-6-14-12 6 1 11 5 14 12ZM100 20c6-2 12-6 14-12-6 1-11 5-14 12Z"/></g>` +
      `<g fill="currentColor"><circle cx="74" cy="12" r="1.8"/><circle cx="126" cy="12" r="1.8"/><circle cx="66" cy="12" r="1"/><circle cx="134" cy="12" r="1"/></g>`
  );

  $("[data-door]").insertAdjacentHTML("afterbegin", door());
  $$("[data-banana]").forEach((el) => { el.innerHTML = bananaTree(el.dataset.banana); });
  $$(".step-diya").forEach((el) => { el.innerHTML = diya(); });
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
  const cutBtn = $("#cut");
  const skip = $("#skip");
  const ribbon = $("#ribbon");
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

  // Paper confetti in the invitation's colours, with a few marigold petals.
  // Thrown up from (x, y) in a fan; with rain: true it falls from the top instead.
  const CONFETTI = ["#C99A45", "#E2C27E", "#8E2418", "#E0901F", "#C1412B", "#FBF5EA", "#6E4A33", "#C9566B"];
  const SHAPES = ["strip", "square", "strip", "dot", "strip", "square"];
  function confetti(x, y, count, { rain = false, power = 1 } = {}) {
    const layer = document.createElement("div");
    layer.className = "burst";
    layer.setAttribute("aria-hidden", "true");
    document.body.append(layer);
    const W = window.innerWidth, H = window.innerHeight;
    const r = (a, b) => a + Math.random() * (b - a);
    let longest = 0;
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      if (i % 8 === 7) {
        p.className = "confetti confetti--petal";
        p.innerHTML = petalSvg(PETAL_COLORS[i % PETAL_COLORS.length]);
      } else {
        p.className = `confetti confetti--${SHAPES[i % SHAPES.length]}`;
        p.style.background = CONFETTI[i % CONFETTI.length];
      }
      layer.append(p);

      const x0 = rain ? r(0, W) : x;
      const y0 = rain ? r(-H * 0.35, -20) : y;
      const t1 = rain ? 0 : r(0.6, 0.95); // the throw
      const t2 = r(2.4, 3.8);              // the flutter down
      gsap.set(p, { x: x0, y: y0, rotation: r(0, 360) });
      const tl = gsap.timeline();
      if (!rain) {
        const a = ((-90 + r(-68, 68)) * Math.PI) / 180;
        const v = r(0.3, 1) * power * Math.min(H, 900) * 0.55;
        tl.to(p, { x: x0 + Math.cos(a) * v * 1.25, y: y0 + Math.sin(a) * v, duration: t1, ease: "power3.out" }, 0);
      }
      tl.to(p, { y: `+=${H * r(0.75, 1.25)}`, duration: t2, ease: "power1.in" }, t1)
        .to(p, { x: `+=${r(-70, 70)}`, duration: t2, ease: "sine.inOut" }, t1)
        .to(p, { rotation: `+=${r(-540, 540)}`, rotationX: `+=${r(540, 1260)}`, duration: t1 + t2, ease: "none" }, 0)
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

  function finishIntro({ fromVeil, cut }) {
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
    // A lighter second fall of confetti over the card
    setTimeout(() => confetti(0, 0, cut ? 40 : 70, { rain: true }), 250);
  }

  function cutRibbon() {
    if (state !== "closed") return;
    state = "opening";
    window.Sound.snip();
    welcomeMusic(1.1);        // music swells in as the door opens
    cutBtn.disabled = true;
    skip.textContent = "Skip animation";

    if (!animate) {
      // Still version: the ribbon goes, then the invitation appears.
      ribbon.classList.add("is-cut");
      setTimeout(() => finishIntro({ fromVeil: false, cut: true }), 900);
      return;
    }

    const rect = $("#doorway").getBoundingClientRect();
    const sRect = stage.getBoundingClientRect();
    const s = $("#snip").getBoundingClientRect();
    // The camera moves in on "Welcome" (centred in the clear part of the
    // opening, 41% across and 38% down), so the word grows in place.
    gsap.set(stage, {
      transformOrigin: `${rect.left - sRect.left + rect.width * 0.41}px ${rect.top - sRect.top + rect.height * 0.38}px`,
    });

    // How far each side must travel to clear the screen, half-bow included.
    const bw = $("#bow-l").getBoundingClientRect().width;
    const away = ribbon.offsetWidth / 2 + bw / 2 + 24;
    const ribbonL = "#ribbon-l", ribbonR = "#ribbon-r";

    doorTl = gsap.timeline({ onComplete: () => finishIntro({ fromVeil: true, cut: true }) });
    doorTl
      .to(cutBtn, { opacity: 0, y: 8, duration: 0.3, ease: "power2.out" }, 0)
      // The badge glows as the scissors open a touch, then snap shut.
      .to("#snip-glow", { opacity: 1, scale: 1.25, duration: 0.28, ease: "power2.out" }, 0)
      .to("#blade-a", { rotation: 12, svgOrigin: "12 12", duration: 0.12, ease: "power2.out" }, 0)
      .to("#blade-b", { rotation: -12, svgOrigin: "12 12", duration: 0.12, ease: "power2.out" }, 0)
      .to("#blade-a", { rotation: -40, svgOrigin: "12 12", duration: 0.1, ease: "power3.in" }, 0.14)
      .to("#blade-b", { rotation: 40, svgOrigin: "12 12", duration: 0.1, ease: "power3.in" }, 0.14)
      .addLabel("cut", 0.26)
      .to("#snip", { scale: 1.15, opacity: 0, duration: 0.3, ease: "power2.out" }, "cut")
      .to("#bow-knot", { scale: 0.6, opacity: 0, duration: 0.18, ease: "power2.out" }, "cut")
      // Confetti rains down over the whole entrance, with a little burst at the cut.
      .add(() => {
        confetti(0, 0, 150, { rain: true });
        confetti(s.left + s.width / 2, s.top + s.height / 2, 26, { power: 0.55 });
      }, "cut")
      // The bow splits: each side carries its half. A small gap opens first,
      // then both sides are drawn away off the screen.
      .to(ribbonL, { x: -10, duration: 0.16, ease: "power2.out" }, "cut+=0.04")
      .to(ribbonR, { x: 10, duration: 0.16, ease: "power2.out" }, "cut+=0.04")
      .to(ribbonL, { x: -away, duration: 0.78, ease: "power2.in" }, "cut+=0.2")
      .to(ribbonR, { x: away, duration: 0.78, ease: "power2.in" }, "cut+=0.2")
      // The loose half-bows flutter as they go.
      .to("#bow-l", { keyframes: { rotation: [0, -14, 6, -4], scale: [1, 0.94, 0.9, 0.88] }, duration: 0.95, ease: "sine.inOut" }, "cut+=0.04")
      .to("#bow-r", { keyframes: { rotation: [0, 14, -6, 4], scale: [1, 0.94, 0.9, 0.88] }, duration: 0.95, ease: "sine.inOut" }, "cut+=0.04")
      .addLabel("open", "cut+=0.75") // once the ribbon has mostly cleared the door
      .to("#door", { rotateY: -84, duration: 2.2, ease: "power2.inOut" }, "open")
      .to(".door__shade", { opacity: 1, duration: 2, ease: "power1.inOut" }, "open")
      .to("#shade", { opacity: 0, duration: 1.8, ease: "power2.out" }, "open+=0.15")
      .to("#wall-glow", { opacity: 1, duration: 2, ease: "power2.out" }, "open+=0.3")
      .to("#spill", { opacity: 1, duration: 1.8, ease: "power2.out" }, "open+=0.4")
      .addLabel("enter", "open+=1.9")
      .to(stage, { scale: 3.3, duration: 1.7, ease: "power2.inOut" }, "enter")
      .to(veil, { opacity: 1, duration: 0.7, ease: "sine.inOut" }, "enter+=1.05");
  }

  function skipIntro() {
    if (state === "done") return;
    const wasCut = state === "opening";
    welcomeMusic(0.2);
    if (!animate) return finishIntro({ fromVeil: false, cut: wasCut });
    if (doorTl) doorTl.kill();
    gsap.to(veil, { opacity: 1, duration: 0.3, ease: "power2.out", onComplete: () => finishIntro({ fromVeil: true, cut: wasCut }) });
  }

  cutBtn.addEventListener("click", cutRibbon);
  // Guests will tap the scissors, the ribbon or the door itself: all of them cut.
  ribbon.addEventListener("click", cutRibbon);
  $("#doorway").addEventListener("click", cutRibbon);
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
