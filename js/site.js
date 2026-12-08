/* lucky me!  ·  site.js  — header, nav, footer, intro and every widget on the site.
   You shouldn't need to edit this; change content.js instead. */
(function () {
  const S = window.SITE || {};
  const body = document.body;
  const ROOT = body.dataset.root || "";           // "" on home, "../" on inner pages
  const PAGE = body.dataset.page || "home";
  const isExt = (p) => /^(https?:|mailto:)/.test(p || "");
  const url = (p) => (isExt(p) || /^#/.test(p) ? p : ROOT + p);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const $ = (s, r = document) => r.querySelector(s);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TITLE = [..."lucky me!"];

  /* ================= header: fridge banner with magnet letters ================= */
  const header = document.createElement("header");
  const photo = (S.banner && S.banner.photo) || "";
  header.innerHTML = `
    <div class="banner" style="${photo ? `background-image:url('${esc(url(photo))}');background-position:${esc((S.banner && S.banner.focus) || "center")}` : ""}">
      <a href="${url("index.html")}" class="magnets" aria-label="lucky me! (home)">
        ${TITLE.map((c) => `<span class="mag" aria-hidden="true">${c === " " ? "&nbsp;" : c}</span>`).join("")}
      </a>
    </div>
    <nav class="nav">
      <a href="${url("index.html")}" data-p="home">home</a>
      <a href="${url("writing/index.html")}" data-p="writing">writing</a>
      <a href="${url("made/index.html")}" data-p="made">stuff i&rsquo;ve made</a>
      <a href="${url("about/index.html")}" data-p="about">about</a>
      <a href="${url("archive/index.html")}" data-p="archive">archive</a>
    </nav>`;
  body.prepend(header);
  // keep the magnets inside the empty patch of fridge (banner.spot), sized to fit it, at any screen width
  const B = S.banner || {};
  if (photo && B.spot) {
    const ban = $(".banner", header), mg = $(".magnets", header), im = new Image();
    const fit = () => {
      const W = ban.clientWidth, H = ban.clientHeight, iw = im.naturalWidth, ih = im.naturalHeight;
      if (!iw) return;
      const k = Math.max(W / iw, H / ih), dw = iw * k, dh = ih * k;
      const [ax, ay] = B.spot, clamp = (v, lo) => Math.min(0, Math.max(lo, v));
      const ox = clamp(W / 2 - ax * dw, W - dw), oy = clamp(H / 2 - ay * dh, H - dh);
      ban.style.backgroundSize = `${dw}px ${dh}px`;
      ban.style.backgroundPosition = `${ox}px ${oy}px`;
      mg.style.fontSize = `${(B.letterSize || 100) * k}px`;
      mg.style.transform = `translate(${ax * dw + ox - W / 2}px, ${ay * dh + oy - H / 2}px)`;
    };
    im.onload = fit; im.src = url(photo);
    addEventListener("resize", fit);
  }
  header.querySelector(`[data-p="${PAGE}"]`)?.setAttribute("aria-current", "page");
  // magnets: every few seconds one gets nudged; tapping one makes it flip
  const mags = [...header.querySelectorAll(".mag")].filter((m) => m.textContent.trim());
  mags.forEach((m) => m.addEventListener("click", (e) => {
    if (m.classList.contains("flip")) return;
    e.preventDefault();
    m.classList.add("flip");
    setTimeout(() => m.classList.remove("flip"), 900);
  }));
  if (!reduce) setInterval(() => {
    const m = mags[(Math.random() * mags.length) | 0];
    m.classList.add("nudge");
    setTimeout(() => m.classList.remove("nudge"), 1300);
  }, 1600);

  /* ================= footer ================= */
  const foot = document.createElement("footer");
  foot.className = "site-foot";
  foot.innerHTML = `<span>lucky me! &copy; ${new Date().getFullYear()}</span>` +
    (S.links || []).map((l) => `<a href="${esc(url(l.url))}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join("");
  body.append(foot);

  /* ================= intro animation (home only) ================= */
  function intro() {
    const q = new URLSearchParams(location.search);
    const forced = q.get("intro");
    if (forced === "off") return;
    if (!forced && S.introShow !== "always" && sessionStorage.getItem("lm-intro")) return;
    sessionStorage.setItem("lm-intro", "1");
    const style = forced === "black" || forced === "color" ? forced : (S.introStyle || "color");
    const el = document.createElement("div");
    el.className = "intro " + style;
    // three nested layers: slide in from the left / bounce up & down / spin, each with its own easing,
    // which is what makes the motion read as one smooth bounce
    el.innerHTML = `<div class="word" aria-label="lucky me!">${TITLE.map((c, i) =>
      `<span class="ch" aria-hidden="true" style="--d:${(i * 0.13).toFixed(2)}s"><span class="hop"><span class="spin">${c === " " ? "&nbsp;" : c}</span></span></span>`).join("")}</div>
      <button class="skip">skip →</button>`;
    body.append(el);
    const total = (TITLE.length - 1) * 130 + 1900 + 500;
    const end = () => { el.classList.add("done"); setTimeout(() => el.remove(), 700); };
    const t = setTimeout(end, total);
    el.addEventListener("click", () => { clearTimeout(t); end(); });
  }

  /* ================= modal (zoomed calendar / monthly / gallery) ================= */
  function modal(node, onClose) {
    const m = document.createElement("div");
    m.className = "modal";
    m.innerHTML = `<button class="modal-x" aria-label="close">×</button><div class="modal-body"></div>`;
    m.querySelector(".modal-body").append(node);
    const close = () => { m.remove(); document.removeEventListener("keydown", key); onClose && onClose(); };
    const key = (e) => e.key === "Escape" && close();
    m.addEventListener("click", (e) => { if (e.target === m || e.target.classList.contains("modal-x")) close(); });
    document.addEventListener("keydown", key);
    body.append(m);
    return { el: m, close };
  }

  /* ================= confetti ================= */
  function confetti(x, y) {
    const c = document.createElement("canvas");
    c.className = "confetti";
    c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio;
    body.append(c);
    const g = c.getContext("2d"); g.scale(devicePixelRatio, devicePixelRatio);
    const cols = ["#eca340", "#76c8f1", "#99c555", "#5c1c46", "#f9de49", "#dc5041", "#ffffff"];
    const P = Array.from({ length: 220 }, () => {
      const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 11;
      return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 7, r: Math.random() * 6.28, vr: (Math.random() - .5) * .4,
        w: 6 + Math.random() * 7, h: 4 + Math.random() * 6, c: cols[(Math.random() * cols.length) | 0] };
    });
    let f = 0;
    (function tick() {
      g.clearRect(0, 0, innerWidth, innerHeight);
      P.forEach((p) => {
        p.vy += 0.32; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2))); g.restore();
      });
      if (++f < 160) requestAnimationFrame(tick); else c.remove();
    })();
  }

  /* ================= calendar ================= */
  function calendar(root) {
    const cal = S.calendar || {};
    const events = cal.events || [];
    const now = new Date();
    let y = now.getFullYear(), m = now.getMonth();
    async function draw() {
      const key = `${y}-${String(m + 1).padStart(2, "0")}`;
      const name = new Date(y, m, 1).toLocaleString("en", { month: "long" }).toLowerCase();
      const art = cal.art && cal.art[key];
      const nav = `<button class="cal-nav prev" aria-label="previous month">‹</button><button class="cal-nav next" aria-label="next month">›</button>`;
      if (art) {
        root.innerHTML = `<div class="cal cal-art">${nav}<div class="cal-inner"></div><canvas class="snow"></canvas><div class="cal-hint">hover the pictures · click to enlarge</div></div>`;
        const inner = $(".cal-inner", root);
        if (/\.svg$/i.test(art)) {
          inner.innerHTML = await loadSvg(art) || `<img src="${esc(url(art))}" alt="${name} calendar">`;
          stickers(inner);
        } else inner.innerHTML = `<img src="${esc(url(art))}" alt="${name} calendar">`;
        snow($(".snow", root));
        inner.addEventListener("click", (e) => {
          if (e.target.closest(".sticker")) return;
          const big = inner.cloneNode(true); big.className = "cal-inner big"; stickers(big);
          modal(big);
        });
      } else {
        const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
        let cells = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"].map((d) => `<div class="dow">${d}</div>`).join("");
        for (let i = 0; i < first; i++) cells += `<div class="blank"></div>`;
        for (let d = 1; d <= days; d++) {
          const ds = `${key}-${String(d).padStart(2, "0")}`;
          const ev = events.filter((e) => e.date === ds);
          const today = y === now.getFullYear() && m === now.getMonth() && d === now.getDate();
          cells += `<div class="${today ? "today " : ""}${ev.length ? "has-event" : ""}" title="${esc(ev.map((e) => e.label).join(", "))}"><span>${d}</span></div>`;
        }
        for (let i = 0; i < (7 - ((first + days) % 7)) % 7; i++) cells += `<div class="blank"></div>`;
        root.innerHTML = `<div class="cal cal-plain">${nav}<div class="cal-title">${name}</div><div class="cal-grid">${cells}</div></div>`;
      }
      $(".prev", root).onclick = () => { m--; if (m < 0) { m = 11; y--; } draw(); };
      $(".next", root).onclick = () => { m++; if (m > 11) { m = 0; y++; } draw(); };
    }
    draw();
  }
  // an .svg is read with fetch(); when the page is opened straight from the folder (file://) that's
  // not allowed, so a copy saved as <name>.svg.js is used instead
  async function loadSvg(path) {
    try { const r = await fetch(url(path)); if (r.ok) return await r.text(); } catch (e) {}
    window.LM_SVG = window.LM_SVG || {};
    if (!window.LM_SVG[path]) await new Promise((ok) => {
      const sc = document.createElement("script"); sc.src = url(path) + ".js"; sc.onload = sc.onerror = ok; document.head.append(sc);
    });
    return window.LM_SVG[path] || "";
  }
  // pictures in the svg calendar lift up on hover, and one does a little wiggle now and then
  function stickers(scope) {
    const svg = $("svg", scope); if (!svg) return;
    const list = [...svg.querySelectorAll(".sticker")];
    list.forEach((s) => {
      s.addEventListener("mouseenter", () => {
        list.forEach((o) => o !== s && o.classList.remove("lift"));
        // bring it to the front, but keep the words on top so they can always be read
        const labels = svg.querySelector(".labels");
        if (labels ? s.nextElementSibling !== labels : svg.lastElementChild !== s) labels ? svg.insertBefore(s, labels) : svg.appendChild(s);
        requestAnimationFrame(() => s.classList.add("lift"));
      });
      // the red button on the calendar really works
      if (s.classList.contains("push")) s.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        s.classList.remove("pressed"); void s.getBBox(); s.classList.add("pressed");
        confetti(e.clientX, e.clientY);
      });
      s.addEventListener("mouseleave", () => s.classList.remove("lift"));
    });
    svg.addEventListener("mouseleave", () => list.forEach((o) => o.classList.remove("lift")));
    if (reduce || !list.length) return;
    const iv = setInterval(() => {
      if (!document.contains(svg)) return clearInterval(iv);
      const s = list[(Math.random() * list.length) | 0];
      if (s.classList.contains("lift")) return;
      s.classList.add("wiggle"); setTimeout(() => s.classList.remove("wiggle"), 900);
    }, 2200);
  }
  function snow(cv) {
    if (reduce || !cv) return;
    const g = cv.getContext("2d");
    let W, H, flakes = [];
    const size = () => { W = cv.width = cv.offsetWidth; H = cv.height = cv.offsetHeight; };
    size(); new ResizeObserver(size).observe(cv);
    flakes = Array.from({ length: 45 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 0.6 + Math.random() * 1.8, s: 0.25 + Math.random() * 0.6, d: Math.random() * 6 }));
    (function tick(t) {
      if (!document.contains(cv)) return;
      g.clearRect(0, 0, W, H); g.fillStyle = "rgba(255,255,255,.9)";
      flakes.forEach((f) => {
        f.y += f.s; f.x += Math.sin(t / 1200 + f.d) * 0.3;
        if (f.y > H + 3) { f.y = -3; f.x = Math.random() * W; }
        g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill();
      });
      requestAnimationFrame(tick);
    })(0);
  }

  /* ================= the monthly spread ================= */
  // builds the spread: picture + clickable areas + (november) walking Blucifer
  function spread(mo, big) {
    if (mo.svg) return svgSpread(mo, big);
    const el = document.createElement("div");
    el.className = "spread" + (big ? " big" : "");
    const [W, H] = mo.size || [776, 1046];
    const img = esc(url(mo.image));
    // each photo on the spread is a "piece" cut from the picture, so it can lift on hover
    const piece = (p, tag, extra) => {
      const [x, y, w, h] = p.box;
      const st = `left:${x / W * 100}%;top:${y / H * 100}%;width:${w / W * 100}%;height:${h / H * 100}%;` +
        `background-image:url('${img}');background-size:${W / w * 100}% ${H / h * 100}%;` +
        `background-position:${x / (W - w) * 100}% ${y / (H - h) * 100}%`;
      return `<${tag} class="piece${p.url ? " hot" : ""}" style="${st}" ${extra || ""}>${p.url ? `<span>check it out ↗</span>` : ""}</${tag}>`;
    };
    el.innerHTML = `<img class="base" src="${img}" alt="the monthly: ${esc(mo.month)}">` +
      (mo.pieces || []).map((p) => p.url
        ? piece(p, "a", `href="${esc(p.url)}" target="_blank" rel="noopener" aria-label="${esc(p.label || p.url)}"`)
        : piece(p, "div")).join("") +
      (mo.blucifer ? `
        <img class="blu" src="${url("assets/monthly/blucifer.png")}" alt="chubby Blucifer">
        <span class="boom b1">BOOM</span><span class="boom b2">BOOM</span><span class="boom b3">BOOM</span>` : "");
    if (mo.blucifer && !reduce) {
      const blu = $(".blu", el), booms = [...el.querySelectorAll(".boom")];
      let step = 0;
      const iv = setInterval(() => {
        if (!document.contains(el)) return clearInterval(iv);
        const i = step % 4;                       // three heavy steps, then a little pause
        blu.classList.toggle("left", step % 2 === 0);
        blu.classList.toggle("right", step % 2 === 1);
        if (i < 3) {
          booms[i].classList.remove("pop"); void booms[i].offsetWidth; booms[i].classList.add("pop");
          el.classList.remove("thud"); void el.offsetWidth; el.classList.add("thud");
        } else booms.forEach((b) => b.classList.remove("pop"));
        step++;
      }, 650);
    } else el.querySelectorAll(".boom").forEach((b) => b.classList.add("still"));
    if (!big) el.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      modal(spread(mo, true));
    });
    return el;
  }
  // a spread made from an .svg: text stays sharp, and groups marked class="lift" rise on hover
  function svgSpread(mo, big) {
    const el = document.createElement("div");
    el.className = "spread svg-spread" + (big ? " big" : "");
    el.innerHTML = mo.image ? `<img class="base" src="${esc(url(mo.image))}" alt="the monthly: ${esc(mo.month)}">` : "";
    loadSvg(mo.svg).then((txt) => {
      if (!txt) return;
      el.innerHTML = txt;
      el.querySelectorAll("image").forEach((im) => im.setAttribute("href", url(im.getAttribute("href"))));
      const blu = $(".blu", el), booms = [...el.querySelectorAll(".boom")];
      if (!blu) return;
      if (reduce) return booms.forEach((b) => b.classList.add("still"));
      let step = 0;
      const iv = setInterval(() => {
        if (!document.contains(el)) return clearInterval(iv);
        const i = step % 4;                       // three heavy steps, then a little pause
        blu.classList.toggle("left", step % 2 === 0);
        blu.classList.toggle("right", step % 2 === 1);
        if (i < 3) {
          booms[i].classList.remove("pop"); void booms[i].getBBox(); booms[i].classList.add("pop");
          el.classList.remove("thud"); void el.offsetWidth; el.classList.add("thud");
        } else booms.forEach((b) => b.classList.remove("pop"));
        step++;
      }, 650);
    });
    if (!big) el.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      modal(svgSpread(mo, true));
    });
    return el;
  }
  function monthly(root) {
    const cur = (S.monthly || [])[0];
    if (!cur) { root.innerHTML = ""; return; }
    root.innerHTML = "";
    root.append(spread(cur));
    const more = document.createElement("a");
    more.className = "more"; more.href = url("archive/index.html"); more.textContent = "past months →";
    root.append(more);
  }
  function archive(root) {
    const list = S.monthly || [];
    root.innerHTML = list.length ? "" : `<p>nothing here yet!</p>`;
    list.forEach((mo) => {
      const card = document.createElement("figure");
      card.className = "arch-card";
      card.append(spread(mo));
      const cap = document.createElement("figcaption"); cap.textContent = mo.month;
      card.append(cap);
      root.append(card);
    });
  }

  /* ================= music ================= */
  function music(root) {
    const list = S.music || [];
    const r = S.record || {};
    root.innerHTML = `
      <h2 class="section-title">music i&rsquo;m listening to</h2>
      <div class="music">
        <div class="music-top">
          <div class="record ${r.cover ? "has-cover" : ""}" title="${esc(r.song)} · ${esc(r.artist)}">
            ${r.cover ? `<img class="sleeve" src="${esc(url(r.cover))}" alt="${esc(r.song)} cover">` : ""}
            <div class="disc"><div class="label"><b>${esc(r.song)}</b><small>${esc(r.artist)}</small></div></div>
          </div>
          ${S.musicIntro ? `<p class="music-intro">${esc(S.musicIntro)}</p>` : ""}
        </div>
        <div>
          <ol>${list.map((s) => {
            const t = `${esc(s.song)} <span>by</span> <b>${esc(s.artist)}</b>`;
            return `<li>${s.link ? `<a href="${esc(s.link)}" target="_blank" rel="noopener">${t}</a>` : t}</li>`;
          }).join("")}</ol>
        </div>
      </div>`;
  }

  /* ================= flip-through frame stack ================= */
  const baseName = (p) => (p || "").split("/").pop().replace(/\.[^.]+$/, "");
  function frameLink(f) { return f.link || `writing/${baseName(f.image)}.html`; }
  function stack(root) {
    const frames = S.frames || [];
    const box = $(".stack", root);
    const poses = ["rotate(-2deg)", "translate(5%, -6%) rotate(3deg)", "translate(7%, 4%) rotate(-1.5deg)", "translate(-4%, 5%) rotate(2.5deg)", "translate(-6%, -4%) rotate(-4deg)"];
    let order = frames.map((_, i) => i);
    const els = frames.map((f, idx) => {
      const el = document.createElement("div");
      el.className = "frame" + (f.button ? " is-button" : "");
      const href = url(frameLink(f));
      const pic = `<img src="${esc(url(f.image))}" alt="${esc(f.title)}" draggable="false" style="${f.focus ? `object-position:${esc(f.focus)}` : ""}">`;
      el.innerHTML = `<div class="pic">${f.button ? `<div class="fit">${pic}<button class="red-hit" aria-label="push the button"></button></div>` : pic}</div>
        <div class="caption">
          <div><h3>${esc(f.title)}</h3>${f.note ? `<small>${esc(f.note)}</small>` : ""}</div>
          <div class="go-wrap"><a class="go" href="${esc(href)}" ${isExt(frameLink(f)) && !f.button ? 'target="_blank" rel="noopener"' : ""}>${esc(f.open || "open →")}</a>${f.warn ? `<small class="go-note">${esc(f.warn)}</small>` : ""}</div>
        </div>
        <span class="tap-hint">tap to flip</span>`;
      if (f.button) {
        const boom = (e) => {
          e.preventDefault(); e.stopPropagation();
          if (order[0] !== idx) return;
          confetti(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2);
          el.classList.add("pressed");
          setTimeout(() => (location.href = href), 1500);
        };
        $(".red-hit", el).addEventListener("click", boom);
        $(".go", el).addEventListener("click", boom);
      }
      box.append(el);
      return el;
    });
    function layout() {
      order.forEach((idx, pos) => {
        const el = els[idx];
        el.style.zIndex = frames.length - pos;
        el.style.transform = poses[pos % poses.length];
        el.classList.toggle("top", pos === 0);
        el.querySelectorAll("a, button").forEach((a) => (a.tabIndex = pos === 0 ? 0 : -1));
      });
      const dots = $(".dots", root);
      if (dots) dots.innerHTML = frames.map((_, i) => `<span class="${order[0] === i ? "on" : ""}"></span>`).join("");
    }
    let busy = false;
    function next() {
      if (busy || frames.length < 2) return;
      busy = true;
      const el = els[order[0]];
      el.classList.add("flipping");
      setTimeout(() => { el.classList.remove("flipping"); order.push(order.shift()); layout(); busy = false; }, 420);
    }
    function prev() { if (busy || frames.length < 2) return; order.unshift(order.pop()); layout(); }
    // tapping a picture flips to the next one (buttons and links inside keep working)
    els.forEach((el, idx) => el.addEventListener("click", (e) => {
      if (e.target.closest("a, button")) return;
      if (order[0] !== idx) { order = [idx, ...order.filter((i) => i !== idx)]; layout(); return; }
      next();
    }));
    $(".arrow.prev", root).onclick = (e) => { e.stopPropagation(); prev(); };
    $(".arrow.next", root).onclick = (e) => { e.stopPropagation(); next(); };
    // swipe on phones
    let sx = null;
    box.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
    box.addEventListener("touchend", (e) => {
      if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 40) { e.preventDefault(); (dx < 0 ? next : prev)(); }
    });
    document.addEventListener("keydown", (e) => {
      if (e.target.closest("input, textarea") || $(".modal")) return;
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    });
    layout();
  }

  /* ================= writing ================= */
  function pieceFocus(w) {
    if (w.focus) return w.focus;
    const f = (S.frames || []).find((fr) => baseName(fr.image) === w.name);
    return (f && f.focus) || "";
  }
  function pieceImage(w) {
    if (w.image) return w.image;
    const f = (S.frames || []).find((fr) => baseName(fr.image) === w.name);
    return f ? f.image : `assets/frames/${w.name}.jpg`;
  }
  const fmtDate = (d) => {
    if (!d) return "";
    const [yy, mm, dd] = d.split("-").map(Number);
    return new Date(yy, (mm || 1) - 1, dd || 1).toLocaleDateString("en", dd ? { month: "long", day: "numeric", year: "numeric" } : { month: "long", year: "numeric" }).toLowerCase();
  };
  const newest = (a, b) => (b.date || "").localeCompare(a.date || "");
  function chips(box, values, onPick) {
    if (!box || values.length < 2) return;
    box.innerHTML = ["all", ...values].map((t, i) => `<button class="${i ? "" : "on"}" data-t="${esc(t)}">${esc(t)}</button>`).join("");
    box.onclick = (e) => {
      const b = e.target.closest("button"); if (!b) return;
      box.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
      onPick(b.dataset.t === "all" ? null : b.dataset.t);
    };
  }
  function writingList(root) {
    const all = [...(S.writing || [])].sort(newest);
    const draw = (tag) => {
      root.innerHTML = all.filter((w) => !tag || (w.tags || []).includes(tag)).map((w) => `
        <li><a href="${esc(url(`writing/${w.name}.html`))}">
          <div class="thumb" style="background-image:url('${esc(url(pieceImage(w)))}');${pieceFocus(w) ? `background-position:${esc(pieceFocus(w))}` : ""}"></div>
          <div><h2>${esc(w.title)}</h2>${w.blurb ? `<p>${esc(w.blurb)}</p>` : ""}${(w.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
          <span class="meta">${esc(fmtDate(w.date))}</span></a></li>`).join("") || `<li><p style="padding:20px 0">nothing here yet!</p></li>`;
      noWidows(root);
    };
    chips($("#writing-filters"), S.writingCategories || [...new Set(all.flatMap((w) => w.tags || []))], draw);
    draw(null);
  }
  function piecePage(root) {
    const list = [...(S.writing || [])].sort(newest);
    const i = list.findIndex((w) => w.name === body.dataset.piece);
    const w = list[i] || {};
    const hero = $(".hero", root);
    if (hero) { hero.src = url(pieceImage(w)); hero.hidden = false; hero.style.objectPosition = pieceFocus(w); hero.onerror = () => (hero.hidden = true); }
    const date = $(".date", root);
    if (date && !date.textContent.trim()) date.textContent = fmtDate(w.date);
    const nav = $(".piece-nav", root);
    if (nav) {
      const newer = list[i - 1], older = list[i + 1];
      nav.innerHTML = `<span>${older ? `<a href="${esc(older.name)}.html">← ${esc(older.title)}</a>` : ""}</span>
        <a href="index.html">all writing</a>
        <span>${newer ? `<a href="${esc(newer.name)}.html">${esc(newer.title)} →</a>` : ""}</span>`;
    }
  }

  /* ================= stuff i've made ================= */
  function madeGrid(root) {
    const all = S.made || [];
    let dir = "new", cat = null;
    const draw = () => {
      const list = all.filter((w) => !cat || w.category === cat).sort((a, b) => dir === "new" ? newest(a, b) : newest(b, a));
      root.innerHTML = list.map((w) => {
        const ext = isExt(w.link);
        return `<a class="made-card" href="${esc(url(w.link))}" ${ext ? 'target="_blank" rel="noopener"' : ""}>
          <div class="thumb">${w.image ? `<img src="${esc(url(w.image))}" alt="" loading="lazy">` : ""}</div>
          <h3>${esc(w.title)}${ext ? " ↗" : ""}</h3>
          <div class="labels">${[w.kind, fmtDate(w.date)].filter(Boolean).map(esc).join(" · ")}</div>
          ${w.blurb ? `<p>${esc(w.blurb)}</p>` : ""}</a>`;
      }).join("") || `<p>nothing here yet!</p>`;
      noWidows(root);
    };
    const sort = $("#made-sort");
    if (sort) sort.onchange = () => { dir = sort.value; draw(); };
    const cats = S.madeCategories || [...new Set(all.map((w) => w.category).filter(Boolean))];
    chips($("#made-filters"), cats, (k) => { cat = k; draw(); });
    draw();
  }

  /* ================= photo gallery (project pages) ================= */
  function gallery(root) {
    const imgs = [...root.querySelectorAll("img")];
    imgs.forEach((im, i) => im.addEventListener("click", () => {
      let k = i;
      const wrap = document.createElement("div"); wrap.className = "gal-view";
      wrap.innerHTML = `<button class="gal-arrow l" aria-label="previous">‹</button><img alt=""><button class="gal-arrow r" aria-label="next">›</button><div class="gal-count"></div>`;
      const show = () => { $("img", wrap).src = imgs[k].src; $("img", wrap).alt = imgs[k].alt; $(".gal-count", wrap).textContent = `${k + 1} / ${imgs.length}`; };
      $(".l", wrap).onclick = () => { k = (k - 1 + imgs.length) % imgs.length; show(); };
      $(".r", wrap).onclick = () => { k = (k + 1) % imgs.length; show(); };
      const key = (e) => { if (e.key === "ArrowLeft") $(".l", wrap).click(); if (e.key === "ArrowRight") $(".r", wrap).click(); };
      document.addEventListener("keydown", key);
      show(); modal(wrap, () => document.removeEventListener("keydown", key));
    }));
  }

  /* ================= the little blog post under the frames ================= */
  function homePost(root) {
    const P = S.homePost;
    if (!P) { root.remove(); return; }
    root.innerHTML = `<h2 class="section-title">${esc(P.title || "")}</h2>
      ${(P.body || []).map((p) => `<p>${esc(p)}</p>`).join("")}
      ${P.note ? `<p class="post-note">${esc(P.note)}</p>` : ""}`;
  }

  /* ================= no widows: the last two words of a line of text always stay together ================= */
  function noWidows(scope) {
    scope.querySelectorAll("p, li, dd, small, figcaption, h1, h2, h3, .labels, .music-intro").forEach((el) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let last = null; while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) last = walker.currentNode;
      if (!last || el.textContent.trim().split(/\s+/).length < 4) return;
      last.nodeValue = last.nodeValue.replace(/\s+(\S+)\s*$/, (m, w) => "\u00a0" + w);
    });
  }

  /* ================= about ================= */
  function aboutPage(root) {
    const A = S.about || {};
    root.innerHTML = `
      <div>${A.photo ? `<img class="photo" src="${esc(url(A.photo))}" alt="a photo of me">` : ""}</div>
      <div>
        <div class="kicker">about me</div>
        <h1>${esc(A.hello || "about")}</h1>
        <div class="bio">${(A.bio || []).map((p) => `<p>${esc(p)}</p>`).join("")}</div>
        ${(A.currently || []).length ? `<h2>currently</h2><dl class="currently">${A.currently.map((c) => `<dt>${esc(c.label)}</dt><dd>${esc(c.value)}</dd>`).join("")}</dl>` : ""}
        <h2>elsewhere</h2>
        <ul class="links">${(S.links || []).map((l) => `<li><a href="${esc(url(l.url))}" target="_blank" rel="noopener">${esc(l.label)} ↗</a></li>`).join("")}</ul>
        ${A.contact ? `<h2>say hi</h2><p><a href="mailto:${esc(A.contact)}">${esc(A.contact)}</a></p>` : ""}
      </div>`;
  }

  /* ================= wire up whatever is on this page ================= */
  if (PAGE === "home") intro();
  $("#calendar") && calendar($("#calendar"));
  $("#monthly") && monthly($("#monthly"));
  $("#archive-list") && archive($("#archive-list"));
  $("#music") && music($("#music"));
  $("#frames") && stack($("#frames"));
  $("#me-text") && ($("#me-text").textContent = S.me || "");
  $("#home-post") && homePost($("#home-post"));
  noWidows(document.body);
  $("#writing-list") && writingList($("#writing-list"));
  $("article.piece[data-auto]") && piecePage($("article.piece"));
  $("#made-grid") && madeGrid($("#made-grid"));
  document.querySelectorAll(".gallery, .slides").forEach(gallery);
  // the 3D model can't load when index.html is opened by double-clicking it (browsers block that),
  // so after a few seconds, if nothing showed up, say how to see it
  const mb = $("#model");
  if (mb) setTimeout(() => {
    if (mb.querySelector("canvas")) return;
    const n = document.createElement("p"); n.className = "model-note";
    n.innerHTML = location.protocol === "file:"
      ? "the Smiski can’t load when the page is opened straight from the folder. double-click <b>preview.command</b> in the lucky-me folder instead!"
      : "the Smiski didn’t load. try refreshing the page.";
    mb.append(n);
  }, 4000);
  $("#about") && aboutPage($("#about"));
})();
