const $ = id => document.getElementById(id);
const rm = matchMedia("(prefers-reduced-motion:reduce)").matches;

// Theme switcher (Dark default, Light optional, persisted)
const themeBtn = $("themeBtn");
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  localStorage.setItem("theme", t);
  themeBtn.textContent = t === "light" ? "☾" : "☀";
  themeBtn.setAttribute("aria-label", t === "light" ? "Switch to dark mode" : "Switch to light mode");
}
applyTheme(localStorage.getItem("theme") || "dark");
themeBtn.onclick = () => applyTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light");

// Accent switcher (Blue / Violet / Mint)
const THEME_ACCENTS = {
  blue: { blue: "#2E8BFF", violet: "#8B5CF6", mint: "#2DD4AA" },
  violet: { blue: "#A855F7", violet: "#6366F1", mint: "#2DD4AA" },
  mint: { blue: "#2DD4AA", violet: "#2E8BFF", mint: "#8B5CF6" }
};
const accentDots = [...document.querySelectorAll(".accent-dot")];
function applyAccent(name) {
  const a = THEME_ACCENTS[name] || THEME_ACCENTS.blue;
  const root = document.documentElement.style;
  root.setProperty("--blue", a.blue);
  root.setProperty("--violet", a.violet);
  root.setProperty("--mint", a.mint);
  localStorage.setItem("accent", name);
  accentDots.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.accent === name)));
}
accentDots.forEach(b => b.onclick = () => applyAccent(b.dataset.accent));
applyAccent(localStorage.getItem("accent") || "blue");

const ACCENTS = { caloriq: "#C7F36B", cr: "#2E8BFF", spendsnap: "#A3E635" };
const SLIDES = [
  ["cr", "assets/edu-routine.webp", "CRConnect: today's classes, countdown and week strip"],
  ["cr", "assets/edu-academics.webp", "CRConnect: academic overview, attendance and CGPA"],
  ["cr", "assets/edu-profile.webp", "CRConnect: student profile and app preferences"],
  ["caloriq", "assets/caloriq-splash.webp", "Caloriq: splash screen"],
  ["caloriq", "assets/caloriq-signin.webp", "Caloriq: sign in or continue as guest"],
  ["caloriq", "assets/caloriq-home.webp", "Caloriq: daily budget, water, weight and meals"],
  ["spendsnap", "assets/spendsnap-splash.webp", "SpendSnap: snap it, track it"],
  ["spendsnap", "assets/spendsnap-dashboard.webp", "SpendSnap: monthly balance, weekly spend and AI actions"],
  ["spendsnap", "assets/spendsnap-analytics.webp", "SpendSnap: category analytics and monthly budget"],
  ["spendsnap", "assets/spendsnap-history.webp", "SpendSnap: transaction history and wallet sync"]
];

let cur = 0;
let front = 0;
let timer;
const L = SLIDES.length;
const q = s => document.querySelector(s);
const layer = [...document.querySelectorAll("#hc .gl img")];
const src = i => SLIDES[(i + L) % L][1];

// Fallback to skeleton if screenshot asset is not present yet
document.querySelectorAll(".gl img").forEach(img => {
  img.addEventListener("error", () => {
    img.style.opacity = "0";
  });
});

// Preload all hero slides for instant switching
SLIDES.forEach(s => { const i = new Image(); i.src = s[1]; });

function paint(i) {
  cur = (i + L) % L;
  const a = SLIDES[cur];
  const nx = layer[1 - front];
  nx.src = src(cur);
  nx.alt = a[2];
  nx.style.opacity = 1;
  layer[front].style.opacity = 0;
  front = 1 - front;

  const appSlides = SLIDES.filter(s => s[0] === a[0]);
  const appIdx = appSlides.findIndex(s => s[1] === a[1]);
  const appLen = appSlides.length;
  q("#hl img").src = appSlides[(appIdx - 1 + appLen) % appLen][1];
  q("#hr img").src = appSlides[(appIdx + 1) % appLen][1];
  ["#hc", "#hl", "#hr"].forEach(id => q(id).style.setProperty("--pc", ACCENTS[a[0]]));
  $("cap").textContent = a[2];
  document.querySelectorAll(".apptab").forEach(b => b.setAttribute("aria-pressed", b.dataset.app === a[0]));
}

function auto() {
  clearInterval(timer);
  if (!rm) timer = setInterval(() => paint(cur + 1), 3600);
}

document.querySelectorAll(".apptab").forEach(b => {
  b.onclick = () => {
    paint(SLIDES.findIndex(x => x[0] === b.dataset.app));
    auto();
  };
});
q("#hl").onclick = () => { paint(cur - 1); auto(); };
q("#hr").onclick = () => { paint(cur + 1); auto(); };
paint(0);
auto();

// Smooth word cycler (zero layout shift)
const words = ["Android apps.", "Flutter apps.", "CPU schedulers.", "smooth motion.", "ideas fast."];
let w = 0;
const typeEl = $("type");
typeEl.textContent = words[0];
if (!rm) {
  setInterval(() => {
    typeEl.classList.add("swap");
    setTimeout(() => {
      w = (w + 1) % words.length;
      typeEl.textContent = words[w];
      typeEl.classList.remove("swap");
    }, 340);
  }, 2800);
}

// Marquee with official tech logos
const DI = "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/";
const tools = [
  ["Flutter", "flutter/flutter-original.svg"],
  ["Dart", "dart/dart-original.svg"],
  ["Kotlin", "kotlin/kotlin-original.svg"],
  ["Java", "java/java-original.svg"],
  ["Android", "android/android-original.svg"],
  ["C++", "cplusplus/cplusplus-original.svg"],
  ["Python", "python/python-original.svg"],
  ["JavaScript", "javascript/javascript-original.svg"],
  ["HTML5", "html5/html5-original.svg"],
  ["CSS3", "css3/css3-original.svg"],
  ["Node.js", "nodejs/nodejs-original.svg"],
  ["Git", "git/git-original.svg"],
  ["GitHub", "github/github-original.svg", 1],
  ["Figma", "figma/figma-original.svg"],
  ["After Effects", "aftereffects/aftereffects-original.svg"],
  ["Photoshop", "photoshop/photoshop-original.svg"],
  ["Illustrator", "illustrator/illustrator-original.svg"],
  ["Postman", "postman/postman-original.svg"]
];
$("track").innerHTML = [...tools, ...tools].map(([name, icon, inv]) =>
  `<span><img class="ticon${inv ? " inv" : ""}" src="${DI}${icon}" alt="" loading="lazy">${name}</span>`
).join("");

// Dhaka clock
const fmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
});
const clk = () => $("clock").textContent = fmt.format(new Date());
clk();
setInterval(clk, 1000);

// Pointer glow + scroll progress (rAF-throttled, GPU-composited)
const glowEl = $("glow");
if (glowEl && !rm && matchMedia("(hover:hover)").matches) {
  let mx = 0, my = 0, glowRaf = 0;
  addEventListener("pointermove", e => {
    mx = e.clientX;
    my = e.clientY;
    if (!glowRaf) {
      glowRaf = requestAnimationFrame(() => {
        glowEl.style.transform = `translate3d(${mx}px,${my}px,0) translate(-50%,-50%)`;
        glowRaf = 0;
      });
    }
  }, { passive: true });
}

const progEl = $("prog");
if (progEl) {
  let progRaf = 0;
  const paintProg = () => {
    progRaf = 0;
    const d = document.documentElement;
    const max = Math.max(1, d.scrollHeight - innerHeight);
    progEl.style.transform = `scaleX(${Math.min(1, Math.max(0, d.scrollTop / max))})`;
  };
  addEventListener("scroll", () => {
    if (!progRaf) progRaf = requestAnimationFrame(paintProg);
  }, { passive: true });
}

// Scroll reveal
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) {
    e.target.classList.add("in");
    io.unobserve(e.target);
  }
}), { threshold: .05, rootMargin: "0px 0px -6% 0px" });
document.querySelectorAll(".rv").forEach(el => io.observe(el));

// Direct links and hash navigation must never land on hidden reveal blocks
const revealIn = scope => {
  if (!scope) return;
  if (scope.classList?.contains("rv")) scope.classList.add("in");
  scope.querySelectorAll?.(".rv").forEach(el => el.classList.add("in"));
};
const revealHash = () => {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return;
  const target = document.getElementById(id);
  if (!target) return;
  revealIn(target);
  revealIn(target.closest?.("section"));
};
addEventListener("hashchange", revealHash);
revealHash();

// Live GitHub stats & app repos
const ago = d => {
  const s = (Date.now() - new Date(d)) / 864e5;
  return s < 1 ? "today" : s < 30 ? Math.floor(s) + "d ago" : Math.floor(s / 30) + "mo ago";
};
fetch("https://api.github.com/users/shaddhow")
  .then(r => r.ok ? r.json() : Promise.reject())
  .then(u => {
    $("nrepo").textContent = u.public_repos;
    $("nfol").textContent = u.followers;
  })
  .catch(() => {});

fetch("https://api.github.com/users/shaddhow/repos?sort=pushed&per_page=30")
  .then(r => r.ok ? r.json() : Promise.reject())
  .then(rs => {
    $("nstar").textContent = rs.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
    const apps = rs.filter(r => r.name !== "shaddhow" && r.name !== "Portfolio").slice(0, 3);
    if (!apps.length) return;
    $("repos").innerHTML = apps.map(r =>
      `<li><a href="${r.html_url}" target="_blank" rel="noopener"><span>${r.name}</span><em>updated ${ago(r.pushed_at)}</em></a></li>`
    ).join("");
  })
  .catch(() => {});

// Copy email buttons
const copyEmail = () => navigator.clipboard?.writeText("mahabubshaddhow@gmail.com").then(() => showToast("Email copied to clipboard!"));
$("copyMailBtn").onclick = copyEmail;
$("copyMailBtn2").onclick = copyEmail;

// Vibe Terminal
const termOut = $("termOut"), termCmd = $("termCmd");
const TERM_CMDS = {
  help: "Commands: bio, skills, apps, vibe, clear",
  bio: "Mahabub-A-Khoda Shaddha — CSE @ BUBT, Dhaka. Mobile App Developer & Motion Designer.",
  skills: "Flutter, Dart, Kotlin, Java, C++, Python, JavaScript, HTML/CSS, Node.js | Git, Firebase, Postman | Figma, After Effects, Photoshop, Illustrator.",
  apps: "Released: CRConnect v1.5.0 (BUBT Voting & Routine) | Web: CPU Scheduling Simulator | Building: Caloriq, SpendSnap, OMNI_CALC, EduTrack.",
  vibe: "\"Vibe coding is turning logic and creativity into instant digital reality with AI and focus.\" ⚡"
};
function execTerm(raw) {
  const cmdName = raw.trim().toLowerCase();
  if (!cmdName) return;
  if (cmdName === "clear") { termOut.innerHTML = ""; return; }
  const pCmd = document.createElement("p");
  pCmd.className = "tm-cmd";
  pCmd.textContent = `$ ${cmdName}`;
  const pRes = document.createElement("p");
  pRes.textContent = TERM_CMDS[cmdName] || `Unknown command '${cmdName}'. Try: help, bio, skills, apps, vibe, clear`;
  termOut.append(pCmd, pRes);
  termOut.scrollTop = termOut.scrollHeight;
}
$("termForm").onsubmit = e => { e.preventDefault(); execTerm(termCmd.value); termCmd.value = ""; };
document.querySelectorAll(".term-actions button").forEach(b => { b.onclick = () => execTerm(b.dataset.cmd); });

// Toast helper
let toastTimer;
function showToast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
}

// Screenshot Lightbox (click hero center phone or any project strip phone)
const lb = $("lb");
let lbIdx = 0;
function openLb(i) {
  lbIdx = (i + L) % L;
  const s = SLIDES[lbIdx];
  $("lbImg").src = s[1];
  $("lbImg").alt = s[2];
  $("lbCap").textContent = s[2];
  lb.querySelector(".lb-dev").style.setProperty("--pc", ACCENTS[s[0]]);
  lb.hidden = false;
}
q("#hc").onclick = () => openLb(cur);
document.querySelectorAll(".strip .dev img").forEach(img => {
  img.closest(".dev").onclick = () => {
    const file = img.getAttribute("src");
    const idx = SLIDES.findIndex(s => s[1] === file);
    openLb(idx >= 0 ? idx : 0);
  };
});
$("lbClose").onclick = () => { lb.hidden = true; };
$("lbPrev").onclick = () => openLb(lbIdx - 1);
$("lbNext").onclick = () => openLb(lbIdx + 1);
lb.onclick = e => { if (e.target === lb) lb.hidden = true; };

// Ceremony Photo Lightbox
const photoLb = $("photoLb"), photoImg = $("photoImg"), photoCap = $("photoCap");
document.querySelectorAll(".award-photo").forEach(btn => {
  btn.onclick = () => {
    photoImg.src = btn.dataset.photo;
    photoImg.alt = btn.dataset.cap || "";
    photoCap.textContent = btn.dataset.cap || "";
    photoLb.hidden = false;
  };
});
$("photoClose").onclick = () => { photoLb.hidden = true; };
photoLb.onclick = e => { if (e.target === photoLb) photoLb.hidden = true; };

// Subtle 3D tilt on desktop cards (cached rect + rAF to avoid scroll/hover layout thrash)
if (!rm && matchMedia("(hover:hover)").matches) {
  const tiltCards = [...document.querySelectorAll("article.wip, .bento .card")];
  const cardRects = new WeakMap();
  addEventListener("scroll", () => tiltCards.forEach(c => cardRects.delete(c)), { passive: true });
  tiltCards.forEach(card => {
    let tx = 0, ty = 0, tiltRaf = 0;
    card.addEventListener("pointerenter", () => { cardRects.set(card, card.getBoundingClientRect()); }, { passive: true });
    card.addEventListener("pointermove", e => {
      let rect = cardRects.get(card);
      if (!rect) { rect = card.getBoundingClientRect(); cardRects.set(card, rect); }
      tx = (e.clientX - rect.left) / rect.width - .5;
      ty = (e.clientY - rect.top) / rect.height - .5;
      if (!tiltRaf) {
        tiltRaf = requestAnimationFrame(() => {
          card.style.transform = `perspective(900px) rotateX(${(-ty * 4).toFixed(2)}deg) rotateY(${(tx * 4).toFixed(2)}deg)`;
          tiltRaf = 0;
        });
      }
    }, { passive: true });
    card.addEventListener("pointerleave", () => {
      cardRects.delete(card);
      if (tiltRaf) { cancelAnimationFrame(tiltRaf); tiltRaf = 0; }
      card.style.transform = "";
    }, { passive: true });
  });
}

// Project filters
const filterBar = document.querySelector(".filters");
if (filterBar) {
  filterBar.onclick = e => {
    const b = e.target.closest("[data-filter]");
    if (!b) return;
    const f = b.dataset.filter;
    filterBar.querySelectorAll("[data-filter]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    document.querySelectorAll("#projects .apps > .app").forEach(card => {
      card.hidden = f !== "all" && card.dataset.cat !== f;
    });
    const wip = document.querySelector("#projects .wipgrid");
    wip.querySelectorAll("article").forEach(card => {
      card.hidden = f !== "all" && card.dataset.cat !== f;
    });
    wip.hidden = [...wip.children].every(c => c.hidden);
  };
}

// Case studies
const CASES = {
  cr: {
    title: "CRConnect",
    kicker: "Android · Official release v1.5.0",
    logo: "assets/crconnect-logo.webp",
    img: "assets/edu-routine.webp",
    alt: "CRConnect weekly class routine screen",
    problem: "BUBT students and faculty juggled CR election notices, class routines, classroom notices, rescheduling requests, and CGPA/advisor information across scattered channels. Elections were slow to count and vulnerable to duplicate voting.",
    built: "A native Android platform with secure CR elections (anti-dual-voting, run-off tie-breakers, PDF result export), a Jetpack Compose teacher portal with classroom notices and routine sync, weekly class routines with per-class reminders and rescheduling, academic/CGPA views, and a student profile. The sky-blue student UI and dark glass teacher console are backed by Firebase, Android Keystore AES-GCM encryption for remembered logins, and R8-hardened builds.",
    result: "Shipped as an official release (v1.5.0) used by BUBT students and faculty. Elections, routines, notices, and academic tracking now live in one fast mobile experience.",
    stack: ["Kotlin", "Java", "Jetpack Compose", "Android SDK", "Firebase", "Figma"],
    links: [["Source code", "https://github.com/shaddhow/CRConnect-App"], ["Download APK", "https://github.com/shaddhow/CRConnect-App/releases/latest/download/CrConnect.apk"]]
  },
  caloriq: {
    title: "Caloriq",
    kicker: "Flutter · In development",
    logo: "assets/caloriq-logo.webp",
    img: "assets/caloriq-home.webp",
    alt: "Caloriq daily dashboard screen",
    problem: "Most calorie trackers overwhelm users with dense tables. The goal was a calm daily dashboard for calories, macros, water, weight, and streaks without losing precision.",
    built: "A Flutter 3 app using Material 3 and Provider, with a custom curved floating dock, quick meal and water logging, weight history, and dynamic TDEE using the Mifflin–St Jeor formula.",
    result: "Core UI and tracking flows are in development. Next is release polish and testing on more devices.",
    stack: ["Flutter 3", "Dart", "Material 3", "Provider"],
    links: [["GitHub", "https://github.com/shaddhow/Caloriq"]]
  },
  spendsnap: {
    title: "SpendSnap",
    kicker: "Kotlin · v1.0 active build",
    logo: "assets/spendsnap-logo.webp",
    img: "assets/spendsnap-dashboard.webp",
    alt: "SpendSnap dashboard screen",
    problem: "Manual expense entry is slow, so people stop logging after a few days. Receipts, voice notes, and bank SMS already contain most of the data.",
    built: "A Kotlin expense tracker with SQLite and Firebase, an Obsidian & Fresh Lime UI, BDT currency support, AI receipt/item scanning, voice logging, and bKash/Nagad/bank SMS parsing. Gemini AI and ML Kit power the smart entry flow.",
    result: "v1.0 active build. Logging friction is lower and the monthly view keeps income, spending, and category analytics in one place.",
    stack: ["Kotlin", "SQLite", "Firebase", "Gemini AI", "ML Kit"],
    links: [["Source code", "https://github.com/shaddhow/SpendSnap"]]
  },
  cpusim: {
    title: "CPU Scheduling Simulator",
    kicker: "Web · CSE 210 Operating Systems Lab",
    logo: "assets/cpusim-logo.svg",
    img: "assets/cpusim-overview.webp",
    alt: "CPU Scheduling Simulator dashboard",
    problem: "Scheduling algorithms are taught with equations, but their behaviour changes at every arrival and quantum boundary. Manual waiting-time calculations are slow, easy to get wrong, and comparing algorithms by hand is worse.",
    built: "A vanilla HTML/CSS/JS simulator with an event-driven scheduling engine, 8 algorithms (FCFS, SJF, SRTF, Priority, Priority (P), Round Robin, HRRN, MLFQ), Gantt charts with idle gaps, per-process metrics, all-algorithm comparison, playback, CSV export, shareable state, and a Node.js test suite.",
    result: "Live on GitHub Pages. The engine passed 28 assertions plus 240 randomized comparisons against a one-unit reference simulator.",
    stack: ["HTML5", "CSS3", "JavaScript", "Node.js", "Operating Systems"],
    links: [["Live demo", "https://shaddhow.github.io/CPU-Scheduling-Simulator/"], ["Source code", "https://github.com/shaddhow/CPU-Scheduling-Simulator"]]
  }
};
const caseModal = $("case"), caseCopy = $("caseCopy"), caseTitle = $("caseTitle");
const caseKicker = $("caseKicker"), caseLogo = $("caseLogo"), caseImg = $("caseImg");
let caseTrigger = null;
function openCase(key) {
  const c = CASES[key];
  if (!c) return;
  caseTrigger = document.activeElement;
  caseTitle.textContent = c.title;
  caseKicker.textContent = c.kicker;
  caseLogo.src = c.logo; caseLogo.alt = c.title + " logo";
  caseImg.src = c.img; caseImg.alt = c.alt;
  caseCopy.innerHTML =
    `<p class="case-label">The problem</p><p>${c.problem}</p>` +
    `<p class="case-label">What I built</p><p>${c.built}</p>` +
    `<p class="case-label">Result</p><p>${c.result}</p>` +
    `<div class="chips">${c.stack.map(s => `<span>${s}</span>`).join("")}</div>` +
    `<div class="links">${c.links.map(([t, h]) => `<a class="btn sm ghost" href="${h}" target="_blank" rel="noopener">${t}</a>`).join("")}</div>`;
  caseModal.hidden = false;
  document.body.classList.add("modal-open");
  $("caseClose").focus();
}
function closeCase() {
  caseModal.hidden = true;
  document.body.classList.remove("modal-open");
  if (caseTrigger && caseTrigger.focus) caseTrigger.focus();
}
document.querySelectorAll("[data-case]").forEach(b => b.onclick = () => openCase(b.dataset.case));
$("caseClose").onclick = closeCase;
caseModal.onclick = e => { if (e.target === caseModal) closeCase(); };
addEventListener("keydown", e => { if (e.key === "Escape" && !caseModal.hidden) closeCase(); });

// Spotlight Command Palette (⌘K / Ctrl+K)
const cmd = $("cmd"), cmdIn = $("cmdIn"), cmdList = $("cmdList");
const ACTIONS = [
  { label: "View CRConnect (v1.5.0)", hint: "Main App", run: () => { paint(0); location.hash = "#projects"; } },
  { label: "Download CRConnect APK", hint: "Direct download", run: () => window.open("https://github.com/shaddhow/CRConnect-App/releases/latest/download/CrConnect.apk", "_blank") },
  { label: "Preview Caloriq screens", hint: "Flutter App", run: () => { paint(SLIDES.findIndex(s => s[0] === "caloriq")); location.hash = "#projects"; } },
  { label: "Open CPU Scheduling Simulator", hint: "Web App", run: () => window.open("https://shaddhow.github.io/CPU-Scheduling-Simulator/", "_blank") },
  { label: "Copy email address", hint: "mahabubshaddhow@gmail.com", run: () => navigator.clipboard?.writeText("mahabubshaddhow@gmail.com").then(() => showToast("Email copied to clipboard!")) },
  { label: "Jump to About", hint: "Section", run: () => { location.hash = "#about"; } },
  { label: "Jump to Journey", hint: "Section", run: () => { location.hash = "#journey"; } },
  { label: "Jump to Projects", hint: "Section", run: () => { location.hash = "#projects"; } },
  { label: "Jump to Terminal", hint: "Section", run: () => { location.hash = "#terminal"; } },
  { label: "Jump to GitHub", hint: "Section", run: () => { location.hash = "#github"; } },
  { label: "Jump to Contact", hint: "Section", run: () => { location.hash = "#contact"; } },
  { label: "Toggle Light / Dark mode", hint: "Theme", run: () => themeBtn.click() },
  { label: "Cycle accent color", hint: "Theme", run: () => { const keys = Object.keys(THEME_ACCENTS); const cur = localStorage.getItem("accent") || "blue"; applyAccent(keys[(keys.indexOf(cur) + 1) % keys.length]); } },
  { label: "Open GitHub profile", hint: "github.com/shaddhow", run: () => window.open("https://github.com/shaddhow", "_blank") }
];
let sel = 0, filtered = ACTIONS;
function renderCmd() {
  const v = cmdIn.value.trim().toLowerCase();
  filtered = ACTIONS.filter(a => a.label.toLowerCase().includes(v) || a.hint.toLowerCase().includes(v));
  sel = Math.min(sel, Math.max(0, filtered.length - 1));
  cmdList.innerHTML = filtered.map((a, i) =>
    `<li role="option" aria-selected="${i === sel}" data-i="${i}"><span>${a.label}</span><em>${a.hint}</em></li>`
  ).join("") || `<li style="color:var(--mute)">No matching commands</li>`;
  cmdList.querySelectorAll("li[data-i]").forEach(li => {
    li.onclick = () => { filtered[+li.dataset.i].run(); cmd.hidden = true; };
  });
}
function openCmd() { cmd.hidden = false; cmdIn.value = ""; sel = 0; renderCmd(); cmdIn.focus(); }
$("cmdOpen").onclick = openCmd;
cmdIn.oninput = () => { sel = 0; renderCmd(); };
cmd.onclick = e => { if (e.target === cmd) cmd.hidden = true; };
addEventListener("keydown", e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); cmd.hidden ? openCmd() : (cmd.hidden = true); }
  else if (e.key === "Escape") { lb.hidden = true; photoLb.hidden = true; cmd.hidden = true; }
  else if (!lb.hidden && e.key === "ArrowLeft") openLb(lbIdx - 1);
  else if (!lb.hidden && e.key === "ArrowRight") openLb(lbIdx + 1);
  else if (!cmd.hidden && e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % Math.max(1, filtered.length); renderCmd(); }
  else if (!cmd.hidden && e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + filtered.length) % Math.max(1, filtered.length); renderCmd(); }
  else if (!cmd.hidden && e.key === "Enter" && filtered[sel]) { filtered[sel].run(); cmd.hidden = true; }
});
