<script>
lucide.createIcons();

/* ============================================================
   LENIS SMOOTH SCROLL + SCROLLTRIGGER INTEGRATION
   ============================================================ */
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
  smoothTouch: false
});
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => { lenis.raf(time * 1000); });
gsap.ticker.lagSmoothing(0);
gsap.registerPlugin(ScrollTrigger);

/* ============================================================
   SCROLL PROGRESS BAR
   ============================================================ */
const progressBar = document.getElementById('scrollProgress');
ScrollTrigger.create({
  start: 0,
  end: 'max',
  onUpdate: (self) => {
    progressBar.style.width = (self.progress * 100) + '%';
  }
});

/* ============================================================
   HERO ENTRANCE TIMELINE
   ============================================================ */
const heroTL = gsap.timeline({ defaults: { ease: 'power3.out' } });
heroTL
  .from('.hero-eyebrow', { y: 30, opacity: 0, duration: 0.8 })
  .from('.hero-title .kinetic-line > span', {
    y: '110%', opacity: 0, duration: 1.0, stagger: 0.1
  }, '-=0.4')
  .from('.hero-desc', { y: 30, opacity: 0, duration: 0.8 }, '-=0.5')
  .from('.hero-cta-row .btn', { y: 30, opacity: 0, duration: 0.7, stagger: 0.12 }, '-=0.4')
  .from('.hero-meta-strip .item', { y: 20, opacity: 0, duration: 0.6, stagger: 0.1 }, '-=0.4')
  .from('.scroll-indicator', { y: 20, opacity: 0, duration: 0.8 }, '-=0.2');

/* ============================================================
   PARALLAX ON HERO BG
   ============================================================ */
gsap.to('.hero .panel-bg img', {
  y: '15%',
  scrollTrigger: {
    trigger: '.hero',
    start: 'top top',
    end: 'bottom top',
    scrub: 1
  }
});

/* ============================================================
   MANIFESTO — PINNED SCRUB TEXT SEQUENCE
   ============================================================ */
const manifestoLines = gsap.utils.toArray('#manifestoText .manifesto-line');
gsap.set(manifestoLines, { y: 80, opacity: 0 });

ScrollTrigger.create({
  trigger: '#manifesto',
  start: 'top top',
  end: '+=180%',
  pin: true,
  scrub: 1,
  onUpdate: (self) => {
    const total = manifestoLines.length;
    manifestoLines.forEach((line, i) => {
      const segStart = i / total;
      const segEnd = (i + 1) / total;
      const local = gsap.utils.clamp(0, 1, (self.progress - segStart * 0.7) / (segEnd - segStart + 0.3));
      gsap.set(line, {
        y: (1 - local) * 80,
        opacity: local
      });
    });
  }
});

/* Parallax for manifesto bg */
gsap.to('#manifesto .panel-bg img', {
  y: '20%',
  scrollTrigger: {
    trigger: '#manifesto',
    start: 'top top',
    end: 'bottom top',
    scrub: 1
  }
});

/* ============================================================
   UNIVERSE PANELS — BG PARALLAX + CONTENT REVEAL
   ============================================================ */
gsap.utils.toArray('.universe-panel').forEach((panel) => {
  const bg = panel.querySelector('.universe-bg img');
  gsap.to(bg, {
    y: '15%',
    ease: 'none',
    scrollTrigger: {
      trigger: panel,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true
    }
  });

  const left = panel.querySelector('.universe-left');
  const right = panel.querySelector('.universe-right');
  gsap.from(left.children, {
    scrollTrigger: { trigger: panel, start: 'top 70%' },
    y: 50, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out'
  });
  gsap.from(right.children, {
    scrollTrigger: { trigger: panel, start: 'top 70%' },
    x: 60, opacity: 0, duration: 1, stagger: 0.12, ease: 'power3.out', delay: 0.2
  });
});

/* ============================================================
   TOJI SPOTLIGHT — BG PARALLAX + STAT BARS + PINNED REVEAL
   ============================================================ */
gsap.to('.spotlight-bg img', {
  y: '15%',
  scrollTrigger: {
    trigger: '.spotlight',
    start: 'top bottom',
    end: 'bottom top',
    scrub: true
  }
});

gsap.from('.spotlight-left > *', {
  scrollTrigger: { trigger: '.spotlight', start: 'top 60%' },
  y: 60, opacity: 0, duration: 1.1, stagger: 0.12, ease: 'power3.out'
});

gsap.from('.spotlight-right .spotlight-stat-card', {
  scrollTrigger: { trigger: '.spotlight', start: 'top 60%' },
  x: 60, opacity: 0, duration: 1, stagger: 0.12, ease: 'power3.out', delay: 0.3
});

/* Stat bars fill */
gsap.utils.toArray('.spotlight-stat-card').forEach((card) => {
  ScrollTrigger.create({
    trigger: card,
    start: 'top 85%',
    onEnter: () => card.classList.add('in-view')
  });
});

/* ============================================================
   RANKING — ROW REVEAL + BAR FILL
   ============================================================ */
gsap.utils.toArray('.rank-row').forEach((row) => {
  ScrollTrigger.create({
    trigger: row,
    start: 'top 88%',
    onEnter: () => row.classList.add('in-view')
  });
  gsap.from(row, {
    scrollTrigger: { trigger: row, start: 'top 90%' },
    x: -40, opacity: 0, duration: 0.9, ease: 'power3.out'
  });
});

/* Ranking head reveal */
gsap.from('.ranking-head > *', {
  scrollTrigger: { trigger: '.ranking-head', start: 'top 80%' },
  y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out'
});

/* ============================================================
   CTA PANEL — BG PARALLAX + CONTENT REVEAL
   ============================================================ */
gsap.to('.cta-bg img', {
  y: '15%',
  scrollTrigger: {
    trigger: '.cta-panel',
    start: 'top bottom',
    end: 'bottom top',
    scrub: true
  }
});

gsap.from('.cta-content > *', {
  scrollTrigger: { trigger: '.cta-panel', start: 'top 65%' },
  y: 50, opacity: 0, duration: 1.1, stagger: 0.12, ease: 'power3.out'
});

/* ============================================================
   FOOTER REVEAL
   ============================================================ */
gsap.from('.footer-grid > *', {
  scrollTrigger: { trigger: '.footer', start: 'top 85%' },
  y: 40, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out'
});

/* ============================================================
   EMBER PARTICLE CANVAS (hero only)
   ============================================================ */
(function emberSystem() {
  const canvas = document.getElementById('ember-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, embers = [], raf;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    W = canvas.width = rect.width * window.devicePixelRatio;
    H = canvas.height = rect.height * window.devicePixelRatio;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
  }
  resize();
  window.addEventListener('resize', resize);

  class Ember {
    constructor() { this.reset(true); }
    reset(initial) {
      this.x = Math.random() * W;
      this.y = initial ? Math.random() * H : H + Math.random() * 80;
      this.size = Math.max(0.4, Math.random() * 2.4) * window.devicePixelRatio;
      this.speedY = (Math.random() * 1.1 + 0.3) * window.devicePixelRatio;
      this.speedX = (Math.random() - 0.5) * 0.5 * window.devicePixelRatio;
      this.opacity = Math.random() * 0.55 + 0.15;
      this.life = Math.random() * 280 + 120;
      this.age = 0;
      const palette = Math.random();
      if (palette < 0.55) this.color = '255, 60, 80';
      else if (palette < 0.85) this.color = '255, 140, 60';
      else this.color = '120, 200, 255';
    }
    update() {
      this.y -= this.speedY;
      this.x += this.speedX + Math.sin(this.age * 0.04) * 0.3;
      this.age++;
      if (this.age > this.life || this.y < -20) this.reset(false);
    }
    draw() {
      const fade = 1 - (this.age / this.life);
      const a = this.opacity * fade;
      const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 4);
      grad.addColorStop(0, `rgba(${this.color}, ${a})`);
      grad.addColorStop(0.4, `rgba(${this.color}, ${a * 0.4})`);
      grad.addColorStop(1, `rgba(${this.color}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 255, 255, ${a * 0.9})`;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const count = window.innerWidth < 768 ? 40 : 80;
  for (let i = 0; i < count; i++) embers.push(new Ember());

  function loop() {
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    embers.forEach(e => { e.update(); e.draw(); });
    raf = requestAnimationFrame(loop);
  }
  loop();

  /* Pause when hero out of view */
  const heroEl = document.querySelector('.hero');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        if (!raf) loop();
      } else {
        cancelAnimationFrame(raf);
        raf = null;
      }
    });
  });
  io.observe(heroEl);
})();

/* ============================================================
   MAGNETIC BUTTONS
   ============================================================ */
gsap.utils.toArray('.magnetic').forEach((btn) => {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  btn.addEventListener('mousemove', (e) => {
    const r = btn.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2;
    const y = e.clientY - r.top - r.height / 2;
    gsap.to(btn, { x: x * 0.3, y: y * 0.4, duration: 0.5, ease: 'power3.out' });
  });
  btn.addEventListener('mouseleave', () => {
    gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
  });
});

/* ============================================================
   NAVBAR SCROLL STATE + SIDE NAV ACTIVE STATE
   ============================================================ */
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
});

const sideDots = document.querySelectorAll('.side-nav a');
const sections = ['hero', 'manifesto', 'jjk', 'demonslayer', 'mha', 'toji', 'ranking', 'cta'];
sections.forEach((id, i) => {
  ScrollTrigger.create({
    trigger: '#' + id,
    start: 'top 50%',
    end: 'bottom 50%',
    onToggle: (self) => {
      if (self.isActive) {
        sideDots.forEach(d => d.classList.remove('active'));
        if (sideDots[i]) sideDots[i].classList.add('active');
      }
    }
  });
});

/* ============================================================
   MOBILE MENU
   ============================================================ */
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');
const mobileOverlay = document.getElementById('mobileOverlay');
function closeMobile() {
  mobileMenu.classList.remove('open');
  mobileOverlay.classList.remove('open');
}
navToggle.addEventListener('click', () => {
  mobileMenu.classList.add('open');
  mobileOverlay.classList.add('open');
});
mobileOverlay.addEventListener('click', closeMobile);
mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMobile));

/* ============================================================
   SMOOTH ANCHOR NAV (via Lenis)
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (href.length < 2) return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      lenis.scrollTo(target, { offset: -60, duration: 1.4 });
    }
  });
});

/* Refresh ScrollTrigger after fonts load */
document.fonts && document.fonts.ready.then(() => ScrollTrigger.refr