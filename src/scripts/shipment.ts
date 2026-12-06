// ScrollTrigger follows one shipping label through the two systems.
// The adjacent button moves through the same two steps on a touch screen or keyboard.
async function enableShipment(ticket: HTMLElement) {
  const section = ticket.closest<HTMLElement>('#syncpal')!;
  const button = section.querySelector<HTMLButtonElement>('.dispatch-control')!;
  const text = button.querySelector('span')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 760px)');
  const motionAllowed = () => !reduce.matches && document.documentElement.dataset.motion !== 'off';
  const position = { value: 0 };
  let atPayPal = false;
  function paint(value: number) {
    position.value = value;
    atPayPal = value >= 0.5;
    ticket.style.setProperty('--route-progress', value.toFixed(3));
    ticket.dataset.platform = atPayPal ? 'paypal' : 'shopify';
    text.textContent = atPayPal ? button.dataset.shop! : button.dataset.pay!;
    button.classList.toggle('is-return', atPayPal);
  }
  paint(0);
  // Import only when the shipment reaches the viewport.
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
  gsap.registerPlugin(ScrollTrigger);
  let timeline: ReturnType<typeof ScrollTrigger.create> | undefined;
  let movement: ReturnType<typeof gsap.to> | undefined;
  function configure() {
    timeline?.kill();
    movement?.kill();
    if (desktop.matches && motionAllowed()) {
      timeline = ScrollTrigger.create({
        trigger: ticket, start: 'top 76%', end: 'bottom 28%',
        onUpdate(self) {
          movement?.kill();
          paint(self.progress);
        },
      });
    } else {
      paint(0);
    }
  }
  button.addEventListener('click', () => {
    const next = atPayPal ? 0 : 1;
    movement?.kill();
    if (!motionAllowed()) {
      paint(next);
      return;
    }
    movement = gsap.to(position, {
      value: next, duration: 0.46, ease: 'power2.inOut', onUpdate: () => paint(position.value),
    });
  });
  button.hidden = false;
  configure();
  reduce.addEventListener('change', configure);
  desktop.addEventListener('change', configure);
  window.addEventListener('portfolio-motion-change', configure);
  const project = document.getElementById('summon');
  if (project) new ResizeObserver(() => timeline?.refresh()).observe(project);
}

const ticket = document.querySelector<HTMLElement>('[data-shipment]');
if (ticket) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return;
    observer.disconnect();
    void enableShipment(ticket);
  }, { rootMargin: '350px' });
  observer.observe(ticket);
}
