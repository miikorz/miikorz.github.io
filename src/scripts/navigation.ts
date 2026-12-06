const chapterIds = [
  "intro",
  "about",
  "zinklar",
  "architecture",
  "projects",
  "summon",
  "syncpal",
  "contact",
];
const chapters = chapterIds.flatMap((id) => {
  const section = document.getElementById(id);
  return section ? [section] : [];
});
const projectIds = ["summon", "syncpal"];

function projectDetails(id: string) {
  return document
    .getElementById(id)
    ?.querySelector<HTMLDetailsElement>("details[data-project-details]");
}

function activeChapter() {
  const readingLine = Math.min(window.innerHeight / 3, 240);
  let active = chapters[0];
  for (const chapter of chapters) {
    if (chapter.getBoundingClientRect().top <= readingLine) active = chapter;
  }
  if (
    window.scrollY > 0 &&
    window.scrollY + window.innerHeight >=
      document.documentElement.scrollHeight - 2
  ) {
    return chapters.at(-1)?.id;
  }
  return active?.id;
}

for (const link of document.querySelectorAll<HTMLAnchorElement>(
  "a[data-language-switch]",
)) {
  const destination = new URL(link.href);
  function updateDestination() {
    const url = new URL(destination);
    const openProjects = projectIds.filter((id) => projectDetails(id)?.open);
    if (openProjects.length)
      url.searchParams.set("open", openProjects.join(","));
    const readingPanel = Array.from(
      document.querySelectorAll<HTMLDetailsElement>(".engineering-panel"),
    ).findIndex((panel) => panel.open);
    const chapter = activeChapter();
    if (chapter === "architecture")
      url.searchParams.set("reading", String(readingPanel));
    url.hash = chapter && chapter !== "intro" ? chapter : "";
    link.href = url.href;
  }
  link.addEventListener("focus", updateDestination);
  link.addEventListener("pointerdown", updateDestination);
  link.addEventListener("click", updateDestination);
}

const requestedProjects =
  new URLSearchParams(location.search).get("open")?.split(",") ?? [];
for (const id of projectIds) {
  const details = projectDetails(id);
  if (details && requestedProjects.includes(id)) details.open = true;
}

const panels = Array.from(
  document.querySelectorAll<HTMLDetailsElement>(".engineering-panel"),
);
const reading = new URLSearchParams(location.search).get("reading");
if (reading !== null && /^(-1|[0-2])$/.test(reading)) {
  panels.forEach((panel, index) => {
    panel.open = index === Number(reading);
  });
}

const navLinks = document.querySelectorAll<HTMLAnchorElement>(
  "[data-chapter-link]",
);
let scheduled = false;
function updateActiveLink() {
  scheduled = false;
  const chapter = activeChapter();
  const group =
    chapter === "architecture"
      ? "zinklar"
      : projectIds.includes(chapter ?? "")
        ? "projects"
        : chapter;
  for (const link of navLinks) {
    if (link.hash === "#" + group)
      link.setAttribute("aria-current", "location");
    else if (link.hasAttribute("aria-current"))
      link.removeAttribute("aria-current");
  }
}
function scheduleUpdate() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(updateActiveLink);
}
window.addEventListener("scroll", scheduleUpdate, { passive: true });
window.addEventListener("resize", scheduleUpdate);
updateActiveLink();
