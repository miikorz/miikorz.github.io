import { useEffect, useRef, type CSSProperties } from 'react';
import './dot-grid.css';

interface Props {
  color?: string;
  activeColor?: string;
  gap?: number;
}

// React Bits DotGrid's proximity and shockwave interactions. A 2D canvas serves
// this bounded diagram; a CSS print is present before hydration and with reduced motion.
// https://reactbits.dev/backgrounds/dot-grid
export default function DotGrid({ color = '#514c46', activeColor = '#ff5938', gap = 17 }: Props) {
  const surface = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const field = surface.current;
    const canvas = field?.querySelector('canvas');
    const ctx = canvas?.getContext('2d');
    const host = field?.closest('astro-island')?.parentElement ?? field?.parentElement;
    if (!field || !canvas || !ctx || !host) return;
    const grid = field;
    const context = ctx;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const spacing = Math.max(10, gap);
    let point: { x: number; y: number } | null = null;
    let wave: { x: number; y: number; start: number } | null = null;
    let size = { width: 0, height: 0 };
    let frame = 0;
    let inView = true;

    function enabled() {
      return inView && !reduced.matches && document.documentElement.dataset.motion !== 'off';
    }

    function paint(time: number) {
      frame = 0;
      if (!enabled() || (!point && !wave)) {
        grid.removeAttribute('data-live');
        return;
      }
      const age = wave ? (time - wave.start) / 700 : 1;
      if (age >= 1) wave = null;
      const radius = Math.max(70, Math.min(140, size.width * .28));
      context.clearRect(0, 0, size.width, size.height);
      const base = new Path2D();
      const bright = new Path2D();
      const offset = spacing / 2;

      for (let y = offset; y < size.height; y += spacing) {
        for (let x = offset; x < size.width; x += spacing) {
          const dx = point ? x - point.x : 0;
          const dy = point ? y - point.y : 0;
          const distance = Math.hypot(dx, dy);
          const influence = point ? Math.max(0, 1 - distance / radius) : 0;
          const ring = wave ? Math.max(0, 1 - Math.abs(Math.hypot(x - wave.x, y - wave.y) - age * radius * 2.2) / 21) * (1 - age) : 0;
          const energy = Math.max(influence, ring);
          const displacement = influence * influence * 12 / Math.max(distance, 1);
          const endX = x + dx * displacement;
          const endY = y + dy * displacement;
          const dotRadius = 1 + energy * 1.55;
          const path = energy > .1 ? bright : base;
          path.moveTo(endX + dotRadius, endY);
          path.arc(endX, endY, dotRadius, 0, Math.PI * 2);
        }
      }
      context.fillStyle = color;
      context.fill(base);
      context.fillStyle = activeColor;
      context.fill(bright);
      grid.setAttribute('data-live', '');
      if (wave) frame = requestAnimationFrame(paint);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }

    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      point = null;
      wave = null;
      grid.removeAttribute('data-live');
    }

    function interact(event: PointerEvent) {
      if (!enabled()) return;
      const rect = grid.getBoundingClientRect();
      const x = event.clientX - rect.x;
      const y = event.clientY - rect.y;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        point = null;
      } else {
        point = event.pointerType === 'touch' ? null : {x, y};
        if (event.type === 'pointerdown') wave = {x, y, start: performance.now()};
      }
      schedule();
    }

    function leave() {
      point = null;
      schedule();
    }

    const resize = new ResizeObserver(([entry]) => {
      size = entry.contentRect;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(size.width * dpr));
      canvas.height = Math.max(1, Math.round(size.height * dpr));
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      reset();
    });
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (!inView) reset();
    });
    resize.observe(grid);
    visibility.observe(grid);
    host.addEventListener('pointermove', interact);
    host.addEventListener('pointerdown', interact);
    host.addEventListener('pointerleave', leave);
    host.addEventListener('pointercancel', reset);
    reduced.addEventListener('change', reset);
    window.addEventListener('portfolio-motion-change', reset);
    return () => {
      resize.disconnect();
      visibility.disconnect();
      host.removeEventListener('pointermove', interact);
      host.removeEventListener('pointerdown', interact);
      host.removeEventListener('pointerleave', leave);
      host.removeEventListener('pointercancel', reset);
      reduced.removeEventListener('change', reset);
      window.removeEventListener('portfolio-motion-change', reset);
      reset();
    };
  }, [color, activeColor, gap]);

  return (
    <div ref={surface} className="bit-dot-grid" aria-hidden="true"
      style={{ '--grid-ink': color, '--grid-step': `${Math.max(10, gap)}px` } as CSSProperties}>
      <canvas />
    </div>
  );
}
