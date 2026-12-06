import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { animateCrank, cylinderCenters, cylinderPose, revDuration } from './engine-mechanism';
import recording from './audio/v8-blip.m4a?url';
import './engine-rev.css';

// "v8 engine rev.wav" by overmedium, CC0. One throttle blip from the original
// binaural recording, trimmed, attenuated and faded locally.
// https://freesound.org/people/overmedium/sounds/651534/
export default function EngineRev({ lang }: { lang: 'en' | 'es' }) {
  const [ready, setReady] = useState(false);
  const [muted, setMuted] = useState(false);
  const [firing, setFiring] = useState<'burst' | 'quiet'>();
  const diagram = useRef<SVGSVGElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const resetCrank = useRef<() => void>(undefined);
  const timer = useRef(0);
  const activation = useRef(0);
  const es = lang === 'es';

  function stopVisual() {
    clearTimeout(timer.current);
    timer.current = 0;
    resetCrank.current?.();
    resetCrank.current = undefined;
    setFiring(undefined);
  }

  useEffect(() => {
    const player = audio.current!;
    let soundOff = false;
    try { soundOff = localStorage.getItem('portfolio-engine-muted') === 'true'; } catch { /* Optional preference. */ }
    setMuted(soundOff);
    if (!soundOff) player.preload = 'auto';
    setReady(true);
    function stopAll() {
      activation.current++;
      player.pause();
      stopVisual();
    }
    function onVisibility() {
      if (document.hidden) stopAll();
    }
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    window.addEventListener('portfolio-motion-change', stopVisual);
    preference.addEventListener('change', stopVisual);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', stopAll);
    return () => {
      stopAll();
      window.removeEventListener('portfolio-motion-change', stopVisual);
      preference.removeEventListener('change', stopVisual);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', stopAll);
    };
  }, []);

  function rev() {
    const player = audio.current!;
    const id = ++activation.current;
    stopVisual();
    const startVisual = () => {
      if (id !== activation.current || !diagram.current) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.dataset.motion === 'off';
      setFiring(reduced ? 'quiet' : 'burst');
      if (!reduced) resetCrank.current = animateCrank(diagram.current);
      timer.current = window.setTimeout(stopVisual, revDuration * 1000);
    };
    if (muted) {
      startVisual();
      return;
    }
    player.currentTime = 0;
    // The animation begins when the browser actually starts playback, even
    // when the first tap has to wait for the local audio file.
    void player.play().then(startVisual, startVisual);
  }

  function toggleSound() {
    if (!muted) audio.current?.pause();
    setMuted(!muted);
    try { localStorage.setItem('portfolio-engine-muted', String(!muted)); } catch { /* Session-only fallback. */ }
  }

  return (
    <div className="engine-rev" data-firing={firing}>
      <div className="engine-rev__gauge" aria-hidden="true">
        <svg ref={diagram} className="engine-rev__diagram" viewBox="0 0 109 50" fill="none">
          <path className="engine-rev__case" d="M2 5v33l8 9h88l9-9V5 M4 3h101 M6 45h97" />
          <path className="engine-rev__shaft" d="M4 37h101" />
          {cylinderCenters.map((x, i) => {
            const {pinX, pinY, pistonY} = cylinderPose(i, 0);
            return <g data-cylinder="" key={x}>
              <path className="engine-rev__bore" d={`M${x-9} 7v19m18-19v19`}/>
              <circle className="engine-rev__journal" cx={x} cy="37" r="6.8"/>
              <path data-linkage="" className="engine-rev__rod" d={`M${x} ${pistonY}L${pinX} ${pinY}L${x} 37`}/>
              <circle data-pin="" className="engine-rev__pin" cx={pinX} cy={pinY} r="1.8"/>
              <g data-piston="" transform={`translate(0 ${pistonY})`}>
                <path className="engine-rev__crown" d={`M${x-6.5} -6h13v6l-2 2h-9l-2-2z`}/>
                <path className="engine-rev__ring" d={`M${x-5.8} -3.2h11.6`}/>
              </g>
            </g>;
          })}
        </svg>
        {/* Shrinking radial strokes after React Bits ClickSpark (reactbits.dev/animations/click-spark). */}
        {firing === 'burst' && <span className="engine-rev__sparks">
          {Array.from({ length: 7 }, (_, i) => <i key={i} style={{'--angle': `${i * 360 / 7}deg`} as CSSProperties}/>)}
        </span>}
      </div>
      <button type="button" className="engine-rev__control" hidden={!ready} onClick={rev}
        aria-description={muted ? undefined : (es ? 'Reproduce el sonido de un motor V8.' : 'Plays the sound of a V8 engine.')}>
        {es ? 'Acelera' : 'Rev it'}<span aria-hidden="true">↗</span>
      </button>
      <button type="button" className="engine-rev__mute" hidden={!ready} onClick={toggleSound} aria-pressed={muted}
        aria-label={es ? 'Silenciar el motor' : 'Mute engine sound'}
        title={muted ? (es ? 'Activar sonido' : 'Turn sound on') : (es ? 'Silenciar el motor' : 'Mute engine sound')}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 9h4l5-4v14l-5-4H3z"/>
          {muted ? <path d="m16 9 5 6m0-6-5 6"/> : <path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>}
        </svg>
      </button>
      <audio ref={audio} src={recording} preload="none" hidden />
    </div>
  );
}
