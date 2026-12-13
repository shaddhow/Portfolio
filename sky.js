/* Sky portfolio - parallax clouds, scroll choreography and the winding timeline. */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- elements ---------- */
  var clouds = Array.prototype.slice.call(document.querySelectorAll('.cloud'));
  var speeds = [0.02, 0.04, 0.03, 0.05, 0.025];
  var flyer = document.querySelector('.flyer');
  var hero = document.querySelector('.hero');
  var footer = document.querySelector('.footer');
  var ground = document.querySelector('.ground');
  var timeline = document.querySelector('.timeline');
  var tlPath = timeline ? timeline.querySelector('.tl-svg path') : null;

  var ticking = false;
  var vh = window.innerHeight;
  var vw = window.innerWidth;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  /* ---------- timeline path ---------- */
  function buildTimelinePath() {
    if (!timeline || !tlPath) return;
    var W = timeline.clientWidth;
    var H = timeline.clientHeight;
    var svg = tlPath.ownerSVGElement;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var nodes = Array.prototype.slice.call(timeline.querySelectorAll('.node'));
    if (!nodes.length) return;
    var cx = W / 2;
    var ys = nodes.map(function (n) { return n.offsetTop + 33; });
    var d = 'M ' + cx + ' ' + ys[0];
    for (var i = 1; i < ys.length; i++) {
      var y0 = ys[i - 1];
      var y1 = ys[i];
      var amp = W * 0.2 * (i % 2 ? 1 : -1);
      d += ' C ' + (cx + amp) + ' ' + (y0 + (y1 - y0) * 0.33) +
           ', ' + (cx - amp) + ' ' + (y1 - (y1 - y0) * 0.33) +
           ', ' + cx + ' ' + y1;
    }
    tlPath.setAttribute('d', d);
  }

  /* ---------- one scroll frame ---------- */
  function onFrame() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;

    /* clouds drift all the way from hero to the end of experience */
    if (!reduced) {
      clouds.forEach(function (c, i) {
        c.style.transform = 'translate3d(0,' + (y * speeds[i % speeds.length]).toFixed(1) + 'px,0)';
      });
    }

    /* hero: leave the empty chair behind after 2% */
    if (hero) document.body.classList.toggle('scrolled', y > hero.offsetHeight * 0.02);

    /* timeline dashed path marches as you scroll */
    if (timeline && tlPath) {
      var tr = timeline.getBoundingClientRect();
      var tp = clamp((vh - tr.top) / (vh + tr.height), 0, 1);
      tlPath.style.strokeDashoffset = String((-tp * 240).toFixed(1));
    }

    /* travelling character */
    if (!flyer || !hero || !footer || !ground) return;
    if (reduced || vw < 1400) { flyer.style.opacity = '0'; return; }

    var fh = flyer.offsetHeight || vh * 0.34;
    var fw = fh * 0.54;
    var bar = ground.getBoundingClientRect();
    var maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    var start = hero.offsetHeight * 0.02;
    var p = clamp((y - start) / Math.max(1, maxScroll - start), 0, 1);

    if (p <= 0.02) { flyer.style.opacity = '0'; flyer.classList.remove('landing'); return; }

    /* free-flight path */
    var freeY = p * (vh - fh);
    var freeX;
    if (p < 0.2) {
      freeX = 0;
    } else if (p < 0.4) {
      freeX = smooth((p - 0.2) / 0.2) * vw * 0.12;                    /* drift right through About */
    } else if (p < 0.62) {
      freeX = vw * 0.12 + Math.sin((p - 0.4) / 0.22 * Math.PI) * vw * 0.05;  /* weave through Work */
    } else if (p < 0.92) {
      freeX = Math.sin((p - 0.62) / 0.3 * Math.PI * 2) * vw * 0.08;    /* follow the winding path */
    } else {
      freeX = 0;
    }
    var tilt = -10 + 18 * p + Math.sin(p * Math.PI * 4) * 3;

    /* landing on the glowing ground bar */
    var k = smooth((p - 0.86) / 0.14);
    var targetX = bar.left + bar.width / 2 - fw / 2;
    var targetY = bar.top - fh + 4;
    var x = lerp(freeX, targetX, k);
    var yy = lerp(freeY, targetY, k);
    var rot = lerp(tilt, 0, k);

    flyer.style.opacity = '1';
    flyer.classList.toggle('landing', k > 0.5);
    flyer.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + yy.toFixed(1) + 'px,0) rotate(' + rot.toFixed(1) + 'deg)';
  }

  function requestFrame() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onFrame);
    }
  }

  window.addEventListener('scroll', requestFrame, { passive: true });
  window.addEventListener('resize', function () {
    vh = window.innerHeight;
    vw = window.innerWidth;
    buildTimelinePath();
    requestFrame();
  });
  window.addEventListener('load', function () {
    buildTimelinePath();
    requestFrame();
  });
  buildTimelinePath();
  onFrame();

  /* ---------- reveal on scroll ---------- */
  var targets = document.querySelectorAll(
    '.about h2, .about .lead, .work-head h2, .work-head p, .polaroid, .node-card, .foot-mail, .foot-bottom'
  );

  if ('IntersectionObserver' in window && !reduced) {
    Array.prototype.forEach.call(targets, function (el) {
      el.classList.add('reveal');
      var siblings = el.parentElement ? Array.prototype.slice.call(el.parentElement.children).indexOf(el) : 0;
      el.style.transitionDelay = Math.min(0.28, siblings * 0.06) + 's';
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
})();
