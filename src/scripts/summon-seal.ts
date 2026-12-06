const stage = document.querySelector<HTMLElement>('.summon-edition');
const seal = stage?.querySelector<HTMLElement>('.summon-seal');

async function followScroll(stage: HTMLElement, seal: HTMLElement) {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
  gsap.registerPlugin(ScrollTrigger);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let turn: ReturnType<typeof gsap.fromTo> | undefined;

  function setMotion() {
    turn?.scrollTrigger?.kill(false);
    turn?.kill();
    if (reduce.matches) {
      gsap.set(seal, { clearProps: 'transform' });
      return;
    }
    if (document.documentElement.dataset.motion === 'off') return;
    turn = gsap.fromTo(seal, { rotation: -105 }, {
      rotation: 165,
      ease: 'none',
      scrollTrigger: { trigger: stage, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  }

  reduce.addEventListener('change', setMotion);
  window.addEventListener('portfolio-motion-change', setMotion);
  setMotion();
}

if (stage && seal) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return;
    observer.disconnect();
    void followScroll(stage, seal);
  }, { rootMargin: '350px' });
  observer.observe(stage);
}
