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

const ACCENTS = { caloriq: "#C7F36B", cr: "#2E8BFF", spendsnap: "#A3E635" };
const SLIDES = [
  ["cr", "assets/edu-routine.webp", "CRConnect: weekly class routine"],
  ["cr", "assets/edu-reschedule.webp", "CRConnect: move or reschedule a class"],
  ["cr", "assets/edu-academics.webp", "CRConnect: academics, courses and CGPA"],
  ["cr", "assets/edu-profile.webp", "CRConnect: student profile"],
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

// Pointer glow + scroll progress
addEventListener("pointermove", e => {
  document.documentElement.style.setProperty("--mx", e.clientX + "px");
  document.documentElement.style.setProperty("--my", e.clientY + "px");
});
addEventListener("scroll", () => {
  const d = document.documentElement;
  $("prog").style.width = (d.scrollTop / (d.scrollHeight - innerHeight) * 100) + "%";
}, { passive: true });

// Scroll reveal
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) {
    e.target.classList.add("in");
    io.unobserve(e.target);
  }
}), { threshold: .12 });
document.querySelectorAll(".rv").forEach(el => io.observe(el));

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
  apps: "Released: CRConnect v1.3.1 (BUBT Voting & Routine) | Web: CPU Scheduling Simulator | Building: Caloriq, OMNI_CALC, EduTrack, ExpenseTracker.",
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

// Subtle 3D tilt on desktop cards
if (!rm && matchMedia("(hover:hover)").matches) {
  document.querySelectorAll("article.wip, .bento .card").forEach(card => {
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });
}

// Spotlight Command Palette (⌘K / Ctrl+K)
const cmd = $("cmd"), cmdIn = $("cmdIn"), cmdList = $("cmdList");
const ACTIONS = [
  { label: "View CRConnect (v1.3.1)", hint: "Main App", run: () => { paint(0); location.hash = "#projects"; } },
  { label: "Download CRConnect APK", hint: "GitHub Release", run: () => window.open("https://github.com/shaddhow/CRConnect-App/releases/latest", "_blank") },
  { label: "Preview Caloriq screens", hint: "Flutter App", run: () => { paint(SLIDES.findIndex(s => s[0] === "caloriq")); location.hash = "#projects"; } },
  { label: "Open CPU Scheduling Simulator", hint: "Web App", run: () => window.open("https://shaddhow.github.io/CPU-Scheduling-Simulator/", "_blank") },
  { label: "Copy email address", hint: "mahabubshaddhow@gmail.com", run: () => navigator.clipboard?.writeText("mahabubshaddhow@gmail.com").then(() => showToast("Email copied to clipboard!")) },
  { label: "Jump to About", hint: "Section", run: () => { location.hash = "#about"; } },
  { label: "Jump to Projects", hint: "Section", run: () => { location.hash = "#projects"; } },
  { label: "Jump to Terminal", hint: "Section", run: () => { location.hash = "#terminal"; } },
  { label: "Jump to GitHub", hint: "Section", run: () => { location.hash = "#github"; } },
  { label: "Jump to Contact", hint: "Section", run: () => { location.hash = "#contact"; } },
  { label: "Toggle Light / Dark mode", hint: "Theme", run: () => themeBtn.click() },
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
