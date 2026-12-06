import { useEffect, useRef, type MouseEvent } from 'react';
import './stack-velocity.css';

const secondarySkills = ['DDD', 'AWS', 'Prisma', 'React Hooks', 'Redux', 'Redux-Saga', 'Apollo GraphQL', 'HTML5', 'CSS3', 'Sass', 'Tailwind CSS'];

// React Bits ScrollVelocity: wrap a repeated print by one measured copy and map
// scroll velocity to horizontal travel. This edition has zero idle velocity.
// https://reactbits.dev/text-animations/scroll-velocity
export default function StackVelocity({ lang }: { lang: 'en' | 'es' }) {
  const link = useRef<HTMLAnchorElement>(null);
  const title = lang === 'es'
    ? 'Leer sobre mi stack de React, TypeScript y Node.js'
    : 'Read about my React, TypeScript and Node.js stack';

  useEffect(() => {
    const element = link.current;
    const track = element?.querySelector<HTMLElement>('.stack-tape__track');
    const copy = track?.firstElementChild;
    const secondary = element?.querySelector<HTMLElement>('.stack-tape__secondary');
    const secondaryCopy = secondary?.firstElementChild;
    if (!element || !track || !copy || !secondary || !secondaryCopy) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let near = false;
    let lastY = window.scrollY;
    let lastTime = 0;
    let position = 0;
    let velocity = 0;
    let copyWidth = 0;
    let secondaryWidth = 0;
    let secondaryPosition = 0;
    let frame = 0;

    function moving() {
      return near && document.documentElement.dataset.motion !== 'off' && !reduced.matches;
    }

    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      position = 0;
      secondaryPosition = 0;
      velocity = 0;
      lastY = window.scrollY;
      track!.style.removeProperty('transform');
      secondary!.style.removeProperty('transform');
      element!.removeAttribute('data-moving');
    }

    function tick(time: number) {
      frame = 0;
      const delta = Math.min(42, Math.max(1, time - lastTime));
      lastTime = time;
      velocity *= Math.exp(-delta / 85);
      if (!moving() || !copyWidth) return;
      position = ((position + velocity * delta) % copyWidth + copyWidth) % copyWidth;
      if (secondaryWidth) {
        secondaryPosition = (secondaryPosition + velocity * delta * .46) % secondaryWidth;
        const offset = (secondaryPosition + secondaryWidth) % secondaryWidth - secondaryWidth;
        secondary!.style.transform = `translate3d(${offset}px,0,0)`;
      }
      const skew = Math.max(-3, Math.min(3, -velocity * 4));
      track!.style.transform = `translate3d(${-position}px,0,0) skewX(${skew}deg)`;
      if (Math.abs(velocity) > .003) {
        frame = requestAnimationFrame(tick);
      } else {
        track!.style.transform = `translate3d(${-position}px,0,0)`;
      }
    }

    function wake() {
      if (frame || !moving()) return;
      element!.setAttribute('data-moving', '');
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function scroll() {
      const currentY = window.scrollY;
      const change = currentY - lastY;
      lastY = currentY;
      if (!moving() || !change) return;
      velocity = Math.max(-1.1, Math.min(1.1, velocity + change * .0028));
      wake();
    }

    function nudge() {
      if (!moving()) return;
      velocity = .32;
      wake();
    }

    const visibility = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      lastY = window.scrollY;
      if (near) window.addEventListener('scroll', scroll, {passive: true});
      else {
        window.removeEventListener('scroll', scroll);
        reset();
      }
    }, {rootMargin: '40px 0px'});
    const resize = new ResizeObserver(() => {
      copyWidth = copy.getBoundingClientRect().width;
      secondaryWidth = secondaryCopy.getBoundingClientRect().width;
      reset();
    });
    resize.observe(copy);
    resize.observe(secondaryCopy);
    visibility.observe(element);
    element.addEventListener('pointerenter', nudge);
    element.addEventListener('focus', nudge);
    reduced.addEventListener('change', reset);
    window.addEventListener('portfolio-motion-change', reset);
    return () => {
      visibility.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll', scroll);
      element.removeEventListener('pointerenter', nudge);
      element.removeEventListener('focus', nudge);
      reduced.removeEventListener('change', reset);
      window.removeEventListener('portfolio-motion-change', reset);
      reset();
    };
  }, []);

  function openStory(event: MouseEvent<HTMLAnchorElement>) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const details = document.querySelector<HTMLDetailsElement>('#stack-reading');
    if (!details) return;
    details.open = true;
    const summary = details.querySelector('summary');
    // Keep fragment history and the native no-script reveal. Once the browser
    // has reached the paragraph, leave focus and reading position on its heading.
    if (summary) requestAnimationFrame(() => {
      summary.focus({preventScroll: true});
      summary.scrollIntoView({block: 'start', behavior: 'instant'});
    });
  }

  return (
    <a className="stack-tape" ref={link} href="#stack-story" onClick={openStory} aria-label={title}>
      <span className="stack-tape__track" aria-hidden="true">
        {Array.from({length: 6}, (_, i) => <span className="stack-tape__group" key={i}>
          <b>React</b><i>/</i><b>TypeScript</b><i>/</i><b>Node.js</b><i className="stack-tape__turn">↗</i>
        </span>)}
      </span>
      <span className="stack-tape__secondary" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => <span className="stack-tape__skills" key={i}>
          {secondarySkills.map(skill => <span key={skill}>{skill}</span>)}
        </span>)}
      </span>
    </a>
  );
}
