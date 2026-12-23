/* Nexus demo · one page, hash routes: #home #inbox #timeline #results #spend #room-<ws>. Sample data from data.js. */
{
const D = window.NX;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const WS = Object.fromEntries(D.WS.map((w) => [w.id, w]));
const ROUND = (n) => "$" + n.toFixed(2);
const icon = (id) => `<svg viewBox="0 0 24 24">${D.ICON[id]}</svg>`;
const I = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  log: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="20" height="20"><path d="M3 20h18M5 16l4-5 4 3 6-7"/></svg>',
};

/* ---------------- shared state ---------------- */
const S = {
  needs: D.NEEDS.map((n) => ({ ...n })), decided: [...D.DECIDED], running: Object.fromEntries(D.WS.map((w) => [w.id, true])),
  inboxSel: null, inboxFilter: "all", tlRange: 1, rOpen: { td: true }, rMore: false, spOn: Object.fromEntries(D.WS.map((w) => [w.id, true])),
  spRange: "month", needsHidden: (() => { try { return !!localStorage.getItem("nx-needs-hidden"); } catch (_) { return false; } })(), agentSel: {}, agentAuto: {}, agentPaused: {}, logs: JSON.parse(JSON.stringify(D.ROOM_LOG)), replies: {},
};
const needCount = (ws) => S.needs.filter((n) => n.ws === ws).length;
let cleanup = [];
const onLeave = (fn) => cleanup.push(fn);

/* ---------------- toast & tooltip ---------------- */
let tt;
function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => el.classList.remove("on"), 2200); }
function tip(e, html) { const el = $("#tip"); if (!html) { el.classList.remove("on"); return; } el.innerHTML = html; el.classList.add("on");
  const w = el.offsetWidth; el.style.left = Math.min(innerWidth - w - 10, e.clientX + 14) + "px"; el.style.top = e.clientY + 16 + "px"; }

/* ---------------- decide an item (Home and Inbox share this) ---------------- */
function decide(id, how) {
  const i = S.needs.findIndex((n) => n.id === id); if (i < 0) return;
  const n = S.needs[i]; S.needs.splice(i, 1);
  S.decided.unshift([n.title, n.ws, how === "approve" ? "Approved" : how === "hold" ? "Held" : "Skipped", "just now"]);
  const ag = (D.AGENTS[n.ws] || []).find((a) => a.st === "needs" && n.by.startsWith(a.name)); if (ag) ag.st = "working";
  S.logs[n.ws].unshift([`You ${how === "approve" ? "approved" : how === "hold" ? "held" : "skipped"} "${n.title}"`, "now"]);
  updateBadges();
  toast(how === "approve" ? `Approved · ${WS[n.ws].name} carries on` : how === "hold" ? "Held · it waits for your note" : `Skipped · ${WS[n.ws].name} won't do it`);
}
function updateBadges() { const n = S.needs.length, b = $("#railBadge"); b.textContent = n; b.style.display = n ? "" : "none"; }

/* =================================================================== HOME */
function viewHome(el) {
  el.classList.add("home");
  const W = D.WS.filter((w) => w.x);
  el.innerHTML = `
  <div class="viewport" id="viewport"><div class="stage" id="stage">
    <img class="art" src="assets/city.webp" srcset="assets/city-1400.webp 1400w, assets/city.webp 2581w" sizes="(max-width: 860px) 1400px, 100vw" alt="A night-time city map. Nexus sits at the centre, joined by glowing roads to five districts: Trading, Social, Network, Learn and Ladder.">
    ${life()}
    <div class="vignette"></div>
    <div class="core" aria-hidden="true"><i></i><i></i><i></i></div>
    ${W.map((w, i) => `<a class="district" href="#room-${w.id}" id="d-${w.id}" data-ws="${w.id}" style="--c:${w.c};--i:${i};left:${w.x / 25.81}%;top:${w.y / 13.86}%" aria-label="${w.name}: open the room">
      <span class="halo"></span>
      <span class="chip" style="left:${50 + (w.cx - w.x) / (2581 * .15) * 100}%;top:${50 + (w.cy - w.y) / (2581 * .15 / 1.6) * 100}%"><span class="gl">${icon(w.id)}</span>${w.name}<span data-badge="${w.id}"></span></span></a>`).join("")}
  </div></div>
  <div class="hud">
    <header class="mhead"><span class="mlogo"><svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="#2FD8B8" stroke-width="2.6"><path d="M20 5l15 15-15 15L5 20z" opacity=".35"/><circle cx="20" cy="7" r="3.2"/><circle cx="33" cy="20" r="3.2"/><circle cx="20" cy="33" r="3.2"/><circle cx="7" cy="20" r="3.2"/></g><circle cx="20" cy="20" r="3" fill="#2FD8B8"/></svg>NEXUS</span>
      <span class="mpill"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 3 3 10.5l7 2.5 2.5 7z"/></svg>Paper mode</span><span class="mpill">AI spend <b>$0.38</b> / $10</span></header>
    <section class="hero"><div class="date" id="date">–</div><h1 class="big"><b id="needN">${S.needs.length}</b> <span id="needW">need you</span></h1><p class="sub" id="subline"></p></section>
    <div class="top"><div class="pill"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 3 3 10.5l7 2.5 2.5 7z"/></svg>Paper mode</div>
      <div class="pill spend"><span>AI spend <b>$0.38</b> / $10</span><div class="bar"><i id="spendBar"></i></div></div></div>
    <section class="needpanel glass ${S.needsHidden ? "hid" : ""}" id="needPanel" aria-labelledby="needsH"><header><h2 id="needsH"><span class="nbadge" id="needsCount"></span>Needs you</h2>
      <button class="hidebtn" id="needToggle" aria-expanded="${!S.needsHidden}" aria-controls="needsList" title="Hide or show">${I.chev}</button></header><div id="needsList"></div></section>
    <p class="hint">Swipe the map sideways · tap a district to open it</p>
    <nav class="dcards" id="dcards" aria-label="Districts"></nav>
    <div class="legend"><span><i class="dot" style="background:var(--ok)"></i>Working</span><span><i class="dot" style="background:var(--warn)"></i>Needs you</span><span><i class="dot" style="background:var(--idle)"></i>Idle</span><span><i class="dot" style="background:#4A5266;border-radius:2px"></i>Paused</span></div>
    <div class="demo"><b>Demo</b>Sample data · not connected to real accounts</div>
  </div>
  <div class="card" id="card" role="tooltip"></div>`;

  const stage = $("#stage", el), vp = $("#viewport", el), AR = 2581 / 1386, phone = () => matchMedia("(max-width: 860px)").matches;
  function fit() {
    if (phone()) { stage.style.width = ""; stage.style.height = ""; requestAnimationFrame(() => { vp.scrollLeft = (stage.clientWidth - vp.clientWidth) * .42; }); return; }
    const w = vp.clientWidth, h = vp.clientHeight, sw = Math.min(w * .9, h * AR * .92);
    stage.style.width = sw + "px"; stage.style.height = sw / AR + "px";
  }
  fit(); addEventListener("resize", fit); onLeave(() => removeEventListener("resize", fit));

  const tick = () => { const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kuala_Lumpur", weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    const d = $("#date", el); if (d) d.textContent = `${p.weekday} ${p.day} ${p.month}, ${p.hour}:${p.minute} ${p.dayPeriod.toLowerCase()}`; };
  tick(); const ti = setInterval(tick, 20000); onLeave(() => clearInterval(ti));

  function badges() {
    W.forEach((w) => { const n = needCount(w.id), b = $(`[data-badge="${w.id}"]`, el);
      b.outerHTML = n ? `<span class="need" data-badge="${w.id}">${n}</span>` : `<span class="st ${S.running[w.id] ? (D.AGENTS[w.id].some((a) => a.st === "working") ? "" : "idle") : "paused"}" data-badge="${w.id}"></span>`; });
  }
  function renderNeeds() {
    const n = S.needs.length;
    $("#needsList", el).innerHTML = n ? S.needs.map((x) => `<div class="item" data-id="${x.id}"><span class="dot" style="background:rgb(${WS[x.ws].c})"></span>
      <span class="t"><b>${esc(x.title)}</b><small>${esc(x.by)}</small></span>
      <button class="ic" data-act="approve" data-id="${x.id}" aria-label="Approve ${esc(x.title)}">${I.check}<span>Approve</span></button><button class="ic" data-act="skip" data-id="${x.id}" aria-label="Skip ${esc(x.title)}">${I.x}<span>Skip</span></button></div>`).join("")
      : `<div class="empty">All clear. Your agents will ask when they need you.</div>`;
    $("#needsCount", el).textContent = n;
    $("#subline", el).textContent = n ? "Everything else is running" : "Nothing needs you. Everything is running";
    const b = $("#needN", el); b.classList.add("tick"); setTimeout(() => { b.textContent = n; b.classList.remove("tick"); }, 160);
    $("#needW", el).textContent = n === 1 ? "needs you" : "need you";
    badges(); cards();
  }
  function cards() {
    $("#dcards", el).innerHTML = W.map((w) => { const A = D.AGENTS[w.id], n = needCount(w.id), on = S.running[w.id], wk = A.filter((a) => a.st === "working").length;
      const [v, l] = !on ? [A.length, "Paused"] : n ? [n, n === 1 ? "Needs you" : "Need you"] : [wk || A.length, wk ? "Working" : "Idle"];
      return `<a class="dcard ${on ? "" : "off"}" href="#room-${w.id}" style="--c:${w.c}"><span class="dh"><span class="gl">${icon(w.id)}</span>${w.name}</span><i class="dmore" aria-hidden="true">···</i><b class="num">${v}</b><small>${l}</small></a>`; }).join("");
  }
  renderNeeds();
  $("#needToggle", el).addEventListener("click", () => { S.needsHidden = !S.needsHidden; $("#needPanel", el).classList.toggle("hid", S.needsHidden); $("#needToggle", el).setAttribute("aria-expanded", !S.needsHidden);
    try { localStorage.setItem("nx-needs-hidden", S.needsHidden ? "1" : ""); } catch (_) {} });
  $("#needsList", el).addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const ws = S.needs.find((n) => n.id === b.dataset.id)?.ws;
    b.closest(".item").classList.add("gone"); pulse(ws);
    setTimeout(() => { decide(b.dataset.id, b.dataset.act); renderNeeds(); }, 300);
  });
  const pulse = (id) => { const d = $("#d-" + id, el); if (!d) return; d.classList.add("hot"); setTimeout(() => d.classList.remove("hot"), 1400); };

  const card = $("#card", el);
  function show(id) {
    const w = WS[id], r = $("#d-" + id + " .chip", el).getBoundingClientRect(), mr = el.getBoundingClientRect(), n = needCount(id), A = D.AGENTS[id];
    $$(".district", el).forEach((d) => d.classList.toggle("hot", d.dataset.ws === id));
    if (phone()) return;
    card.style.setProperty("--c", w.c);
    card.innerHTML = `<h3><span class="dot" style="background:rgb(${w.c})"></span>${w.room}<small>${A.length} agents · ${A.filter((a) => a.st === "working").length} working</small></h3>
      <div class="k">${w.kpis.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join("")}</div>
      <p>${n ? `<em>${n} waiting on you.</em> ` : ""}${S.running[id] ? "Now: " + esc((A.find((a) => a.st === "working") || A[0]).now) : "Paused"} · click to open</p>`;
    const cw = 300, ch = card.offsetHeight || 210; let x = r.left - mr.left + r.width / 2 - cw / 2, y = r.top - mr.top - ch - 12, o = "50% 100%";
    if (y < 90) { y = r.bottom - mr.top + 12; o = "50% 0%"; } x = Math.max(16, Math.min(x, mr.width - cw - 16));
    card.style.left = x + "px"; card.style.top = y + "px"; card.style.setProperty("--o", o); card.classList.add("on");
  }
  const hide = () => { card.classList.remove("on"); $$(".district", el).forEach((d) => d.classList.remove("hot")); };
  $$(".district", el).forEach((d) => { d.addEventListener("mouseenter", () => show(d.dataset.ws)); d.addEventListener("focus", () => show(d.dataset.ws)); d.addEventListener("mouseleave", hide); d.addEventListener("blur", hide); });

  setTimeout(() => { const s = $("#spendBar", el); if (s) s.style.width = "3.8%"; }, 60);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let tx = 0, ty = 0, cx = 0, cy = 0, live = true;
    const mv = (e) => { if (phone() || e.pointerType !== "mouse") return; const r = el.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * -14; ty = ((e.clientY - r.top) / r.height - .5) * -10; };
    el.addEventListener("pointermove", mv);
    (function loop() { if (!live) return; cx += (tx - cx) * .06; cy += (ty - cy) * .06; if (!phone()) stage.style.transform = `translate(calc(-50% + ${cx.toFixed(2)}px), calc(-50% + ${cy.toFixed(2)}px))`; requestAnimationFrame(loop); })();
    onLeave(() => { live = false; });
  }
}


/* ---------------- city life: windows, people, cars, live tower screens, billboard ads ---------------- */
const ADS = [
  { bg: ["#3B1D8F", "#0E6BFF"], big: "NEXUS", small: "your AI city", mark: "star" },
  { bg: ["#FF3D8B", "#FF9A3D"], big: "LOOP v7", small: "now playing", mark: "play" },
  { bg: ["#0B8F7A", "#2FD8B8"], big: "+4.8%", small: "paper desk", mark: "up" },
  { bg: ["#7A3CFF", "#C06BFF"], big: "LADDER", small: "next role", mark: "rung" },
  { bg: ["#E8590C", "#FFB86B"], big: "学中文", small: "daily study", mark: "dot" },
  { bg: ["#1D4ED8", "#60A5FA"], big: "CHARM", small: "meet better", mark: "dot" },
];
function affine([tl, tr, bl]) {
  const w = Math.hypot(tr[0] - tl[0], tr[1] - tl[1]), h = Math.hypot(bl[0] - tl[0], bl[1] - tl[1]);
  return { w, h, m: `matrix(${(tr[0] - tl[0]) / w} ${(tr[1] - tl[1]) / w} ${(bl[0] - tl[0]) / h} ${(bl[1] - tl[1]) / h} ${tl[0]} ${tl[1]})` };
}
function ad(a, w, h, id) {
  const tall = h > w * 1.3, fs = Math.min(w * .82 / (a.big.length * .66), h * (tall ? .16 : .38));
  const mk = a.mark === "play" ? `<path d="M${w * .42} ${h * .2} l${w * .2} ${h * .1} l-${w * .2} ${h * .1}z" fill="#fff" opacity=".9"/>`
    : a.mark === "up" ? `<path d="M${w * .2} ${h * .38} L${w * .45} ${h * .25} L${w * .6} ${h * .3} L${w * .8} ${h * .14}" stroke="#fff" stroke-width="${Math.max(2, w * .04)}" fill="none"/>`
    : a.mark === "star" ? `<path d="M${w / 2} ${h * .12} l${w * .05} ${h * .07} l${w * .09} ${h * .01} l-${w * .07} ${h * .05} l${w * .02} ${h * .08} l-${w * .09} -${h * .045} l-${w * .09} ${h * .045} l${w * .02} -${h * .08} l-${w * .07} -${h * .05} l${w * .09} -${h * .01}z" fill="#fff" opacity=".9"/>`
    : `<circle cx="${w * .5}" cy="${h * .24}" r="${Math.min(w, h) * .1}" fill="#fff" opacity=".85"/>`;
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a.bg[0]}"/><stop offset="1" stop-color="${a.bg[1]}"/></linearGradient>
    <rect width="${w}" height="${h}" fill="url(#${id})"/>${tall ? mk : ""}
    <text x="${w / 2}" y="${tall ? h * .62 : h * .58}" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="800" font-size="${fs.toFixed(1)}" fill="#fff">${a.big}</text>
    <text x="${w / 2}" y="${tall ? h * .62 + fs * .9 : h * .86}" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="600" font-size="${(fs * .42).toFixed(1)}" fill="#fff" opacity=".85">${a.small}</text>`;
}
function life() {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let k = 7; const r = () => ((k = (k * 9301 + 49297) % 233280) / 233280);
  const lights = still ? "" : D.LIGHTS.map(([x, y, t]) => `<circle class="tw ${t}" cx="${x}" cy="${y}" r="${(6 + r() * 5).toFixed(1)}" style="animation-duration:${(2.5 + r() * 5).toFixed(1)}s;animation-delay:-${(r() * 8).toFixed(1)}s"/>`).join("");
  // billboards: a stack of ads per screen; CSS fades one in at a time
  const boards = D.BILLBOARDS.map((q, i) => { const { w, h, m } = affine(q), n = ADS.length;
    return `<g transform="${m}"><clipPath id="bc${i}"><rect width="${w}" height="${h}" rx="2"/></clipPath><g clip-path="url(#bc${i})">
      ${ADS.map((a, j) => `<g class="ad" style="animation-duration:${n * 7}s;animation-delay:${-((i * 3 + j) * 7 + i * 1.3)}s">${ad(a, w, h, `ag${i}_${j}`)}</g>`).join("")}
      <rect class="sheen" width="${w}" height="${h * .35}" fill="url(#sheen)"/></g>
      <rect width="${w}" height="${h}" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="1.2"/></g>`; }).join("");
  // tower faces: rows of figures scrolling upward
  const tickers = D.TICKERS.map((q, i) => { const { w, h, m } = affine(q), col = q[3] === "orange" ? "#FFB45C" : "#7FF0E0", rows = 18, rh = h / 11;
    const bars = (off) => Array.from({ length: rows }, (_, j) => { const y = off + j * rh, bw = w * (.25 + r() * .5);
      return `<rect x="${w * .08}" y="${y + rh * .3}" width="${bw}" height="${rh * .38}" rx="1" fill="${j % 4 === 0 ? "#fff" : col}" opacity="${(.55 + r() * .45).toFixed(2)}"/><rect x="${w * .08 + bw + w * .06}" y="${y + rh * .3}" width="${w * (.08 + r() * .12)}" height="${rh * .38}" rx="1" fill="${col}" opacity=".7"/>`; }).join("");
    return `<g transform="${m}"><clipPath id="tc${i}"><rect width="${w}" height="${h}"/></clipPath><g clip-path="url(#tc${i})">
      <rect width="${w}" height="${h}" fill="rgba(6,24,30,.82)"/><g class="ticker" style="--th:${-rows * rh}px;animation-duration:${14 + i * 4}s">${bars(0)}${bars(rows * rh)}</g></g></g>`; }).join("");
  // people and cars on district streets
  const people = [], cars = [], SH = ["#E8EEFF", "#FFB86B", "#7FD3FF", "#FF8FB8", "#B7F0C8", "#C9B6FF"], CC = ["#D9DEE8", "#3B4A66", "#C0392B", "#1F6FB2", "#E8E3D3", "#2B2F38"];
  D.STREETS.forEach(([p, nc, np], i) => {
    const id = "st" + i; people.push(`<path id="${id}" d="${p}" fill="none"/>`);
    for (let j = 0; j < np; j++) { const dur = (18 + r() * 16).toFixed(1), c = SH[Math.floor(r() * SH.length)], fwd = r() > .5;
      people.push(`<g class="person"><g class="bob" style="animation-delay:-${r().toFixed(2)}s"><circle cy="-15" r="3.4" fill="#F1D3B5"/><rect x="-3" y="-11.5" width="6" height="9" rx="2.5" fill="${c}"/><path class="legs" d="M-1.6 -3 L-2.2 3 M1.6 -3 L2.2 3" stroke="#222a3a" stroke-width="2" stroke-linecap="round"/></g>
        <animateMotion dur="${dur}s" begin="-${(r() * 30).toFixed(1)}s" repeatCount="indefinite" keyPoints="${fwd ? "0;1;0" : "1;0;1"}" keyTimes="0;.5;1" calcMode="linear"><mpath href="#${id}"/></animateMotion></g>`); }
    for (let j = 0; j < nc; j++) { const dur = (9 + r() * 7).toFixed(1), c = CC[Math.floor(r() * CC.length)], b = -(r() * 20).toFixed(1);
      cars.push(`<g class="carx"><rect x="-13" y="-6" width="26" height="12" rx="4" fill="${c}"/><rect x="-4" y="-5" width="10" height="10" rx="2" fill="rgba(140,190,255,.55)"/>
        <circle cx="12" cy="-3.5" r="2.2" class="hl"/><circle cx="12" cy="3.5" r="2.2" class="hl"/><circle cx="-12.5" cy="-3.8" r="1.6" class="tl"/><circle cx="-12.5" cy="3.8" r="1.6" class="tl"/>
        <animateMotion dur="${dur}s" begin="${b}s" repeatCount="indefinite" rotate="auto"><mpath href="#${id}"/></animateMotion>
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.08;.9;1" dur="${dur}s" begin="${b}s" repeatCount="indefinite"/></g>`); }
  });
  const rings = still ? "" : D.RINGS.map(([id, x, y, rx, ry], i) => `<ellipse class="ring" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" style="--rc:${WS[id].c};animation-delay:-${i * 1.3}s"/>`).join("");
  return `<svg class="life ${still ? "still" : ""}" viewBox="0 0 2581 1386" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
    <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <g class="rings">${rings}</g>${tickers}${boards}<g filter="url(#glow)">${lights}</g>${still ? "" : cars.join("") + people.join("")}</svg>`;
}

/* =================================================================== WORKSTREAMS PICKER */
function openPicker() {
  const host = $("#main"); if ($("#picker")) return;
  host.insertAdjacentHTML("beforeend", `<div class="scrim" id="scrim"></div>
    <aside class="picker glass" id="picker" role="dialog" aria-modal="true" aria-labelledby="pkH">
      <header><h2 id="pkH">Workstreams</h2><button class="back" id="pkX" aria-label="Close">${I.x}</button></header>
      ${D.WS.map((w) => `<div class="wsc ${S.running[w.id] ? "" : "off"}" style="--c:${w.c}" data-ws="${w.id}">
        <a href="#room-${w.id}" tabindex="-1"><img src="assets/thumb-${w.id}.webp" alt="" loading="lazy"></a>
        <div class="row"><span class="gl">${icon(w.id)}</span><a href="#room-${w.id}" style="color:inherit;text-decoration:none"><b>${w.room}</b><small>${D.AGENTS[w.id].length} agent${D.AGENTS[w.id].length > 1 ? "s" : ""} · ${ROUND(D.SPEND_WS[w.id])} this month</small></a>
        <button class="sw" role="switch" aria-checked="${S.running[w.id]}" aria-label="Run ${w.room}" data-sw="${w.id}"></button></div></div>`).join("")}
      <button class="pauseall" id="pauseAll">${Object.values(S.running).every((x) => !x) ? "Resume everything" : "Pause everything"}</button>
    </aside>`);
  requestAnimationFrame(() => { $("#scrim").classList.add("on"); $("#picker").classList.add("on"); $("#pkX").focus(); });
  const close = () => { $("#scrim")?.remove(); $("#picker")?.remove(); removeEventListener("keydown", esc_); };
  const esc_ = (e) => { if (e.key === "Escape") close(); };
  addEventListener("keydown", esc_);
  $("#scrim").onclick = close; $("#pkX").onclick = close;
  $$("#picker a").forEach((a) => a.addEventListener("click", close));
  $("#picker").addEventListener("click", (e) => {
    const s = e.target.closest("[data-sw]");
    if (s) { const id = s.dataset.sw; S.running[id] = !S.running[id]; s.setAttribute("aria-checked", S.running[id]); s.closest(".wsc").classList.toggle("off", !S.running[id]);
      toast(`${WS[id].room} ${S.running[id] ? "resumed" : "paused"}`); $("#pauseAll").textContent = Object.values(S.running).every((x) => !x) ? "Resume everything" : "Pause everything"; route(true); }
    if (e.target.id === "pauseAll") { const all = Object.values(S.running).every((x) => !x); D.WS.forEach((w) => { S.running[w.id] = all; }); close(); toast(all ? "Everything resumed" : "Everything paused · stop-losses stay on"); route(true); }
  });
}

/* =================================================================== INBOX */
function viewInbox(el) {
  el.innerHTML = `<div class="page"><div class="wrap">
    <div class="head"><h1>Inbox</h1><span class="sub" id="ibCount"></span></div>
    <div class="filters" id="filters"></div>
    <div class="inbox"><section class="qlist glass"><h2>Waiting on you</h2><div id="qlist"></div>
      <button class="decided" id="decBtn" aria-expanded="false"><span>Decided recently (<span id="decN"></span>)</span>${I.right}</button><div class="dlist" id="dlist"></div></section>
      <section class="detail glass" id="detail"></section></div>
    <p class="demo" style="margin-top:18px"><b>Demo</b>Sample data · nothing is posted or traded</p></div></div>`;
  const list = () => S.needs.filter((n) => S.inboxFilter === "all" || n.ws === S.inboxFilter);
  function render() {
    const L = list(); if (!L.find((n) => n.id === S.inboxSel)) S.inboxSel = L[0]?.id || null;
    $("#ibCount", el).textContent = `${S.needs.length} waiting`;
    $("#filters", el).innerHTML = [["all", "All", "255,255,255"], ...D.WS.filter((w) => w.x).map((w) => [w.id, w.name, w.c])].map(([id, nm, c]) =>
      `<button class="fchip" style="--c:${c}" aria-pressed="${S.inboxFilter === id}" data-f="${id}"><span class="dot" style="background:rgb(${c})"></span>${nm} <span class="n">${id === "all" ? S.needs.length : needCount(id)}</span></button>`).join("");
    $("#qlist", el).innerHTML = L.length ? L.map((n) => `<div class="q" role="button" tabindex="0" aria-selected="${n.id === S.inboxSel}" data-sel="${n.id}" style="--c:${WS[n.ws].c}">
      <img src="assets/thumb-${n.ws}.webp" alt=""><span><b>${esc(n.title)}</b></span><small>${n.ago}</small>
      <button class="ic" data-q="approve" data-id="${n.id}" aria-label="Approve ${esc(n.title)}">${I.check}</button><button class="ic" data-q="skip" data-id="${n.id}" aria-label="Skip ${esc(n.title)}">${I.x}</button></div>`).join("")
      : `<div class="empty">Nothing waiting here.</div>`;
    $("#decN", el).textContent = S.decided.length;
    $("#dlist", el).innerHTML = S.decided.map(([t, ws, how, when]) => `<div><span class="dot" style="background:rgb(${WS[ws].c})"></span><span>${esc(t)} · <b style="color:var(--ink)">${how}</b></span><span>${when}</span></div>`).join("");
    detail();
  }
  function detail() {
    const n = S.needs.find((x) => x.id === S.inboxSel), d = $("#detail", el);
    if (!n) { d.style.setProperty("--c", "47,216,184"); d.innerHTML = `<div class="allclear"><div><b>All clear</b>Your agents will ask when they need you.</div></div>`; return; }
    const w = WS[n.ws]; d.style.setProperty("--c", w.c);
    let left = "";
    if (n.kind === "clip") left = `<div class="media" id="media"><img src="assets/clip-stadium.webp" alt="Clip preview: ${esc(n.title)}"><button class="play" id="play" aria-label="Play preview">${I.play}</button>
        <div class="scrub"><span id="tc">0:00 / ${n.length}</span><div class="bar"><i id="tcb"></i></div></div></div>`;
    else if (n.kind === "trade") left = `<div class="pane"><p class="lbl">MSFT · last 30 days</p><div class="chart" style="height:180px">${spark(w.c)}</div></div>`;
    else if (n.kind === "people") left = `<div class="mini">${n.people.map(([p, r]) => `<div><b>${esc(p)}</b><span>${esc(r)}</span></div>`).join("")}</div>`;
    else left = `<div class="words">${n.words.map(([h, p, m]) => `<div><b>${h}</b><small>${p} · ${m}</small></div>`).join("")}</div>`;
    const right = `<div class="checks">${n.checks.map((c) => `<span class="ck">${I.check}${esc(c)}</span>`).join("")}</div>
      ${n.kind === "clip" ? `<div class="capbox"><input id="cap" value="${esc(n.caption)}" aria-label="Caption"><button id="capSave">Save</button></div>`
        : n.kind === "trade" ? `<div class="mini" style="margin-top:14px"><div><span>Order</span><b>${n.detail.order}</b></div><div><span>Protection</span><b>${n.detail.stop}</b></div><div><span>Why</span><b style="text-align:right">${n.detail.why}</b></div></div>` : ""}
      <div class="acts"><button class="ap" data-d="approve">${I.check}Approve</button><button data-d="hold">${I.pause}Hold</button><button data-d="skip">${I.arrow}Skip</button></div>`;
    d.innerHTML = `<h2>${esc(n.title)}</h2><p class="by">${esc(n.by)} · ${n.ago} ago</p><div class="dbody"><div>${left}</div><div>${right}</div></div>
      <div class="keys"><span><kbd>A</kbd>approve</span><span><kbd>S</kbd>skip</span><span><kbd>H</kbd>hold</span><span><kbd>J</kbd><kbd>K</kbd>next / previous</span></div>`;
    d.classList.remove("enter"); void d.offsetWidth; d.classList.add("enter");
    const play = $("#play", d);
    if (play) { let t0, raf; play.onclick = () => { const m = $("#media", d); if (m.classList.toggle("playing")) { play.style.opacity = 0; t0 = performance.now();
        const step = (now) => { const p = Math.min(1, (now - t0) / 34000); const b = $("#tcb", d); if (!b) return; b.style.width = p * 100 + "%"; $("#tc", d).textContent = `0:${String(Math.floor(p * 34)).padStart(2, "0")} / ${n.length}`; if (p < 1 && m.classList.contains("playing")) raf = requestAnimationFrame(step); };
        raf = requestAnimationFrame(step); } else { play.style.opacity = 1; cancelAnimationFrame(raf); } }; }
    const cs = $("#capSave", d); if (cs) cs.onclick = () => { n.caption = $("#cap", d).value; toast("Caption saved · Quill learns from your edit"); };
  }
  function act(id, how) {
    const row = $(`[data-sel="${id}"]`, el); const idx = list().findIndex((n) => n.id === id);
    if (row) row.classList.add("gone");
    setTimeout(() => { decide(id, how); const L = list(); S.inboxSel = L[Math.min(idx, L.length - 1)]?.id || null; render(); }, 280);
  }
  el.addEventListener("click", (e) => {
    const f = e.target.closest("[data-f]"); if (f) { S.inboxFilter = f.dataset.f; S.inboxSel = null; render(); return; }
    const q = e.target.closest("[data-q]"); if (q) { act(q.dataset.id, q.dataset.q); return; }
    const s = e.target.closest("[data-sel]"); if (s) { S.inboxSel = s.dataset.sel; $$(".q", el).forEach((x) => x.setAttribute("aria-selected", x.dataset.sel === S.inboxSel)); detail(); return; }
    const a = e.target.closest("[data-d]"); if (a && S.inboxSel) { act(S.inboxSel, a.dataset.d); return; }
    if (e.target.closest("#decBtn")) { const b = $("#decBtn", el), on = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", on); $("#dlist", el).classList.toggle("on", on); }
  });
  const keys = (e) => {
    if (/INPUT|TEXTAREA/.test(document.activeElement.tagName) || e.metaKey || e.ctrlKey) return;
    const k = e.key.toLowerCase(), L = list(), i = L.findIndex((n) => n.id === S.inboxSel);
    if (k === "a" || k === "s" || k === "h") { if (S.inboxSel) act(S.inboxSel, { a: "approve", s: "skip", h: "hold" }[k]); }
    else if (k === "j" || k === "k") { const n = L[Math.max(0, Math.min(L.length - 1, i + (k === "j" ? 1 : -1)))]; if (n) { S.inboxSel = n.id; render(); } }
    else if (e.key === "Enter" && document.activeElement.dataset.sel) { S.inboxSel = document.activeElement.dataset.sel; render(); }
  };
  addEventListener("keydown", keys); onLeave(() => removeEventListener("keydown", keys));
  render();
}
function spark(c) {
  let v = 402, pts = []; for (let i = 0; i < 30; i++) { v += Math.sin(i / 3) * 4 + (i > 22 ? -3.2 : 1.4); pts.push(v); }
  const mn = Math.min(...pts), mx = Math.max(...pts), X = (i) => i / 29 * 100, Y = (p) => 92 - (p - mn) / (mx - mn) * 80;
  const d = pts.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(p).toFixed(1)}`).join(" ");
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="MSFT rose for three weeks, then pulled back about 4%"><defs><linearGradient id="sg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="rgb(${c})" stop-opacity=".35"/><stop offset="1" stop-color="rgb(${c})" stop-opacity="0"/></linearGradient></defs>
    <path d="${d} L100 100 L0 100Z" fill="url(#sg)"/><path d="${d}" fill="none" stroke="rgb(${c})" stroke-width="1.6" vector-effect="non-scaling-stroke"/>
    <circle cx="100" cy="${Y(pts[29]).toFixed(1)}" r="1.6" fill="#fff"/></svg>`;
}

/* =================================================================== TIMELINE */
function viewTimeline(el) {
  const nowKL = () => { const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kuala_Lumpur", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    return ((+p.hour + 24 - 6) % 24) + (+p.minute) / 60; };
  el.innerHTML = `<div class="page"><div class="wrap">
    <div class="tlmhead"><span class="mlogo2"><svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="#2FD8B8" stroke-width="2.6"><path d="M20 5l15 15-15 15L5 20z" opacity=".35"/><circle cx="20" cy="7" r="3.2"/><circle cx="33" cy="20" r="3.2"/><circle cx="20" cy="33" r="3.2"/><circle cx="7" cy="20" r="3.2"/></g><circle cx="20" cy="20" r="3" fill="#2FD8B8"/></svg>NEXUS</span></div>
    <div class="head"><div><h1>Timeline</h1><p class="sub" id="tlSub" style="margin-top:8px"></p></div>
      <a class="needpill" href="#inbox" id="tlNeed"></a>
      <div class="seg right" role="group" aria-label="Range">${[[1, "1 day"], [3, "3 days"], [7, "7 days"]].map(([n, l]) => `<button aria-pressed="${S.tlRange === n}" data-r="${n}">${l}</button>`).join("")}</div></div>
    <section class="tl glass"><div class="legendrow"><span><i style="background:rgba(255,255,255,.2)"></i>Done</span><span><i style="background:#2FD8B8;box-shadow:0 0 8px #2FD8B8"></i>Running</span><span><i style="border:1.5px dashed rgba(255,255,255,.5)"></i>Scheduled</span><span><i style="background:#FF9A3D"></i>Waiting on you</span></div>
      <div id="tlg"></div></section>
    <div class="tlm" id="tlm"></div>
    <p class="demo" style="margin-top:18px"><b>Demo</b>Sample schedule · hover or tap for details</p></div></div>`;
  function render() {
    const R = S.tlRange, span = 24 * R, now = nowKL() + (R > 1 ? 24 * (R - 1) / 2 : 0), pct = (h) => h / span * 100;
    const ticks = R === 1 ? [0, 4, 8, 12, 16, 20] : Array.from({ length: R }, (_, i) => i * 24);
    const label = (h) => { if (R === 1) { const hr = (h + 6) % 24; return hr === 0 ? "12 am" : hr === 12 ? "12 pm" : hr > 12 ? hr - 12 + " pm" : hr + " am"; }
      const d = new Date(); d.setDate(d.getDate() + Math.floor(h / 24) - Math.floor((R - 1) / 2)); return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric" }); };
    $("#tlSub", el).textContent = R === 1 ? "Today, 6 am to 6 am · Malaysia time" : `${R} days around today · Malaysia time`;
    const market = Array.from({ length: R }, (_, i) => `<div class="market" style="left:${pct(i * 24 + 15.5)}%;width:${pct(6.5)}%">US market open</div>`).join("");
    const rows = D.WS.map((w) => {
      const sch = D.SCHEDULE[w.id], waits = needCount(w.id);
      const lab = `<div class="wslab" style="--c:${w.c}"><b><span class="gl" style="width:26px;height:26px">${icon(w.id)}</span>${w.name}<em>${sch.length}</em></b>${sch.map(([a]) => `<div class="ag" style="--c:${w.c}"><i>${a.slice(0, 2).toUpperCase()}</i>${a}</div>`).join("")}</div>`;
      const lanes = `<div class="lanes" style="--c:${w.c}">${w.id === "td" ? market : ""}${sch.map(([a, jobs]) => `<div class="lane">${Array.from({ length: R }, (_, day) => jobs.map(([s, d, ask]) => {
        const st = day * 24 + s, en = st + d; let k = en < now ? "done" : st <= now ? "run" : "sched";
        if (ask && waits && st <= now + 1 && day === Math.floor((R - 1) / 2)) k = "wait";
        if (!S.running[w.id] && k !== "done") k = "sched";
        return `<span class="jb ${k}" style="left:${pct(st)}%;width:${pct(d)}%" data-tip="${esc(a)} · ${{ done: "done", run: "running now", sched: "scheduled", wait: "waiting on you" }[k]} · ${label(st).replace(/^.* (\d+)$/, "$&")}${R === 1 ? "" : ""}"></span>`; }).join("")).join("")}</div>`).join("")}</div>`;
      return lab + lanes;
    }).join("");
    $("#tlg", el).innerHTML = `<div class="tlgrid"><div></div><div class="axis">${ticks.map((h) => `<span style="left:${pct(h) + (R === 1 ? 0 : pct(12))}%">${label(h)}</span>`).join("")}</div>
      ${rows}</div>`;
    const grid = $(".tlgrid", el), lanes = $$(".lanes", el);
    const nl = document.createElement("div"); nl.className = "nowline"; nl.innerHTML = "<span>Now</span>";
    const first = lanes[0]; grid.style.position = "relative";
    const place = () => { const r0 = first.getBoundingClientRect(), g = grid.getBoundingClientRect(); nl.style.left = r0.left - g.left + r0.width * pct(now) / 100 + "px"; nl.style.top = "30px"; };
    grid.appendChild(nl); place();
    phoneAgenda(R, now);
  }
  const DOES = { Nexus: "Checks every workstream", Scout: "Scans the market", Pulse: "Reads the news", Exec: "Places paper orders", Ledger: "Matches fills to the journal", Guard: "Watches the stop-losses",
    Radar: "Finds new tracks", Cutter: "Cuts tonight's clip", Herald: "Posts to socials", Lens: "Checks how clips did", Reminder: "Sends follow-up reminders", Briefer: "Preps meeting notes",
    Transcriber: "Writes up voice notes", Coach: "Sets today's study", Tutor: "Writes the week pack", Examiner: "Scores your answers", Spotter: "Finds new jobs", Tailor: "Tailors your CV",
    Researcher: "Researches companies", Tracker: "Updates the job tracker" };
  const clock = (h) => { const t = (h + 6) % 24, hr = Math.floor(t), m = Math.round((t - hr) * 60), ap = hr >= 12 ? "pm" : "am", h12 = hr % 12 || 12; return h12 + (m ? ":" + String(m).padStart(2, "0") : "") + " " + ap; };
  function phoneAgenda(R, now) {
    const box = $("#tlm", el), n = S.needs.length;
    $("#tlNeed", el).innerHTML = n ? `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3a6 6 0 0 0-6 6v3.6L4.3 16h15.4L18 12.6V9a6 6 0 0 0-6-6zm0 18a2.6 2.6 0 0 0 2.5-2h-5A2.6 2.6 0 0 0 12 21z"/></svg>${n} need${n === 1 ? "s" : ""} you <b>›</b>` : "";
    $("#tlNeed", el).style.display = n ? "" : "none";
    const jobs = []; // [ws, agent, start, dur, ask]
    D.WS.forEach((w) => D.SCHEDULE[w.id].forEach(([a, js]) => js.forEach(([st, d, ask]) => jobs.push({ w, a, st, d, ask }))));
    const state = (j, day, mid) => { const st = day * 24 + j.st, en = st + j.d; let k = en < now ? "done" : st <= now ? "run" : "sched";
      if (j.ask && needCount(j.w.id) && st <= now + 1 && day === mid) k = "wait"; if (!S.running[j.w.id] && k !== "done") k = "sched"; return k; };
    const word = { done: "Done", run: "Running", sched: "Scheduled", wait: "Waiting on you" };
    const card = (w, list, k, sub) => `<a class="tcard t-${k}" href="#room-${w.id}" style="--c:${w.c}"><span class="twh"><span class="gl">${icon(w.id)}</span>${w.name}<em class="tst t-${k}">${word[k]}</em></span>
      <b>${esc(list[0])}</b><small>${sub}</small></a>`;
    if (R === 1) {
      let html = "", nowDone = false;
      for (let slot = 0; slot < 24; slot += 4) {
        const inSlot = jobs.filter((j) => j.st >= slot && j.st < slot + 4).sort((a, b) => a.st - b.st);
        const groups = []; inSlot.forEach((j) => { let g = groups.find((x) => x.w === j.w); if (!g) groups.push(g = { w: j.w, js: [] }); g.js.push(j); });
        let cards = "";
        groups.forEach((g) => {
          if (!nowDone && g.js[0].st > now) { cards += `<div class="tnow"><span>Now · ${clock(now)}</span></div>`; nowDone = true; }
          const ks = g.js.map((j) => state(j, 0, 0)), k = ks.includes("wait") ? "wait" : ks.includes("run") ? "run" : ks.every((x) => x === "done") ? "done" : "sched";
          const ags = [...new Set(g.js.map((j) => j.a))];
          cards += card(g.w, [DOES[ags[0]] || ags[0]], k, `Agent <b>${ags.map((a) => a.slice(0, 2).toUpperCase()).join(" · ")}</b> · ${clock(g.js[0].st)}${ags.length > 1 ? ` · ${ags.length} agents` : ""}`);
        });
        if (!nowDone && slot + 4 > now) { cards += `<div class="tnow"><span>Now · ${clock(now)}</span></div>`; nowDone = true; }
        html += `<div class="tslot"><span class="th">${clock(slot)}</span><div class="tcards">${cards || `<p class="tempty">Nothing scheduled</p>`}</div></div>`;
      }
      box.innerHTML = html + `<div class="tslot"><span class="th">6 am</span><div class="tcards"><p class="tempty">A new day starts</p></div></div>`;
    } else {
      const mid = Math.floor((R - 1) / 2);
      box.innerHTML = Array.from({ length: R }, (_, day) => { const d = new Date(); d.setDate(d.getDate() + day - mid);
        const lab = day === mid ? "Today" : d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
        return `<div class="tslot"><span class="th">${lab}</span><div class="tcards">${D.WS.map((w) => { const js = jobs.filter((j) => j.w === w); const ks = js.map((j) => state(j, day, mid));
          const k = ks.includes("wait") ? "wait" : ks.includes("run") ? "run" : ks.every((x) => x === "done") ? "done" : "sched", ags = [...new Set(js.map((j) => j.a))];
          return card(w, [`${js.length} job${js.length > 1 ? "s" : ""}`], k, `Agent <b>${ags.map((a) => a.slice(0, 2).toUpperCase()).join(" · ")}</b>`); }).join("")}</div></div>`; }).join("");
    }
  }
  el.addEventListener("click", (e) => { const b = e.target.closest("[data-r]"); if (b) { S.tlRange = +b.dataset.r; $$("[data-r]", el).forEach((x) => x.setAttribute("aria-pressed", x === b)); render(); } });
  el.addEventListener("mousemove", (e) => { const j = e.target.closest("[data-tip]"); tip(e, j ? esc(j.dataset.tip) : null); });
  el.addEventListener("mouseleave", () => tip(null, null));
  onLeave(() => tip(null, null));
  render();
}

/* =================================================================== RESULTS */
function resultsTabs(on) { return `<div class="seg right" role="group" aria-label="Results"><button aria-pressed="${on === "p"}" data-go="#results">Performance</button><button aria-pressed="${on === "s"}" data-go="#spend">AI spend</button></div>`; }
function viewResults(el) {
  const t = WS.td, E = D.EQUITY, last = E[E.length - 1], first = E[0];
  const chg = (last.v / first.v - 1) * 100, spc = (last.sp / first.sp - 1) * 100;
  el.innerHTML = `<div class="page"><div class="wrap">
    <div class="head"><h1>Results</h1>${resultsTabs("p")}</div>
    ${box("td", `<span class="sub">Paper money since 16 Nov · day 24 of 60</span>`, `
      <div class="kpis" style="--c:${t.c}">${kp(t.c, "$" + last.v.toLocaleString("en-US", { minimumFractionDigits: 2 }), "Paper account", `${chg >= 0 ? "+" : ""}${chg.toFixed(2)}% since start`)}${kp(t.c, `${(chg - spc) >= 0 ? "+" : ""}${(chg - spc).toFixed(1)} pts`, "Against the S&P 500", `S&P 500 ${spc >= 0 ? "rose" : "fell"} ${Math.abs(spc).toFixed(2)}%`)}${kp(t.c, "58%", "Win rate", "7 of 12 closed trades")}${kp(t.c, "2.1%", "Worst drop", "of the 10% limit")}</div>
      <button class="btn line" id="moreBtn" style="margin-top:12px">${S.rMore ? "Show fewer metrics" : "Show all 12 metrics"}</button>
      <div class="more" id="more" style="display:${S.rMore ? "grid" : "none"}">${[["Closed trades", "12"], ["Open positions", "6"], ["Average win", "+US$7.40"], ["Average loss", "−US$3.10"], ["Fees (estimated)", "US$0.62"], ["Money in positions", "54%"], ["Best trade", "+US$14.20 · NVDA"], ["Risk-adjusted return", "1.4"]].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join("")}</div>
      <div class="rgrid"><div class="pane"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><p class="lbl">Paper account against the S&P 500</p>
        <span class="lbl" style="display:flex;gap:14px"><span style="display:flex;align-items:center;gap:6px"><i style="width:18px;height:3px;background:rgb(${t.c});border-radius:2px"></i>Paper account</span><span style="display:flex;align-items:center;gap:6px"><i style="width:18px;border-top:2px dashed #98A2B8"></i>S&amp;P 500, rebased</span></span></div>
        <div class="chart" id="eq"></div>
        <div style="overflow-x:auto;margin-top:10px"><table><thead><tr><th>Book</th><th class="r">Share</th><th class="r">Closed</th><th class="r">Open</th><th class="r">Won</th><th class="r">P&amp;L</th><th class="r">Backtest</th></tr></thead>
        <tbody>${D.BOOKS.map((b) => `<tr><td>${b.name}</td><td class="r">${b.share}%</td><td class="r">${b.closed}</td><td class="r">${b.open}</td><td class="r">${b.won}</td><td class="r" style="color:${b.pnl >= 0 ? "#5FE0C8" : "#FF8A80"}">${b.pnl >= 0 ? "+" : "−"}US$${Math.abs(b.pnl).toFixed(2)}</td><td class="r">${b.bt}</td></tr>`).join("")}</tbody></table></div></div>
      <div class="pane"><p class="lbl">Go-live checklist</p><div style="font-size:18px;font-weight:700;margin:8px 0 6px">${D.GATES.filter((g) => g[2]).length} of 6 passed · live trading locked</div>
        ${D.GATES.map(([k, v, ok]) => `<div class="gate"><span class="ring ${ok ? "ok" : ""}">${ok ? I.check : ""}</span><span>${k}</span><span class="gs">${v}</span></div>`).join("")}</div></div>`)}
    ${box("ss", `<span class="sub">From your posts · last 30 days</span>`, `<div class="kpis">${kp(WS.ss.c, "12", "Clips posted", "36 posts across 3 platforms")}${kp(WS.ss.c, "18.4k", "Views", "all clips, all platforms")}${kp(WS.ss.c, "+212", "New followers", "1.2 per 100 views")}${kp(WS.ss.c, "3", "In the queue", "next: Fri 8:30 pm")}</div>
      <div class="pane" style="margin-top:14px"><table class="ptable"><thead><tr><th>Platform</th><th class="r">Posts</th><th class="r">Views</th><th class="r">Avg per post</th><th class="r">New followers</th></tr></thead><tbody>
      ${[["Instagram Reels", 12, "8,100", "675", "+96"], ["YouTube Shorts", 12, "6,200", "517", "+71"], ["TikTok", 12, "4,100", "342", "+45"]].map((r) => `<tr><td>${r[0]}</td><td class="r">${r[1]}</td><td class="r">${r[2]}</td><td class="r">${r[3]}</td><td class="r" style="color:rgb(${WS.ss.c})">${r[4]}</td></tr>`).join("")}</tbody></table></div>`)}
    ${box("nw", `<span class="sub">From Charm · last 12 weeks</span>`, `<div class="kpis">${kp(WS.nw.c, "11", "Meetings logged", "events and calls")}${kp(WS.nw.c, "17", "New contacts", "48 in Charm now")}${kp(WS.nw.c, "2", "Follow-ups due", "0 overdue")}${kp(WS.nw.c, "9", "Quiet 90+ days", "4 have a follow-up date")}</div>
      <div class="pane" style="margin-top:14px"><p class="lbl">Per week</p><div class="stack" style="height:140px">${[1, 0, 2, 1, 0, 1, 2, 0, 1, 1, 0, 2].map((m, i) => { const n = [3, 1, 2, 0, 1, 2, 3, 0, 2, 1, 0, 2][i]; return `<div class="col" title="Week ${i + 1}: ${m} meetings, ${n} new contacts"><i style="height:${m * 28}%;background:rgb(${WS.nw.c})"></i><i style="height:${n * 18}%;background:#98A2B8"></i></div>`; }).join("")}</div></div>`)}
    ${box("up", `<span class="sub">From Daily Study · Mandarin and Case Lab · week 3 of 12</span>`, `<div class="kpis">${kp(WS.up.c, "96", "Words started", "61 known · plan by now: 120")}${kp(WS.up.c, "2 of 3", "Case Lab", "average 3.8 of 5")}${kp(WS.up.c, "38 new", "This week", "64 reviews on 5 days")}${kp(WS.up.c, "5 days", "Streak", "re-test Sun 3 Jan")}</div>`)}
    ${box("ld", `<span class="sub">From your applications · this month</span>`, `<div class="kpis">${kp(WS.ld.c, "14", "Jobs found", "9 a good fit")}${kp(WS.ld.c, "5", "Applied", "2 replies")}${kp(WS.ld.c, "2", "Interviews", "next: Thu 24 Dec")}${kp(WS.ld.c, "1", "Final round", "Momentum")}</div>`)}
    <p class="demo"><b>Demo</b>Sample numbers</p></div></div>`;
  function box(id, sub, body) { const w = WS[id], open = !!S.rOpen[id];
    return `<section class="rbox ${open ? "" : "closed"}" style="--c:${w.c}"><button class="rhead" data-open="${id}" aria-expanded="${open}"><img src="assets/thumb-${id}.webp" alt=""><div><h2>${w.room}</h2>${sub}</div>${I.chev.replace("<svg", '<svg class="chev"')}</button><div class="rbody">${body}</div></section>`; }
  function kp(c, v, l, s) { return `<div class="kp" style="--c:${c}"><b class="num">${v}</b><span>${l}</span>${s ? `<small>${s}</small>` : ""}</div>`; }
  el.addEventListener("click", (e) => {
    const h = e.target.closest("[data-open]"); if (h) { const id = h.dataset.open; S.rOpen[id] = !S.rOpen[id]; h.parentElement.classList.toggle("closed", !S.rOpen[id]); h.setAttribute("aria-expanded", S.rOpen[id]); if (id === "td" && S.rOpen.td) drawEq(); }
    if (e.target.id === "moreBtn") { S.rMore = !S.rMore; $("#more", el).style.display = S.rMore ? "grid" : "none"; e.target.textContent = S.rMore ? "Show fewer metrics" : "Show all 12 metrics"; }
  });
  function drawEq() {
    const box = $("#eq", el); if (!box || !box.clientWidth) return;
    const W = box.clientWidth, H = box.clientHeight, pad = { l: 52, r: 10, t: 10, b: 26 };
    const vals = E.flatMap((p) => [p.v, p.sp]), mn = Math.floor(Math.min(...vals) / 20) * 20, mx = Math.ceil(Math.max(...vals) / 20) * 20;
    const X = (i) => pad.l + i / (E.length - 1) * (W - pad.l - pad.r), Y = (v) => pad.t + (1 - (v - mn) / (mx - mn)) * (H - pad.t - pad.b);
    const line = (k) => E.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(p[k]).toFixed(1)}`).join(" ");
    const grid = []; for (let v = mn; v <= mx; v += 20) grid.push(`<line x1="${pad.l}" x2="${W - pad.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(255,255,255,.07)"/><text x="${pad.l - 8}" y="${Y(v) + 4}" text-anchor="end" fill="#7D879C" font-size="11">$${v.toLocaleString()}</text>`);
    const xl = [0, 7, 14, 21, 28, 34].map((i) => `<text x="${X(i)}" y="${H - 6}" text-anchor="middle" fill="#7D879C" font-size="11">${E[i].d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}</text>`);
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Paper account rose from $1,000 to $${last.v.toFixed(2)} over 35 days, ahead of the S&P 500">
      <defs><linearGradient id="eg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="rgb(${t.c})" stop-opacity=".32"/><stop offset="1" stop-color="rgb(${t.c})" stop-opacity="0"/></linearGradient></defs>
      ${grid.join("")}${xl.join("")}<path d="${line("v")} L${X(E.length - 1)} ${H - pad.b} L${X(0)} ${H - pad.b}Z" fill="url(#eg)"/>
      <path d="${line("sp")}" fill="none" stroke="#98A2B8" stroke-width="1.6" stroke-dasharray="5 5"/>
      <path d="${line("v")}" fill="none" stroke="rgb(${t.c})" stroke-width="2.4" style="filter:drop-shadow(0 0 6px rgba(${t.c},.8))"/>
      <line id="hx" y1="${pad.t}" y2="${H - pad.b}" stroke="rgba(255,255,255,.35)" opacity="0"/><circle id="hd" r="5" fill="#fff" opacity="0"/>
      <circle cx="${X(E.length - 1)}" cy="${Y(last.v)}" r="4.5" fill="rgb(${t.c})"/></svg><div class="hover" id="hv"></div>`;
    const svg = $("svg", box), hv = $("#hv", box);
    svg.addEventListener("pointermove", (e) => { const r = svg.getBoundingClientRect(), i = Math.max(0, Math.min(E.length - 1, Math.round((e.clientX - r.left - pad.l) / (W - pad.l - pad.r) * (E.length - 1)))), p = E[i];
      $("#hx", svg).setAttribute("x1", X(i)); $("#hx", svg).setAttribute("x2", X(i)); $("#hx", svg).setAttribute("opacity", 1); const c = $("#hd", svg); c.setAttribute("cx", X(i)); c.setAttribute("cy", Y(p.v)); c.setAttribute("opacity", 1);
      hv.innerHTML = `<b>${p.d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}</b> · account $${p.v.toFixed(2)} · S&amp;P $${p.sp.toFixed(2)}`; hv.style.opacity = 1;
      hv.style.left = Math.min(X(i) + 10, W - hv.offsetWidth - 4) + "px"; hv.style.top = "0px"; });
    svg.addEventListener("pointerleave", () => { hv.style.opacity = 0; $("#hx", svg).setAttribute("opacity", 0); $("#hd", svg).setAttribute("opacity", 0); });
  }
  const ro = new ResizeObserver(drawEq); ro.observe($("#eq", el)); onLeave(() => ro.disconnect());
}

/* =================================================================== AI SPEND */
function viewSpend(el) {
  el.innerHTML = `<div class="page"><div class="wrap">
    <div class="head"><h1>Results</h1>${resultsTabs("s")}<div class="seg" role="group" aria-label="Time range">${[["today", "Today"], ["7d", "7 days"], ["month", "This month"]].map(([k, l]) => `<button aria-pressed="${S.spRange === k}" data-sr="${k}">${l}</button>`).join("")}</div></div>
    <div class="wsfilter" id="wsf"></div>
    <div class="sgrid"><section class="pane glass total" id="tot"></section><section class="pane glass"><p class="lbl">Spend by workstream, against each one's cap</p><div class="hbars" id="hb" style="margin-top:12px"></div></section></div>
    <section class="pane glass" style="margin-bottom:16px"><p class="lbl">Spend per day</p><div class="stack" id="st"></div><div class="days" id="dl"></div></section>
    <section class="pane glass logs"><div class="tools"><p style="font-size:17px;font-weight:700;margin-right:auto">Call logs</p><label class="search">${I.search}<input id="q" placeholder="Search agent, task or model" aria-label="Search the call logs"></label><button class="btn line" id="csv">Export CSV</button></div>
      <div class="wrapt"><table><thead><tr><th>Time</th><th>Workstream</th><th>Agent</th><th>Task</th><th>Model</th><th class="r">Cost</th><th class="r">Duration</th></tr></thead><tbody id="lg"></tbody></table></div></section>
    <p class="demo" style="margin-top:18px"><b>Demo</b>Sample spend · prices are illustrative</p></div></div>`;
  const CAPS = { nx: 1, td: 2, ss: 2, nw: 1.5, up: 2, ld: 1.5 };
  function days() { return S.spRange === "today" ? D.SPEND_DAILY.slice(-1) : S.spRange === "7d" ? D.SPEND_DAILY.slice(-7) : D.SPEND_DAILY; }
  function render() {
    const ds = days(), on = (k) => S.spOn[k], sum = (k) => ds.reduce((a, r) => a + r[k], 0);
    const total = D.WS.filter((w) => on(w.id)).reduce((a, w) => a + sum(w.id), 0);
    $("#wsf", el).innerHTML = D.WS.map((w) => `<button class="wf" style="--c:${w.c}" aria-pressed="${on(w.id)}" data-w="${w.id}"><span class="gl">${icon(w.id)}</span><span><b>${w.name}</b><small>${D.AGENTS[w.id].length} agents</small></span><span class="amt num">${ROUND(sum(w.id))}</span></button>`).join("");
    const proj = S.spRange === "month" ? total / 20 * 31 : null;
    $("#tot", el).innerHTML = `<p class="lbl">Spent · ${{ today: "today", "7d": "last 7 days", month: "this month" }[S.spRange]}</p><b class="num" style="margin-top:12px">${ROUND(total)}</b><p style="color:var(--soft);margin-top:6px">of $${D.CAP} monthly cap</p>
      <div class="bar"><i style="width:${Math.max(1.5, total / D.CAP * 100)}%;box-shadow:0 0 12px #2FD8B8"></i></div>${proj ? `<p style="color:var(--soft)">Projected for December: <b style="color:var(--ink)">${ROUND(proj)}</b></p>` : `<p style="color:var(--soft)">${ds.length} day${ds.length > 1 ? "s" : ""} shown</p>`}`;
    const mxb = Math.max(...D.WS.map((w) => sum(w.id) / CAPS[w.id]), .05);
    $("#hb", el).innerHTML = D.WS.map((w) => `<div style="opacity:${on(w.id) ? 1 : .35}"><span>${w.name}</span><span style="background:rgba(255,255,255,.05);border-radius:4px"><i style="width:${Math.max(1, sum(w.id) / CAPS[w.id] / mxb * 100)}%;background:rgb(${w.c});box-shadow:0 0 10px rgba(${w.c},.6)"></i></span><span class="num">${ROUND(sum(w.id))} / $${CAPS[w.id]}</span></div>`).join("");
    const mx = Math.max(...ds.map((r) => D.WS.reduce((a, w) => a + (on(w.id) ? r[w.id] : 0), 0)), .001);
    $("#st", el).innerHTML = ds.map((r, i) => { const tot = D.WS.reduce((a, w) => a + (on(w.id) ? r[w.id] : 0), 0);
      return `<div class="col" title="Dec ${21 - ds.length + i}: ${ROUND(tot)}">${D.WS.filter((w) => on(w.id)).map((w) => `<i style="height:${r[w.id] / mx * 100}%;background:rgb(${w.c})"></i>`).join("")}</div>`; }).join("");
    $("#dl", el).innerHTML = ds.map((_, i) => `<span>${ds.length > 10 && i % 2 ? "" : "Dec " + (21 - ds.length + i)}</span>`).join("");
    logs();
  }
  function rows() { const q = ($("#q", el).value || "").toLowerCase(), cut = S.spRange === "today" ? 20 : S.spRange === "7d" ? 14 : 0;
    return D.LOGS.filter((l) => S.spOn[l.ws] && l.when.getUTCDate() + (l.when.getUTCHours() >= 16 ? 1 : 0) > cut && (!q || `${l.agent} ${l.task} ${l.model} ${WS[l.ws].name}`.toLowerCase().includes(q))); }
  function logs() {
    const R = rows();
    $("#lg", el).innerHTML = R.length ? R.map((l) => `<tr><td class="num">${l.when.toLocaleString("en-GB", { timeZone: "Asia/Kuala_Lumpur", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true })}</td>
      <td><span style="display:flex;align-items:center;gap:8px"><span class="dot" style="background:rgb(${WS[l.ws].c})"></span>${WS[l.ws].name}</span></td><td>${l.agent}</td><td>${l.task}</td><td>${l.model}</td><td class="r num">$${l.cost.toFixed(4)}</td><td class="r num">${l.secs}s</td></tr>`).join("")
      : `<tr><td colspan="7" style="color:var(--muted);padding:18px">No calls match.</td></tr>`;
  }
  el.addEventListener("click", (e) => {
    const w = e.target.closest("[data-w]"); if (w) { S.spOn[w.dataset.w] = !S.spOn[w.dataset.w]; render(); }
    const r = e.target.closest("[data-sr]"); if (r) { S.spRange = r.dataset.sr; $$("[data-sr]", el).forEach((x) => x.setAttribute("aria-pressed", x === r)); render(); }
    if (e.target.id === "csv") { const R = rows(), csv = ["time,workstream,agent,task,model,cost_usd,seconds", ...R.map((l) => [l.when.toISOString(), WS[l.ws].name, l.agent, l.task, l.model, l.cost.toFixed(4), l.secs].join(","))].join("\n");
      try { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "nexus-ai-calls-demo.csv"; a.click(); toast(`Exported ${R.length} calls`); } catch (_) { toast("Export isn't available in this preview"); } }
  });
  $("#q", el).addEventListener("input", logs);
  render();
}

/* =================================================================== ROOMS */
function viewRoom(el, id) {
  const w = WS[id], A = D.AGENTS[id];
  if (!S.agentSel[id]) S.agentSel[id] = (A.find((a) => a.st === "needs") || A.find((a) => a.st === "working") || A[0]).id;
  const kpis = id === "nx" ? [["1", "Agent"], ["$0.04", "AI spend, of $1"], ["83", "jobs done today"], ["5 of 5", "workstreams healthy"]]
    : id === "td" ? [["$1,048.20", "Paper account"], ["2.1%", "Drop from peak"], ["Locked", "Live trading"], ["$0.06", "AI spend"]]
    : id === "ss" ? [["3", "Clips queued"], ["1", "Posted this week"], ["7 of 15", "Tracks ready"], ["$0.09", "AI spend"]]
    : id === "nw" ? [["2", "Follow-ups due"], ["1", "Meetings ahead"], ["3", "Charm drafts"], ["$0.03", "AI spend"]]
    : id === "up" ? [["Week 3", "of 12 · Mandarin plan"], ["Foundations", "phase · 25 days to the goal"], ["Sun 3 Jan", "next re-test"], ["$0.12", "AI spend"]]
    : [["14", "Jobs found"], ["5", "Applied"], ["2", "Interviews"], ["$0.04", "AI spend"]];
  const links = { ss: ["YouTube Studio", "TikTok Studio", "Instagram", "Nexus Inbox"], ld: ["LinkedIn Jobs", "JobStreet", "My website"], td: ["Alpaca dashboard"], nw: ["Charm"], up: ["Daily Study"], nx: ["Slack", "Nexus backups"] }[id];
  el.innerHTML = `<div class="page" style="--c:${w.c}"><div class="wrap">
    <div class="rtop"><a class="back" href="#home" aria-label="Back to the map">${I.back}</a><span class="gl">${icon(id)}</span><h1>${w.room}</h1><span class="sub" id="rsub"></span>
      <div class="right">${id === "nw" || id === "up" ? `<a class="btn go" href="#${id === "nw" ? "charm" : "study"}" style="height:40px;padding:0 16px;white-space:nowrap;background:rgba(${w.c},.85);color:#0A0E18;border:0">Open ${id === "nw" ? "Charm" : "Daily Study"} ${I.arrow}</a>` : ""}<span class="run">${S.running[id] ? "Running" : "Paused"}<button class="sw" role="switch" aria-checked="${S.running[id]}" aria-label="Run ${w.room}" id="runSw"></button></span></div></div>
    <div class="room"><div>
      <div class="kpis">${kpis.map(([v, l]) => `<div class="kp" style="--c:${w.c}"><b class="num">${v}</b><span>${l}</span></div>`).join("")}</div>
      ${id === "nw" ? `<div class="qbar"><label class="search">${I.search}<input id="ask" placeholder="Who should I meet?" aria-label="Ask Network"></label><button class="btn go" id="intro" style="--c:${w.c};background:rgba(${w.c},.25);color:#cfe0ff;border-color:rgba(${w.c},.6)">Suggest intros</button><button class="btn line" id="look">Look up details</button>${["Reminder", "Briefer", "Look up new contacts"].map((x) => `<label><input type="checkbox" checked>${x}</label>`).join("")}</div>` : ""}
      ${links ? `<div class="links">${links.map((l) => l === "Charm" ? `<a href="#charm" style="text-decoration:none"><span style="color:#cfe0ff;border-color:rgba(${w.c},.6)">Charm · open the CRM</span></a>` : l === "Daily Study" ? `<a href="#study" style="text-decoration:none"><span style="color:#FFD2B0;border-color:rgba(${w.c},.6)">Daily Study · open the app</span></a>` : `<span>${l}</span>`).join("")}</div>` : ""}
      <div class="map ${S.running[id] ? "" : "paused"}" id="map"><img src="assets/room-${id}.webp" alt="${w.room}: an illustrated district with a building for each agent">
        ${A.map((a) => `<button class="agent" style="left:${a.x}%;top:${a.y}%" data-ag="${a.id}" aria-pressed="${S.agentSel[id] === a.id}" aria-label="${a.name}: ${a.now}">${a.st === "needs" ? `<span class="nb">needs you</span>` : ""}<span class="st ${stCls(id, a)}"></span></button>`).join("")}</div>
      ${id === "up" ? `<div class="extra"><div class="pane"><p class="lbl">This week</p><p style="margin-top:8px;font-size:15px">40 new words, daily reviews, 5 listening tracks and 1 case</p></div><div class="pane"><p class="lbl">Plan</p><div class="planrow">${D.LEARN_PLAN.map(([p, wks], i) => `<span class="${i === 0 ? "now" : ""}"><i>${i + 1}</i>${p}<em>${wks}</em></span>`).join("")}</div></div></div>` : ""}
      ${id === "ld" ? `<section class="pane" style="margin-top:14px;background:rgba(12,17,30,.7)"><div style="display:flex;justify-content:space-between"><p style="font-size:17px;font-weight:700">Tracker</p><span class="lbl">Sample jobs</span></div>
        <div class="tabsl" role="group">${["Active", "New", "Saved", "Applied", "Interviewing", "All"].map((t, i) => `<button aria-pressed="${i === 0}" data-tab="${t}">${t}</button>`).join("")}</div>
        <table><thead><tr><th>Score</th><th>Job</th><th>Company</th><th>Status</th></tr></thead><tbody id="jobs"></tbody></table></section>` : ""}
      <section class="rlog glass"><header><h3>${I.log}Room log</h3><span class="lbl">Latest first</span></header><div id="log"></div></section>
    </div>
    <aside class="side glass" id="side"></aside></div>
    <p class="demo" style="margin-top:18px"><b>Demo</b>Sample agents and activity</p></div></div>`;
  function stCls(ws, a) { if (!S.running[ws] || S.agentPaused[a.id]) return "paused"; return a.st === "needs" ? "needs" : a.st === "idle" ? "idle" : ""; }
  function sub() { const n = A.filter((a) => a.st === "needs").length, wk = A.filter((a) => a.st === "working").length;
    $("#rsub", el).textContent = `${A.length} agent${A.length > 1 ? "s" : ""} · ${!S.running[id] ? "paused" : n ? n + " need" + (n > 1 ? "" : "s") + " you" : wk ? wk + " working" : A.length + " idle"}`; }
  function log() { $("#log", el).innerHTML = S.logs[id].slice(0, 5).map(([t, at], i) => `<div class="e ${i === 0 && at === "now" ? "new" : ""}"><span class="dot" style="background:rgba(${w.c},.8)"></span>${esc(t)}<time>${at}</time></div>`).join(""); }
  function side() {
    const a = A.find((x) => x.id === S.agentSel[id]), auto = S.agentAuto[a.id] || "tell", paused = !!S.agentPaused[a.id] || !S.running[id];
    const waiting = a.st === "needs" && S.needs.some((n) => n.ws === id && n.by.startsWith(a.name));
    $("#side", el).innerHTML = `<div class="ah"><span class="gl">${icon(id)}</span><div><b>${a.name}</b><small class="${waiting ? "w" : ""}">Now: ${paused ? "Paused" : esc(waiting ? "Waiting on you" : a.now)}</small></div></div>
      ${waiting ? `<a class="btn go" href="#inbox" style="justify-content:center;height:42px;background:rgba(${w.c},.85);color:#0A0E18;border:0">Open in Inbox</a>` : `<div class="prog"><div class="bar"><i style="width:${paused ? 0 : Math.round(a.p * 100)}%"></i></div><span>${paused ? "–" : Math.round(a.p * 100) + "%"}</span></div>`}
      <div><h4>Why</h4><p>${esc(a.why)}</p></div><div><h4>Today</h4><p>${esc(a.today)}</p></div>
      <div><h4>Control</h4><div class="seg" role="group" aria-label="How much ${a.name} may do alone" style="--c:${w.c}">${[["ask", "Ask me first"], ["tell", "Act and tell me"], ["quiet", "Act quietly"]].map(([k, l]) => `<button aria-pressed="${auto === k}" data-auto="${k}">${l}</button>`).join("")}</div>
        <p class="note">${id === "td" ? "Live trading stays locked until the go-live checklist passes." : `${w.room} never changes accounts or deletes files on its own.`}</p></div>
      <div><h4>Tools</h4><div class="tools">${a.tools.map((t) => `<span class="tool"><i></i>${esc(t)}</span>`).join("")}</div></div>
      <div><h4>Message</h4><div class="msg"><textarea id="m" placeholder="Ask ${a.name} something, e.g. why did you pick this?" aria-label="Message ${a.name}"></textarea><div class="row"><button class="send" id="send">Send</button></div></div></div>
      ${S.replies[a.id] ? `<div class="reply"><b>${a.name}:</b> ${esc(S.replies[a.id])}</div>` : ""}
      <button class="pausebtn ${S.agentPaused[a.id] ? "resume" : ""}" id="pz">${S.agentPaused[a.id] ? "Resume " : "Pause "}${a.name}</button>`;
  }
  const JOBS = (t) => D.LADDER_JOBS.filter((j) => t === "All" || (t === "Active" ? j[3] !== "New" : j[3] === t || (t === "Interviewing" && j[3] === "Interviewing")));
  function jobs(t) { const b = $("#jobs", el); if (!b) return; const J = JOBS(t);
    b.innerHTML = J.length ? J.map(([s, j, c, st]) => `<tr><td><span class="score">${s}</span></td><td>${j}</td><td>${c}</td><td><span class="stat">${st}</span></td></tr>`).join("") : `<tr><td colspan="4" style="color:var(--muted)">None yet.</td></tr>`; }
  sub(); log(); side(); jobs("Active");
  el.addEventListener("click", (e) => {
    const ag = e.target.closest("[data-ag]"); if (ag) { S.agentSel[id] = ag.dataset.ag; $$("[data-ag]", el).forEach((b) => b.setAttribute("aria-pressed", b === ag)); side(); return; }
    const au = e.target.closest("[data-auto]"); if (au) { const a = S.agentSel[id]; S.agentAuto[a] = au.dataset.auto; $$("[data-auto]", el).forEach((b) => b.setAttribute("aria-pressed", b === au)); toast(`${A.find((x) => x.id === a).name}: ${au.textContent}`); return; }
    if (e.target.id === "pz") { const a = A.find((x) => x.id === S.agentSel[id]); S.agentPaused[a.id] = !S.agentPaused[a.id]; S.logs[id].unshift([`You ${S.agentPaused[a.id] ? "paused" : "resumed"} ${a.name}`, "now"]);
      $(`[data-ag="${a.id}"] .st`, el).className = "st " + stCls(id, a); side(); log(); return; }
    if (e.target.id === "send") { const a = A.find((x) => x.id === S.agentSel[id]), m = $("#m", el).value.trim(); if (!m) { $("#m", el).focus(); return; }
      S.logs[id].unshift([`You to ${a.name}: ${m}`, "now"]); S.replies[a.id] = "…"; side(); log();
      setTimeout(() => { S.replies[a.id] = `${a.why} ${a.today}.`; if (location.hash === "#room-" + id) side(); }, 900); return; }
    if (e.target.id === "runSw") { S.running[id] = !S.running[id]; toast(`${w.room} ${S.running[id] ? "resumed" : "paused"}`); route(true); return; }
    const tb = e.target.closest("[data-tab]"); if (tb) { $$("[data-tab]", el).forEach((b) => b.setAttribute("aria-pressed", b === tb)); jobs(tb.dataset.tab); return; }
    if (e.target.id === "intro" || e.target.id === "look") { const q = $("#ask", el).value.trim() || "fintech founders"; S.logs[id].unshift([`Connector suggested 3 people for "${q}"`, "now"]); log(); toast("Connector found 3 people · see the room log"); }
  });
}

/* =================================================================== ROUTER */
const ROUTES = { home: viewHome, inbox: viewInbox, timeline: viewTimeline, results: viewResults, spend: viewSpend };
let current = "";
function route(force) {
  const h = (location.hash || "#home").slice(1);
  if (h === "workstreams") { history.replaceState(null, "", "#home"); route(); openPicker(); return; }
  if (h === current && !force) return;
  const first = !current; current = h;
  cleanup.forEach((f) => f()); cleanup = [];
  $("#scrim")?.remove(); $("#picker")?.remove();
  const main = $("#main"), old = $(".view", main); if (old) old.remove();
  const el = document.createElement("div"); el.className = "view" + (force ? "" : " enter");
  if (first && h === "home") $("#app").classList.add("intro");
  main.prepend(el);
  $("#app").dataset.app = h.startsWith("charm") ? "charm" : h.startsWith("study") ? "study" : "nexus"; document.documentElement.dataset.app = $("#app").dataset.app;
  const [name, arg] = h.startsWith("room-") ? ["room", h.slice(5)] : [h, null];
  if (h.startsWith("charm") && window.CHARM) window.CHARM(el, h, onLeave);
  else if (h.startsWith("study") && window.STUDY) window.STUDY(el, h, onLeave);
  else if (name === "room" && WS[arg]) viewRoom(el, arg); else (ROUTES[name] || viewHome)(el);
  const tab = name === "room" ? "" : name === "spend" ? "results" : name;
  $$(".rail .nav").forEach((n) => { if (n.dataset.r === tab) n.setAttribute("aria-current", "page"); else n.removeAttribute("aria-current"); });
  document.title = h.startsWith("charm") ? "Charm (demo)" : h.startsWith("study") ? "Daily Study (demo)" : `Nexus · ${name === "room" ? WS[arg]?.room : { home: "Home", inbox: "Inbox", timeline: "Timeline", results: "Results", spend: "AI spend" }[name] || "Home"} (demo)`;
  if (!force) $(".main").scrollTop = 0;
  updateBadges();
  setTimeout(() => $("#app").classList.remove("intro"), 2400);
}
addEventListener("hashchange", () => route());
document.addEventListener("click", (e) => { const g = e.target.closest("[data-go]"); if (g) location.hash = g.dataset.go; if (e.target.closest("#pickBtn")) openPicker(); });
route();


/* =================================================================== PHONE PREVIEW */
(function phonePreview() {
  const q = new URLSearchParams(location.search);
  if (q.has("framed")) {
    document.documentElement.classList.add("framed");
    document.body.insertAdjacentHTML("afterbegin", `<div class="sbar" aria-hidden="true"><b id="sbT">9:41</b><span class="sic"><svg viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.2c2.4 0 4.6.9 6.2 2.5l1.3-1.3A10.6 10.6 0 0 0 8 .4 10.6 10.6 0 0 0 .5 3.4l1.3 1.3A8.8 8.8 0 0 1 8 2.2zm0 3.6c1.4 0 2.7.5 3.7 1.5L13 6a7 7 0 0 0-10 0l1.3 1.3c1-1 2.3-1.5 3.7-1.5zM8 9.4l-2 2 2 2 2-2z"/></svg><svg viewBox="0 0 27 13" fill="none"><rect x=".5" y=".5" width="23" height="12" rx="3.5" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="18" height="9" rx="2" fill="currentColor"/><rect x="25" y="4.5" width="1.6" height="4" rx=".8" fill="currentColor" opacity=".5"/></svg></span></div>`);
    const t = () => { const d = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kuala_Lumpur" })), h = d.getHours() % 12 || 12; $("#sbT").textContent = h + ":" + String(d.getMinutes()).padStart(2, "0"); };
    t(); setInterval(t, 20000);
    addEventListener("hashchange", () => { try { parent.postMessage({ nxHash: location.hash }, "*"); } catch (_) {} });
    return;
  }
  $(".rail .me").insertAdjacentHTML("beforebegin", `<button class="nav phbtn" id="phBtn" aria-haspopup="dialog" title="See the demo on a phone"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10.5 18.5h3"/></svg>Phone</button>`);
  let open = false;
  function show() {
    if (open) return; open = true;
    document.body.insertAdjacentHTML("beforeend", `<div class="phov" id="phOv" role="dialog" aria-modal="true" aria-label="Phone view of the demo">
      <div class="phside"><b>Phone view</b><p>The same demo, laid out for iPhone. Tap around inside the phone.</p><button class="btn line" id="phX">Back to desktop</button></div>
      <div class="phone" id="phFrame"><iframe title="Nexus demo on a phone" src="${location.pathname}?framed=1${location.hash || "#home"}"></iframe><span class="isl"></span><span class="hbar"></span></div></div>`);
    const fit = () => { const f = $("#phFrame"); if (f) f.style.transform = `scale(${Math.min(1, (innerHeight - 40) / 884).toFixed(3)})`; };
    fit(); addEventListener("resize", fit);
    requestAnimationFrame(() => $("#phOv").classList.add("on"));
    const close = () => { open = false; $("#phOv")?.remove(); removeEventListener("keydown", k); removeEventListener("resize", fit);
      const u = new URL(location.href); if (u.searchParams.has("view")) { u.searchParams.delete("view"); history.replaceState(null, "", u); } $("#phBtn").focus(); };
    const k = (e) => { if (e.key === "Escape") close(); };
    addEventListener("keydown", k); $("#phX").onclick = close; $("#phX").focus();
    $("#phOv").addEventListener("click", (e) => { if (e.target.id === "phOv") close(); });
  }
  addEventListener("message", (e) => { if (e.data && e.data.nxHash && open && e.data.nxHash !== location.hash) { history.replaceState(null, "", e.data.nxHash); route(); } });
  $("#phBtn").onclick = show;
  if (q.get("view") === "phone" && !matchMedia("(max-width: 860px)").matches) show();
})();
}
