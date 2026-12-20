/* Nexus demo: sample data only. Nothing here is connected to real accounts. */
window.NX = (() => {
  const WS = [
    { id: "nx", name: "Nexus", c: "200,215,255", room: "Nexus hub", tool: "Slack", sub: "Watches the others",
      kpis: [["1", "Agents"], ["$0.04", "AI spend, of $1"], ["83", "jobs done today"], ["All green", "health checks"]] },
    { id: "td", name: "Trading", room: "Trading Desk", c: "47,216,184", tool: "Alpaca (paper)", sub: "Paper money since 16 Nov",
      x: 340, y: 650, cx: 600, cy: 560,
      kpis: [["$1,048.20", "Paper account"], ["+4.8%", "since start"], ["58%", "win rate"], ["2.1%", "worst drop"]] },
    { id: "ss", name: "Social", room: "Social Studio", c: "255,95,168", tool: "YouTube · TikTok · Instagram", sub: "3 clips a week",
      x: 1350, y: 370, cx: 1350, cy: 250,
      kpis: [["12", "clips posted"], ["18.4k", "views"], ["+212", "followers"], ["3", "in the queue"]] },
    { id: "nw", name: "Network", room: "Network", c: "76,141,255", tool: "Charm (read)", sub: "Reads your contact book",
      x: 905, y: 950, cx: 1150, cy: 860,
      kpis: [["48", "contacts"], ["6", "met this month"], ["2", "follow-ups due"], ["9", "quiet 90+ days"]] },
    { id: "up", name: "Learn", room: "Learn", c: "255,154,61", tool: "Daily Study", sub: "Mandarin and Case Lab",
      x: 1640, y: 880, cx: 1790, cy: 1060,
      kpis: [["Week 3", "of 12"], ["96", "words started"], ["5 days", "streak"], ["3.8/5", "case score"]] },
    { id: "ld", name: "Ladder", room: "Ladder", c: "166,107,255", tool: "Job boards", sub: "Job applications",
      x: 2190, y: 570, cx: 2190, cy: 830,
      kpis: [["14", "jobs found"], ["5", "applied"], ["2", "interviews"], ["1", "final round"]] },
  ];

  const ICON = {
    nx: '<path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="currentColor"/>',
    td: '<path d="M4 20h16M6 17V9m4 8V9m4 8V9m4 8V9M3 8l9-5 9 5z" stroke="currentColor" stroke-width="2" fill="none"/>',
    ss: '<path d="M4 6h16v12H4zM10 9l5 3-5 3z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
    nw: '<circle cx="6" cy="12" r="2.5" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="18" cy="6" r="2.5" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="18" cy="18" r="2.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M8.3 11 15.7 7M8.3 13l7.4 4" stroke="currentColor" stroke-width="2"/>',
    up: '<path d="M3 9l9-5 9 5-9 5zM7 11v5c2.5 2 7.5 2 10 0v-5" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
    ld: '<path d="M8 3v18M16 3v18M8 7h8M8 12h8M8 17h8" stroke="currentColor" stroke-width="2" fill="none"/>',
  };

  /* agents: x/y are % positions on the room picture */
  const AGENTS = {
    nx: [{ id: "nexus", name: "Nexus", x: 48.5, y: 41, st: "idle", now: "Idle · health checks every 5 minutes", why: "Waits until its next scheduled job.", today: "83 jobs done today", tools: ["Claude", "Agent registry", "Slack"], p: 0 }],
    td: [
      { id: "scout", name: "Scout", x: 34, y: 34, st: "working", now: "Scanning 40 stocks for breakouts", why: "The US market opens in 2 hours.", today: "40 stocks checked · 2 picked", tools: ["Market data", "Watchlist"], p: .62 },
      { id: "pulse", name: "Pulse", x: 59.6, y: 33, st: "working", now: "Reading news on today's picks", why: "Vetoes trades when the news turns bad.", today: "18 articles read · 0 vetoes", tools: ["News feed", "Claude"], p: .4 },
      { id: "quant", name: "Quant", x: 18.5, y: 64, st: "idle", now: "Idle · weekly review on Sunday", why: "Checks what worked once a week.", today: "Last review: Sun 13 Dec", tools: ["Trade journal", "Backtester"], p: 0 },
      { id: "exec", name: "Exec", x: 26.9, y: 82, st: "needs", now: "Waiting on you", why: "Buy MSFT on a pullback needs your approval.", today: "1 order placed · 1 waiting", tools: ["Alpaca (paper)"], p: .8 },
      { id: "ledger", name: "Ledger", x: 63.3, y: 82, st: "working", now: "Checking the account", why: "Matches every fill against the trade journal.", today: "Connected · 4 fills matched", tools: ["Trade journal", "S&P 500"], p: .5 },
      { id: "guard", name: "Guard", x: 80.7, y: 58, st: "working", now: "Watching stop-losses", why: "Sells if a stock closes below its stop.", today: "8 positions protected", tools: ["Alpaca (paper)"], p: .3 },
    ],
    ss: [
      { id: "radar", name: "Radar", x: 19.7, y: 33, st: "working", now: "Looking for new tracks", why: "Keeps the queue at 3 clips.", today: "3 new tracks found", tools: ["Drive folder"], p: .55 },
      { id: "quill", name: "Quill", x: 37.6, y: 21, st: "idle", now: "Idle · writes captions on demand", why: "Learns your style from every edit.", today: "2 captions written", tools: ["Claude"], p: 0 },
      { id: "herald", name: "Herald", x: 79.7, y: 33, st: "needs", now: "Waiting on you", why: "Late-night loop v7 is ready to post.", today: "1 clip waiting", tools: ["YouTube", "TikTok", "Instagram"], p: .9 },
      { id: "cutter", name: "Cutter", x: 15.7, y: 74, st: "working", now: "Trimming tonight's clip", why: "Finds the best 30 seconds of each track.", today: "Editing clips", tools: ["FFmpeg", "Speech-to-text", "Vertical reframe"], p: .7 },
      { id: "frame", name: "Frame", x: 37.2, y: 85, st: "idle", now: "Idle · next clip at 9 pm", why: "Reframes clips for phones.", today: "1 clip reframed", tools: ["Vertical reframe"], p: 0 },
      { id: "shield", name: "Shield", x: 77, y: 86, st: "idle", now: "Idle", why: "Checks music rights before posting.", today: "2 clips cleared", tools: ["Rights check"], p: 0 },
      { id: "lens", name: "Lens", x: 85.8, y: 75, st: "working", now: "Reading this week's views", why: "Tells Cutter which clips work.", today: "12 clips measured", tools: ["Platform stats"], p: .35 },
    ],
    nw: [
      { id: "reminder", name: "Reminder", x: 35.9, y: 15, st: "working", now: "Checking who's due a follow-up", why: "Nudges you before people go quiet.", today: "2 follow-ups due this week", tools: ["Charm (read)"], p: .5 },
      { id: "briefer", name: "Briefer", x: 65.2, y: 31, st: "working", now: "Preparing notes for Tuesday's coffee", why: "Sends a one-page brief before each meeting.", today: "1 brief ready", tools: ["Charm (read)", "Claude"], p: .65 },
      { id: "transcriber", name: "Transcriber", x: 14.5, y: 66, st: "needs", now: "Waiting on you", why: "3 people from Friday's meetup are ready to save.", today: "1 voice note transcribed", tools: ["Whisper", "Claude"], p: .9 },
      { id: "connector", name: "Connector", x: 85.2, y: 66, st: "idle", now: "Idle · suggests intros on request", why: "Finds people who should meet.", today: "No requests today", tools: ["Charm (read)"], p: 0 },
      { id: "cscout", name: "Contact Scout", x: 54.8, y: 88, st: "idle", now: "Idle", why: "Looks up public details for new contacts.", today: "2 profiles checked", tools: ["Web search"], p: 0 },
    ],
    up: [
      { id: "coach", name: "Coach", x: 30, y: 39, st: "working", now: "Tallying this week's practice", why: "Keeps your plan and streak honest.", today: "96 words · 5-day streak", tools: ["Daily Study"], p: .45 },
      { id: "tutor", name: "Tutor", x: 69.1, y: 39, st: "needs", now: "Waiting on you", why: "The Week 4 pack is ready for review.", today: "Week 4 pack written", tools: ["Claude (Sonnet)", "Daily Study"], p: .9 },
      { id: "casewriter", name: "Case Writer", x: 24.8, y: 88, st: "idle", now: "Idle · new case on Saturday", why: "Writes one consulting case a week.", today: "Last case: Sat 19 Dec", tools: ["Claude"], p: 0 },
      { id: "examiner", name: "Examiner", x: 72.4, y: 88, st: "working", now: "Scoring your last case", why: "Marks each answer out of 5.", today: "1 case being scored", tools: ["Claude"], p: .6 },
    ],
    ld: [
      { id: "spotter", name: "Spotter", x: 27.1, y: 35, st: "idle", now: "Idle · searches on your chosen days", why: "Waiting for Monday's search.", today: "Scheduled job search", tools: ["LinkedIn Jobs", "JobStreet"], p: 0 },
      { id: "researcher", name: "Researcher", x: 64.7, y: 26, st: "working", now: "Researching Momentum", why: "Builds a company brief before each interview.", today: "1 brief in progress", tools: ["Web search", "Claude"], p: .4 },
      { id: "insider", name: "Insider", x: 81.1, y: 40, st: "idle", now: "Idle", why: "Finds people you know at each company.", today: "2 warm intros found", tools: ["Charm (read)"], p: 0 },
      { id: "tailor", name: "Tailor", x: 19.9, y: 79, st: "working", now: "Tailoring your CV for Aurora", why: "Matches your CV to each job's wording.", today: "1 CV tailored", tools: ["Claude", "CV templates"], p: .7 },
      { id: "tracker", name: "Tracker", x: 75.4, y: 76, st: "idle", now: "Idle · checks email for replies", why: "Moves applications along their stages.", today: "1 reply found", tools: ["Gmail (read)"], p: 0 },
      { id: "rehearser", name: "Rehearser", x: 56.9, y: 90, st: "idle", now: "Idle", why: "Runs mock interviews before the real one.", today: "Interview prep for Thursday", tools: ["Claude"], p: 0 },
    ],
  };

  const ROOM_LOG = {
    nx: [["Checked all five workstreams", "6:05 pm"], ["Backed up history to Drive", "5:30 pm"], ["Sent the evening summary to Slack", "5:00 pm"], ["Restarted Cutter after a timeout", "2:14 pm"]],
    td: [["Ledger matched 4 fills with the journal", "5:42 pm"], ["Pulse found no bad news on MSFT", "5:31 pm"], ["Scout picked MSFT and AAPL", "5:20 pm"], ["Guard moved the stop on NVDA up", "4:58 pm"]],
    ss: [["Cutter finished tonight's clip", "5:48 pm"], ["Radar found 3 new tracks", "5:22 pm"], ["Lens: \"the drop\" clips get 2x views", "4:40 pm"], ["Herald posted Late-night loop v6", "Fri 8:30 pm"]],
    nw: [["Transcriber saved Friday's voice note", "5:12 pm"], ["Briefer prepared notes for Tuesday", "4:30 pm"], ["Reminder: 2 follow-ups due", "9:00 am"], ["Contact Scout checked 2 profiles", "Sat"]],
    up: [["Tutor wrote the Week 4 pack", "5:02 pm"], ["Coach: 5-day streak", "8:10 am"], ["Examiner scored the Week 2 case 3.8/5", "Sat"], ["Case Writer sent a growth-strategy case", "Sat"]],
    ld: [["Tracker found a reply from Aurora", "4:12 pm"], ["Tailor finished the CV for Momentum", "2:05 pm"], ["Researcher started a brief on Momentum", "1:40 pm"], ["Spotter found 3 new jobs", "Mon"]],
  };

  const NEEDS = [
    { id: "n1", ws: "td", kind: "trade", title: "Buy MSFT on a pullback", by: "Exec · Trading", ago: "12m",
      checks: ["Above 50-day average", "Volume +38%", "No bad news"], detail: { order: "US$48 of MSFT (paper)", stop: "Stop-loss US$401.20", why: "Pulled back 4% to its 20-day average in an uptrend." } },
    { id: "n2", ws: "ss", kind: "clip", title: "Post \"Late-night loop v7\"", by: "Herald · Social", ago: "14m",
      checks: ["Rights", "No edits", "Caption"], caption: "Late-night loop v7 #lofi #producer #flstudio", length: "0:34" },
    { id: "n3", ws: "nw", kind: "people", title: "Save 3 people from Friday's meetup", by: "Transcriber · Network", ago: "40m",
      checks: ["From your voice note", "No duplicates"], people: [["Aisha Rahman", "Product lead · Grab"], ["Daniel Phang", "Founder · Loop Labs"], ["Wen Xin Tan", "Associate · Kestrel Ventures"]] },
    { id: "n4", ws: "up", kind: "pack", title: "Week 4 Mandarin pack", by: "Tutor · Learn", ago: "1h",
      checks: ["40 new words", "5 listening tracks", "1 case"], words: [["地铁", "dìtiě", "subway"], ["左边", "zuǒbiān", "left side"], ["附近", "fùjìn", "nearby"], ["远", "yuǎn", "far"], ["怎么走", "zěnme zǒu", "how to get there"], ["打车", "dǎchē", "take a taxi"]] },
  ];
  const DECIDED = [
    ["Post \"Late-night loop v6\"", "ss", "Approved", "Fri"], ["Sell NVDA at the stop", "td", "Approved", "Thu"], ["Week 3 Mandarin pack", "up", "Approved", "Sun 13"],
    ["Apply to Data Analyst · Aurora", "ld", "Approved", "Sat 12"], ["Save 2 people from the panel", "nw", "Skipped", "Fri 11"],
  ];

  /* deterministic pseudo-random */
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* trading: paper account vs S&P 500, 35 days from 16 Nov */
  const EQUITY = []; let v = 1000, sp = 1000;
  for (let i = 0; i < 35; i++) {
    if (i) { v += (rnd() - .43) * 9; sp += (rnd() - .47) * 7; }
    if (i === 34) { v = 1048.2; sp = 1027.4; }
    EQUITY.push({ d: new Date(Date.UTC(2026, 10, 16 + i)), v: +v.toFixed(2), sp: +sp.toFixed(2) });
  }
  const BOOKS = [
    { name: "Breakout · US stocks", share: 40, closed: 6, open: 3, won: "4 of 6", pnl: 31.2, bt: "Held up +22.6%" },
    { name: "Pullback · US stocks", share: 35, closed: 5, open: 2, won: "3 of 5", pnl: 12.4, bt: "Held up +17%" },
    { name: "Crypto trend · BTC, ETH", share: 25, closed: 1, open: 1, won: "0 of 1", pnl: -2.1, bt: "Held up +4.1%" },
  ];
  const GATES = [["60 US trading days on paper", "24 of 60", false], ["100 closed trades", "12 of 100", false], ["Profitable after fees", "Yes", true],
    ["Beats the S&P 500, risk-adjusted", "Ahead", true], ["Worst drop under 10%", "2.1% so far", true], ["Backtest and paper agree", "From day 30", false]];

  /* AI spend: this month, per workstream per day */
  const SPEND_WS = { nx: .04, td: .06, ss: .09, nw: .03, up: .12, ld: .04 };
  const DAYS = 20, SPEND_DAILY = [];
  for (let d = 0; d < DAYS; d++) {
    const row = {}; for (const k in SPEND_WS) row[k] = 0; SPEND_DAILY.push(row);
  }
  for (const k in SPEND_WS) {               // spread each total over the days, unevenly
    let left = SPEND_WS[k]; const w = Array.from({ length: DAYS }, () => rnd() ** 2), t = w.reduce((a, b) => a + b, 0);
    w.forEach((x, d) => { SPEND_DAILY[d][k] = x / t * left; });
  }
  const TASKS = {
    nx: [["Nexus", "Evening summary"], ["Nexus", "Health check"]],
    td: [["Pulse", "Read news on picks"], ["Quant", "Weekly review"], ["Scout", "Rank breakout candidates"]],
    ss: [["Quill", "Write caption"], ["Lens", "Summarise views"], ["Cutter", "Find best 30 seconds"]],
    nw: [["Transcriber", "Tidy voice note"], ["Briefer", "Meeting brief"]],
    up: [["Tutor", "Write weekly pack"], ["Examiner", "Score case"], ["Case Writer", "Write case"]],
    ld: [["Tailor", "Tailor CV"], ["Researcher", "Company brief"]],
  };
  const LOGS = [];
  for (let i = 0; i < 46; i++) {
    const ks = Object.keys(TASKS), k = ks[Math.floor(rnd() * ks.length)], t = TASKS[k][Math.floor(rnd() * TASKS[k].length)];
    const big = /pack|case|brief|review|CV/i.test(t[1]);
    const cost = big ? .01 + rnd() * .03 : rnd() * .004;
    const day = 20 - Math.floor(i / 2.4), h = 7 + Math.floor(rnd() * 15), m = Math.floor(rnd() * 60);
    LOGS.push({ ws: k, agent: t[0], task: t[1], model: big ? "Sonnet" : "Haiku", cost, secs: big ? 14 + Math.floor(rnd() * 50) : 2 + Math.floor(rnd() * 9),
      when: new Date(Date.UTC(2026, 11, day, h - 8, m)) });
  }

  /* timeline: per agent, jobs as [start hour from 6 am, hours, waits on you?] */
  const SCHEDULE = {
    nx: [["Nexus", [[0, .3], [6, .3], [12, .3], [18, .3], [11, .4]]]],
    td: [["Scout", [[2.5, 1.2], [14.5, 1]]], ["Pulse", [[3.5, .8], [15, .6]]], ["Exec", [[15.5, .4, 1]]], ["Ledger", [[16, 2.5]]], ["Guard", [[15.5, 7]]]],
    ss: [["Radar", [[1, 1.5], [9, 1]]], ["Cutter", [[5, 3]]], ["Herald", [[14.5, .6, 1]]], ["Lens", [[8, 1]]]],
    nw: [["Reminder", [[3, .5]]], ["Briefer", [[4, 1.2], [10, 1.2]]], ["Transcriber", [[11, 1, 1]]]],
    up: [["Coach", [[2, .6], [16, .6]]], ["Tutor", [[11, 1.5, 1]]], ["Examiner", [[13, 1]]]],
    ld: [["Spotter", [[3, 2]]], ["Tailor", [[8, 2]]], ["Researcher", [[7, 1.4], [13, 1.2]]], ["Tracker", [[12, .5, 1]]]],
  };

  const LADDER_JOBS = [
    [90, "Design Lead", "Momentum", "Interviewing"], [80, "Product Manager", "Halcyon", "Saved"], [65, "Data Analyst", "Aurora", "Applied"],
    [72, "Strategy Associate", "Kestrel Ventures", "Applied"], [58, "Investment Analyst", "Orbit Capital", "New"],
  ];
  const LEARN_PLAN = [["Foundations", "Weeks 1–4"], ["Everyday talk", "Weeks 5–8"], ["Work Chinese", "Weeks 9–12"]];


  /* city life, in city-art pixels (2581 x 1386) */
  const LIGHTS = [[1570, 951, "w"], [1631, 937, "w"], [1556, 1180, "w"], [1813, 1052, "w"], [404, 823, "w"], [417, 766, "w"], [1381, 913, "w"], [1732, 1192, "w"], [671, 427, "w"], [110, 484, "w"], [1468, 1028, "w"], [2029, 1112, "w"], [1333, 877, "w"], [1980, 1151, "w"], [280, 462, "w"], [1750, 1029, "w"], [1661, 1183, "w"], [2053, 976, "w"], [1497, 1093, "w"], [2209, 519, "w"], [988, 246, "w"], [1137, 345, "w"], [1745, 797, "w"], [1756, 377, "w"], [1642, 1323, "w"], [1062, 396, "w"], [1677, 348, "w"], [107, 568, "w"], [1512, 972, "w"], [1854, 326, "w"], [1126, 548, "w"], [1404, 544, "w"], [2160, 805, "w"], [1912, 1009, "w"], [1885, 1187, "w"], [596, 901, "w"], [153, 520, "w"], [1216, 948, "w"], [1823, 823, "w"], [1628, 778, "w"], [1310, 928, "w"], [1086, 620, "w"], [1756, 517, "w"], [1994, 911, "w"], [2251, 1032, "w"], [564, 707, "w"], [337, 794, "w"], [1310, 988, "w"], [1347, 1041, "w"], [825, 698, "w"], [1893, 849, "w"], [366, 722, "w"], [1614, 881, "w"], [1797, 1195, "w"], [1807, 296, "w"], [1837, 629, "w"], [1943, 876, "w"], [1387, 829, "w"], [1837, 998, "w"], [1622, 541, "w"], [1592, 1241, "w"], [2308, 1010, "w"], [1440, 811, "w"], [2370, 1108, "w"], [1676, 519, "w"], [227, 882, "w"], [1574, 342, "w"], [1474, 749, "w"], [2067, 395, "w"], [1910, 1131, "w"], [1597, 1006, "w"], [2026, 1291, "w"], [81, 808, "w"], [2368, 619, "w"], [1347, 496, "w"], [1971, 1256, "w"], [2231, 802, "w"], [949, 546, "w"], [1629, 292, "c"], [1049, 961, "c"], [187, 805, "c"], [584, 599, "c"], [824, 944, "c"], [1753, 351, "c"], [387, 565, "c"], [1002, 826, "c"], [770, 328, "c"], [856, 739, "c"], [501, 824, "c"], [1165, 1108, "c"], [1744, 496, "c"], [907, 993, "c"], [928, 907, "c"], [102, 699, "c"], [687, 770, "c"], [1616, 206, "c"], [1101, 984, "c"], [936, 815, "c"], [502, 902, "c"], [1154, 1184, "c"], [102, 527, "c"], [1130, 889, "c"], [539, 949, "c"], [951, 735, "c"], [1514, 232, "c"], [731, 902, "c"], [335, 609, "c"], [205, 863, "c"], [787, 838, "c"], [480, 553, "c"], [36, 499, "c"], [856, 860, "c"], [1394, 714, "c"], [1640, 677, "c"], [28, 818, "c"], [576, 902, "c"], [621, 769, "c"], [1127, 784, "c"]];
  /* screens: [top-left, top-right, bottom-left] corners on the art */
  const BILLBOARDS = [[[1577,162],[1637,175],[1572,297]], [[1451,187],[1499,197],[1451,241]], [[1663,241],[1711,251],[1662,270]],
    [[1668,280],[1760,301],[1666,337]], [[1712,464],[1781,436],[1711,517]]];
  const TICKERS = [[[82,450],[167,467],[97,575],"orange"], [[270,457],[317,450],[280,620],"orange"], [[210,445],[260,465],[220,570],"cyan"]];
  /* streets and walkways per district: [path, cars, people] */
  const STREETS = [
    ["M800 745 L420 815 L130 858", 3, 0], ["M330 800 L450 788", 0, 3], ["M250 832 L350 822", 0, 2],
    ["M1150 742 L1060 820 L980 872", 2, 0], ["M1232 915 L1252 1040 L1205 1150", 2, 0], ["M800 1000 L900 1060", 0, 3],
    ["M1300 820 L1400 960 L1520 1180", 3, 0], ["M1560 1000 L1700 1032", 0, 4], ["M1600 942 L1665 962", 0, 2], ["M1480 1080 L1560 1122", 0, 2],
    ["M1960 760 L2100 792", 0, 3], ["M2150 822 L2300 800", 0, 3], ["M1900 892 L2200 862 L2560 822", 3, 0],
    ["M1300 562 L1420 540", 0, 4], ["M1550 362 L1680 402", 2, 0], ["M1840 340 L2120 160", 2, 0],
  ];
  const RINGS = [["td",330,700,330,170],["ss",1360,390,360,170],["nw",900,980,300,170],["up",1640,960,330,190],["ld",2180,700,330,150]];
  return { WS, ICON, AGENTS, ROOM_LOG, NEEDS, DECIDED, EQUITY, BOOKS, GATES, SPEND_WS, SPEND_DAILY, LOGS, SCHEDULE, LADDER_JOBS, LEARN_PLAN, CAP: 10, CORE: { x: 1222, y: 700 }, LIGHTS, BILLBOARDS, TICKERS, STREETS, RINGS };
})();
