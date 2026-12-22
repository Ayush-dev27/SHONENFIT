'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  Menu,
  ArrowRight,
  Play,
  BookOpen,
  Instagram,
  Youtube,
  Twitch,
  Github,
} from 'lucide-react';

/* ============================================================
   DATA
   ============================================================ */

type Part = { t: string; a?: boolean; s?: boolean };

/* Pages 01-04 (hero, manifesto, JJK, Demon Slayer): each bg image plays a
   ONE-TIME gesture — it shifts LEFT and rotates slightly counter-clockwise,
   then regains its original position (yoyo: forward and back exactly once).
   Hero plays it shortly after load on a .tilt-rot wrapper (CSS kenBurns owns
   the img transform); the others play it once as the panel enters the
   viewport, directly on the img, layered under the existing scroll parallax.
   Page 05 (MHA) and everything after stay untouched. */
const BG_SHIFT = { xPercent: -4, rotation: -5, scale: 1.08 };
const TILTED_UNIVERSES = ['jjk', 'demonslayer'];

const NAV_LINKS = [
  { href: '#jjk', label: 'Universes' },
  { href: '#toji', label: 'Training Arcs' },
  { href: '#ranking', label: 'Rank System' },
  { href: '/training', label: 'Roster', external: true },
  { href: '/chat', label: 'Chat', external: true },
];

const SIDE_SECTIONS = [
  { id: 'hero', label: 'Awakening' },
  { id: 'manifesto', label: 'Manifesto' },
  { id: 'jjk', label: 'Jujutsu Kaisen' },
  { id: 'demonslayer', label: 'Demon Slayer' },
  { id: 'mha', label: 'My Hero Academia' },
  { id: 'toji', label: 'Toji Fushiguro' },
  { id: 'ranking', label: 'Rank System' },
  { id: 'cta', label: 'Begin Arc' },
];

const MANIFESTO_LINES: Part[][] = [
  [{ t: "We don't sell " }, { t: 'workouts.', a: true }],
  [{ t: 'We rebuild ' }, { t: 'warriors.', a: true }],
  [{ t: 'Each universe', s: true }, { t: ' is a 12-week arc.' }],
  [{ t: 'Each arc is built from ' }, { t: 'canonical feats.', a: true }],
  [{ t: 'Train. Rank up. ' }, { t: 'Become.', a: true }],
];

type Stat = { label: string; parts: Part[] };
type Card = { label: string; value: Part[]; desc: string };
type Universe = {
  id: string;
  tint: string;
  bg: string;
  alt: string;
  num: string;
  title: [Part, Part];
  tagline: string;
  desc: string;
  stats: Stat[];
  cards: Card[];
};

const UNIVERSES: Universe[] = [
  {
    id: 'jjk',
    tint: 'radial-gradient(ellipse at 70% 30%, rgba(255, 42, 81, 0.35) 0%, transparent 60%)',
    bg: '/images/sukuna.jpg',
    alt: 'Sukuna',
    num: '03',
    title: [{ t: 'Jujutsu' }, { t: 'Kaisen', a: true }],
    tagline: 'Cursed Vessel Protocol',
    desc: 'Build Sukuna-tier explosive density and a reinforced core through high-volume hypertrophy chains, isometric cursed-grip holds, and Domain Expansion conditioning circuits. 12-week canonical arc.',
    stats: [
      { label: 'Focus', parts: [{ t: 'Hyper' }, { t: 'trophy', a: true }] },
      { label: 'Intensity', parts: [{ t: 'S', a: true }, { t: '+' }] },
      { label: 'Duration', parts: [{ t: '12' }, { t: 'w', a: true }] },
    ],
    cards: [
      {
        label: '// Featured Warrior',
        value: [{ t: 'Ryomen ' }, { t: 'Sukuna', a: true }],
        desc: 'Explosive multi-limb power, hypertrophied chassis, overwhelming intent.',
      },
      {
        label: '// Primary Drill',
        value: [{ t: 'Cursed ' }, { t: 'Grip', a: true }, { t: ' Holds' }],
        desc: 'Isometric compound holds — 4x weekly progression over 12 weeks.',
      },
      {
        label: '// Unlock Condition',
        value: [{ t: 'Grade ' }, { t: '3', a: true }, { t: ' Sorcerer' }],
        desc: 'Complete the Foundation Arc and pass the Cursed Vessel entry trial.',
      },
    ],
  },
  {
    id: 'demonslayer',
    tint: 'radial-gradient(ellipse at 30% 70%, rgba(255, 122, 60, 0.32) 0%, transparent 60%)',
    bg: '/images/luffy.jpg',
    alt: 'Demon Slayer',
    num: '04',
    title: [{ t: 'Demon' }, { t: 'Slayer', a: true }],
    tagline: 'Breath Forge Protocol',
    desc: "Master breath-driven conditioning, footwork agility, and katana-grade rotational power. A total-body endurance arc modeled on Tanjiro's Water-Breathing respiratory discipline. 10-week canonical arc.",
    stats: [
      { label: 'Focus', parts: [{ t: 'Endur' }, { t: 'ance', a: true }] },
      { label: 'Intensity', parts: [{ t: 'A', a: true }, { t: '+' }] },
      { label: 'Duration', parts: [{ t: '10' }, { t: 'w', a: true }] },
    ],
    cards: [
      {
        label: '// Featured Warrior',
        value: [{ t: 'Tanjiro ' }, { t: 'K.', a: true }],
        desc: 'Total-body endurance, breath-driven conditioning, rotational torque.',
      },
      {
        label: '// Primary Drill',
        value: [{ t: 'Breath ' }, { t: 'Cycle', a: true }, { t: ' Sets' }],
        desc: 'Respiratory-coupled compound chains — 5x weekly with progressive load.',
      },
      {
        label: '// Unlock Condition',
        value: [{ t: 'Grade ' }, { t: '3', a: true }, { t: ' Sorcerer' }],
        desc: 'Pass the Breath Forge entry trial after Foundation Arc completion.',
      },
    ],
  },
  {
    id: 'mha',
    tint: 'radial-gradient(ellipse at 70% 30%, rgba(54, 235, 255, 0.28) 0%, transparent 60%)',
    bg: '/images/goku.jpg',
    alt: 'Goku Ultra Instinct',
    num: '05',
    title: [{ t: 'My Hero' }, { t: 'Academia', a: true }],
    tagline: 'Quirk Forge Protocol',
    desc: 'Train as One For All successors — explosive fast-twitch power, density accumulation, and full-force compensation mechanics. Pure shonen progression arc, scaled to your quirk factor. 14-week canonical arc.',
    stats: [
      { label: 'Focus', parts: [{ t: 'Power' }] },
      { label: 'Intensity', parts: [{ t: 'S', a: true }] },
      { label: 'Duration', parts: [{ t: '14' }, { t: 'w', a: true }] },
    ],
    cards: [
      {
        label: '// Featured Warrior',
        value: [{ t: 'Izuku ' }, { t: 'Midoriya', a: true }],
        desc: 'Explosive fast-twitch power, compensation mechanics, chassis reinforcement.',
      },
      {
        label: '// Primary Drill',
        value: [{ t: 'Quirk ' }, { t: 'Forge', a: true }, { t: ' Sets' }],
        desc: 'Maximal-intent compound chains with progressive overload — 4x weekly.',
      },
      {
        label: '// Unlock Condition',
        value: [{ t: 'Grade ' }, { t: '2', a: true }, { t: ' Sorcerer' }],
        desc: 'Reach First-Grade field rank and complete the compensation trial.',
      },
    ],
  },
];

const TOJI_STATS = [
  { label: 'Strength', val: '96 / 100', w: '96%' },
  { label: 'Speed', val: '92 / 100', w: '92%' },
  { label: 'Core Density', val: '99 / 100', w: '99%' },
  { label: 'Endurance', val: '84 / 100', w: '84%' },
  { label: 'Reactive Power', val: '88 / 100', w: '88%' },
];

const RANKS = [
  {
    badge: 'G4',
    tag: 'Grade 4',
    name: 'Novice Sorcerer',
    desc: 'Foundation arc — joint integrity, breath mechanics, base conditioning. 0 — 1,000 EXP.',
    exp: '0 — 1,000',
    drills: '4',
    time: '~1w',
    pct: '20%',
    w: '20%',
    special: false,
  },
  {
    badge: 'G3',
    tag: 'Grade 3',
    name: 'Field Sorcerer',
    desc: 'Hypertrophy chains, maximal intent sets, introduction of cursed-grip protocols & rotational power.',
    exp: '1,000 — 2,500',
    drills: '6',
    time: '~2w',
    pct: '40%',
    w: '40%',
    special: false,
  },
  {
    badge: 'G2',
    tag: 'Grade 2',
    name: 'Second-Grade Sorcerer',
    desc: 'Heavy compound loading, weaponized conditioning, breath-capacity expansion. Domain drills unlocked.',
    exp: '2,500 — 5,000',
    drills: '10',
    time: '~3w',
    pct: '60%',
    w: '60%',
    special: false,
  },
  {
    badge: 'G1',
    tag: 'Grade 1',
    name: 'First-Grade Sorcerer',
    desc: 'Peak strength, reactive neuro training, full compensation mechanics. Multi-arc fusion allowed.',
    exp: '5,000 — 10,000',
    drills: '20',
    time: '~6w',
    pct: '80%',
    w: '80%',
    special: false,
  },
  {
    badge: 'SG',
    tag: 'Special Grade',
    name: 'Special Grade Sorcerer',
    desc: 'Mythic-tier conditioning. Sukuna-class density, Goku-class endurance, Toji-class leanness. The peak of the hierarchy.',
    exp: '10,000+',
    drills: '40+',
    time: '~10w+',
    pct: '100%',
    w: '100%',
    special: true,
  },
];

const FOOTER_COLS = [
  {
    title: 'Universes',
    links: [
      { href: '#jjk', label: 'Jujutsu Kaisen' },
      { href: '#demonslayer', label: 'Demon Slayer' },
      { href: '#mha', label: 'My Hero Academia' },
      { href: '#', label: 'Dragon Ball' },
      { href: '#', label: 'One Piece' },
    ],
  },
  {
    title: 'Protocol',
    links: [
      { href: '#toji', label: 'Training Arcs' },
      { href: '#', label: 'Nutrition Ladder' },
      { href: '#ranking', label: 'Rank System' },
      { href: '#', label: 'Drill Library' },
      { href: '#', label: 'Discipline Codex' },
    ],
  },
  {
    title: 'Clan',
    links: [
      { href: '#', label: 'Manifesto' },
      { href: '#', label: 'Discord Dojo' },
      { href: '#', label: 'Coaching' },
      { href: '#', label: 'Feedback' },
      { href: '#', label: 'Support' },
    ],
  },
];

/* ---------- helpers ---------- */

function Parts({ parts }: { parts: Part[] }) {
  return (
    <>
      {parts.map((p, i) =>
        p.s ? (
          <span key={i} className="stroke">
            {p.t}
          </span>
        ) : p.a ? (
          <span key={i} className="accent">
            {p.t}
          </span>
        ) : (
          <span key={i}>{p.t}</span>
        )
      )}
    </>
  );
}

function renderParts(parts: Part[]) {
  return parts.map((p, i) =>
    p.s ? (
      <span key={i} className="stroke">
        {p.t}
      </span>
    ) : p.a ? (
      <span key={i} className="accent">
        {p.t}
      </span>
    ) : (
      <span key={i}>{p.t}</span>
    )
  );
}

/* ============================================================
   EMBER PARTICLE CANVAS
   ============================================================ */

class Ember {
  x = 0;
  y = 0;
  size = 1;
  speedY = 1;
  speedX = 0;
  opacity = 0.5;
  life = 200;
  age = 0;
  color = '255, 60, 80';
  dpr = 1;
  ctx: CanvasRenderingContext2D | null = null;

  constructor(dpr: number) {
    this.dpr = dpr;
    this.reset(true);
  }
  reset(initial: boolean) {
    this.x = Math.random() * W;
    this.y = initial ? Math.random() * H : H + Math.random() * 80;
    this.size = Math.max(0.4, Math.random() * 2.4) * this.dpr;
    this.speedY = (Math.random() * 1.1 + 0.3) * this.dpr;
    this.speedX = (Math.random() - 0.5) * 0.5 * this.dpr;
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
    if (!this.ctx) return;
    const ctx = this.ctx;
    const fade = 1 - this.age / this.life;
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

let W = 0;
let H = 0;

function useEmberCanvas(canvasRef: React.RefObject<HTMLCanvasElement | null>, heroRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const canvas = canvasRef.current;
    const heroEl = heroRef.current;
    if (!canvas || !heroEl) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let running = false;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      W = canvas.width = rect.width * dpr;
      H = canvas.height = rect.height * dpr;
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
    }

    const embers: Ember[] = [];
    const count = window.innerWidth < 768 ? 40 : 80;
    resize();
    for (let i = 0; i < count; i++) {
      const e = new Ember(dpr);
      e.ctx = ctx;
      embers.push(e);
    }

    function loop() {
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      embers.forEach((e) => {
        e.update();
        e.draw();
      });
      raf = requestAnimationFrame(loop);
    }

    function start() {
      if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    }
    function stop() {
      if (running) {
        cancelAnimationFrame(raf);
        running = false;
      }
    }

    start();

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) start();
        else stop();
      });
    });
    io.observe(heroEl);

    window.addEventListener('resize', resize);
    return () => {
      stop();
      io.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [canvasRef, heroRef]);
}

/* ============================================================
   PAGE
   ============================================================ */

export default function Page() {
  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEmberCanvas(canvasRef, heroRef);

  /* ---------- smooth scroll + GSAP choreography ---------- */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      /* Scroll progress bar */
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          if (progressBarRef.current) {
            progressBarRef.current.style.width = self.progress * 100 + '%';
          }
        },
      });

      /* Hero entrance timeline */
      const heroTL = gsap.timeline({ defaults: { ease: 'power3.out' } });
      heroTL
        .from('.hero-eyebrow', { y: 30, opacity: 0, duration: 0.8 })
        .from(
          '.hero-title .kinetic-line > span',
          { y: '110%', opacity: 0, duration: 1.0, stagger: 0.1 },
          '-=0.4'
        )
        .from('.hero-desc', { y: 30, opacity: 0, duration: 0.8 }, '-=0.5')
        .from(
          '.hero-cta-row .btn',
          { y: 30, opacity: 0, duration: 0.7, stagger: 0.12 },
          '-=0.4'
        )
        .from(
          '.hero-meta-strip .item',
          { y: 20, opacity: 0, duration: 0.6, stagger: 0.1 },
          '-=0.4'
        )
        .from('.scroll-indicator', { y: 20, opacity: 0, duration: 0.8 }, '-=0.2');

      /* One-time hero bg gesture (page 01): shift left + CCW tilt, then
         regain the original position */
      gsap.to('.hero .tilt-rot', {
        ...BG_SHIFT,
        duration: 1,
        ease: 'power2.inOut',
        yoyo: true,
        repeat: 1,
        delay: 0.6,
      });

      /* Parallax on hero bg */
      gsap.to('.hero .panel-bg img', {
        y: '15%',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });

      /* Manifesto — pinned scrub text sequence */
      const manifestoLines = gsap.utils.toArray<HTMLElement>('#manifestoText .manifesto-line');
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
            const local = gsap.utils.clamp(
              0,
              1,
              (self.progress - segStart * 0.7) / (segEnd - segStart + 0.3)
            );
            gsap.set(line, {
              y: (1 - local) * 80,
              opacity: local,
            });
          });
        },
      });

      /* One-time manifesto bg gesture (page 02): shift left + CCW tilt on
         enter, then regain the original position */
      gsap.to('#manifesto .panel-bg img', {
        ...BG_SHIFT,
        duration: 1,
        ease: 'power2.inOut',
        yoyo: true,
        repeat: 1,
        scrollTrigger: { trigger: '#manifesto', start: 'top 70%', once: true },
      });

      /* Parallax for manifesto bg */
      gsap.to('#manifesto .panel-bg img', {
        y: '20%',
        scrollTrigger: {
          trigger: '#manifesto',
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });

      /* Universe panels — bg parallax + content reveal */
      gsap.utils.toArray<HTMLElement>('.universe-panel').forEach((panel) => {
        const bg = panel.querySelector('.universe-bg img');
        if (bg) {
          if (TILTED_UNIVERSES.includes(panel.id)) {
            gsap.to(bg, {
              ...BG_SHIFT,
              duration: 1,
              ease: 'power2.inOut',
              yoyo: true,
              repeat: 1,
              scrollTrigger: { trigger: panel, start: 'top 70%', once: true },
            });
          }
          gsap.to(bg, {
            y: '15%',
            ease: 'none',
            scrollTrigger: {
              trigger: panel,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          });
        }
        const left = panel.querySelector('.universe-left');
        const right = panel.querySelector('.universe-right');
        if (left) {
          gsap.from(left.children, {
            scrollTrigger: { trigger: panel, start: 'top 70%' },
            y: 50,
            opacity: 0,
            duration: 1,
            stagger: 0.1,
            ease: 'power3.out',
          });
        }
        if (right) {
          gsap.from(right.children, {
            scrollTrigger: { trigger: panel, start: 'top 70%' },
            x: 60,
            opacity: 0,
            duration: 1,
            stagger: 0.12,
            ease: 'power3.out',
            delay: 0.2,
          });
        }
      });

      /* Toji spotlight — bg parallax + stat bars */
      gsap.to('.spotlight-bg img', {
        y: '15%',
        scrollTrigger: {
          trigger: '.spotlight',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
      gsap.from('.spotlight-left > *', {
        scrollTrigger: { trigger: '.spotlight', start: 'top 60%' },
        y: 60,
        opacity: 0,
        duration: 1.1,
        stagger: 0.12,
        ease: 'power3.out',
      });
      gsap.from('.spotlight-right .spotlight-stat-card', {
        scrollTrigger: { trigger: '.spotlight', start: 'top 60%' },
        x: 60,
        opacity: 0,
        duration: 1,
        stagger: 0.12,
        ease: 'power3.out',
        delay: 0.3,
      });
      gsap.utils.toArray<HTMLElement>('.spotlight-stat-card').forEach((card) => {
        ScrollTrigger.create({
          trigger: card,
          start: 'top 85%',
          onEnter: () => card.classList.add('in-view'),
        });
      });

      /* Ranking — row reveal + bar fill */
      gsap.utils.toArray<HTMLElement>('.rank-row').forEach((row) => {
        ScrollTrigger.create({
          trigger: row,
          start: 'top 88%',
          onEnter: () => row.classList.add('in-view'),
        });
        gsap.from(row, {
          scrollTrigger: { trigger: row, start: 'top 90%' },
          x: -40,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
        });
      });
      gsap.from('.ranking-head > *', {
        scrollTrigger: { trigger: '.ranking-head', start: 'top 80%' },
        y: 40,
        opacity: 0,
        duration: 1,
        stagger: 0.1,
        ease: 'power3.out',
      });

      /* CTA panel — bg parallax + content reveal */
      gsap.to('.cta-bg img', {
        y: '15%',
        scrollTrigger: {
          trigger: '.cta-panel',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
      gsap.from('.cta-content > *', {
        scrollTrigger: { trigger: '.cta-panel', start: 'top 65%' },
        y: 50,
        opacity: 0,
        duration: 1.1,
        stagger: 0.12,
        ease: 'power3.out',
      });

      /* Footer reveal */
      gsap.from('.footer-grid > *', {
        scrollTrigger: { trigger: '.footer', start: 'top 85%' },
        y: 40,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
      });

      /* Side nav active state */
      const sections = SIDE_SECTIONS.map((s) => '#' + s.id);
      sections.forEach((id, i) => {
        ScrollTrigger.create({
          trigger: id,
          start: 'top 50%',
          end: 'bottom 50%',
          onToggle: (self) => {
            if (self.isActive) setActiveSection(i);
          },
        });
      });
    }, root);

    /* Magnetic buttons */
    const magneticButtons: HTMLElement[] = [];
    const cleanups: Array<() => void> = [];
    if (!window.matchMedia('(pointer: coarse)').matches) {
      root.querySelectorAll<HTMLElement>('.magnetic').forEach((btn) => {
        magneticButtons.push(btn);
        const move = (e: MouseEvent) => {
          const r = btn.getBoundingClientRect();
          const x = e.clientX - r.left - r.width / 2;
          const y = e.clientY - r.top - r.height / 2;
          gsap.to(btn, { x: x * 0.3, y: y * 0.4, duration: 0.5, ease: 'power3.out' });
        };
        const leave = () => {
          gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
        };
        btn.addEventListener('mousemove', move);
        btn.addEventListener('mouseleave', leave);
        cleanups.push(() => {
          btn.removeEventListener('mousemove', move);
          btn.removeEventListener('mouseleave', leave);
          gsap.killTweensOf(btn);
        });
      });
    }

    /* Nav scroll state */
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* Smooth anchor navigation via Lenis */
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const a = target?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute('href') || '';
      if (href.length < 2) return;
      const el = document.querySelector(href);
      if (el) {
        e.preventDefault();
        lenis.scrollTo(el as HTMLElement, { offset: -60, duration: 1.4 });
      }
    };
    root.addEventListener('click', onClick);

    /* Refresh ScrollTrigger after fonts load */
    if (document.fonts) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => {
      cleanups.forEach((fn) => fn());
      root.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScroll);
      ctx.revert();
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return (
    <div ref={rootRef}>
      {/* Background layers */}
      <div className="bg-grid"></div>
      <div className="scroll-progress" ref={progressBarRef}></div>

      {/* Side dot navigation */}
      <nav className="side-nav" aria-label="Section navigation">
        {SIDE_SECTIONS.map((s, i) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            data-label={s.label}
            className={activeSection === i ? 'active' : ''}
            aria-label={s.label}
          ></a>
        ))}
      </nav>

      {/* ============ NAVIGATION ============ */}
      <nav className={`nav${scrolled ? ' scrolled' : ''}`} aria-label="Main">
        <div className="container nav-inner">
          <a href="#hero" className="logo">
            <span>SHONEN</span>
            <span className="fit-badge">FIT</span>
          </a>
          <ul className="nav-links">
            {NAV_LINKS.map((l) => (
              <li key={l.label}>
                <a href={l.href} className="nav-link">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="nav-actions">
            <a href="/auth" className="nav-login">
              Login
            </a>
            <a href="#cta" className="btn btn-primary magnetic">
              <span>Start Your Journey</span>
            </a>
            <button
              className="nav-toggle"
              aria-label="Menu"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={24} strokeWidth={2} />
            </button>
          </div>
        </div>
      </nav>

      <div
        className={`mobile-overlay${menuOpen ? ' open' : ''}`}
        onClick={() => setMenuOpen(false)}
      ></div>
      <aside className={`mobile-menu${menuOpen ? ' open' : ''}`}>
        <a href="#jjk" onClick={() => setMenuOpen(false)}>
          Universes
        </a>
        <a href="#toji" onClick={() => setMenuOpen(false)}>
          Training Arcs
        </a>
        <a href="#ranking" onClick={() => setMenuOpen(false)}>
          Rank System
        </a>
        <a href="/training" onClick={() => setMenuOpen(false)}>
          Warrior Roster
        </a>
        <a href="/chat" onClick={() => setMenuOpen(false)}>
          Warrior Chat
        </a>
        <a href="/dashboard" onClick={() => setMenuOpen(false)}>
          Dashboard
        </a>
        <a href="/auth" onClick={() => setMenuOpen(false)}>
          Login
        </a>
        <a
          href="/auth?mode=signup"
          style={{ color: 'var(--crimson)' }}
          onClick={() => setMenuOpen(false)}
        >
          Start Your Journey →
        </a>
      </aside>

      {/* ============ SCENE 1: HERO ============ */}
      <section className="panel hero" id="hero" ref={heroRef}>
        <div className="panel-bg tilt-bg">
          <div className="tilt-rot">
            <img src="/images/hero.jpg" alt="Warrior physique" />
          </div>
        </div>
        <div className="panel-grade"></div>
        <div className="panel-vignette"></div>
        <canvas id="ember-canvas" ref={canvasRef}></canvas>
        <div className="hero-scanlines"></div>

        <div className="hero-inner">
          <div className="container" style={{ padding: 0 }}>
            <div className="eyebrow hero-eyebrow">
              <span className="num">01</span>
              <span>The Awakening</span>
            </div>
            <h1 className="hero-title">
              <span className="kinetic-line">
                <span>Don&apos;t Just</span>
              </span>
              <span className="kinetic-line">
                <span>
                  Watch The <span className="accent">Hero.</span>
                </span>
              </span>
              <span className="kinetic-line">
                <span className="stroke">Become</span> <span>Them.</span>
              </span>
            </h1>
            <p className="hero-desc">
              SHONENFIT reconstructs the physiology of anime&apos;s most devastating
              fighters — from Sukuna&apos;s explosive density to Toji&apos;s weaponized
              leanness — into authentic, progressive training arcs you can
              actually run.
            </p>
            <div className="hero-cta-row">
              <a href="#jjk" className="btn btn-primary magnetic">
                <span>Choose Your Universe</span>
                <ArrowRight className="arrow" strokeWidth={2.5} />
              </a>
              <a href="#manifesto" className="btn btn-ghost magnetic">
                <Play strokeWidth={2.5} />
                <span>Scroll To Begin</span>
              </a>
            </div>
            <div className="hero-meta-strip">
              <div className="item">
                <div className="v">
                  12<span className="accent"> universes</span>
                </div>
                <div className="l">Active Arcs</div>
              </div>
              <div className="item">
                <div className="v">
                  47<span className="accent"> warriors</span>
                </div>
                <div className="l">Cloned Protocols</div>
              </div>
              <div className="item">
                <div className="v">
                  200<span className="accent">+</span>
                </div>
                <div className="l">Drills &amp; Routines</div>
              </div>
            </div>
          </div>
        </div>

        <div className="scroll-indicator">
          <span>Scroll</span>
          <div className="line"></div>
        </div>
      </section>

      {/* ============ SCENE 2: MANIFESTO (pinned scrub) ============ */}
      <section className="panel manifesto" id="manifesto">
        <div className="panel-bg tilt-bg">
          <img src="/images/luffy.jpg" alt="" />
        </div>
        <div className="panel-grade"></div>
        <div className="panel-vignette"></div>

        <div className="manifesto-inner">
          <div className="eyebrow manifesto-eyebrow">
            <span className="num">02</span>
            <span>The Manifesto</span>
          </div>

          <div id="manifestoText">
            {MANIFESTO_LINES.map((parts, i) => (
              <div className="kinetic-line" key={i}>
                <span className="manifesto-line">{renderParts(parts)}</span>
              </div>
            ))}
          </div>

          <div className="manifesto-sign">
            {'// SHONENFIT PROTOCOL — v4.0 — BUILD_WARRIOR'}
          </div>
        </div>
      </section>

      {/* ============ SCENES 3-5: UNIVERSES ============ */}
      {UNIVERSES.map((u) => (
        <section
          className="universe-panel"
          id={u.id}
          key={u.id}
          style={{ '--tint': u.tint } as React.CSSProperties}
        >
          <div className={`universe-bg${TILTED_UNIVERSES.includes(u.id) ? ' tilt-bg' : ''}`}>
            <img src={u.bg} alt={u.alt} />
          </div>
          <div className="universe-tint"></div>

          <div className="universe-content">
            <div className="universe-grid">
              <div className="universe-left">
                <div className="universe-counter">
                  <span className="bar"></span>
                  <span>
                    <span className="num">{u.num}</span> / 05 — Universe
                  </span>
                </div>
                <h2 className="universe-title">
                  {u.title[0].t}
                  <br />
                  <span className="accent">{u.title[1].t}</span>
                </h2>
                <div className="universe-tagline">{u.tagline}</div>
                <p className="universe-desc">{u.desc}</p>
                <div className="universe-stats">
                  {u.stats.map((s) => (
                    <div className="universe-stat" key={s.label}>
                      <div className="l">{s.label}</div>
                      <div className="v">
                        <Parts parts={s.parts} />
                      </div>
                    </div>
                  ))}
                </div>
                <a href="#toji" className="btn btn-primary magnetic">
                  <span>Begin This Arc</span>
                  <ArrowRight className="arrow" strokeWidth={2.5} />
                </a>
              </div>
              <div className="universe-right">
                {u.cards.map((c) => (
                  <div className="universe-card" key={c.label}>
                    <div className="label">{c.label}</div>
                    <div className="value">
                      <Parts parts={c.value} />
                    </div>
                    <div className="desc">{c.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      ))}

      {/* ============ SCENE 6: TOJI SPOTLIGHT ============ */}
      <section className="spotlight" id="toji">
        <div className="spotlight-bg">
          <img src="/images/toji.jpg" alt="Toji Fushiguro" />
        </div>

        <div className="spotlight-content">
          <div className="spotlight-grid">
            <div className="spotlight-left">
              <div className="eyebrow char-eyebrow">
                <span className="num">06</span>
                <span>Archetype Spotlight</span>
              </div>
              <h2 className="spotlight-name">
                Toji
                <br />
                <span className="accent">Fushiguro</span>
              </h2>
              <div className="spotlight-archetype">
                {'// The Weaponized Body — Jujutsu Kaisen'}
              </div>
              <p className="spotlight-desc">
                Not bound by cursed energy. Not haunted by the past. Just here to
                erase. The Toji arc reconstructs weaponized leanness — core
                density, fast-twitch reactive power, and zero-bloat conditioning
                that turns your frame into a blade.
              </p>
              <blockquote className="spotlight-quote">
                &quot;No allegiance. No regrets. Only results. That&apos;s the Toji
                way.&quot;
              </blockquote>
              <a href="#ranking" className="btn btn-primary magnetic">
                <span>Run The Toji Arc</span>
                <ArrowRight className="arrow" strokeWidth={2.5} />
              </a>
            </div>

            <div className="spotlight-right">
              {TOJI_STATS.map((s) => (
                <div
                  className="spotlight-stat-card"
                  key={s.label}
                  style={{ '--w': s.w } as React.CSSProperties}
                >
                  <div className="row">
                    <span className="label">{s.label}</span>
                    <span className="val">{s.val}</span>
                  </div>
                  <div className="bar">
                    <div className="fill"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ SCENE 7: RANKING SYSTEM ============ */}
      <section className="ranking" id="ranking">
        <div className="ranking-bg"></div>
        <div className="ranking-content container">
          <div className="ranking-head">
            <div className="eyebrow">
              <span className="num">07</span>
              <span>Progression</span>
            </div>
            <h2 className="ranking-title">
              Climb The <span className="accent">Grade</span>
              <br />
              <span className="stroke">Hierarchy.</span>
            </h2>
            <p className="ranking-sub">
              Every drill logs EXP. Every arc passed raises your Sorcerer Grade.
              Track raw strength, breath capacity, density, and discipline across
              a transparent progression ladder — from novice to Special Grade.
            </p>
          </div>

          <div className="rank-list">
            {RANKS.map((r) => (
              <div
                className={`rank-row${r.special ? ' special' : ''}`}
                key={r.badge}
                style={{ '--w': r.w } as React.CSSProperties}
              >
                <div className="rank-badge">
                  {r.badge}
                  <span className="tag">{r.tag}</span>
                </div>
                <div className="rank-info">
                  <div className="name">{r.name}</div>
                  <p className="desc">{r.desc}</p>
                  <div className="meta">
                    <span>
                      EXP <strong>{r.exp}</strong>
                    </span>
                    <span>
                      Drills <strong>{r.drills}</strong>
                    </span>
                    <span>
                      Time <strong>{r.time}</strong>
                    </span>
                  </div>
                </div>
                <div className="rank-bar-wrap">
                  <div className="rank-bar-label">
                    <span>Progress</span>
                    <span className="pct">{r.pct}</span>
                  </div>
                  <div className="rank-bar">
                    <div className="rank-bar-fill"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ SCENE 8: FINAL CTA ============ */}
      <section className="cta-panel" id="cta">
        <div className="cta-bg">
          <img src="/images/katana.png" alt="Katana warrior" />
        </div>

        <div className="cta-content">
          <div className="eyebrow cta-eyebrow">
            <span className="num">08</span>
            <span>Final Arc</span>
          </div>
          <h2 className="cta-title">
            Begin Your <span className="accent">Ascension.</span>
            <br />
            <span className="stroke">The Real Battle</span> Starts Now.
          </h2>
          <p className="cta-desc">
            One protocol. One universe. One body re-forged in the image of a
            legend. Your arc starts the moment you commit.
          </p>
          <div className="cta-actions">
            <a href="/auth?mode=signup" className="btn btn-primary magnetic">
              <span>Start Your Journey</span>
              <ArrowRight className="arrow" strokeWidth={2.5} />
            </a>
            <a href="#manifesto" className="btn btn-ghost magnetic">
              <BookOpen strokeWidth={2.5} />
              <span>Read The Manifesto</span>
            </a>
          </div>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <a href="#hero" className="logo">
                <span>SHONEN</span>
                <span className="fit-badge">FIT</span>
              </a>
              <p>
                SHONENFIT is a gamified fitness platform reconstructing the
                physiology of anime&apos;s most legendary warriors into authentic,
                runnable training arcs. Train. Rank up. Become.
              </p>
              <div className="footer-socials">
                <a href="#" aria-label="Instagram">
                  <Instagram strokeWidth={2} />
                </a>
                <a href="#" aria-label="YouTube">
                  <Youtube strokeWidth={2} />
                </a>
                <a href="#" aria-label="Twitch">
                  <Twitch strokeWidth={2} />
                </a>
                <a href="#" aria-label="Github">
                  <Github strokeWidth={2} />
                </a>
              </div>
            </div>
            {FOOTER_COLS.map((col) => (
              <div className="footer-col" key={col.title}>
                <h4>{col.title}</h4>
                <ul>
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <a href={l.href}>{l.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="footer-bottom">
            <p>© 2026 SHONENFIT // ALL ARCS RESERVED</p>
            <div className="footer-meta">
              <a href="#">Terms</a>
              <a href="#">Privacy</a>
              <a href="#">Cookies</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
