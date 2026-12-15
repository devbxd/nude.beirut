(() => {
  const WA = "https://wa.me/message/TVSVU5W7NEW3B1";
  // same motion on every device: the brand wants the intro and ticker everywhere
  const reduced = false;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- pieces ---------- */
  // size: l / m / s ; col: grid-column on desktop ; mt: offset
  const pieces = [
    { ref: "NB-01", name: "Mocha Faux Fur Coat", cat: "Coats", tags: ["new", "jackets"],
      imgs: ["fur-coat.jpg", "fur-street.jpg"], contain: [0],
      desc: "Long-pile faux fur in a warm mocha brown. Wide notch lapels, dropped shoulder, cut to fall past the hip. Throw it over denim and a white tank.",
      details: ["Faux fur, long pile", "Notch lapel, open front", "Mid-thigh length", "Styled with ripped wide-leg denim"],
      size: "l", col: "1 / 6" },
    { ref: "NB-02", name: "Bordeaux Corset Gown", cat: "Evening", tags: ["evening", "corsets"],
      imgs: ["bordeaux-front.jpg", "bordeaux-back.jpg"],
      desc: "Strapless satin gown with a boned corset bodice and a soft drape across the waist. Column skirt, floor length, a quiet slit at the back.",
      details: ["Satin", "Boned corset bodice", "Draped waist", "Floor length"],
      size: "l", col: "7 / 12", mt: "12vw" },
    { ref: "NB-04", name: "Roma Western Set", cat: "Sets", tags: ["sets", "corsets"],
      imgs: ["roma-flat.jpg", "roma-street.jpg"], contain: [0],
      desc: "Our western set. An oversized ivory shirt with bell cuffs over a tiered ruffle mini, cinched with a laced leather halter. Finished with stitched boots and a worn leather bag.",
      details: ["Ivory shirt, bell cuffs", "Tiered ruffle mini skirt", "Laced leather halter", "Western boots and shoulder bag"],
      size: "m", col: "3 / 8" },
    { ref: "NB-06", name: "Espresso Moto Jacket", cat: "Jackets", tags: ["jackets", "sets"],
      imgs: ["moto-set.jpg"], contain: [0],
      desc: "Cropped leather jacket in espresso with gathered sleeves, eyelet trims and a double buckle belt. Laced cuffs. Worn over a black catsuit with slouch wedge boots.",
      details: ["Leather look", "Gathered sleeves, laced cuffs", "Double buckle belt", "Black catsuit and slouch boots"],
      size: "m", col: "9 / 13", mt: "8vw" },
    { ref: "NB-03", name: "Ivory Mandarin Playsuit", cat: "New In", tags: ["new"],
      imgs: ["ivory-romper.jpg"],
      desc: "A sharp ivory playsuit with a stand collar, front zip and short set-in sleeves. Tailored at the waist. We wear it with black over-the-knee boots.",
      details: ["Stand collar", "Front zip", "Short sleeves", "Tailored waist"],
      size: "m", col: "1 / 5" },
    { ref: "NB-05", name: "Camel Cape Playsuit", cat: "Sets", tags: ["sets", "new"],
      imgs: ["camel-cape.jpg"], contain: [0],
      desc: "Strapless bandeau playsuit in camel with a high-neck cape that falls into full balloon sleeves. Head to toe in one colour, with suede slouch boots and a soft clutch.",
      details: ["Strapless bandeau", "High-neck cape sleeves", "Suede slouch boots", "Matching clutch"],
      size: "m", col: "6 / 11", mt: "10vw" },
    { ref: "NB-07", name: "Contrast Shearling Jacket", cat: "Jackets", tags: ["jackets"],
      imgs: ["g-shearling.jpg"], contain: [0], small: true,
      desc: "Cream shearling body with tweed balloon sleeves, a dark collar and a buckled waist. Studded at the pockets, laced at the cuffs.",
      details: ["Cream shearling body", "Tweed sleeves", "Buckled waist", "Laced cuffs"],
      size: "s", col: "1 / 4" },
    { ref: "NB-08", name: "Chocolate Halter Set", cat: "Corsets", tags: ["corsets", "sets"],
      imgs: ["g-halter-set.jpg"], small: true,
      desc: "Laced halter top with high-rise wide trousers, both in deep chocolate. A set that does the work for you.",
      details: ["Laced halter top", "High-rise wide trousers", "Chocolate brown"],
      size: "s", col: "4 / 7" },
    { ref: "NB-09", name: "Fringe Bouclé Blazer", cat: "Jackets", tags: ["jackets", "new"],
      imgs: ["g-fringe.jpg"], small: true,
      desc: "Gold-beige textured blazer with fringe along the sleeves and hem. Stand collar, nipped waist. Over cream tailored shorts.",
      details: ["Textured weave", "Fringe detail", "Stand collar"],
      size: "s", col: "7 / 10" },
    { ref: "NB-10", name: "Layered Plaid Skirt", cat: "Skirts", tags: ["sets"],
      imgs: ["g-skirt.jpg"], contain: [0], small: true,
      desc: "Handkerchief skirt in two layers: open mesh over brown plaid, on a studded waistband with a wide buckled belt.",
      details: ["Mesh over plaid", "Asymmetric hem", "Buckled belt"],
      size: "s", col: "10 / 13" }
  ];
  const byRef = Object.fromEntries(pieces.map(p => [p.ref, p]));

  /* ---------- grid ---------- */
  const grid = document.getElementById("grid");
  grid.innerHTML = pieces.map(p => `
    <article class="card card--${p.size}" data-ref="${p.ref}" data-tags="${p.tags.join(" ")}"
      style="grid-column:${p.col};${p.mt ? `margin-top:${p.mt}` : ""}" tabindex="0">
      <div class="card__img">
        <span class="card__ref">${p.ref}</span>
        ${p.imgs.map((src, i) => `<img src="img/${src}" alt="${p.name}" loading="lazy" class="${(p.contain || []).includes(i) && !p.small ? "contain" : ""}">`).join("")}
      </div>
      <div class="card__meta">
        <div>
          <h3 class="card__name">${p.name}</h3>
          <span class="card__more">Discover</span>
        </div>
        <span class="card__cat">${p.cat}</span>
      </div>
    </article>`).join("");

  // counts in category list
  document.querySelectorAll(".cats__list a").forEach(a => {
    const n = pieces.filter(p => p.tags.includes(a.dataset.filter)).length;
    a.querySelector(".c").textContent = String(n).padStart(2, "0");
  });

  const filterBtns = document.querySelectorAll(".coll__filters button");
  function applyFilter(f) {
    filterBtns.forEach(b => b.classList.toggle("is-on", b.dataset.f === f));
    grid.classList.toggle("flat", f !== "all");
    grid.querySelectorAll(".card").forEach((c, i) => {
      const show = f === "all" || c.dataset.tags.split(" ").includes(f);
      c.classList.toggle("hide", !show);
      if (show && !reduced) {
        c.classList.add("enter");
        setTimeout(() => c.classList.remove("enter"), 30 + i * 50);
      }
    });
  }
  filterBtns.forEach(b => b.addEventListener("click", () => applyFilter(b.dataset.f)));

  /* ---------- panel ---------- */
  const panel = document.getElementById("panel");
  const $ = id => document.getElementById(id);
  let lastFocus = null;

  function openPiece(ref) {
    const p = byRef[ref];
    if (!p) return;
    lastFocus = document.activeElement;
    $("p-ref").textContent = `${p.ref}  /  Fall Winter 2026`;
    $("p-ref2").textContent = p.ref;
    $("p-name").textContent = p.name;
    $("p-cat").textContent = p.cat;
    $("p-desc").textContent = p.desc;
    $("p-details").innerHTML = p.details.map(d => `<li>${d}</li>`).join("");
    $("p-media").innerHTML = p.imgs.map((src, i) => {
      const cls = p.small ? "small" : (p.contain || []).includes(i) ? "contain" : "";
      return `<img src="img/${src}" alt="${p.name}" class="${cls}">`;
    }).join("");
    $("p-media").scrollTop = 0;
    $("p-wa").href = WA;
    panel.classList.add("open");
    dock.classList.remove("on");
    panel.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    setTimeout(() => panel.querySelector(".panel__close").focus(), 400);
  }
  function closePiece() {
    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  panel.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", closePiece));
  addEventListener("keydown", e => {
    if (e.key === "Escape" && panel.classList.contains("open")) closePiece();
    if (e.key === "Enter" && e.target.classList?.contains("card")) openPiece(e.target.dataset.ref);
  });
  grid.addEventListener("click", e => {
    const c = e.target.closest(".card");
    if (c) openPiece(c.dataset.ref);
  });
  document.querySelectorAll("[data-open]").forEach(el =>
    el.addEventListener("click", () => openPiece(el.dataset.open)));

  /* ---------- mobile menu ---------- */
  const menuBtn = $("menuBtn");
  const menu = $("menu");
  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    document.body.classList.toggle("is-locked", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-hidden", String(!open));
  }
  menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));

  /* ---------- smooth anchors ---------- */
  document.querySelectorAll("[data-link], .cats__list a").forEach(a => {
    a.addEventListener("click", e => {
      const id = a.getAttribute("href");
      if (!id || !id.startsWith("#")) return;
      e.preventDefault();
      setMenu(false);
      if (a.dataset.filter) applyFilter(a.dataset.filter);
      const t = id === "#top" ? document.body : document.querySelector(id);
      if (t) t.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    });
  });

  /* ---------- loader ---------- */
  const count = document.querySelector(".loader__count");
  const imgs = [...document.querySelectorAll(".hero img")];
  let done = 0;
  const tick = () => {
    done++;
    count.textContent = String(Math.round((done / imgs.length) * 100)).padStart(2, "0");
  };
  const loads = imgs.map(img => img.complete ? Promise.resolve(tick()) :
    new Promise(r => { img.onload = img.onerror = () => { tick(); r(); }; }));
  const fontsReady = (document.fonts ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 800))]) : Promise.resolve())
    .then(() => document.body.classList.add("fonts-ok"));
  const minWait = fontsReady.then(() => new Promise(r => setTimeout(r, reduced ? 0 : 2200)));
  Promise.all([Promise.all(loads), minWait]).then(() => {
    count.textContent = "100";
    document.body.classList.remove("is-loading");
    document.body.classList.add("is-loaded");
  });

  /* ---------- clock ---------- */
  const clock = $("clock");
  const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Beirut" });
  const clock2 = document.querySelector(".clock2");
  const setClock = () => { clock.textContent = clock2.textContent = fmt.format(new Date()); };
  setClock(); setInterval(setClock, 20000);
  $("year").textContent = new Date().getFullYear();

  /* ---------- reveal ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  // intro text: word by word as you scroll
  const rt = document.querySelector(".reveal-text");
  if (rt) {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part.trim()) { frag.appendChild(document.createTextNode(part)); return; }
            const s = document.createElement("span"); s.className = "wd"; s.textContent = part; frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(rt);
  }
  const words = rt ? [...rt.querySelectorAll(".wd")] : [];

  /* ---------- scroll-driven bits ---------- */
  const look = document.querySelector(".look");
  const track = document.querySelector(".look__track");
  const intro = document.querySelector(".look__intro");

  const head = document.querySelector(".head");
  const dock = $("dock");
  const order = $("order");
  let lastY = scrollY;

  function onScroll() {
    const vh = innerHeight;
    const y = scrollY;

    head.classList.toggle("solid", y > 20);
    head.classList.toggle("up", innerWidth <= 720 && y > lastY && y > 120 && !document.body.classList.contains("menu-open"));
    if (innerWidth <= 720) {
      const oTop = order.getBoundingClientRect().top;
      dock.classList.toggle("on", y > vh * 0.8 && oTop > vh * 0.6 && !panel.classList.contains("open"));
    }
    lastY = y;

    if (words.length) {
      const r = rt.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const lit = Math.floor(p * words.length * 1.15);
      words.forEach((w, i) => w.classList.toggle("on", i < lit));
    }

    if (innerWidth > 720) {
      const r = look.getBoundingClientRect();
      const total = look.offsetHeight - vh;
      const p = Math.min(1, Math.max(0, -r.top / total));
      const max = Math.max(0, track.scrollWidth - innerWidth);
      track.style.transform = `translate3d(${-p * max}px,0,0)`;
    }

  }
  // lookbook intro: inside the moving track on desktop, above it on phones
  const sticky = document.querySelector(".look__sticky");
  function placeIntro() {
    if (innerWidth > 720) { if (intro.parentElement !== track) track.prepend(intro); }
    else { if (intro.parentElement !== sticky) sticky.prepend(intro); track.style.transform = ""; }
  }
  placeIntro();
  addEventListener("resize", placeIntro);

  // ticker: fill the width, constant calm speed
  const tk = document.querySelector(".ticker__track");
  function buildTicker() {
    if (!tk.dataset.base) tk.dataset.base = tk.innerHTML;
    const base = tk.dataset.base;
    tk.innerHTML = base;
    let set = base;
    while (tk.scrollWidth < innerWidth + 200) { set += base; tk.innerHTML = set; }
    const half = tk.scrollWidth;
    tk.innerHTML = set + set;
    tk.style.animationDuration = (half / 45) + "s";
  }
  document.fonts ? document.fonts.ready.then(buildTicker) : buildTicker();
  addEventListener("resize", buildTicker);

  let ticking = false;
  addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(() => { onScroll(); ticking = false; }); ticking = true; }
  }, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  /* ---------- pointer: cursor + category preview ---------- */
  if (fine) {
    const cur = document.querySelector(".cursor");
    const prev = document.querySelector(".cats__preview");
    let x = 0, y = 0, cx = 0, cy = 0, px = 0, py = 0;
    addEventListener("mousemove", e => { x = e.clientX; y = e.clientY; });
    const loop = () => {
      cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
      px += (x - px) * 0.1; py += (y - py) * 0.1;
      cur.style.translate = `${cx}px ${cy}px`;
      prev.style.left = (innerWidth * 0.74) + "px"; prev.style.top = py + "px";
      requestAnimationFrame(loop);
    };
    loop();

    document.addEventListener("mouseover", e => {
      const hit = e.target.closest(".card, .look__item");
      cur.classList.toggle("on", !!hit);
    });

    document.querySelectorAll(".cats__list a").forEach(a => {
      a.addEventListener("mouseenter", () => {
        prev.classList.add("on");
        prev.querySelectorAll("img").forEach(i => i.classList.toggle("on", i.dataset.for === a.dataset.filter));
      });
      a.addEventListener("mouseleave", () => prev.classList.remove("on"));
    });
  }
})();
