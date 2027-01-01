import { useEffect, useRef, useState } from 'react';
import { NEW_YEAR } from '../data/newYear.js';
import './NewYearHero.css';

const COLORS = ['#F7921E', '#FFB966', '#FFD4A0', '#FFFDF9'];
const BURST_EVERY = 1300; // ms
const GRAVITY = 45;       // px/s²

/** Soft fireworks behind the hero copy. Runs only while the hero is on screen. */
export function NewYearFireworks() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let sinceBurst = BURST_EVERY;
    let sparks = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const burst = () => {
      const x = width * (0.08 + Math.random() * 0.84);
      const y = Math.min(height, 800) * (0.14 + Math.random() * 0.36);
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const count = width < 600 ? 26 : 44;
      const power = width < 600 ? 75 : 130;
      for (let i = 0; i < count; i += 1) {
        const angle = (i / count) * Math.PI * 2;
        const speed = power * (0.55 + Math.random() * 0.45);
        sparks.push({
          x, y, color, age: 0,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1.3 + Math.random() * 0.7,
        });
      }
    };

    const tick = (now) => {
      const ms = Math.min(now - last, 50);
      const dt = ms / 1000;
      last = now;

      sinceBurst += ms;
      if (sinceBurst >= BURST_EVERY) { sinceBurst = 0; burst(); }

      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      sparks = sparks.filter((s) => s.age < s.life);
      sparks.forEach((s) => {
        s.age += dt;
        const drag = Math.exp(-1.4 * dt);
        s.vx *= drag;
        s.vy = s.vy * drag + GRAVITY * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        ctx.globalAlpha = Math.max(0, 1 - s.age / s.life) * 0.75;
        ctx.strokeStyle = s.color;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 0.09, s.y - s.vy * 0.09);
        ctx.stroke();
      });
      frame = requestAnimationFrame(tick);
    };

    const stop = () => { cancelAnimationFrame(frame); frame = 0; };
    const start = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    resize();
    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(canvas);
    const viewObserver = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    viewObserver.observe(canvas);

    return () => { stop(); sizeObserver.disconnect(); viewObserver.disconnect(); };
  }, []);

  return <canvas ref={canvasRef} className="nyh__fireworks" />;
}

function Wheel({ cx }) {
  return (
    <g className="nyh__wheel">
      <circle cx={cx} cy="82" r="12" fill="#2A1508" stroke="#FFD4A0" strokeWidth="2" />
      <path d={`M${cx - 7} 82h14M${cx} 75v14`} stroke="#FFD4A0" strokeWidth="2" />
    </g>
  );
}

/** Moving truck that delivers the new year along the hero's wave. */
export function NewYearTruck() {
  const roadRef = useRef(null);
  const [seen, setSeen] = useState(false);

  // With reduced motion the truck drives in only once, so wait until it can be seen.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setSeen(true); observer.disconnect(); }
    }, { threshold: 0.5 });
    observer.observe(roadRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={roadRef} className={`nyh__road${seen ? ' is-seen' : ''}`} aria-hidden="true">
      <div className="nyh__track">
        <svg className="nyh__truck" viewBox="0 0 190 96">
          <defs>
            <linearGradient id="nyhBox" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FFA033" />
              <stop offset="1" stopColor="#C4650A" />
            </linearGradient>
          </defs>
          <rect x="4" y="6" width="122" height="70" rx="6" fill="url(#nyhBox)" />
          <text x="65" y="27" className="nyh__small">MOVING INTO</text>
          <text x="65" y="62" className="nyh__year">{NEW_YEAR}</text>
          <path d="M130 28h27q5 0 8 5l13 20q4 2 4 7v16h-52z" fill="#FFFDF9" />
          <path d="M140 36h15q3 0 5 3l9 14h-29z" fill="#5B3A22" />
          <rect x="4" y="74" width="180" height="6" rx="3" fill="#5B3A22" />
          <circle cx="180" cy="65" r="3.5" fill="#FFB966" />
          <Wheel cx={34} />
          <Wheel cx={152} />
        </svg>
      </div>
    </div>
  );
}
