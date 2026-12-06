import { gsap } from 'gsap';

export const revDuration = 1.7;
export const cylinderCenters = [15, 41, 67, 93];
const crankY = 37;
const crankRadius = 5.2;
const rodLength = 17;

export function cylinderPose(index: number, degrees: number) {
  const phase = index === 1 || index === 2 ? Math.PI : 0;
  const angle = degrees * Math.PI / 180 + phase + 0.6;
  const dx = crankRadius * Math.sin(angle);
  const x = cylinderCenters[index];
  const pinX = x + dx;
  const pinY = crankY - crankRadius * Math.cos(angle);
  const pistonY = pinY - Math.sqrt(rodLength * rodLength - dx * dx);
  return { x, pinX, pinY, pistonY };
}

export function animateCrank(element: SVGSVGElement) {
  const cylinders = Array.from(element.querySelectorAll<SVGGElement>('[data-cylinder]'), group => ({
    piston: group.querySelector<SVGGElement>('[data-piston]')!,
    linkage: group.querySelector<SVGPathElement>('[data-linkage]')!,
    pin: group.querySelector<SVGCircleElement>('[data-pin]')!,
  }));
  const drive = { degrees: 0 };
  function draw() {
    cylinders.forEach(({ piston, linkage, pin }, i) => {
      const { x, pinX, pinY, pistonY } = cylinderPose(i, drive.degrees);
      piston.setAttribute('transform', `translate(0 ${pistonY.toFixed(2)})`);
      linkage.setAttribute('d', `M${x} ${pistonY.toFixed(2)} L${pinX.toFixed(2)} ${pinY.toFixed(2)} L${x} ${crankY}`);
      pin.setAttribute('cx', pinX.toFixed(2));
      pin.setAttribute('cy', pinY.toFixed(2));
    });
  }
  // The cutaway slows the shaft so its geometry remains legible. The speed
  // ramps follow the attack, crest and exhaust decay of the recorded blip.
  const timeline = gsap.timeline({ onUpdate: draw });
  timeline.to(drive, { degrees: 220, duration: 0.3, ease: 'power1.in' })
    .to(drive, { degrees: 790, duration: 0.48, ease: 'none' })
    .to(drive, { degrees: 1280, duration: 0.54, ease: 'power1.out' })
    .to(drive, { degrees: 1440, duration: 0.38, ease: 'power2.out' });
  return () => {
    timeline.kill();
    drive.degrees = 0;
    draw();
  };
}
