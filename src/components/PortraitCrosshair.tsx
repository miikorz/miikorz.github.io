import { useEffect, useRef, useState } from 'react';

interface Props {
  lang: 'en' | 'es';
}

// Adapted from React Bits' Crosshair: a container-local pointer, a damped target,
// and a frame loop that sleeps at rest. The photo's proofing lens replaces the canvas grid.
// https://reactbits.dev/animations/crosshair
export default function PortraitCrosshair({ lang }: Props) {
  const button = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);
  const [colour, setColour] = useState(false);

  useEffect(() => {
    const host = button.current?.closest<HTMLElement>('[data-portrait]');
    const svg = host?.querySelector('svg');
    const finder = svg?.querySelector<SVGGElement>('[data-portrait-finder]');
    const lens = svg?.querySelector<SVGCircleElement>('[data-portrait-lens]');
    if (!host || !svg || !finder || !lens) return;

    setReady(true);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;

    function draw() {
      x += (targetX - x) * .28;
      y += (targetY - y) * .28;
      finder!.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      lens!.setAttribute('cx', String(x));
      lens!.setAttribute('cy', String(y));
      frame = Math.abs(targetX - x) + Math.abs(targetY - y) > .12
        ? requestAnimationFrame(draw) : 0;
    }

    function leave() {
      host!.removeAttribute('data-tracking');
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function track(event: PointerEvent) {
      if (event.pointerType === 'touch' || reduce.matches || document.documentElement.dataset.motion === 'off' || button.current?.contains(event.target as Node)) {
        leave();
        return;
      }
      const bounds = svg!.getBoundingClientRect();
      targetX = (event.clientX - bounds.left) * 640 / bounds.width;
      targetY = (event.clientY - bounds.top) * 600 / bounds.height;
      if (!host!.hasAttribute('data-tracking')) {
        x = targetX;
        y = targetY;
        host!.setAttribute('data-tracking', '');
      }
      if (!frame) frame = requestAnimationFrame(draw);
    }

    host.addEventListener('pointermove', track);
    host.addEventListener('pointerleave', leave);
    reduce.addEventListener('change', leave);
    window.addEventListener('portfolio-motion-change', leave);
    return () => {
      leave();
      host.removeEventListener('pointermove', track);
      host.removeEventListener('pointerleave', leave);
      reduce.removeEventListener('change', leave);
      window.removeEventListener('portfolio-motion-change', leave);
    };
  }, []);

  const label = lang === 'es' ? 'Ver el retrato en color' : 'View portrait in colour';
  return (
    <button className="portrait-toggle" ref={button} type="button" hidden={!ready}
      aria-label={label} title={label} aria-pressed={colour}
      onClick={() => {
        button.current?.closest('[data-portrait]')?.toggleAttribute('data-proof', !colour);
        setColour(!colour);
      }}>
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M12 4a8 8 0 0 0 0 16Z" fill="currentColor"/>
      </svg>
    </button>
  );
}
