import type { PointerEvent } from "react";

interface Props {
  project: string;
  lang: "en" | "es";
  paragraphs: string[];
}

// Pointer-local light from React Bits' SpotlightCard.
// https://reactbits.dev/components/spotlight-card
function moveHighlight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse" || !matchMedia("(prefers-reduced-motion: no-preference)").matches || document.documentElement.dataset.motion === 'off') return;
  const control = event.currentTarget;
  const bounds = control.getBoundingClientRect();
  control.style.setProperty("--light-x", `${event.clientX - bounds.left}px`);
  control.style.setProperty("--light-y", `${event.clientY - bounds.top}px`);
}

export default function ProjectDetails({ project, lang, paragraphs }: Props) {
  const es = lang === "es";
  const label = project === "summon"
    ? (es ? "Cómo lancé Summon" : "How I launched Summon")
    : (es ? "Cómo lo construí" : "How I built the sync");
  return (
    <details className="project-details" data-project-details={project} suppressHydrationWarning>
      <summary onPointerMove={moveHighlight}>
        <span>{label}</span>
        <span className="project-details__icon" aria-hidden="true">⌄</span>
      </summary>
      <div className="project-details__copy">
        {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
    </details>
  );
}
