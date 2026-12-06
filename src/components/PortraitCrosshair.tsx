import { useEffect, useRef, useState } from 'react';

interface Props {
  lang: 'en' | 'es';
}

// React Bits Crosshair's local, damped pointer drives the illumination on the
// gates. The gradient changes only where the artwork references it.
// https://reactbits.dev/animations/crosshair
export default function PortraitCrosshair({ lang }: Props) {
  const button = useRef<HTMLButtonElement>(null);
  const stopTracking = useRef<() => void>(undefined);
  const [ready, setReady] = useState(false);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const host = button.current?.closest<HTMLElement>('[data-portrait]');
    const svg = host?.querySelector<SVGSVGElement>('svg.portrait-print');
    const light = svg?.querySelector<SVGRadialGradientElement>('radialGradient[data-torii-light]');
    if (!host || !svg || !light) return;
    // The mask sits inside the parallax layer. Its CTM includes both the
    // viewBox scaling and any displacement of the gates relative to the photo.
    const lightSpace = svg.querySelector<SVGGElement>('.torii-moving-light') ?? svg;
    setReady(true);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let previousTime = 0;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;

    function leave() {
      cancelAnimationFrame(frame);
      frame = 0;
      host!.removeAttribute('data-tracking');
    }
    function paint() {
      light!.setAttribute('cx', x.toFixed(2));
      light!.setAttribute('cy', y.toFixed(2));
    }
    function draw(time: number) {
      frame = 0;
      const elapsed = Math.min(64, Math.max(1, time - previousTime));
      previousTime = time;
      const blend = 1 - Math.exp(-elapsed / 60);
      x += (targetX - x) * blend;
      y += (targetY - y) * blend;
      if (Math.abs(targetX - x) + Math.abs(targetY - y) < 0.2) {
        x = targetX;
        y = targetY;
      } else {
        frame = requestAnimationFrame(draw);
      }
      paint();
    }
    function track(event: PointerEvent) {
      if (event.pointerType === 'touch' || reduced.matches ||
          document.documentElement.dataset.motion === 'off' || host!.hasAttribute('data-proof') ||
          button.current?.contains(event.target as Node)) {
        leave();
        return;
      }
      const matrix = lightSpace.getScreenCTM();
      if (!matrix) return;
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
      const box = svg!.viewBox.baseVal;
      if (!Number.isFinite(point.x) || !Number.isFinite(point.y) ||
          point.x < box.x || point.y < box.y || point.x > box.x + box.width || point.y > box.y + box.height) {
        leave();
        return;
      }
      targetX = point.x;
      targetY = point.y;
      if (!host!.hasAttribute('data-tracking')) {
        x = targetX;
        y = targetY;
        paint();
        host!.setAttribute('data-tracking', '');
      } else if (!frame && (Math.abs(targetX - x) + Math.abs(targetY - y) >= 0.2)) {
        previousTime = performance.now();
        frame = requestAnimationFrame(draw);
      }
    }

    stopTracking.current = leave;
    host.addEventListener('pointermove', track);
    host.addEventListener('pointerleave', leave);
    host.addEventListener('pointercancel', leave);
    reduced.addEventListener('change', leave);
    window.addEventListener('portfolio-motion-change', leave);
    window.addEventListener('blur', leave);
    return () => {
      leave();
      stopTracking.current = undefined;
      host.removeEventListener('pointermove', track);
      host.removeEventListener('pointerleave', leave);
      host.removeEventListener('pointercancel', leave);
      reduced.removeEventListener('change', leave);
      window.removeEventListener('portfolio-motion-change', leave);
      window.removeEventListener('blur', leave);
    };
  }, []);

  return (
    <button className="portrait-toggle" ref={button} type="button" hidden={!ready}
      aria-label={lang === 'es' ? 'Iluminar los torii' : 'Light the torii'} aria-pressed={lit}
      onClick={() => {
        const host = button.current?.closest('[data-portrait]');
        if (!host) return;
        stopTracking.current?.();
        setLit(host.toggleAttribute('data-proof'));
      }}>
      <svg aria-hidden="true" focusable="false" width="21" height="21" viewBox="0 0 24 24"
        stroke="currentColor" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8.5 15.5c-.2-1.6-2.2-2.6-2.2-5.8a5.7 5.7 0 0 1 11.4 0c0 3.2-2 4.2-2.2 5.8z"/>
        <path d="M9 18.5h6M10.5 21h3M10.2 9.8l1.8 2 1.8-2"/>
      </svg>
    </button>
  );
}
