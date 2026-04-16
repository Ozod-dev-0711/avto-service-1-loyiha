/* ════════════════════════════════════════════
   AutoPro Servis v2 — main.js
   Premium interactions & animations
════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', function () {

  // Init Lucide icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  /* ─── 1. Custom Cursor ──────────────────── */
  var cursor         = document.getElementById('cursor');
  var cursorFollower = document.getElementById('cursorFollower');
  var mouseX = 0, mouseY = 0;
  var followerX = 0, followerY = 0;

  document.addEventListener('mousemove', function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (cursor) {
      cursor.style.left = mouseX + 'px';
      cursor.style.top  = mouseY + 'px';
    }
  });

  // Smooth follower
  function animateFollower () {
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;
    if (cursorFollower) {
      cursorFollower.style.left = followerX + 'px';
      cursorFollower.style.top  = followerY + 'px';
    }
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  // Cursor grow on interactive elements
  var interactives = document.querySelectorAll('a, button, input, select, textarea, .service-card, .price-card');
  interactives.forEach(function (el) {
    el.addEventListener('mouseenter', function () {
      if (cursor)         { cursor.style.width = '20px'; cursor.style.height = '20px'; }
      if (cursorFollower) { cursorFollower.style.width = '60px'; cursorFollower.style.height = '60px'; cursorFollower.style.opacity = '0.6'; }
    });
    el.addEventListener('mouseleave', function () {
      if (cursor)         { cursor.style.width = '10px'; cursor.style.height = '10px'; }
      if (cursorFollower) { cursorFollower.style.width = '36px'; cursorFollower.style.height = '36px'; cursorFollower.style.opacity = '1'; }
    });
  });

  /* ─── 2. Particles Canvas ───────────────── */
  var canvas  = document.getElementById('particles');
  var ctx     = canvas ? canvas.getContext('2d') : null;
  var particles = [];

  function resizeCanvas () {
    if (!canvas) return;
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function createParticle () {
    return {
      x:      Math.random() * (canvas ? canvas.width  : 1000),
      y:      Math.random() * (canvas ? canvas.height : 800),
      vx:     (Math.random() - 0.5) * 0.4,
      vy:     (Math.random() - 0.5) * 0.4,
      size:   Math.random() * 1.5 + 0.5,
      opacity: Math.random() * 0.5 + 0.1,
      color:  Math.random() > 0.7 ? '#e63329' : '#ffffff'
    };
  }

  if (ctx) {
    for (var i = 0; i < 80; i++) {
      particles.push(createParticle());
    }

    function drawParticles () {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach(function (p) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width)  p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.fill();
      });

      // Draw connections
      ctx.globalAlpha = 1;
      for (var a = 0; a < particles.length; a++) {
        for (var b = a + 1; b < particles.length; b++) {
          var dx   = particles[a].x - particles[b].x;
          var dy   = particles[a].y - particles[b].y;
          var dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 110) {
            ctx.beginPath();
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(particles[b].x, particles[b].y);
            ctx.strokeStyle = 'rgba(230,51,41,' + (0.06 * (1 - dist / 110)) + ')';
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(drawParticles);
    }
    drawParticles();
  }

  /* ─── 3. Theme Toggle ───────────────────── */
  var html       = document.documentElement;
  var themeToggle = document.getElementById('themeToggle');
  var saved      = localStorage.getItem('autopro-v2-theme');
  if (saved) html.setAttribute('data-theme', saved);

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = html.getAttribute('data-theme');
      var next    = current === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      localStorage.setItem('autopro-v2-theme', next);
    });
  }

  /* ─── 4. Scroll Reveal ──────────────────── */
  var revealEls = document.querySelectorAll('.reveal');

  var revealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  revealEls.forEach(function (el) { revealObs.observe(el); });

  /* ─── 5. Nav: Active link + scroll effect ─ */
  var navbar  = document.getElementById('navbar');
  var navLinks = document.querySelectorAll('.nav-link');
  var sections = ['services', 'about', 'pricing', 'contact'];

  window.addEventListener('scroll', function () {
    var y = window.scrollY;

    // Scrolled class
    if (navbar) {
      navbar.classList.toggle('scrolled', y > 50);
    }

    // Active section
    var scrollY = y + 100;
    sections.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      if (scrollY >= el.offsetTop && scrollY < el.offsetTop + el.offsetHeight) {
        navLinks.forEach(function (link) {
          link.classList.toggle('active', link.getAttribute('href') === '#' + id);
        });
      }
    });
  });

  /* ─── 6. Smooth scroll ──────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      window.scrollTo({ top: target.offsetTop - 68, behavior: 'smooth' });
    });
  });

  /* ─── 7. Contact Form ───────────────────── */
  var form    = document.getElementById('contactForm');
  var formOk  = document.getElementById('formOk');

  window.handleForm = function (e) {
    e.preventDefault();
    var name  = form.querySelector('[name="name"]').value.trim();
    var phone = form.querySelector('[name="phone"]').value.trim();

    if (!name || !phone) {
      alert('Ism va telefon majburiy maydonlar!');
      return false;
    }

    form.reset();
    if (formOk) {
      formOk.style.display = 'flex';
      setTimeout(function () { formOk.style.display = 'none'; }, 7000);
    }
    return false;
  };

  /* ─── 8. Number counter animation ──────── */
  function animateCounter (el, target, duration) {
    var start     = 0;
    var startTime = null;
    var suffix    = el.dataset.suffix || '';

    function step (timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased    = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var counterObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var el     = entry.target;
        var target = parseInt(el.dataset.target, 10);
        if (!isNaN(target)) animateCounter(el, target, 1800);
        counterObs.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-target]').forEach(function (el) {
    counterObs.observe(el);
  });

  /* ─── 9. Service card tilt ──────────────── */
  document.querySelectorAll('.service-card').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var rect  = card.getBoundingClientRect();
      var x     = e.clientX - rect.left - rect.width  / 2;
      var y     = e.clientY - rect.top  - rect.height / 2;
      var rotX  = (-y / rect.height * 6).toFixed(2);
      var rotY  = ( x / rect.width  * 6).toFixed(2);
      card.style.transform = 'translateY(-6px) rotateX(' + rotX + 'deg) rotateY(' + rotY + 'deg)';
    });

    card.addEventListener('mouseleave', function () {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s ease';
      setTimeout(function () { card.style.transition = ''; }, 500);
    });
  });

});
