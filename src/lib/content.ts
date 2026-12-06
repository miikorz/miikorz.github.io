import manuscript from "../../CONTENT.md?raw";

export type Language = "en" | "es";

export interface ContentSection {
  title: string;
  paragraphs: string[];
  links: { label: string; href: string }[];
}

const sectionIds = [
  "intro", "zinklar", "architecture", "projects", "summon", "syncpal", "contact",
] as const;
type PortfolioContent = Record<(typeof sectionIds)[number], ContentSection>;

const languages = manuscript.replace(/<!--[\s\S]*?-->/g, "").trim().split(/^---[ \t]*\r?$/m);
if (languages.length !== 2) {
  throw new Error("CONTENT.md must have English and Spanish editions separated by a horizontal rule.");
}

export function getContent(language: Language): PortfolioContent {
  const markdown = languages[language === "en" ? 0 : 1].trim();
  const sections = markdown.split(/(?=^#{1,3} )/m);
  if (sections.length !== sectionIds.length) {
    throw new Error(`The ${language} edition of CONTENT.md must have one heading for each portfolio section.`);
  }

  const entries = sections.map((section, index) => {
    const [heading, ...lines] = section.trim().split(/\r?\n/);
    const content: ContentSection = {
      title: heading.replace(/^#{1,3} /, "").trim(),
      paragraphs: [],
      links: [],
    };

    for (const paragraph of lines.join("\n").trim().split(/\n\s*\n/)) {
      const text = paragraph.trim().replace(/\s*\n\s*/g, " ");
      if (!text) continue;

      // The manuscript puts project and contact links on their own row.
      const links = text.split(/\s*·\s*/).map((part) => part.match(/^\[([^\]]+)\]\(([^\s)]+)\)$/));
      if (links.every((link): link is RegExpMatchArray => link !== null)) {
        content.links.push(...links.map(([, label, href]) => ({ label, href })));
        continue;
      }
      content.paragraphs.push(text);
    }

    return [sectionIds[index], content] as const;
  });
  return Object.fromEntries(entries) as PortfolioContent;
}
