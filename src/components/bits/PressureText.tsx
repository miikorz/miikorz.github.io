import { useEffect, useRef } from 'react';
import './typography.css';

// React Bits Variable Proximity. Measure fixed cells and transform just the
// printed glyph. This preserves the headline's line breaks on every frame.
// https://reactbits.dev/text-animations/variable-proximity
export default function PressureText({ text }: { text: string }) {
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const cells = [...element.querySelectorAll<HTMLElement>('.bit-cell')];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let releaseTimer = 0;

    function reset() {
      cancelAnimationFrame(frame);
      clearTimeout(releaseTimer);
      cells.forEach((cell) => cell.style.removeProperty('--pressure'));
    }

    function respond(event: PointerEvent) {
      if (document.documentElement.dataset.motion === 'off' || reduced.matches) return;
      cancelAnimationFrame(frame);
      clearTimeout(releaseTimer);
      const {clientX, clientY} = event;
      frame = requestAnimationFrame(() => {
        const boxes = cells.map(cell => cell.getBoundingClientRect());
        const radius = Math.max(75, (boxes[0]?.height ?? 100) * 1.4);
        boxes.forEach((rect, index) => {
          const distance = Math.hypot(clientX - rect.x - rect.width / 2, clientY - rect.y - rect.height / 2);
          const strength = Math.max(0, 1 - distance / radius);
          cells[index].style.setProperty('--pressure', (strength * strength).toFixed(3));
        });
      });
    }

    function release(event: PointerEvent) {
      if (event.pointerType !== 'mouse') releaseTimer = window.setTimeout(reset, 240);
    }

    element.addEventListener('pointermove', respond);
    element.addEventListener('pointerdown', respond);
    element.addEventListener('pointerup', release);
    element.addEventListener('pointerleave', reset);
    element.addEventListener('pointercancel', reset);
    reduced.addEventListener('change', reset);
    window.addEventListener('portfolio-motion-change', reset);
    return () => {
      element.removeEventListener('pointermove', respond);
      element.removeEventListener('pointerdown', respond);
      element.removeEventListener('pointerup', release);
      element.removeEventListener('pointerleave', reset);
      element.removeEventListener('pointercancel', reset);
      reduced.removeEventListener('change', reset);
      window.removeEventListener('portfolio-motion-change', reset);
      reset();
    };
  }, [text]);

  return (
    <span ref={root} className="bit-pressure">
      <span className="bit-readable">{text}</span>
      <span aria-hidden="true">{Array.from(text).map((letter, index) => (
        <span className="bit-cell" key={index}>
          <span className="bit-cell-metric">{letter}</span>
          <span className="bit-cell-ink">{letter}</span>
        </span>
      ))}</span>
    </span>
  );
}
