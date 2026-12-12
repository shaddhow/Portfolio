/* Sky portfolio - interactions, parallax and the travelling character. */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- clouds + travelling character ---------- */
  var clouds = Array.prototype.slice.call(document.querySelectorAll('.cloud'));
  var speeds = [0.05, 0.1, 0.07, 0.12];
  var flyer = document.querySelector('.flyer');
  var hero = document.querySelector('.hero');
  var footer = document.querySelector('.footer');
  var ticking = false;

  function onFrame() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;

    if (!reduced) {
      clouds.forEach(function (c, i) {
        c.style.transform = 'translate3d(0,' + (y * speeds[i % speeds.length]).toFixed(1) + 'px,0)';
      });
    }

    if (!flyer || !hero || !footer) return;
    var narrow = window.innerWidth < 1400;
    if (reduced || narrow) { flyer.style.opacity = '0'; return; }
    var start = hero.offsetTop + hero.offsetHeight * 0.5;
    var end = footer.offsetTop - window.innerHeight * 0.35;
    var p = (y - start) / Math.max(1, end - start);
    if (p <= 0 || p >= 1) { flyer.style.opacity = '0'; return; }
    var max = window.innerHeight - flyer.offsetHeight;
    var rot = Math.sin(p * Math.PI * 5) * 9;
    flyer.style.opacity = '1';
    flyer.style.transform = 'translate3d(0,' + (p * max).toFixed(1) + 'px,0) rotate(' + rot.toFixed(1) + 'deg)';
  }

  function requestFrame() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onFrame);
    }
  }

  window.addEventListener('scroll', requestFrame, { passive: true });
  window.addEventListener('resize', requestFrame);
  onFrame();

  /* ---------- reveal on scroll ---------- */
  var targets = document.querySelectorAll(
    '.about h2, .about .lead, .about .sub, .gh-strip, .work-head h2, .work-head p, .polaroid, .node-card, .work .more, .terminal, .foot-mail, .foot-links'
  );

  if ('IntersectionObserver' in window && !reduced) {
    var counts = {};
    Array.prototype.forEach.call(targets, function (el) {
      var key = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      counts[key] = (counts[key] || 0) + 1;
      el.classList.add('reveal');
      el.style.transitionDelay = Math.min(0.3, (counts[key] - 1) * 0.07) + 's';
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    Array.prototype.forEach.call(targets, function (el) { io.observe(el); });
  }

  /* ---------- GitHub stats ---------- */
  function ghStats() {
    fetch('https://api.github.com/users/shaddhow')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (u) {
        if (!u) return;
        var repos = document.getElementById('gh-repos');
        var fol = document.getElementById('gh-followers');
        if (repos) repos.textContent = u.public_repos;
        if (fol) fol.textContent = u.followers;
        return fetch('https://api.github.com/users/shaddhow/repos?per_page=100')
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (list) {
            if (!list) return;
            var stars = list.reduce(function (a, r) { return a + (r.stargazers_count || 0); }, 0);
            var st = document.getElementById('gh-stars');
            if (st) st.textContent = stars;
          });
      })
      .catch(function () { /* keep the dashes */ });
  }
  ghStats();

  /* ---------- terminal ---------- */
  var out = document.getElementById('termOut');
  var form = document.getElementById('termForm');
  var input = document.getElementById('termCmd');
  if (!out || !form || !input) return;

  function line(text, cls) {
    var p = document.createElement('p');
    if (cls) p.className = cls;
    p.textContent = text;
    out.appendChild(p);
    out.scrollTop = out.scrollHeight;
  }

  var commands = {
    help: function () {
      line('Available commands:');
      line('  bio      - who I am', 'tm-mute');
      line('  skills   - what I build with', 'tm-mute');
      line('  apps     - my projects', 'tm-mute');
      line('  vibe     - a random thought', 'tm-mute');
      line('  contact  - how to reach me', 'tm-mute');
      line('  clear    - clear the screen', 'tm-mute');
    },
    bio: function () {
      line('Mahabub-A-Khoda Shaddha (সাধ্য)', 'tm-key');
      line('Mobile app developer - Flutter & Kotlin. CSE student at BUBT, Dhaka.', 'tm-ok');
    },
    skills: function () {
      line('mobile   : Flutter, Dart, Kotlin, Java, Android SDK', 'tm-key');
      line('web      : HTML, CSS, JavaScript, Node.js', 'tm-key');
      line('tools    : Firebase, Git, Figma, After Effects', 'tm-key');
    },
    apps: function () {
      line('CRConnect  - BUBT campus app (Kotlin, Firebase)', 'tm-ok');
      line('Caloriq    - calorie tracker (Flutter, Material 3)', 'tm-ok');
      line('SpendSnap  - AI expense tracker (Kotlin, Gemini)', 'tm-ok');
      line('CPU Sim    - scheduling visualizer (web)', 'tm-ok');
      line('OMNI_CALC  - scientific calculator (Flutter)', 'tm-ok');
      line('EduTrack   - student records desktop app (Python)', 'tm-ok');
    },
    vibe: function () {
      var vibes = [
        'Ship small, ship often, then polish what people actually use.',
        'A Gantt chart is worth a thousand waiting-time calculations.',
        'Vibe coding is just fast iteration with taste.',
        'Offline-first is a feature, not an afterthought.'
      ];
      line(vibes[Math.floor(Math.random() * vibes.length)], 'tm-warn');
    },
    contact: function () {
      line('email   : mahabubshaddhow@gmail.com', 'tm-key');
      line('github  : github.com/shaddhow', 'tm-key');
      line('linkedin: linkedin.com/in/mahabubshaddhow', 'tm-key');
    },
    clear: function () { out.innerHTML = ''; }
  };

  function run(raw) {
    var cmd = String(raw || '').trim().toLowerCase();
    if (!cmd) return;
    line('$ ' + cmd, 'tm-mute');
    if (commands[cmd]) commands[cmd]();
    else line("command not found: " + cmd + "  (try 'help')", 'tm-warn');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    run(input.value);
    input.value = '';
  });

  Array.prototype.forEach.call(document.querySelectorAll('.term-actions button'), function (b) {
    b.addEventListener('click', function () {
      run(b.getAttribute('data-cmd'));
      input.focus();
    });
  });
})();
