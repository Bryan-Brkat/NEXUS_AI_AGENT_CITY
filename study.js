/* Daily Study demo (Mandarin Daily) · sample progress. Routes: #study #study-mandarin #study-cards #study-cases #study-knowledge */
window.STUDY = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const toast = (t) => { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 2200); };
  const TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  const BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
  const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>', STOP = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';

  /* ---------------- sample state ---------------- */
  const WEEKS = ["People and self-intro", "Time and daily routine", "Food, shopping, money", "Places and transport", "Feelings and opinions", "Plans and invitations",
    "Work and the office", "Health and the body", "Travel and hotels", "Phone and email", "Meetings and numbers", "Review and a real conversation"];
  const WORDS = [["别人", "biérén", "other people", "别人都在等你。", "Everyone else is waiting for you."], ["地铁", "dìtiě", "subway", "我坐地铁上班。", "I take the subway to work."],
    ["附近", "fùjìn", "nearby", "附近有咖啡馆吗？", "Is there a café nearby?"], ["左边", "zuǒbiān", "left side", "银行在左边。", "The bank is on the left."], ["远", "yuǎn", "far", "你家远不远？", "Is your home far?"],
    ["打车", "dǎchē", "take a taxi", "我们打车去吧。", "Let's take a taxi."], ["怎么走", "zěnme zǒu", "how to get there", "火车站怎么走？", "How do I get to the train station?"], ["换", "huàn", "to change (trains)", "在下一站换车。", "Change at the next stop."]];
  const S = { streak: 5, words: 96, known: 61, week: 3, day: 4, reviewed: 0, newDone: 0, dayDone: { 1: true, 2: true, 3: true }, checks: { speak: false }, cases: [{ i: "Consumer & retail", s: 3.6 }, { i: "Financial services", s: 4 }], firms: {} };
  const SKILLS = { Mandarin: [["Words", 3.4], ["Listening", 2.8], ["Speaking", 2.1], ["Conversation", 1.6]], "Case Lab": [["Structure", 4], ["Maths", 3.6], ["Insight", 3.8], ["Communication", 3.7]] };
  const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  function radar(axes, size = 220, big = false) {
    const c = size / 2, R = size * .34, n = axes.length, pt = (i, v) => { const a = -Math.PI / 2 + i / n * Math.PI * 2; return [c + Math.cos(a) * R * v / 5, c + Math.sin(a) * R * v / 5]; };
    const grid = [1, 2, 3, 4, 5].map((g) => `<polygon points="${axes.map((_, i) => pt(i, g).join(",")).join(" ")}" fill="none" stroke="rgba(255,190,140,${g === 5 ? .35 : .12})"/>`).join("");
    const shape = axes.map(([, v], i) => pt(i, v).join(",")).join(" ");
    return `<svg viewBox="-30 -10 ${size + 60} ${size + 20}" role="img" aria-label="${axes.map(([l, v]) => `${l} ${v} of 5`).join(", ")}">${grid}
      ${axes.map((_, i) => `<line x1="${c}" y1="${c}" x2="${pt(i, 5)[0]}" y2="${pt(i, 5)[1]}" stroke="rgba(255,190,140,.12)"/>`).join("")}
      <polygon points="${shape}" fill="rgba(255,138,61,.35)" stroke="#FF8A3D" stroke-width="2" style="filter:drop-shadow(0 0 10px rgba(255,138,61,.7))"><animate attributeName="opacity" values=".85;1;.85" dur="3s" repeatCount="indefinite"/></polygon>
      ${axes.map(([, v], i) => `<circle cx="${pt(i, v)[0]}" cy="${pt(i, v)[1]}" r="3.5" fill="#FFB37A"/>`).join("")}
      ${axes.map(([l, v], i) => { const [x, y] = pt(i, 6.2); return `<text x="${x}" y="${y}" text-anchor="middle" fill="${big ? "#FFB37A" : "#C9C2BB"}" font-size="${big ? 12 : 10.5}" font-weight="600">${l}${big ? `<tspan x="${x}" dy="14" fill="#E9E3DD">${v.toFixed(1)}</tspan>` : ""}</text>`; }).join("")}</svg>`;
  }
  const kp = (l, v) => `<div class="okp"><span>${l}</span><b class="num">${v}</b></div>`;
  const NAV = [["study", "Home"], ["study-mandarin", "Mandarin"], ["study-cards", "Flashcards"], ["study-cases", "Case Lab"], ["study-knowledge", "Knowledge"]];
  const MI = [
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.2 2.8 11h2.7v9h5v-5.5h3V20h5v-9h2.7z"/></svg>',
    '<svg viewBox="0 0 24 24"><text x="12" y="18.5" text-anchor="middle" font-size="17" font-weight="700" fill="currentColor" font-family="sans-serif">中</text></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="6" y="3.5" width="13" height="16" rx="2.5"/><path d="M4 7v11.5A2.5 2.5 0 0 0 6.5 21H15"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="7" width="17" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3.5 12.5h17"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.6 5.2 3.6 8.5s-1 6.1-3.6 8.5c-2.6-2.4-3.6-5.2-3.6-8.5s1-6.1 3.6-8.5z"/></svg>'];
  function shell(el, route, title, sub, right, body) {
    el.innerHTML = `<div class="sd"><div class="wrap"><div class="sdtop"><a class="back" href="${route === "study" ? "#room-up" : "#study"}" aria-label="Back">${BACK}</a><h1>${title}</h1><span class="sub">${sub}</span>
      <div class="right">${right || ""}<span class="opill">✓ Saved to your account</span></div></div>
      <nav class="sdnav" aria-label="Daily Study">${NAV.map(([r, l]) => `<a href="#${r}" ${r === route ? 'aria-current="page"' : ""}>${l}</a>`).join("")}</nav>${body}
      <p class="demo" style="margin-top:18px"><b>Demo</b>Sample progress · not a real study account</p></div></div>
      <nav class="mtab" aria-label="Daily Study">${NAV.map(([r, l], i) => `<a href="#${r}" ${r === route ? 'aria-current="page"' : ""}>${MI[i]}<span>${l}</span></a>`).join("")}</nav>`;
    return $(".sd", el);
  }
  const doneToday = () => (S.newDone >= 8 ? 1 : 0) + (S.checks.speak ? 1 : 0) + (S.listened ? 1 : 0);

  /* ---------------- Home ---------------- */
  function home(el, route) {
    const ch = shell(el, route, "Daily Study", "Wednesday · 23 Dec", `<a class="opill" href="#study-cards">Continue: Flashcards →</a><span class="opill">🔥 ${S.streak} day streak</span>`,
      `<div class="ok4">${kp("Streak", S.streak + " days")}${kp("Mandarin", `Week ${S.week} of 12`)}${kp("Case Lab", `${S.cases.length} done · ${(S.cases.reduce((a, c) => a + c.s, 0) / S.cases.length).toFixed(1)}/5`)}${kp("Today", `${doneToday()} of 3 done`)}</div>
      <div class="sg2"><div class="opanel"><div class="orbit"><svg viewBox="0 0 800 330" role="img" aria-label="Your subjects orbit Study: Mandarin, Case Lab and Knowledge">
        <ellipse cx="400" cy="165" rx="250" ry="130" fill="none" stroke="rgba(255,138,61,.35)" stroke-dasharray="3 7"/>
        <g class="spin">${[["中", "Mandarin", "#study-mandarin", 0], ["案", "Case Lab", "#study-cases", 2.1], ["知", "Knowledge", "#study-knowledge", 4.2]].map(([z, n, href, a]) => { const x = 400 + Math.cos(a) * 250, y = 165 + Math.sin(a) * 130;
          return `<a href="${href}" class="orb"><g><circle class="ring" cx="${x}" cy="${y}" r="30" ${n === "Knowledge" ? 'stroke-dasharray="4 4" opacity=".7"' : ""}/><text x="${x}" y="${y + 8}">${z}</text><text class="n" x="${x + 38}" y="${y + 5}">${n}</text></g></a>`; }).join("")}</g>
        <g><circle cx="400" cy="165" r="44" fill="rgba(40,26,18,.95)" stroke="#FF8A3D" stroke-width="3" style="filter:drop-shadow(0 0 22px rgba(255,138,61,.9))"><animate attributeName="r" values="44;47;44" dur="3.2s" repeatCount="indefinite"/></circle><text x="400" y="178" text-anchor="middle" fill="#FFD9BD" font-size="36" font-weight="700">学</text></g></svg></div></div>
        <div class="opanel"><h3>Your skills <span class="lbl">out of 5</span></h3><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px">${Object.entries(SKILLS).map(([n, ax]) => `<div class="radar" style="text-align:center"><b style="font-size:13.5px">${n}</b>${radar(ax, 170)}</div>`).join("")}</div></div></div>
      <div class="sg2b" style="margin-top:16px"><div class="opanel"><h3>Practice, last 8 weeks</h3><div class="heat">${[1, 2, 4, 3, 5, 6, 5, 7].map((v, i) => `<i title="Week ${i + 1}: ${v} days" style="background:rgba(255,138,61,${.15 + v / 7 * .85});box-shadow:${v > 5 ? "0 0 10px rgba(255,138,61,.6)" : "none"}"></i>`).join("")}</div><p class="lbl" style="margin-top:8px">Darker = more days practised that week</p></div>
        <div class="opanel"><h3>Today <span class="lbl">Week ${S.week} · Day ${S.day}</span></h3><div id="tasks"></div></div></div>`);
    const tasks = () => { $("#tasks", ch).innerHTML = [["Flashcards", `${8 - Math.min(8, S.newDone)} new words left`, S.newDone >= 8, "#study-cards"], ["Listening: At the station", "Play the track 3 times", !!S.listened, "#study-mandarin"], ["Speaking", "Ask a stranger the way to the subway, out loud", S.checks.speak, null]]
      .map(([t, s, d, href], i) => `<div class="task2 ${d ? "done" : ""}"><button class="ck2 ${d ? "done" : ""}" ${href ? "disabled" : `data-tk="speak"`} aria-label="${t}">${d ? TICK : ""}</button><span><b>${t}</b><small>${s}</small></span>${href ? `<a class="opill" style="margin-left:auto" href="${href}">Go</a>` : ""}</div>`).join(""); };
    tasks(); $("#tasks", ch).onclick = (e) => { if (e.target.closest("[data-tk]")) { S.checks.speak = !S.checks.speak; tasks(); } };
  }

  /* ---------------- Mandarin (Today / Listen / Plan) ---------------- */
  function mandarin(el, route, done) {
    let tab = "today", sel = S.day, q = 0, left = 720, ti;
    const QS = [["别人", "biérén", [["help", "bāngzhù"], ["other people", "biérén"], ["different", "bùtóng"], ["usually", "tōngcháng"]], 1], ["附近", "fùjìn", [["nearby", "fùjìn"], ["far", "yuǎn"], ["left side", "zuǒbiān"], ["subway", "dìtiě"]], 0], ["打车", "dǎchē", [["take a bus", "zuò gōngjiāo"], ["walk", "zǒulù"], ["take a taxi", "dǎchē"], ["drive", "kāichē"]], 2]];
    const ch = shell(el, route, "中文 Mandarin", `Week ${S.week} of 12 · ${WEEKS[S.week - 1]}`, "",
      `<div class="ochips" style="margin-bottom:14px" role="group">${[["today", "Today"], ["listen", "Listen"], ["plan", "Plan"]].map(([k, l]) => `<button aria-pressed="${k === tab}" data-tab="${k}">${l}</button>`).join("")}<a class="opill" href="#study-cards">Cards</a></div><div id="body"></div>`);
    const render = () => { clearInterval(ti); $$("[data-tab]", ch).forEach((b) => b.setAttribute("aria-pressed", b.dataset.tab === tab));
      if (tab === "today") {
        $("#body", ch).innerHTML = `<div class="sg2b"><div class="opanel"><h3>Skill shape</h3><div class="radar">${radar(SKILLS.Mandarin, 240, true)}</div><p style="text-align:center;font-weight:700">${(SKILLS.Mandarin.reduce((a, b) => a + b[1], 0) / 4).toFixed(1)} / 5 <span class="lbl">average</span></p></div>
          <div><div class="ok4">${kp("To review", 12)}${kp("New today", Math.max(0, 8 - S.newDone))}${kp("Words started", S.words + S.newDone)}${kp("Day streak", S.streak)}</div>
            <div class="opanel" style="margin-bottom:14px"><h3>Flashcards <span class="lbl" style="margin-right:auto;margin-left:10px">12 to review · ${Math.max(0, 8 - S.newDone)} new</span><a class="obtn2" href="#study-cards" style="height:32px;font-size:13px">Study</a></h3></div>
            <div class="opanel" style="margin-bottom:14px"><h3>Week ${S.week} · ${WEEKS[S.week - 1]} <span class="lbl">${Object.keys(S.dayDone).length} of 7 days done</span></h3>
              <div class="week">${DOW.map((d, i) => { const n = i + 1, dn = S.dayDone[n]; return `<div class="wd">${n <= 5 ? "Day " + n : n === 6 ? "Talk" : "Review"}<button class="${dn ? "done" : n === S.day ? "now" : ""}" aria-pressed="${n === sel}" data-d="${n}">${dn ? "✓" : n}</button></div>`; }).join("")}</div>
              <div id="dayt" style="margin-top:12px"></div></div>
            <div class="opanel"><h3>Quick test <span class="timer" id="tm"></span></h3><p class="qq" id="qq"></p><div class="mcq" id="mcq"></div></div></div></div>`;
        const dayt = () => { const n = sel, dn = S.dayDone[n]; $("#dayt", ch).innerHTML = `<div class="task2 ${dn ? "done" : ""}"><button class="ck2 ${dn ? "done" : ""}" data-dd="${n}" aria-label="Mark day ${n} done">${dn ? TICK : ""}</button><span><b>${n <= 5 ? `Day ${n}: listen and speak` : n === 6 ? "Day 6: a 60-minute conversation" : "Day 7: review your misses"}</b><small>${dn ? "Done" : n === S.day ? "Up next" : "Tick when you've done it"}</small></span></div>`; };
        dayt();
        const quiz = () => { const [hz, py, opts, ans] = QS[q % QS.length]; $("#qq", ch).innerHTML = `What does <b>${hz}</b> ${py} mean?`;
          $("#mcq", ch).innerHTML = opts.map(([en, p], i) => `<button data-o="${i}">${en}<small>${p}</small></button>`).join("");
          $("#mcq", ch).onclick = (e) => { const b = e.target.closest("[data-o]"); if (!b) return; const ok = +b.dataset.o === ans; b.classList.add(ok ? "right" : "wrong"); $$("[data-o]", ch)[ans].classList.add("right"); $$("[data-o]", ch).forEach((x) => x.disabled = true);
            toast(ok ? "Correct" : `It means "${opts[ans][0]}"`); setTimeout(() => { q++; if ($("#mcq", ch)) quiz(); }, 1600); }; };
        quiz(); const tm = () => { const t = $("#tm", ch); if (t) t.textContent = `⏱ ${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`; };
        tm(); ti = setInterval(() => { left = Math.max(0, left - 1); tm(); }, 1000);
        $("#body", ch).onclick = (e) => { const d = e.target.closest("[data-d]"); if (d) { sel = +d.dataset.d; $$("[data-d]", ch).forEach((x) => x.setAttribute("aria-pressed", x === d)); dayt(); }
          const dd = e.target.closest("[data-dd]"); if (dd) { const n = +dd.dataset.dd; if (S.dayDone[n]) delete S.dayDone[n]; else S.dayDone[n] = true; S.day = [1, 2, 3, 4, 5, 6, 7].find((x) => !S.dayDone[x]) || 7; render();
            if (Object.keys(S.dayDone).length === 7) toast(`Week ${S.week} complete · tick it off to open Week ${S.week + 1}`); } };
      } else if (tab === "listen") {
        const LINES = [["请问，地铁站怎么走？", "Qǐngwèn, dìtiě zhàn zěnme zǒu?", "Excuse me, how do I get to the subway station?"], ["一直走，然后往左拐。", "Yìzhí zǒu, ránhòu wǎng zuǒ guǎi.", "Go straight, then turn left."], ["远不远？", "Yuǎn bù yuǎn?", "Is it far?"], ["不远，走路五分钟。", "Bù yuǎn, zǒulù wǔ fēnzhōng.", "Not far, five minutes on foot."], ["谢谢你！", "Xièxie nǐ!", "Thank you!"]];
        $("#body", ch).innerHTML = `<div class="sg2"><div class="opanel"><h3>Track: At the station <span class="lbl" id="pc">0/3 plays</span></h3><div class="lines" id="ln">${LINES.map(([z, p, e]) => `<div><b>${z}</b><small>${p}</small><em>${e}</em></div>`).join("")}</div>
          <div style="display:flex;gap:12px;align-items:center;margin-top:14px"><button class="obtn2" id="pl" style="width:46px;padding:0">${PLAY}</button><div style="flex:1"><div class="prog2"><i id="pb" style="width:0"></i></div></div></div></div>
          <div class="opanel"><h3>This week's tracks</h3>${["At the station", "Asking the way", "Taking a taxi", "On the subway", "Meeting a friend"].map((t, i) => `<div class="track"><span class="pl" style="${i ? "background:rgba(255,138,61,.25);color:#FFC59B" : ""}">${i + 1}</span><span><b style="font-size:14.5px">${t}</b><br><small class="lbl">Day ${i + 1} · about 40 seconds</small></span><span class="lbl">${i === 0 ? "now" : i < S.day - 1 ? "✓" : ""}</span></div>`).join("")}</div></div>`;
        let plays = S.plays || 0, playing = false, t0 = 0, raf; $("#pc", ch).textContent = `${plays}/3 plays`;
        const stop = () => { playing = false; cancelAnimationFrame(raf); $("#pl", ch).innerHTML = PLAY; $$("#ln > div", ch).forEach((x) => x.classList.remove("on")); };
        $("#pl", ch).onclick = () => { if (playing) { stop(); return; } playing = true; t0 = performance.now(); $("#pl", ch).innerHTML = STOP;
          const step = (now) => { if (!$("#pb", ch)) return; const p = Math.min(1, (now - t0) / 12000), li = Math.min(LINES.length - 1, Math.floor(p * LINES.length)); $("#pb", ch).style.width = p * 100 + "%";
            $$("#ln > div", ch).forEach((x, i) => x.classList.toggle("on", i === li)); if (p < 1 && playing) raf = requestAnimationFrame(step);
            else if (p >= 1) { stop(); plays++; S.plays = plays; $("#pc", ch).textContent = `${plays}/3 plays`; if (plays >= 3) { S.listened = true; toast("Listening done for today"); } } };
          raf = requestAnimationFrame(step); };
        done(() => cancelAnimationFrame(raf));
      } else {
        $("#body", ch).innerHTML = `<div class="opanel"><h3>12-week plan <span class="lbl">Unfinished weeks carry forward</span></h3><div class="plan12" style="margin-top:12px">${WEEKS.map((w, i) => { const n = i + 1, st = n < S.week ? "done" : n === S.week ? "now" : "";
          return `<div class="${st}"><i>${st === "done" ? "✓" : n}</i><b style="font-size:14.5px">Week ${n} · ${w}</b><span>${st === "done" ? "Done" : st === "now" ? `In progress · ${Object.keys(S.dayDone).length} of 7 days` : n <= 6 ? "Ready" : "Tutor writes it later"}</span></div>`; }).join("")}</div></div>`;
      } };
    $$("[data-tab]", ch).forEach((b) => b.onclick = () => { tab = b.dataset.tab; render(); });
    render(); done(() => clearInterval(ti));
  }

  /* ---------------- Flashcards ---------------- */
  function cards(el, route, done) {
    let i = 0, flipped = false;
    const ch = shell(el, route, "Flashcards", `Week ${S.week} · Daily Study`, "",
      `<div class="ok4" id="fk"></div><div class="opanel"><div style="display:flex;justify-content:space-between;align-items:center"><h3>Today's session</h3><span class="lbl" id="pos"></span></div><div class="prog2"><i id="pg"></i></div>
        <div class="cardwrap"><div class="fcard" id="fc" tabindex="0" role="button" aria-label="Flip the card"><div class="side front"><span class="hz" id="hz"></span><span class="lbl">Tap or press space to flip</span></div><div class="side bk"><span class="hz" id="hz2" style="font-size:44px"></span><span class="py" id="py"></span><span class="en" id="en"></span><span class="ex" id="ex"></span></div></div></div>
        <div class="rate"><button data-r="again" disabled>Again</button><button class="good" data-r="good" disabled>Good</button><button class="easy" data-r="easy" disabled>Easy</button></div>
        <p class="lbl" style="text-align:center;margin-top:14px">Say it aloud, guess the meaning, then flip. Be honest with <b style="color:#FF8A3D">Again</b>: it brings the word back sooner.</p></div>`);
    const show = () => { const fk = $("#fk", ch); if (!fk) return; fk.innerHTML = kp("Reviews due", 12 - Math.min(12, S.reviewed)) + kp("New today", Math.max(0, 8 - S.newDone)) + kp("Reviewed", S.reviewed) + kp("New done", S.newDone);
      if (i >= WORDS.length) { $(".cardwrap", ch).innerHTML = `<div style="text-align:center;padding:30px"><div style="font-size:52px">🎉</div><h3 style="justify-content:center;font-size:20px">Session done</h3><p class="lbl">${WORDS.length} cards · come back tomorrow for reviews</p><button class="obtn2" id="again2" style="margin-top:14px">Study again</button></div>`; $$("[data-r]", ch).forEach((b) => b.disabled = true); $("#pg", ch).style.width = "100%"; $("#pos", ch).textContent = `${WORDS.length} of ${WORDS.length}`; return; }
      const [hz, py, en, ex, exe] = WORDS[i]; flipped = false; $("#fc", ch).classList.remove("flip"); $("#hz", ch).textContent = hz; $("#hz2", ch).textContent = hz; $("#py", ch).textContent = py; $("#en", ch).textContent = en; $("#ex", ch).innerHTML = `${esc(ex)}<br>${esc(exe)}`;
      $("#pos", ch).textContent = `${i + 1} of ${WORDS.length}`; $("#pg", ch).style.width = i / WORDS.length * 100 + "%"; $$("[data-r]", ch).forEach((b) => b.disabled = true); };
    const flip = () => { const c = $("#fc", ch); if (!c) return; flipped = !flipped; c.classList.toggle("flip", flipped); $$("[data-r]", ch).forEach((b) => b.disabled = !flipped); };
    const rate = (r) => { if (!flipped) return; if (r !== "again") { S.newDone = Math.min(8, S.newDone + 1); S.reviewed++; } else WORDS.push(WORDS[i]); i++; show(); };
    ch.addEventListener("click", (e) => { if (e.target.closest("#fc")) flip(); const r = e.target.closest("[data-r]"); if (r) rate(r.dataset.r); if (e.target.id === "again2") { removeEventListener("keydown", keys); cards(el, route, done); } });
    const keys = (e) => { if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; if (e.key === " ") { e.preventDefault(); flip(); } if (flipped && e.key === "1") rate("again"); if (flipped && e.key === "2") rate("good"); if (flipped && e.key === "3") rate("easy"); };
    addEventListener("keydown", keys); done(() => removeEventListener("keydown", keys)); show();
  }

  /* ---------------- Case Lab ---------------- */
  function cases(el, route, done) {
    let ind = "Mix", timer = false, left = 1500, ti;
    const INDS = ["Mix", "Technology & telecom", "Consumer & retail", "Financial services", "Healthcare & pharma", "Energy & resources", "Industrials & transport", "Media & entertainment"];
    const CASES = { "Technology & telecom": "A Malaysian telco's prepaid revenue fell 12% in a year while mobile data use grew. What's going on, and what should they do?", "Consumer & retail": "A bubble-tea chain with 80 outlets wants to double profit in 2 years. Where would you look first?",
      "Financial services": "Estimate the market for SME business loans in Malaysia, then size what a new digital bank could win in 3 years.", "Healthcare & pharma": "A private hospital group is deciding whether to open in Johor Bahru. How would you decide?",
      "Energy & resources": "Should a palm-oil producer invest in a biofuel refinery? Walk through the economics.", "Industrials & transport": "A port operator sees ships waiting 2 days longer than last year. Find the cause and fix it.", "Media & entertainment": "A streaming app has 1M users but loses money. Should it add ads, raise prices, or both?" };
    const avg = (S.cases.reduce((a, c) => a + c.s, 0) / S.cases.length).toFixed(1);
    const ch = shell(el, route, "案例 Case Lab", "Answer out loud · Examiner in Nexus scores it", "",
      `<div class="ok4">${kp("Cases done", S.cases.length)}${kp("Week streak", 2)}${kp("Average", avg + " / 5")}${kp("Industries", new Set(S.cases.map((c) => c.i)).size)}</div>
      <div class="sg2"><div class="opanel"><h3>Industry for your next case</h3><div class="ochips" id="ind" style="margin-top:10px">${INDS.map((x) => `<button aria-pressed="${x === ind}" data-i="${x}">${x}</button>`).join("")}</div>
          <div style="display:flex;align-items:center;gap:10px;margin-top:16px"><span>Timer (25 minutes)</span><button class="switch" role="switch" aria-checked="false" id="tsw" aria-label="Timer"></button><span class="timer" id="tt"></span></div>
          <button class="obtn2" id="write" style="width:100%;margin-top:16px">Write me one now (${ind})</button><div id="cb"></div></div>
        <div class="opanel"><h3>Quick test · maths drill <span class="lbl">2 min</span></h3><p style="margin-top:10px;font-size:14.5px">Fixed costs are RM150,000 a month. Each unit sold earns RM3. How many units a month to break even?</p><div class="mcq" id="mq">${["5,000 units", "50,000 units", "100,000 units", "500,000 units"].map((o, i) => `<button data-m="${i}">${o}</button>`).join("")}</div>
          <h3 style="margin-top:18px">Firms' own practice cases <span class="lbl">Public · MBA casebooks</span></h3><div id="firms" style="margin-top:6px"></div></div></div>`);
    const firms = () => { $("#firms", ch).innerHTML = ["McKinsey · Beautify", "Bain · Coffee chain growth", "BCG · Airline pricing"].map((f) => `<div class="firm">📄 ${f}<button class="${S.firms[f] ? "done" : ""}" data-f="${f}">${S.firms[f] ? "Done" : "To do"}</button></div>`).join(""); };
    firms();
    ch.addEventListener("click", (e) => {
      const b = e.target.closest("[data-i]"); if (b) { ind = b.dataset.i; $$("[data-i]", ch).forEach((x) => x.setAttribute("aria-pressed", x === b)); $("#write", ch).textContent = `Write me one now (${ind})`; }
      if (e.target.id === "write") { const key = ind === "Mix" ? Object.keys(CASES)[Math.floor(Math.random() * 7)] : ind; $("#cb", ch).innerHTML = `<div class="casebox"><b>${key}</b><br>${CASES[key]}<br><span class="lbl">Take 2 minutes to structure, then answer out loud. Examiner scores it out of 5.</span></div>`; toast("Case Writer wrote a new case"); }
      const m = e.target.closest("[data-m]"); if (m) { const ok = m.dataset.m === "1"; m.classList.add(ok ? "right" : "wrong"); $$("[data-m]", ch)[1].classList.add("right"); $$("[data-m]", ch).forEach((x) => x.disabled = true); toast(ok ? "Correct: 150,000 ÷ 3 = 50,000" : "150,000 ÷ 3 = 50,000 units"); }
      const f = e.target.closest("[data-f]"); if (f) { S.firms[f.dataset.f] = !S.firms[f.dataset.f]; firms(); }
      if (e.target.id === "tsw") { timer = !timer; e.target.setAttribute("aria-checked", timer); clearInterval(ti); left = 1500;
        const show = () => { const t = $("#tt", ch); if (t) t.textContent = timer ? `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}` : ""; }; show(); if (timer) ti = setInterval(() => { left = Math.max(0, left - 1); show(); }, 1000); }
    });
    done(() => clearInterval(ti));
  }

  /* ---------------- Knowledge ---------------- */
  function knowledge(el, route) {
    const QZ = [["Which strait links the Indian Ocean to the South China Sea?", ["Bosporus", "Hormuz", "Malacca", "Gibraltar"], 2], ["What is the capital of Australia?", ["Sydney", "Canberra", "Melbourne", "Perth"], 1], ["Which river runs through Kuala Lumpur's old town?", ["Klang", "Pahang", "Rajang", "Perak"], 0]];
    let q = 0;
    const ch = shell(el, route, "知识 Knowledge", "Short daily quizzes on the world", "",
      `<div class="ok4">${kp("Subjects", 2)}${kp("Coming soon", 2)}${kp("Streak", "0 days")}${kp("Minutes a day", 5)}</div>
      <div class="opanel"><h3>New subjects</h3><p class="lbl" style="margin-top:4px">Each subject gets its own skill shape on Home once it starts.</p>
        <div class="subj"><span class="ic3">🌏</span><span><b>Geography</b><br><small class="lbl">Countries, capitals, maps, trade routes · 5 min a day</small></span><span class="opill soon">Coming soon</span></div>
        <div class="subj"><span class="ic3">🏛</span><span><b>History</b><br><small class="lbl">Eras, turning points, people · 5 min a day</small></span><span class="opill soon">Coming soon</span></div></div>
      <div class="opanel" style="margin-top:16px"><h3>Quick test · Geography <span class="lbl" id="qn"></span></h3><p style="margin-top:8px;font-size:15px" id="qt"></p><div class="mcq" id="qo" style="grid-template-columns:repeat(4,minmax(0,1fr))"></div></div>`);
    const show = () => { const [t, o, a] = QZ[q % QZ.length]; $("#qn", ch).textContent = `Question ${q % QZ.length + 1} of ${QZ.length}`; $("#qt", ch).textContent = t;
      $("#qo", ch).innerHTML = o.map((x, i) => `<button data-k="${i}">${x}</button>`).join("");
      $("#qo", ch).onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b) return; const ok = +b.dataset.k === a; b.classList.add(ok ? "right" : "wrong"); $$("[data-k]", ch)[a].classList.add("right"); $$("[data-k]", ch).forEach((x) => x.disabled = true); toast(ok ? "Correct" : `Answer: ${o[a]}`); setTimeout(() => { q++; if ($("#qo", ch)) show(); }, 1600); }; };
    show();
  }

  return function view(el, route, done) {
    if (route === "study-mandarin") mandarin(el, route, done); else if (route === "study-cards") cards(el, route, done);
    else if (route === "study-cases") cases(el, route, done); else if (route === "study-knowledge") knowledge(el, route); else home(el, "study");
  };
})();
