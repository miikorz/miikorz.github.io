import { useEffect, useRef } from 'react';
import './typography.css';

// React Bits DecryptedText: reveal from the start, using fixed cells so a
// scramble never changes the hit area or accessible name of a control.
// https://reactbits.dev/text-animations/decrypted-text
export default function DecryptedText({ text, entry = false }: { text: string; entry?: boolean }) {
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const target = element.closest('a,button,summary') ?? element;
    const letters = Array.from(text);
    const cells = [...element.querySelectorAll<HTMLElement>('[data-glyph]')];
    const alphabet = Array.from('0123456789/%+=>');
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frameId = 0;
    let lastRun = -1000;

    function reset() {
      cancelAnimationFrame(frameId);
      cells.forEach((cell, index) => { cell.textContent = letters[index]; });
    }

    function play() {
      const now = performance.now();
      if (document.documentElement.dataset.motion === 'off' || preference.matches || now - lastRun < 320) return;
      lastRun = now;
      cancelAnimationFrame(frameId);
      let lastStep = -1;
      function frame(time: number) {
        const step = Math.min(7, Math.floor((time - now) / 40));
        if (step !== lastStep) {
          const done = Math.floor(letters.length * step / 7);
          cells.forEach((cell, index) => {
            cell.textContent = index < done || !letters[index].trim()
              ? letters[index]
              : alphabet[Math.floor(Math.random() * alphabet.length)];
          });
          lastStep = step;
        }
        if (step < 7) frameId = requestAnimationFrame(frame);
      }
      frameId = requestAnimationFrame(frame);
    }

    target.addEventListener('pointerenter', play);
    target.addEventListener('focusin', play);
    preference.addEventListener('change', reset);
    window.addEventListener('portfolio-motion-change', reset);
    if (entry) play();
    return () => {
      target.removeEventListener('pointerenter', play);
      target.removeEventListener('focusin', play);
      preference.removeEventListener('change', reset);
      window.removeEventListener('portfolio-motion-change', reset);
      reset();
    };
  }, [text, entry]);

  return (
    <span ref={root} className="bit-decrypt">
      <span className="bit-readable">{text}</span>
      <span aria-hidden="true">{Array.from(text).map((letter, index) => (
        <span className="bit-cell" key={index}>
          <span className="bit-cell-metric">{letter}</span>
          <span className="bit-cell-ink" data-glyph>{letter}</span>
        </span>
      ))}</span>
    </span>
  );
}
