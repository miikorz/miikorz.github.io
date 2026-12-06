import { useEffect, useRef, useState } from 'react';

// Click-triggered dither variant of React Bits' PixelTransition.
// https://reactbits.dev/animations/pixel-transition
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export default function SummonTable({ lang }: { lang: 'en' | 'es' }) {
  const es = lang === 'es';
  const [ready, setReady] = useState(false);
  const [full, setFull] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef(0);
  const target = useRef(false);

  useEffect(() => {
    setReady(true);
    function finish() {
      cancelAnimationFrame(frame.current);
      const element = canvas.current;
      element?.getContext('2d')?.clearRect(0, 0, element.width, element.height);
      setFull(target.current);
    }
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    window.addEventListener('portfolio-motion-change', finish);
    preference.addEventListener('change', finish);
    return () => {
      cancelAnimationFrame(frame.current);
      window.removeEventListener('portfolio-motion-change', finish);
      preference.removeEventListener('change', finish);
    };
  }, []);

  function flip() {
    cancelAnimationFrame(frame.current);
    const next = !target.current;
    target.current = next;
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (!element || !context || matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off') {
      setFull(next);
      return;
    }
    // One canvas pixel is one printed square; no per-frame layout or device-pixel buffer.
    const cols = 30;
    const rows = Math.max(1, Math.round(cols * element.clientHeight / element.clientWidth));
    element.width = cols;
    element.height = rows;
    const ink = getComputedStyle(element).getPropertyValue('--summon-indigo').trim();
    let swapped = false;
    const start = performance.now();

    function draw(now: number) {
      const t = Math.min(1, (now - start) / 340);
      const coverage = 1 - Math.abs(2 * t - 1);
      context!.clearRect(0, 0, cols, rows);
      context!.fillStyle = ink;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const threshold = (bayer[(y % 4) * 4 + x % 4] + 0.25) / 16;
          if (threshold < coverage) context!.fillRect(x, y, 1, 1);
        }
      }
      if (!swapped && t >= 0.5) {
        setFull(next);
        swapped = true;
      }
      if (t < 1) frame.current = requestAnimationFrame(draw);
    }
    frame.current = requestAnimationFrame(draw);
  }

  return (
    <div className="summon-preview">
      <div className="summon-preview__frame" id="summon-screens">
        <img className="table-shot" hidden={full} src="/projects/summon-table.webp" width="487" height="648" loading="lazy"
          alt={es ? 'La mesa The curse of Stradh! en Summon. Una de cuatro plazas ocupada.' : 'The curse of Stradh! game listing on Summon, with one of four seats filled.'} />
        {full && <img className="phone-shot" src="/projects/summon-game.webp" width="583" height="1213"
          srcSet="/projects/summon-game-260.webp 260w, /projects/summon-game-400.webp 400w, /projects/summon-game.webp 583w"
          sizes="(max-width: 700px) 60vw, 260px"
          alt={es ? 'Pantalla completa de la partida en la app Summon.' : 'The full game listing screen in the Summon app.'} />}
        <canvas aria-hidden="true" ref={canvas} />
      </div>
      {ready
        ? <button className="preview-switch" type="button" onClick={flip} aria-controls="summon-screens">
            {full ? (es ? 'Ver la mesa' : 'View the table') : (es ? 'Ver pantalla completa' : 'View full screen')}
            <span aria-hidden="true">{full ? '−' : '+'}</span>
          </button>
        : <a className="preview-switch" href="/projects/summon-game.webp">{es ? 'Ver pantalla completa' : 'View full screen'} <span aria-hidden="true">+</span></a>}
    </div>
  );
}
