// The Dubai Mall — interactive deck
(function () {
  // Intro overlay
  window.addEventListener('load', function () {
    setTimeout(function () {
      var ov = document.getElementById('intro-overlay');
      if (ov) ov.classList.add('hide');
    }, 2000);
  });

  // Sparkles
  var sp = document.getElementById('sparkles');
  if (sp) {
    var html = '';
    for (var i = 0; i < 18; i++) {
      var size = 1 + (i % 3);
      html += '<span style="width:' + size + 'px;height:' + size + 'px;left:' + ((i * 53) % 100) + '%;top:' + ((i * 37) % 100) + '%;opacity:.5;animation:sparkle ' + (6 + (i % 5)) + 's ' + ((i % 7) * 0.6) + 's ease-in-out infinite alternate;"></span>';
    }
    sp.innerHTML = html;
  }

  // World marquee
  var nations = ['Emirati','British','Saudi','Indian','American','Chinese','French','Russian','Italian','German','Japanese','Korean','Brazilian','Egyptian','Filipino','Pakistani','Australian','Mexican','Canadian','Nigerian'];
  var mt = document.getElementById('marquee-track');
  if (mt) {
    var arr = nations.concat(nations);
    mt.innerHTML = arr.map(function (n) {
      return '<span>' + n + '<span class="star">✦</span></span>';
    }).join('');
  }

  // Side nav build
  var sections = [
    { id: 'intro', label: 'Overture', index: '01' },
    { id: 'why', label: 'The Property', index: '02' },
    { id: 'retail', label: 'Retail', index: '03' },
    { id: 'luxury', label: 'Luxury', index: '04' },
    { id: 'dining', label: 'Dining', index: '05' },
    { id: 'attractions', label: 'Attractions', index: '06' },
    { id: 'events', label: 'Events Platform', index: '07' },
    { id: 'moments', label: 'Recent Moments', index: '08' },
    { id: 'partner', label: 'Partner With Us', index: '09' }
  ];
  var nav = document.getElementById('side-nav');
  if (nav) {
    nav.innerHTML = '<ul>' + sections.map(function (s) {
      return '<li><button data-target="' + s.id + '"><span class="nav-index">' + s.index + '</span><span class="nav-line"></span><span class="nav-label">' + s.label + '</span></button></li>';
    }).join('') + '</ul>';
    nav.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      var el = document.getElementById(btn.dataset.target);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // Active section + scroll progress
  var scroller = document.getElementById('deck-scroll');
  var fill = document.getElementById('scroll-progress-fill');
  if (scroller) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var btn = nav && nav.querySelector('button[data-target="' + e.target.id + '"]');
          if (btn) {
            nav.querySelectorAll('li').forEach(function (li) { li.classList.remove('active'); });
            btn.parentElement.classList.add('active');
          }
        }
      });
    }, { root: scroller, threshold: 0.55 });
    sections.forEach(function (s) {
      var el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    scroller.addEventListener('scroll', function () {
      var max = scroller.scrollHeight - scroller.clientHeight;
      var p = max > 0 ? scroller.scrollTop / max : 0;
      if (fill) fill.style.width = (p * 100) + '%';
    }, { passive: true });
  }

  // Spotlight cursor
  var spot = document.getElementById('spotlight');
  if (spot && !window.matchMedia('(pointer: coarse)').matches) {
    var raf = 0;
    window.addEventListener('mousemove', function (e) {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        spot.style.background = 'radial-gradient(420px circle at ' + e.clientX + 'px ' + e.clientY + 'px, rgba(212,175,106,0.10), transparent 60%)';
      });
    });
  }

  // CountUp on scroll
  var countObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      if (el.dataset.done) return;
      el.dataset.done = '1';
      var to = parseFloat(el.dataset.count);
      var decimals = parseInt(el.dataset.decimals || '0', 10);
      var prefix = el.dataset.prefix || '';
      var suffix = el.dataset.suffix || '';
      var duration = 1800;
      var start = performance.now();
      function tick(now) {
        var p = Math.min(1, (now - start) / duration);
        var eased = 1 - Math.pow(1 - p, 3);
        var val = to * eased;
        var s = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toLocaleString('en-US');
        el.textContent = prefix + s + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }, { root: scroller, threshold: 0.4 });
  document.querySelectorAll('[data-count]').forEach(function (el) { countObs.observe(el); });

  // ===== Extra features =====

  // Reveal-on-scroll
  var revealTargets = document.querySelectorAll('.stat, .footprint, .dining-item, .venue-row, .media-card, .partner-card, .brand-card');
  revealTargets.forEach(function (el) { el.classList.add('reveal'); });
  var revealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); }
    });
  }, { root: scroller, threshold: 0.15 });
  revealTargets.forEach(function (el) { revealObs.observe(el); });

  // Chapter overlay on section change
  var chapterEl = document.getElementById('chapter-overlay');
  var chapterIdx = chapterEl && chapterEl.querySelector('.chapter-index');
  var chapterName = chapterEl && chapterEl.querySelector('.chapter-name');
  var lastChapter = null;
  var chapterObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var match = sections.find(function (s) { return s.id === e.target.id; });
      if (!match || match.id === lastChapter) return;
      lastChapter = match.id;
      if (chapterEl) {
        chapterIdx.textContent = match.index;
        chapterName.textContent = match.label;
        chapterEl.classList.remove('show');
        void chapterEl.offsetWidth;
        chapterEl.classList.add('show');
      }
    });
  }, { root: scroller, threshold: 0.6 });
  sections.forEach(function (s) { var el = document.getElementById(s.id); if (el) chapterObs.observe(el); });

  // Back-to-top button
  var toTop = document.getElementById('to-top');
  if (toTop && scroller) {
    scroller.addEventListener('scroll', function () {
      if (scroller.scrollTop > 600) toTop.classList.add('show'); else toTop.classList.remove('show');
    }, { passive: true });
    toTop.addEventListener('click', function () { scroller.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  // Audio toggle
  var audio = document.getElementById('ambient-audio');
  var audioBtn = document.getElementById('audio-toggle');
  var audioIcon = document.getElementById('audio-icon');
  if (audio && audioBtn) {
    audio.volume = 0.25;
    audioBtn.addEventListener('click', function () {
      if (audio.paused) {
        audio.play().then(function () {
          audioBtn.classList.add('active');
          audioIcon.textContent = '♫';
        }).catch(function () {});
      } else {
        audio.pause();
        audioBtn.classList.remove('active');
        audioIcon.textContent = '♪';
      }
    });
  }

  // Theme toggle
  var themeBtn = document.getElementById('theme-toggle');
  var themeIcon = document.getElementById('theme-icon');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      document.body.classList.toggle('theme-light');
      themeIcon.textContent = document.body.classList.contains('theme-light') ? '☀' : '☾';
    });
  }

  // Keyboard navigation
  document.addEventListener('keydown', function (e) {
    if (!scroller) return;
    var activeIdx = sections.findIndex(function (s) {
      var el = document.getElementById(s.id);
      if (!el) return false;
      var r = el.getBoundingClientRect();
      return r.top >= -10 && r.top < window.innerHeight * 0.6;
    });
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
      var next = sections[Math.min(sections.length - 1, (activeIdx < 0 ? 0 : activeIdx + 1))];
      var ne = next && document.getElementById(next.id);
      if (ne) { e.preventDefault(); ne.scrollIntoView({ behavior: 'smooth' }); }
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      var prev = sections[Math.max(0, (activeIdx < 0 ? 0 : activeIdx - 1))];
      var pe = prev && document.getElementById(prev.id);
      if (pe) { e.preventDefault(); pe.scrollIntoView({ behavior: 'smooth' }); }
    }
  });

  // Cursor trail
  var trail = document.getElementById('cursor-trail');
  if (trail && !window.matchMedia('(pointer: coarse)').matches) {
    var lastT = 0;
    window.addEventListener('mousemove', function (e) {
      var now = performance.now();
      if (now - lastT < 40) return;
      lastT = now;
      var d = document.createElement('span');
      d.className = 'dot';
      d.style.left = e.clientX + 'px';
      d.style.top = e.clientY + 'px';
      trail.appendChild(d);
      setTimeout(function () { d.remove(); }, 900);
    });
  }

  // Tilt effect on cards
  function attachTilt(sel) {
    document.querySelectorAll(sel).forEach(function (el) {
      el.classList.add('tilt');
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(900px) rotateY(' + (x * 6) + 'deg) rotateX(' + (-y * 6) + 'deg) translateZ(0)';
      });
      el.addEventListener('mouseleave', function () {
        el.style.transform = '';
      });
    });
  }
  attachTilt('.media-card');
  attachTilt('.partner-card');
  attachTilt('.brand-card');

  // Live "on property now" counter
  var liveEl = document.getElementById('live-count');
  if (liveEl) {
    var base = 38420;
    function renderLive() {
      var n = base + Math.floor(Math.random() * 240);
      liveEl.textContent = n.toLocaleString('en-US');
    }
    renderLive();
    setInterval(renderLive, 2400);
  }

  // Confetti / firework FX on CTA click & at intro end
  var fx = document.getElementById('fx-canvas');
  var ctx = fx && fx.getContext('2d');
  function sizeFx() { if (!fx) return; fx.width = innerWidth; fx.height = innerHeight; }
  sizeFx();
  window.addEventListener('resize', sizeFx);
  var particles = [];
  function burst(x, y) {
    if (!ctx) return;
    var colors = ['#d4af6a', '#b89358', '#fff5d6', '#f4ede0'];
    for (var i = 0; i < 60; i++) {
      var a = (Math.PI * 2 * i) / 60 + Math.random() * 0.4;
      var sp = 2 + Math.random() * 5;
      particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, life: 1, color: colors[i % colors.length], size: 2 + Math.random() * 2 });
    }
  }
  function animateFx() {
    if (!ctx) return;
    ctx.clearRect(0, 0, fx.width, fx.height);
    particles = particles.filter(function (p) { return p.life > 0; });
    particles.forEach(function (p) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.life -= 0.015;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(animateFx);
  }
  animateFx();
  document.querySelectorAll('.btn-gold, .partner-cta').forEach(function (b) {
    b.addEventListener('click', function (e) { burst(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2); });
  });
  setTimeout(function () { burst(innerWidth / 2, innerHeight / 2); }, 2200);

  // Parallax on bg images
  if (scroller) {
    scroller.addEventListener('scroll', function () {
      var st = scroller.scrollTop;
      document.querySelectorAll('.deck-section').forEach(function (sec) {
        var img = sec.querySelector('.bg-img');
        if (!img) return;
        var r = sec.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        var off = (r.top * -0.15);
        img.style.transform = 'translate3d(0,' + off + 'px,0) scale(1.1)';
      });
    }, { passive: true });
  }

  // Konami easter egg → multi-burst fireworks
  var seq = []; var code = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  document.addEventListener('keydown', function (e) {
    seq.push(e.key); if (seq.length > code.length) seq.shift();
    if (seq.join(',') === code.join(',')) {
      for (var i = 0; i < 8; i++) {
        (function (i) { setTimeout(function () { burst(Math.random() * innerWidth, Math.random() * innerHeight * 0.7); }, i * 220); })(i);
      }
    }
  });

  // ===== Settings panel: animation intensity =====
  var STORAGE_KEY = 'tdm.animationIntensity';
  var panel = document.getElementById('settings-panel');
  var backdrop = document.getElementById('settings-backdrop');
  var openBtn = document.getElementById('settings-toggle');
  var closeBtn = document.getElementById('settings-close');
  var opts = document.querySelectorAll('.settings-opt');

  function applyIntensity(level) {
    document.body.classList.remove('intensity-low', 'intensity-medium', 'intensity-high');
    document.body.classList.add('intensity-' + level);
    opts.forEach(function (o) {
      var active = o.dataset.intensity === level;
      o.classList.toggle('active', active);
      o.setAttribute('aria-checked', active ? 'true' : 'false');
    });
    try { localStorage.setItem(STORAGE_KEY, level); } catch (e) {}
  }

  var saved = 'high';
  try { saved = localStorage.getItem(STORAGE_KEY) || 'high'; } catch (e) {}
  if (['low','medium','high'].indexOf(saved) === -1) saved = 'high';
  applyIntensity(saved);

  function openPanel() { if (panel) { panel.classList.add('show'); panel.setAttribute('aria-hidden','false'); } if (backdrop) backdrop.classList.add('show'); }
  function closePanel() { if (panel) { panel.classList.remove('show'); panel.setAttribute('aria-hidden','true'); } if (backdrop) backdrop.classList.remove('show'); }
  if (openBtn) openBtn.addEventListener('click', openPanel);
  if (closeBtn) closeBtn.addEventListener('click', closePanel);
  if (backdrop) backdrop.addEventListener('click', closePanel);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });
  opts.forEach(function (o) {
    o.addEventListener('click', function () { applyIntensity(o.dataset.intensity); });
  });
})();