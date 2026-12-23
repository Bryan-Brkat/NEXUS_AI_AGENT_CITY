/* Charm demo · personal CRM screens with sample people. Routes: #charm, #charm-contacts, #charm-c-<id>, #charm-network,
   #charm-graph, #charm-grouped, #charm-connections, #charm-website, #charm-labels, #charm-architecture */
window.CHARM = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let k = 11; const rnd = () => ((k = (k * 16807) % 2147483647) / 2147483647);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const TODAY = new Date(Date.UTC(2026, 11, 20));
  const day = (d) => d.toISOString().slice(0, 10), addD = (n) => new Date(TODAY.getTime() - n * 864e5);
  const toast = (t) => { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 2200); };

  /* ---------------- sample people ---------------- */
  const GROUPS = [
    ["fin", "Investing & finance", ["Partner", "Principal", "Associate", "Analyst", "Director", "Fund manager"], ["Kestrel Ventures", "Lumen Capital", "Orbit Capital", "Halcyon Partners", "Meridian Fund"], ["vc", "investor", "pe", "fintech", "seed"]],
    ["tech", "Tech & startups", ["Founder", "Co-founder", "Product lead", "Engineer", "CTO"], ["Loop Labs", "Tiny Tutors", "Grab", "Orbit Pay", "Brightline AI", "Kopi Cloud"], ["founder", "startup", "ai", "saas"]],
    ["law", "Law & consulting", ["Consultant", "Associate", "Manager", "Lawyer"], ["Paddy & Co", "Northwind Advisory", "Lee & Partners"], ["consulting", "legal", "strategy"]],
    ["health", "Health & education", ["Doctor", "Lecturer", "Researcher", "Programme lead"], ["Sunway Medical", "UM", "Pantai Health", "EduBridge"], ["healthcare", "education", "research"]],
    ["hr", "Hiring & HR", ["Talent partner", "Recruiter"], ["PeopleFirst", "Hirewise"], ["hiring", "talent"]],
    ["else", "Everything else", ["Designer", "Marketer", "Writer", "Student", "Creator"], ["Studio Nine", "Freelance", "Monash", "Ripple Media"], ["design", "marketing", "content", "student"]],
  ];
  const NAMES = ["Lydia Chan", "Yasmin Aziz", "Marcus Tan", "Priya Nair", "Kavitha Raj", "Grace Lim", "Farah Iskandar", "Lina Ooi", "Hafiz Rahim", "Iskandar Ali", "Ethan Koh", "Aisha Rahman",
    "Arjun Menon", "Chloe Ng", "Zul Hakim", "Aina Zahra", "Amira Said", "Tom Fischer", "Jun Hao Teo", "Pei Shan Ho", "Serene Ow", "Daniel Phang", "Rachel Tan", "Joanne Ow",
    "Ben Hartono", "Mohan Das", "Elaine Foo", "Adam Fauzi", "Nora Halim", "Ravi Pillai", "Wen Xin Tan", "Maya Krishnan", "Sophie Kwan", "Alex Wong", "Victor Lee", "Siti Nur",
    "Hannah Yeo", "Kevin Chua", "Nadia Yusof", "Samuel Goh", "Ivy Lau", "Ryan Teh", "Mei Ling", "Arif Hassan", "Clara Tan", "Darren Lim", "Faizal Omar", "Jasmine Kaur"];
  const SIZES = { fin: 15, tech: 13, law: 5, health: 5, hr: 2, else: 8 };
  const CITIES = [["Kuala Lumpur", 29], ["Petaling Jaya", 8], ["Singapore", 6], ["Penang", 3], ["Jakarta", 2]];
  const SOURCES = ["Event", "Event", "Event", "Cold outreach", "Intro", "LinkedIn"];
  const STATUS = { fin: ["Investor", "Employed"], tech: ["Startup", "Startup", "Business owner"], law: ["Employed"], health: ["Employed"], hr: ["Employed"], else: ["Self-employed", "Student", "Employed"] };
  const PEOPLE = []; let ni = 0;
  const cityPool = CITIES.flatMap(([c, n]) => Array(n).fill(c));
  GROUPS.forEach(([gid, gname, roles, cos, tags]) => {
    for (let i = 0; i < SIZES[gid]; i++) {
      const name = NAMES[ni], first = 4 + Math.floor(rnd() * 190), last = rnd() < .3 ? null : Math.floor(rnd() * first);
      const p = { id: "c" + (ni + 1), name, g: gid, group: gname, role: pick(roles), company: pick(cos), city: cityPool[(ni * 7) % cityPool.length],
        tags: [pick(tags), pick(tags)].filter((t, j, a) => a.indexOf(t) === j), status: pick(STATUS[gid]), source: pick(SOURCES),
        first: day(addD(first)), last: last == null ? null : day(addD(last)), follow: rnd() < .12 ? day(addD(-Math.floor(rnd() * 14))) : null,
        email: name.toLowerCase().replace(/[^a-z]+/g, ".") + "@example.com", hue: Math.floor(rnd() * 360) };
      p.notes = `Met through ${p.source === "Event" ? "an event" : p.source.toLowerCase()}. Interested in ${p.tags.join(" and ")}.`;
      PEOPLE.push(p); ni++;
    }
  });
  ["c1", "c3", "c7", "c31"].forEach((id, i) => { PEOPLE.find((p) => p.id === id).follow = day(addD(-i - 1)); });
  PEOPLE.find((p) => p.id === "c7").role = "Partner"; PEOPLE.find((p) => p.id === "c7").company = "Kestrel Ventures";
  const byId = Object.fromEntries(PEOPLE.map((p) => [p.id, p]));
  const EVENTS = [
    ["Product leaders breakfast", "Event", "Mont Kiara", 1, ["c11", "c22", "c33"], "Three founders compared notes on hiring their first PM."],
    ["Startup demo day", "Event", "Common Ground", 3, ["c17", "c19", "c25", "c27"], "Two teams worth following up: Loop Labs and Brightline AI."],
    ["Founder monthly meetup", "Event", "Bukit Bintang", 8, ["c2", "c5", "c12", "c18"], "Discussed seed rounds in SEA; Kavitha offered an intro."],
    ["Kestrel LP day", "Event", "KLCC", 15, ["c3", "c7", "c9"], "Farah walked through the fund's climate thesis."],
    ["Design x product night", "Event", "Bangsar", 22, ["c1", "c4", "c6", "c20", "c41", "c42", "c43"], "Good crowd; Lydia is hiring a designer."],
    ["Climate founders dinner", "Event", "TTDI", 26, ["c4", "c7", "c14", "c21", "c30"], "Priya's Loop Labs is raising a pre-seed."],
    ["Coffee with Ben", "Cold outreach", "Publika", 34, ["c25"], "Ben runs ops at Hartono Group; open to a pilot."],
    ["AI in healthcare panel", "Event", "UM", 49, ["c29", "c30", "c31", "c32", "c40", "c44"], "Panel on AI triage; Nora shared her research."],
    ["Call with Victor", "Cold outreach", "Zoom", 59, ["c35", "c36", "c37"], "Victor may need a fractional analyst in Q1."],
    ["Fintech week mixer", "Event", "KLCC", 74, ["c2", "c3", "c5", "c8", "c10"], "Marcus introduced Kestrel's portfolio team."],
  ].map(([name, type, venue, ago, who, note], i) => ({ id: "e" + (i + 1), name, type, venue, date: day(addD(ago)), who, note }));
  EVENTS.forEach((e) => e.who.forEach((id) => { const p = byId[id]; if (!p.last || p.last < e.date) p.last = e.date; }));

  const COL = (p) => `hsl(${p.hue} 70% 72%)`;
  const ini = (n) => n.split(" ").map((w) => w[0]).slice(0, 2).join("");
  const av = (p, cls = "av") => `<span class="${cls}" style="background:${COL(p)}" title="${esc(p.name)}">${ini(p.name)}</span>`;
  const stack = (ids, max = 4) => `<span class="stackav">${ids.slice(0, max).map((id) => av(byId[id])).join("")}${ids.length > max ? `<span class="av more">+${ids.length - max}</span>` : ""}</span>`;
  const LOGO = '<svg class="chlogo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 2.5 20.5 7.3v9.4L12 21.5 3.5 16.7V7.3z"/><circle cx="12" cy="9" r="1.6" fill="currentColor"/><circle cx="8.5" cy="14" r="1.6" fill="currentColor"/><circle cx="15.5" cy="14" r="1.6" fill="currentColor"/><path d="M12 9l-3.5 5h7z"/></svg>';
  const BRAND = `<span class="brand">${LOGO.replace('class="chlogo"', "")}CHARM</span>`;
  const BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
  const SRCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  const kp = (l, v) => `<div class="ckp"><span>${l}</span><b class="num">${v}</b></div>`;
  const NAV = [["charm", "Dashboard"], ["charm-contacts", "Contacts"], ["charm-network", "Network"], ["charm-graph", "Graph"], ["charm-website", "Website"], ["charm-labels", "Labels"], ["charm-architecture", "Architecture"]];
  const MI = {
    dash: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3.5" y="3.5" width="7.5" height="9" rx="2"/><rect x="13" y="3.5" width="7.5" height="5.5" rx="2"/><rect x="3.5" y="14.5" width="7.5" height="6" rx="2"/><rect x="13" y="11" width="7.5" height="9.5" rx="2"/></svg>',
    ppl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.8-3.8 3.8-5.8 7.5-5.8s6.7 2 7.5 5.8"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    graph: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="2.6"/><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18.5" cy="18" r="2"/><path d="m6.6 7.3 3.4 3M17.4 7.3 14 10.3M7.5 17.6l2.6-3.6M16.9 16.5 14 13.8"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5.5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18.5" cy="12" r="2"/></svg>' };
  const MTAB = [["charm", "Dashboard", MI.dash], ["charm-contacts", "Contacts", MI.ppl], ["charm-network", "Network", MI.cal], ["charm-graph", "Graph", MI.graph]];
  function shell(el, route, title, sub, right, body) {
    const navOn = route.startsWith("charm-c-") ? "charm-contacts" : /grouped|connections/.test(route) ? "charm-graph" : route;
    el.innerHTML = `<div class="ch"><div class="wrap">
      <div class="chtop"><a class="back" href="${route === "charm" ? "#room-nw" : route.startsWith("charm-c-") ? "#charm-contacts" : "#charm"}" aria-label="Back">${BACK}</a>${LOGO}<h1>${title}</h1><span class="sub">${sub}</span><div class="right">${right || ""}${BRAND}</div></div>
      <nav class="chnav" aria-label="Charm">${NAV.map(([r, l]) => `<a href="#${r}" ${r === navOn ? 'aria-current="page"' : ""}>${l}</a>`).join("")}</nav>
      ${body}<p class="demo" style="margin-top:18px"><b>Demo</b>Sample people and events · not real contacts</p></div></div>
      <nav class="mtab" aria-label="Charm">${MTAB.map(([r, l, ic]) => `<a href="#${r}" ${r === navOn ? 'aria-current="page"' : ""}>${ic}<span>${l}</span></a>`).join("")}
        <button ${["charm-website", "charm-labels", "charm-architecture"].includes(navOn) ? 'aria-current="page"' : ""} id="mMore" aria-expanded="false" aria-controls="mSheet">${MI.more}<span>More</span></button></nav>
      <div class="msheet" id="mSheet" hidden><a href="#charm-website">Website stats</a><a href="#charm-labels">Labels</a><a href="#charm-architecture">Architecture</a><a href="#room-nw">Back to Nexus</a></div>`;
    const mb = $("#mMore", el), ms = $("#mSheet", el);
    mb.onclick = () => { const o = ms.hidden; ms.hidden = !o; mb.setAttribute("aria-expanded", o); };
    return $(".ch", el);
  }

  /* ---------------- small charts ---------------- */
  function lineChart(box, series, labels, opts = {}) {
    const draw = () => {
      const W = box.clientWidth, H = box.clientHeight; if (!W) return;
      const pad = { l: 34, r: 12, t: 16, b: 24 }, all = series.flatMap((s) => s.v), mx = Math.max(1, ...all) * 1.15;
      const X = (i) => pad.l + i / Math.max(1, labels.length - 1) * (W - pad.l - pad.r), Y = (v) => pad.t + (1 - v / mx) * (H - pad.t - pad.b);
      const smooth = (v) => v.map((y, i) => { if (!i) return `M${X(0)} ${Y(y)}`; const x0 = X(i - 1), x1 = X(i), y0 = Y(v[i - 1]), y1 = Y(y), cx = (x0 + x1) / 2; return `C${cx} ${y0} ${cx} ${y1} ${x1} ${y1}`; }).join(" ");
      const grid = [0, .25, .5, .75, 1].map((f) => `<line x1="${pad.l}" x2="${W - pad.r}" y1="${Y(mx * f / 1.15)}" y2="${Y(mx * f / 1.15)}" stroke="rgba(127,176,255,.1)"/><text x="${pad.l - 8}" y="${Y(mx * f / 1.15) + 4}" text-anchor="end" fill="#8FA6CF" font-size="10.5">${Math.round(mx * f / 1.15)}</text>`).join("");
      const step = Math.ceil(labels.length / 7);
      box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.label || "")}"><defs><linearGradient id="lg${opts.id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4C8DFF" stop-opacity=".35"/><stop offset="1" stop-color="#4C8DFF" stop-opacity="0"/></linearGradient></defs>${grid}
        ${labels.map((l, i) => i % step ? "" : `<text x="${X(i)}" y="${H - 5}" text-anchor="middle" fill="#8FA6CF" font-size="10.5">${l}</text>`).join("")}
        ${series.map((s, j) => `${j === 0 ? `<path d="${smooth(s.v)} L${X(s.v.length - 1)} ${H - pad.b} L${X(0)} ${H - pad.b}Z" fill="url(#lg${opts.id})"/>` : ""}<path d="${smooth(s.v)}" fill="none" stroke="${s.c}" stroke-width="2.2" style="filter:drop-shadow(0 0 6px ${s.c})"/>
          ${s.v.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="3.4" fill="${s.c}"/>${opts.values ? `<text x="${X(i)}" y="${Y(v) - 9}" text-anchor="middle" fill="#EAF1FF" font-size="11" font-weight="700">${v}</text>` : ""}`).join("")}`).join("")}
        <line class="hx" y1="${pad.t}" y2="${H - pad.b}" stroke="rgba(255,255,255,.3)" opacity="0"/></svg><div class="chtip"></div>`;
      const svg = $("svg", box), tip = $(".chtip", box);
      svg.onpointermove = (e) => { const r = svg.getBoundingClientRect(), i = Math.max(0, Math.min(labels.length - 1, Math.round((e.clientX - r.left - pad.l) / (W - pad.l - pad.r) * (labels.length - 1))));
        const hx = $(".hx", svg); hx.setAttribute("x1", X(i)); hx.setAttribute("x2", X(i)); hx.setAttribute("opacity", 1);
        tip.innerHTML = `<b>${labels[i]}</b> · ${series.map((s) => `${s.n}: ${s.v[i]}`).join(" · ")}`; tip.style.opacity = 1; tip.style.left = Math.min(X(i) + 8, W - tip.offsetWidth) + "px"; tip.style.top = "0"; };
      svg.onpointerleave = () => { tip.style.opacity = 0; $(".hx", svg).setAttribute("opacity", 0); };
    };
    const ro = new ResizeObserver(draw); ro.observe(box); return ro;
  }
  function barChart(box, vals, labels) {
    const mx = Math.max(1, ...vals);
    box.innerHTML = `<div style="display:grid;grid-template-columns:repeat(${vals.length},minmax(0,1fr));gap:8px;align-items:end;height:100%">${vals.map((v, i) =>
      `<div style="display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end" title="${labels[i]}: ${v}"><b style="font-size:11px;color:#CFE0FF">${v || ""}</b><i style="display:block;width:min(22px,70%);height:${v / mx * 75}%;min-height:${v ? 4 : 0}px;border-radius:5px 5px 2px 2px;background:linear-gradient(180deg,#7FB0FF,#2F6BFF);box-shadow:0 0 14px rgba(76,141,255,.6)"></i><span style="font-size:10.5px;color:#8FA6CF;white-space:nowrap">${labels[i]}</span></div>`).join("")}</div>`;
  }

  /* ---------------- views ---------------- */
  const RANGES = { "7": [7, "7 days"], "30": [30, "1 month"], "ytd": [354, "Year to date"], "all": [400, "All time"] };
  function dashboard(el, route, done) {
    let rg = "7";
    const ch = shell(el, route, "Dashboard", "An overview of your connections and network", `<select class="sel" id="rg" aria-label="Time range">${Object.entries(RANGES).map(([k, [, l]]) => `<option value="${k}">${l}</option>`).join("")}</select>`,
      `<div class="cpanel" style="margin-bottom:16px"><div class="ph"><h3>Connections</h3></div><div class="ck4" id="ck" style="margin-top:12px"></div><p class="lbl">New connections over time</p><div class="chchart" id="c1"></div></div>
       <div class="cpanel"><div class="ph"><h3>Network</h3></div><div class="ck4" id="nk" style="margin-top:12px"></div><p class="lbl">Events over time</p><div class="chchart" id="c2" style="height:170px"></div></div>`);
    let ro;
    function render() {
      const n = RANGES[rg][0], since = day(addD(n)), prev = day(addD(n * 2));
      const newC = PEOPLE.filter((p) => p.first >= since).length, prevC = PEOPLE.filter((p) => p.first >= prev && p.first < since).length;
      const newE = EVENTS.filter((e) => e.date >= since).length, prevE = EVENTS.filter((e) => e.date >= prev && e.date < since).length;
      $("#ck", ch).innerHTML = kp(`New · ${RANGES[rg][1]}`, newC) + kp("Total", PEOPLE.length) + kp("Previous period", prevC) + kp("Follow-ups due", PEOPLE.filter((p) => p.follow && p.follow <= day(addD(-7))).length);
      $("#nk", ch).innerHTML = kp(`New · ${RANGES[rg][1]}`, newE) + kp("Total entries", EVENTS.length) + kp("Previous period", prevE) + kp("People met", new Set(EVENTS.flatMap((e) => e.who)).size);
      const buckets = n <= 7 ? 7 : n <= 30 ? 10 : 12, span = n / buckets, labels = [], cv = [], ev = [];
      for (let b = 0; b < buckets; b++) { const a = day(addD(n - b * span)), z = day(addD(n - (b + 1) * span));
        labels.push(new Date(z).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }));
        cv.push(PEOPLE.filter((p) => p.first > a && p.first <= z).length + (n <= 7 ? [2, 0, 1, 3, 1, 0, 2][b] : 0)); ev.push(EVENTS.filter((e) => e.date > a && e.date <= z).length); }
      ro?.disconnect(); ro = lineChart($("#c1", ch), [{ n: "New connections", v: cv, c: "#6FA4FF" }], labels, { id: "d1", label: "New connections over time" });
      barChart($("#c2", ch), ev, labels);
    }
    $("#rg", ch).onchange = (e) => { rg = e.target.value; render(); }; render(); done(() => ro?.disconnect());
  }
  function contacts(el, route) {
    const ch = shell(el, route, "Contacts", `${PEOPLE.length} connections`, `<button class="bbtn" id="new">+ Create contact</button>`,
      `<div class="ck4">${kp("Total", PEOPLE.length)}${kp("New · 7 days", PEOPLE.filter((p) => p.first >= day(addD(7))).length)}${kp("Follow-ups due", PEOPLE.filter((p) => p.follow).length)}${kp("Investors", PEOPLE.filter((p) => p.status === "Investor").length)}</div>
       <div class="tools2"><label class="chsearch">${SRCH}<input id="q" placeholder="Search name, company, tag…" aria-label="Search contacts"></label><button class="obtn" id="csv">Export CSV</button><span class="lbl" id="cnt"></span></div>
       <div class="cpanel" id="list" style="padding:8px"></div>`);
    const render = () => { const q = $("#q", ch).value.toLowerCase().trim();
      const L = PEOPLE.filter((p) => !q || `${p.name} ${p.role} ${p.company} ${p.tags.join(" ")} ${p.city} ${p.group}`.toLowerCase().includes(q)).sort((a, b) => (b.last || b.first).localeCompare(a.last || a.first));
      $("#cnt", ch).textContent = q ? `${L.length} match${L.length === 1 ? "" : "es"}` : "";
      $("#list", ch).innerHTML = L.map((p) => { const met = EVENTS.filter((e) => e.who.includes(p.id)).flatMap((e) => e.who).filter((x) => x !== p.id);
        return `<a class="crow" href="#charm-c-${p.id}">${av(p)}<span><b>${esc(p.name)}</b><small>${esc(p.role)} at ${esc(p.company)}</small></span><span class="tags">${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</span><span class="date">${p.last || p.first}</span>${met.length ? stack([...new Set(met)], 4) : "<span></span>"}</a>`; }).join("") || `<p class="empty">No one matches.</p>`; };
    $("#q", ch).oninput = render; render();
    $("#csv", ch).onclick = () => { const csv = ["name,role,company,city,tags,first_met,last_contact", ...PEOPLE.map((p) => [p.name, p.role, p.company, p.city, p.tags.join(" "), p.first, p.last || ""].map((x) => `"${x}"`).join(","))].join("\n");
      try { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "charm-contacts-demo.csv"; a.click(); toast("Exported 48 sample contacts"); } catch (_) { toast("Export isn't available in this preview"); } };
    $("#new", ch).onclick = () => toast("Demo: new contacts come from Telegram or this form in the real Charm");
  }
  function contact(el, route, id) {
    const p = byId[id]; if (!p) { location.hash = "#charm-contacts"; return; }
    const met = EVENTS.filter((e) => e.who.includes(p.id)), linked = [...new Set(met.flatMap((e) => e.who).concat(PEOPLE.filter((x) => x.company === p.company && x.id !== p.id).map((x) => x.id)))].filter((x) => x !== p.id).slice(0, 6);
    const ch = shell(el, route, esc(p.name), `${esc(p.role)} at ${esc(p.company)}`, `<button class="obtn" id="edit">Edit</button><button class="obtn danger" id="del">Delete</button>`,
      `<div class="ck4">${kp("First met", p.first)}${kp("Last contact", p.last || "—")}${kp("Next follow-up", p.follow || "—")}${kp("Source", p.source)}</div>
       <div class="g2"><div class="cpanel"><div style="display:flex;gap:16px;align-items:center;margin-bottom:12px"><span class="av" style="width:84px;height:84px;font-size:28px;background:${COL(p)};box-shadow:0 0 0 3px rgba(127,176,255,.6),0 0 30px rgba(76,141,255,.5)">${ini(p.name)}</span>
         <div>${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}<span class="tag fill">${esc(p.status)}</span></div></div><div id="kv"></div></div>
       <div class="cpanel" style="padding:0;overflow:hidden"><div id="mini" style="height:300px"></div><div style="padding:6px 18px 12px"><p class="lbl" style="margin:6px 0">Met at</p>${met.map((e) => `<div class="metat">${esc(e.name)} <span class="date" style="float:right">${e.date}</span></div>`).join("") || `<div class="metat" style="color:var(--soft)">${esc(p.source)}</div>`}</div></div></div>`);
    let editing = false;
    const F = [["city", "City"], ["group", "Industry"], ["company", "Company"], ["email", "Email"], ["notes", "Notes"]];
    const kv = () => { $("#kv", ch).innerHTML = F.map(([k, l]) => `<div class="kv"><span>${l}</span>${editing ? (k === "notes" ? `<textarea id="f-${k}" rows="3">${esc(p[k])}</textarea>` : `<input id="f-${k}" value="${esc(p[k])}">`) : `<b style="font-weight:600">${esc(p[k])}</b>`}</div>`).join(""); };
    kv();
    $("#edit", ch).onclick = (e) => { if (editing) { F.forEach(([k]) => { const v = $("#f-" + k, ch)?.value; if (v != null) p[k] = v; }); toast("Saved (this demo forgets on reload)"); }
      editing = !editing; e.target.textContent = editing ? "Save" : "Edit"; kv(); };
    $("#del", ch).onclick = () => toast("Demo: nothing is deleted. Real Charm keeps a backup of every deleted contact");
    // mini network: this person in the middle, people met together around
    const mini = $("#mini", ch), W = 420, H = 300, R = 105;
    mini.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(p.name)} and ${linked.length} linked people">
      ${linked.map((id, i) => { const a = -Math.PI / 2 + i / Math.max(1, linked.length) * Math.PI * 2, x = W / 2 + Math.cos(a) * R * 1.25, y = H / 2 + Math.sin(a) * R * .9; return `<line x1="${W / 2}" y1="${H / 2}" x2="${x}" y2="${y}" stroke="rgba(127,176,255,.45)" stroke-width="1.4"/>`; }).join("")}
      ${linked.map((id, i) => { const q = byId[id], a = -Math.PI / 2 + i / Math.max(1, linked.length) * Math.PI * 2, x = W / 2 + Math.cos(a) * R * 1.25, y = H / 2 + Math.sin(a) * R * .9;
        return `<a href="#charm-c-${id}"><g class="gnode"><circle cx="${x}" cy="${y}" r="17" fill="${COL(q)}" stroke="rgba(255,255,255,.5)"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="#0b1530">${ini(q.name)}</text><text class="glabel" x="${x}" y="${y + 32}" text-anchor="middle">${esc(q.name.split(" ")[0])}</text></g></a>`; }).join("")}
      <circle cx="${W / 2}" cy="${H / 2}" r="26" fill="${COL(p)}" stroke="#7FB0FF" stroke-width="3" style="filter:drop-shadow(0 0 12px #4C8DFF)"/><text x="${W / 2}" y="${H / 2 + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#0b1530">${ini(p.name)}</text></svg>`;
  }
  function network(el, route) {
    const ch = shell(el, route, "Network", `${EVENTS.length} entries · events and cold-outreach calls`, `<button class="bbtn" id="add">+ Add entry</button>`,
      `<div class="ck4">${kp("Entries", EVENTS.length)}${kp("Events", EVENTS.filter((e) => e.type === "Event").length)}${kp("Cold calls", EVENTS.filter((e) => e.type !== "Event").length)}${kp("People met", new Set(EVENTS.flatMap((e) => e.who)).size)}</div>
       <div class="tools2"><label class="chsearch">${SRCH}<input id="q" placeholder="Search name, venue, attendee…" aria-label="Search entries"></label><select class="sel" id="ty" aria-label="Type"><option value="">All types</option><option>Event</option><option>Cold outreach</option></select></div>
       <div class="cpanel" id="list" style="padding:8px"></div>`);
    const render = () => { const q = $("#q", ch).value.toLowerCase(), t = $("#ty", ch).value;
      $("#list", ch).innerHTML = EVENTS.filter((e) => (!t || e.type === t) && (!q || `${e.name} ${e.venue} ${e.who.map((id) => byId[id].name).join(" ")}`.toLowerCase().includes(q))).map((e) =>
        `<div class="erow" tabindex="0" role="button" aria-expanded="false"><span><b>${esc(e.name)}</b><br><span class="pilltype ${e.type === "Event" ? "" : "cold"}">${e.type}</span></span><span class="venue date">${esc(e.venue)}</span><span class="date">${e.date}</span>${stack(e.who, 4)}
          <div class="edetail"><b style="color:var(--ink)">Key takeaways:</b> ${esc(e.note)}<br><b style="color:var(--ink)">Who:</b> ${e.who.map((id) => `<a href="#charm-c-${id}" style="color:#9CC0FF">${esc(byId[id].name)}</a>`).join(", ")}</div></div>`).join("") || `<p class="empty">No entries match.</p>`; };
    $("#q", ch).oninput = render; $("#ty", ch).onchange = render; render();
    $("#list", ch).onclick = (e) => { if (e.target.closest("a")) return; const r = e.target.closest(".erow"); if (r) { r.classList.toggle("open"); r.setAttribute("aria-expanded", r.classList.contains("open")); } };
    $("#add", ch).onclick = () => toast("Demo: in the real Charm you add entries here or by voice note on Telegram");
  }

  /* ---------------- graphs ---------------- */
  const GTABS = (on) => `<div class="chips2" role="group" aria-label="Graph view" style="margin-bottom:14px">${[["charm-graph", "You at the centre"], ["charm-grouped", "Grouped"], ["charm-connections", "Connections"]].map(([r, l]) => `<button aria-pressed="${r === on}" onclick="location.hash='#${r}'">${l}</button>`).join("")}</div>`;
  const monthsAgo = (p) => (TODAY - new Date(p.last || p.first)) / 864e5 / 30.4;
  function gCentre(el, route) {
    let every = 3;
    const ch = shell(el, route, "Graph", `${PEOPLE.length} people`, `<a class="bbtn" href="#charm-network">+ Add entry</a>`,
      `${GTABS(route)}<div class="ck4">${kp("People", PEOPLE.length)}${kp("This month", PEOPLE.filter((p) => monthsAgo(p) <= 1).length)}${kp("Cooling", PEOPLE.filter((p) => monthsAgo(p) > 3).length)}${kp("To connect", PEOPLE.filter((p) => !p.last).length)}</div>
       <div class="cpanel"><div class="ph" style="margin-bottom:10px"><label class="lbl">Rings every <select class="sel" id="ev">${[1, 2, 3, 4, 6].map((m) => `<option value="${m}" ${m === 3 ? "selected" : ""}>${m} month${m > 1 ? "s" : ""}</option>`).join("")}</select></label>
         <div class="chips2">${["Employed", "Startup", "Investor"].map((s) => `<button aria-pressed="false" data-s="${s}">${s} ${PEOPLE.filter((p) => p.status === s).length}</button>`).join("")}</div></div><div class="gwrap" id="g"></div></div>`);
    let hl = null;
    const draw = () => {
      const W = 1000, H = 560, cx = W / 2, cy = H / 2, R = [125, 190, 238, 268], sect = GROUPS.map((g) => g[0]);
      const ringOf = (p) => !p.last ? 3 : Math.min(2, Math.floor(monthsAgo(p) / every));
      const pos = {};
      GROUPS.forEach(([gid], gi) => { const members = PEOPLE.filter((p) => p.g === gid), a0 = gi / sect.length * Math.PI * 2 - Math.PI / 2, a1 = (gi + 1) / sect.length * Math.PI * 2 - Math.PI / 2;
        members.forEach((p, j) => { const ring = ringOf(p), a = a0 + (j + .5) / members.length * (a1 - a0), lo = ring ? R[ring - 1] : 45, rr = lo + (R[ring] - lo) * (.18 + ((j * 37) % 10) / 13);
          pos[p.id] = [cx + Math.cos(a) * rr * 1.45, cy + Math.sin(a) * rr]; }); });
      $("#g", ch).innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Everyone around you, closer means more recent contact">
        ${R.map((r, i) => `<ellipse cx="${cx}" cy="${cy}" rx="${r * 1.45}" ry="${r}" fill="none" stroke="rgba(127,176,255,${.28 - i * .04})" ${i === 3 ? 'stroke-dasharray="4 6"' : ""}/>`).join("")}
        ${R.slice(0, 3).map((r, i) => `<text x="${cx + r * 1.45 - 6}" y="${cy - 6}" text-anchor="end" fill="#6F8BC0" font-size="10.5">${i === 0 ? `within ${every} mo` : `${every * i}–${every * (i + 1)} mo`}</text>`).join("")}<text x="${cx + R[3] * 1.45 - 6}" y="${cy - 6}" text-anchor="end" fill="#6F8BC0" font-size="10.5">never</text>
        ${sect.map((_, i) => { const a = i / sect.length * Math.PI * 2 - Math.PI / 2; return `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(a) * R[3] * 1.45}" y2="${cy + Math.sin(a) * R[3]}" stroke="rgba(127,176,255,.12)"/>`; }).join("")}
        ${GROUPS.map(([, name], i) => { const a = (i + .5) / sect.length * Math.PI * 2 - Math.PI / 2, x = cx + Math.cos(a) * (R[3] + 22) * 1.45, y = cy + Math.sin(a) * (R[3] + 18); const w = name.length * 6.6 + 20;
          return `<g><rect x="${x - w / 2}" y="${y - 12}" width="${w}" height="24" rx="12" fill="rgba(20,40,84,.9)" stroke="rgba(127,176,255,.5)"/><text class="gbox" x="${x}" y="${y + 4}" text-anchor="middle">${name}</text></g>`; }).join("")}
        ${PEOPLE.map((p) => { const [x, y] = pos[p.id], dim = hl && p.status !== hl; return `<a href="#charm-c-${p.id}"><g class="gnode" opacity="${dim ? .18 : 1}"><circle class="dot" cx="${x}" cy="${y}" r="${p.follow ? 6.5 : 5}" fill="${p.follow ? "#9CC0FF" : "#4C8DFF"}" style="filter:drop-shadow(0 0 ${p.follow ? 8 : 4}px #4C8DFF)"/><title>${esc(p.name)} · ${esc(p.group)} · last contact ${p.last || "never"}</title></g><text class="glabel" x="${x + 8}" y="${y + 4}" opacity="${dim ? .15 : .8}">${esc(p.name.split(" ")[0])}</text></a>`; }).join("")}
        <circle cx="${cx}" cy="${cy}" r="22" fill="#2F6BFF" stroke="#BFD6FF" stroke-width="2" style="filter:drop-shadow(0 0 18px #4C8DFF)"><animate attributeName="r" values="22;25;22" dur="3s" repeatCount="indefinite"/></circle><text x="${cx}" y="${cy + 5}" text-anchor="middle" fill="#fff" font-weight="800" font-size="14">You</text></svg>
        <div class="legend2"><span><i class="dot" style="background:#9CC0FF;box-shadow:0 0 6px #4C8DFF"></i>Follow-up due</span><span><i class="dot" style="background:#4C8DFF"></i>Up to date</span></div>`;
    };
    $("#ev", ch).onchange = (e) => { every = +e.target.value; draw(); };
    $$("[data-s]", ch).forEach((b) => b.onclick = () => { hl = hl === b.dataset.s ? null : b.dataset.s; $$("[data-s]", ch).forEach((x) => x.setAttribute("aria-pressed", x.dataset.s === hl)); draw(); });
    draw();
  }
  function gGrouped(el, route) {
    let by = "group";
    const ch = shell(el, route, "Graph", `${PEOPLE.length} people`, `<a class="bbtn" href="#charm-network">+ Add entry</a>`,
      `${GTABS(route)}<div class="ck4" id="gk"></div><div class="cpanel"><div class="ph" style="margin-bottom:10px"><label class="chsearch" style="max-width:320px">${SRCH}<input id="q" placeholder="Search a name…" aria-label="Search people"></label>
        <div class="chips2"><span class="lbl" style="align-self:center;margin-right:4px">Group by</span>${[["group", "Kind of work"], ["city", "City"], ["source", "How you met"]].map(([k, l]) => `<button aria-pressed="${k === by}" data-by="${k}">${l}</button>`).join("")}</div></div><div class="gwrap" id="g"></div></div>`);
    const draw = () => {
      const q = $("#q", ch).value.toLowerCase().trim(), keys = [...new Set(PEOPLE.map((p) => by === "group" ? p.group : p[by]))].sort((a, b) => PEOPLE.filter((p) => (by === "group" ? p.group : p[by]) === b).length - PEOPLE.filter((p) => (by === "group" ? p.group : p[by]) === a).length);
      const W = 1000, H = 560, spots = [[250, 190], [520, 330], [790, 170], [800, 420], [560, 470], [250, 440], [120, 300], [900, 300]];
      $("#gk", ch).innerHTML = kp("Groups", keys.length) + kp("Largest", PEOPLE.filter((p) => (by === "group" ? p.group : p[by]) === keys[0]).length) + kp("Smallest", PEOPLE.filter((p) => (by === "group" ? p.group : p[by]) === keys[keys.length - 1]).length) + kp("Follow-ups due", PEOPLE.filter((p) => p.follow).length);
      let svg = "";
      keys.forEach((key, gi) => { const [gx, gy] = spots[gi % spots.length], M = PEOPLE.filter((p) => (by === "group" ? p.group : p[by]) === key), br = 34 + Math.sqrt(M.length) * 9;
        if (gi) { const [px, py] = spots[0]; svg += `<path d="M${px} ${py} Q${(px + gx) / 2} ${(py + gy) / 2 - 60} ${gx} ${gy}" fill="none" stroke="rgba(127,176,255,.18)" stroke-width="1.5"/>`; }
        M.forEach((p, j) => { const a = j / M.length * Math.PI * 2 + gi, rr = br + 34 + (j % 2) * 16, x = gx + Math.cos(a) * rr * 1.15, y = gy + Math.sin(a) * rr * .9, hit = q && p.name.toLowerCase().includes(q), dim = q && !hit;
          svg += `<line x1="${gx}" y1="${gy}" x2="${x}" y2="${y}" stroke="rgba(127,176,255,${dim ? .06 : .35})"/><a href="#charm-c-${p.id}"><g class="gnode" opacity="${dim ? .2 : 1}"><circle class="dot" cx="${x}" cy="${y}" r="${hit ? 8 : 5}" fill="${p.follow ? "#BFE0FF" : "#6FA4FF"}" style="filter:drop-shadow(0 0 ${p.follow || hit ? 10 : 4}px #4C8DFF)"/><title>${esc(p.name)}</title></g><text class="glabel" x="${x}" y="${y + (y > gy ? 17 : -9)}" text-anchor="middle" opacity="${dim ? .15 : .85}">${esc(p.name)}</text></a>`; });
        svg += `<g><circle cx="${gx}" cy="${gy}" r="${br}" fill="url(#bub)" stroke="rgba(160,200,255,.7)" stroke-width="1.5" style="filter:drop-shadow(0 0 16px rgba(76,141,255,.6))"><animate attributeName="r" values="${br};${br + 2.5};${br}" dur="${4 + gi * .4}s" repeatCount="indefinite"/></circle>
          <text x="${gx}" y="${gy - 2}" text-anchor="middle" fill="#fff" font-weight="800" font-size="12.5">${esc(key)}</text><text x="${gx}" y="${gy + 14}" text-anchor="middle" fill="#CFE0FF" font-size="11">${M.length} people</text></g>`; });
      $("#g", ch).innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="People grouped by ${by === "group" ? "kind of work" : by}"><defs><radialGradient id="bub" cx=".35" cy=".3"><stop offset="0" stop-color="#7FB0FF" stop-opacity=".95"/><stop offset=".6" stop-color="#2F6BFF" stop-opacity=".75"/><stop offset="1" stop-color="#16348a" stop-opacity=".9"/></radialGradient></defs>${svg}</svg>
        <div class="legend2"><span><i class="dot" style="background:#BFE0FF;box-shadow:0 0 6px #4C8DFF"></i>Follow-up due</span><span><i class="dot" style="background:#6FA4FF"></i>Up to date</span></div>`;
    };
    $$("[data-by]", ch).forEach((b) => b.onclick = () => { by = b.dataset.by; $$("[data-by]", ch).forEach((x) => x.setAttribute("aria-pressed", x === b)); draw(); });
    $("#q", ch).oninput = draw; draw();
  }
  function gConnections(el, route, done) {
    const LAB = [...GROUPS.map((g) => ["g:" + g[0], g[1]]), ...CITIES.map(([c]) => ["city:" + c, c]), ...["Employed", "Startup", "Investor", "Self-employed"].map((s) => ["st:" + s, s])];
    const nodes = [...LAB.map(([id, name]) => ({ id, name, lab: true })), ...PEOPLE.map((p) => ({ id: p.id, name: p.name, p }))];
    const idx = Object.fromEntries(nodes.map((n, i) => [n.id, i]));
    const edges = PEOPLE.flatMap((p) => [["g:" + p.g, p.id], ["city:" + p.city, p.id], ...(idx["st:" + p.status] != null ? [["st:" + p.status, p.id]] : [])]).map(([a, b]) => [idx[a], idx[b]]);
    const deg = nodes.map(() => 0); edges.forEach(([a, b]) => { deg[a]++; deg[b]++; });
    PEOPLE.forEach((p) => { const shared = EVENTS.filter((e) => e.who.includes(p.id)).reduce((s, e) => s + e.who.length - 1, 0); deg[idx[p.id]] += shared; });
    const W = 1000, H = 560; nodes.forEach((n, i) => { const a = i * 2.39996, r = n.lab ? 120 : 220 + (i % 5) * 18; n.x = W / 2 + Math.cos(a) * r; n.y = H / 2 + Math.sin(a) * r * .7; n.vx = 0; n.vy = 0; });
    function step(t) { for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) { const a = nodes[i], b = nodes[j]; let dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy + .01, f = (a.lab && b.lab ? 16000 : 2600) / d2; a.vx += dx * f / Math.sqrt(d2); a.vy += dy * f / Math.sqrt(d2); b.vx -= dx * f / Math.sqrt(d2); b.vy -= dy * f / Math.sqrt(d2); }
      edges.forEach(([i, j]) => { const a = nodes[i], b = nodes[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - 140) * .012; a.vx += dx / d * f; a.vy += dy / d * f; b.vx -= dx / d * f; b.vy -= dy / d * f; });
      nodes.forEach((n) => { n.vx += (W / 2 - n.x) * .002; n.vy += (H / 2 - n.y) * .003; if (!n.fixed) { n.x += n.vx * t; n.y += n.vy * t; } n.vx *= .6; n.vy *= .6; n.x = Math.max(30, Math.min(W - 30, n.x)); n.y = Math.max(24, Math.min(H - 24, n.y)); }); }
    for (let i = 0; i < 260; i++) step(1);
    const most = PEOPLE.reduce((m, p) => deg[idx[p.id]] > deg[idx[m.id]] ? p : m, PEOPLE[0]);
    const ch = shell(el, route, "Graph", `${PEOPLE.length} people`, `<a class="bbtn" href="#charm-network">+ Add entry</a>`,
      `${GTABS(route)}<div class="ck4">${kp("Labels", LAB.length)}${kp(`Most connected · ${most.name}`, deg[idx[most.id]])}${kp("Linked people", PEOPLE.length)}${kp("Follow-ups due", PEOPLE.filter((p) => p.follow).length)}</div>
       <div class="cpanel"><p class="lbl" style="margin-bottom:10px">Drag anyone to rearrange · hover to see who they share labels with</p><div class="gwrap" id="g"></div></div>`);
    const box = $("#g", ch);
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Network of people linked to the labels they share"><g id="E">${edges.map(([a, b], i) => `<line data-e="${i}" stroke="rgba(127,176,255,.22)" stroke-width="1"/>`).join("")}</g>
      <g id="N">${nodes.map((n, i) => n.lab ? `<g class="gnode" data-n="${i}"><rect rx="8" height="24" fill="rgba(20,40,84,.92)" stroke="rgba(127,176,255,.55)"/><text class="gbox" text-anchor="middle">${esc(n.name)} ${deg[i]}</text></g>`
        : `<g class="gnode" data-n="${i}"><circle class="dot" r="${4 + Math.min(10, deg[i] * .9)}" fill="url(#nb)" stroke="${n.p.follow ? "#fff" : "rgba(160,200,255,.6)"}" stroke-width="${n.p.follow ? 2 : 1}" style="filter:drop-shadow(0 0 ${n.p.follow ? 10 : 4}px #4C8DFF)"/><text class="glabel" text-anchor="middle">${esc(n.name)}</text><title>${esc(n.name)} · ${esc(n.p.group)} · ${esc(n.p.city)}</title></g>`).join("")}</g>
      <defs><radialGradient id="nb" cx=".35" cy=".3"><stop offset="0" stop-color="#BFD6FF"/><stop offset="1" stop-color="#2F6BFF"/></radialGradient></defs></svg>
      <div class="legend2"><span>Bigger bubble = more connections</span><span><i class="dot" style="background:#4C8DFF"></i>Person</span><span><i class="dot" style="background:rgba(20,40,84,1);border:1px solid #7FB0FF;border-radius:3px"></i>Label</span><span><i class="dot" style="background:#4C8DFF;box-shadow:0 0 0 2px #fff"></i>Follow-up due</span></div>`;
    const svg = $("svg", box), G = $$("#N > g", svg), L = $$("#E > line", svg);
    G.forEach((g, i) => { if (nodes[i].lab) { const r = $("rect", g), w = nodes[i].name.length * 6.8 + 30; r.setAttribute("width", w); r.setAttribute("x", -w / 2); r.setAttribute("y", -12); $("text", g).setAttribute("y", 4); } else { const t = $("text", g); t.setAttribute("y", 4 + Math.min(10, deg[i] * .9) + 12); } });
    const paint = () => { G.forEach((g, i) => g.setAttribute("transform", `translate(${nodes[i].x.toFixed(1)} ${nodes[i].y.toFixed(1)})`));
      L.forEach((l, j) => { const [a, b] = edges[j]; l.setAttribute("x1", nodes[a].x); l.setAttribute("y1", nodes[a].y); l.setAttribute("x2", nodes[b].x); l.setAttribute("y2", nodes[b].y); }); };
    paint();
    const nb = (i) => new Set(edges.filter(([a, b]) => a === i || b === i).flatMap(([a, b]) => [a, b]));
    svg.addEventListener("pointerover", (e) => { const g = e.target.closest("[data-n]"); if (!g) return; const i = +g.dataset.n, s = nb(i);
      G.forEach((x, j) => x.style.opacity = s.has(j) || j === i ? 1 : .15); L.forEach((l, j) => { const [a, b] = edges[j]; l.style.stroke = a === i || b === i ? "rgba(160,200,255,.9)" : "rgba(127,176,255,.08)"; }); });
    svg.addEventListener("pointerout", (e) => { if (drag) return; G.forEach((x) => x.style.opacity = 1); L.forEach((l) => l.style.stroke = ""); });
    let drag = null, moved = false, raf = 0;
    const pt = (e) => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    svg.addEventListener("pointerdown", (e) => { const g = e.target.closest("[data-n]"); if (!g) return; drag = nodes[+g.dataset.n]; drag.fixed = true; moved = false; svg.setPointerCapture(e.pointerId); });
    svg.addEventListener("pointermove", (e) => { if (!drag) return; [drag.x, drag.y] = pt(e); moved = true; if (!raf) raf = requestAnimationFrame(function loop() { step(.6); paint(); raf = drag ? requestAnimationFrame(loop) : 0; }); });
    svg.addEventListener("pointerup", (e) => { if (!drag) return; const n = drag; drag.fixed = false; drag = null; if (!moved && n.p) location.hash = "#charm-c-" + n.p.id; });
    done(() => cancelAnimationFrame(raf));
  }

  /* ---------------- website, labels, architecture ---------------- */
  function website(el, route, done) {
    let rg = 7;
    const ch = shell(el, route, "Website", "Portfolio visits · no cookies · Malaysia time", `<select class="sel" id="rg" aria-label="Range"><option value="7">7 days</option><option value="30">30 days</option></select><a class="obtn" href="https://bryan-brkat.github.io/personal-portfolio/">Open the site</a>`,
      `<div class="ck4" id="wk"></div><div class="cpanel" style="margin-bottom:16px"><h3>Visitors and page views per day</h3><div class="legend" style="position:static;display:flex;gap:16px;margin-top:6px;font-size:12.5px;color:var(--soft)"><span><i class="dot" style="background:#6FA4FF"></i> Page views</span><span><i class="dot" style="background:#BFD6FF"></i> Visitors</span></div><div class="chchart" id="wc" style="height:230px"></div></div>
       <div class="g3"><div class="cpanel"><h3>Pages people read</h3><div class="blist" id="b1"></div></div><div class="cpanel"><h3>Links pressed most</h3><div class="blist" id="b2"></div></div><div class="cpanel"><h3>Countries</h3><div class="blist" id="b3"></div></div></div>`);
    let ro;
    const bl = (id, rows) => { const mx = Math.max(...rows.map((r) => r[1])); $(id, ch).innerHTML = rows.map(([l, v]) => `<div><div class="t"><span>${l}</span><b>${v}</b></div><div class="tr"><i style="width:${v / mx * 100}%"></i></div></div>`).join(""); };
    function render() {
      const n = rg, pv = Array.from({ length: n }, (_, i) => Math.round(32 + Math.sin(i / 1.3) * 12 + i * 1.6 + (i * 7 % 5) * 3)), vi = pv.map((v) => Math.round(v * .38 + 4));
      const labels = pv.map((_, i) => addD(n - 1 - i).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }));
      const tv = vi.reduce((a, b) => a + b, 0), tp = pv.reduce((a, b) => a + b, 0), s = n / 7;
      $("#wk", ch).innerHTML = kp("Visitors", tv) + kp("Page views", tp) + kp("Time on page", "1m 24s") + `<div class="ckp"><span>Right now</span><b class="num"><span class="live"></span>3</b></div>`;
      ro?.disconnect(); ro = lineChart($("#wc", ch), [{ n: "Page views", v: pv, c: "#6FA4FF" }, { n: "Visitors", v: vi, c: "#BFD6FF" }], labels, { id: "w1", values: n <= 7, label: "Visitors and page views per day" });
      bl("#b1", [["Home", Math.round(128 * s)], ["Projects", Math.round(86 * s)], ["Research", Math.round(64 * s)], ["Resume", Math.round(31 * s)]]);
      bl("#b2", [["View resume", Math.round(42 * s)], ["Nexus demo", Math.round(37 * s)], ["GitHub", Math.round(24 * s)], ["LinkedIn", Math.round(18 * s)]]);
      bl("#b3", [["Malaysia", Math.round(128 * s)], ["Singapore", Math.round(24 * s)], ["Indonesia", Math.round(12 * s)], ["United States", Math.round(8 * s)]]);
    }
    $("#rg", ch).onchange = (e) => { rg = +e.target.value; render(); }; render(); done(() => ro?.disconnect());
  }
  function labels(el, route) {
    let tab = "tags";
    const boxes = GROUPS.map(([gid, name, , , tags]) => ({ name, words: tags, n: PEOPLE.filter((p) => p.g === gid).length }));
    const cities = CITIES.map(([c]) => ({ name: c, words: c === "Kuala Lumpur" ? ["KL", "KLIA", "kuala lumpur"] : [c.toLowerCase()], n: PEOPLE.filter((p) => p.city === c).length }));
    const ch = shell(el, route, "Labels", "Words that mean the same thing go in one box", `<a class="obtn" href="#charm-connections">Back to the graph</a>`,
      `<div class="ck4">${kp("All words", boxes.reduce((a, b) => a + b.words.length, 0) + cities.reduce((a, b) => a + b.words.length, 0))}${kp("Boxes", boxes.length + cities.length)}${kp("Not confirmed", 0)}${kp("No box", 0)}</div>
       <div class="tools2"><div class="chips2">${[["tags", "Tags and industries"], ["cities", "Cities"]].map(([k, l]) => `<button aria-pressed="${k === tab}" data-t="${k}">${l}</button>`).join("")}</div><label class="chsearch" style="margin-left:auto">${SRCH}<input id="q" placeholder="Find a word or box" aria-label="Find a word or box"></label></div><div id="lb"></div>`);
    const render = () => { const q = $("#q", ch).value.toLowerCase(), L = (tab === "tags" ? boxes : cities).filter((b) => !q || b.name.toLowerCase().includes(q) || b.words.some((w) => w.includes(q)));
      $("#lb", ch).innerHTML = L.map((b, i) => `<div class="lbox"><header><b data-name="${i}">${esc(b.name)}</b><span class="n">${b.n} people</span><button data-ren="${i}">Rename or merge</button></header><div class="row2"><span>${b.words.map((w) => `<span class="tag">${esc(w)}</span>`).join("")}</span><span class="lbl">Confirmed</span></div></div>`).join("") || `<p class="empty">Nothing matches.</p>`;
      $$("[data-ren]", ch).forEach((btn) => btn.onclick = () => { const i = +btn.dataset.ren, b = L[i], h = $(`[data-name="${i}"]`, ch);
        h.outerHTML = `<input value="${esc(b.name)}" data-edit="${i}" aria-label="New name">`; const inp = $(`[data-edit="${i}"]`, ch); inp.focus(); inp.select();
        inp.onkeydown = (e) => { if (e.key === "Enter") { b.name = inp.value.trim() || b.name; toast(`Box renamed to "${b.name}"`); render(); } if (e.key === "Escape") render(); }; inp.onblur = () => render(); }); };
    $$("[data-t]", ch).forEach((b) => b.onclick = () => { tab = b.dataset.t; $$("[data-t]", ch).forEach((x) => x.setAttribute("aria-pressed", x === b)); render(); });
    $("#q", ch).oninput = render; render();
  }
  function architecture(el, route) {
    const N = { browser: [150, 110, "Your browser", "GET / POST pages", "You open Charm's pages; every page needs your password."], tg: [150, 330, "Telegram", "POST webhook", "Voice notes and messages to the bot become contact and entry drafts."],
      charm: [500, 220, "CHARM", "Next.js on Vercel", "Charm checks who you are, saves to the database and asks the AI to tidy notes."],
      turso: [850, 80, "Turso", "query contacts", "The database: contacts, events, labels and a backup of anything deleted."], whisper: [850, 220, "OpenAI Whisper", "POST transcribe", "Turns Telegram voice notes into text."],
      claude: [850, 360, "Anthropic Claude", "POST extract", "Reads the text and pulls out names, companies, dates and follow-ups."] };
    const wires = [["browser", "charm"], ["tg", "charm"], ["charm", "turso"], ["charm", "whisper"], ["charm", "claude"]];
    const ch = shell(el, route, "Architecture", "How the browser, Telegram bot and Charm talk to Turso, Whisper and Claude", "",
      `<div class="ck4">${kp("Services", 6)}${kp("Hosted on", "Vercel")}${kp("Database", "Turso")}${kp("Bot", "Telegram")}</div>
       <div class="cpanel"><div class="arch"><svg viewBox="0 0 1000 440" role="img" aria-label="Your browser and Telegram send requests to Charm; Charm talks to Turso, Whisper and Claude">
        ${wires.map(([a, b], i) => { const [x1, y1] = N[a], [x2, y2] = N[b], sx = x1 + 75, ex = x2 - 75, d = `M${sx} ${y1} C${(sx + ex) / 2} ${y1} ${(sx + ex) / 2} ${y2} ${ex} ${y2}`;
          return `<path class="wire" id="w${i}" d="${d}"/>${[0, 1, 2].map((j) => `<circle class="pkt" r="3.6"><animateMotion dur="${2.4 + i * .3}s" begin="${-j * .9 - i * .4}s" repeatCount="indefinite" ${i > 1 && j === 2 ? 'keyPoints="1;0" keyTimes="0;1" calcMode="linear"' : ""}><mpath href="#w${i}"/></animateMotion></circle>`).join("")}`; }).join("")}
        ${Object.entries(N).map(([id, [x, y, t, s]]) => `<g class="anode ${id === "charm" ? "hubn" : ""}" data-a="${id}" tabindex="0"><rect x="${x - 75}" y="${y - 38}" width="150" height="76" rx="14"/><text x="${x}" y="${y - 2}">${t}</text><text class="s" x="${x}" y="${y + 18}">${s}</text></g>`).join("")}
        <text x="150" y="425" fill="#8FA6CF" font-size="12" text-anchor="middle">Browser and Telegram requests</text><text x="500" y="425" fill="#8FA6CF" font-size="12" text-anchor="middle">Charm handles data and AI</text><text x="850" y="425" fill="#8FA6CF" font-size="12" text-anchor="middle">Answers flow back</text></svg></div>
        <p id="ad" style="margin-top:10px;color:var(--soft);font-size:14px">Click a box to see what it does.</p></div>`);
    $("svg", ch).addEventListener("click", (e) => { const g = e.target.closest("[data-a]"); if (!g) return; const n = N[g.dataset.a]; $("#ad", ch).innerHTML = `<b style="color:var(--ink)">${n[2]}:</b> ${n[4]}`; });
  }

  return function view(el, route, done) {
    if (route === "charm") dashboard(el, route, done);
    else if (route === "charm-contacts") contacts(el, route);
    else if (route.startsWith("charm-c-")) contact(el, route, route.slice(8));
    else if (route === "charm-network") network(el, route);
    else if (route === "charm-graph") gCentre(el, route);
    else if (route === "charm-grouped") gGrouped(el, route);
    else if (route === "charm-connections") gConnections(el, route, done);
    else if (route === "charm-website") website(el, route, done);
    else if (route === "charm-labels") labels(el, route);
    else if (route === "charm-architecture") architecture(el, route);
    else dashboard(el, "charm", done);
  };
})();
