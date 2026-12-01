// Registry of the specific, named text blocks that are dashboard-editable
// via /admin/content (Draft -> Publish). This is deliberately not a generic
// page-builder — see README.md's Phase 4 section for what's in vs. out of
// scope. Structured content (program topic lists, JAM values, chapter
// records, etc.) stays in source/DB models built for lists of records, not
// single free-text blocks.
export const CONTENT_KEYS = [
  {
    key: "homepage.headline",
    label: "Homepage — Main Headline",
    page: "Homepage",
    fallback: "Educating the next generation of civic and human rights leaders.",
  },
  {
    key: "homepage.intro",
    label: "Homepage — Introduction",
    page: "Homepage",
    fallback:
      "A youth-led, nonpartisan nonprofit delivering civic, legal, and human rights education to America's youth through a national, school-by-school chapter model.",
  },
  {
    key: "homepage.cta",
    label: "Homepage — Call-to-Action Heading",
    page: "Homepage",
    fallback: "A National Youth-Led Nonprofit",
  },
  {
    key: "diplomatic.overview",
    label: "Diplomatic Section — Overview",
    page: "Diplomatic Section",
    fallback:
      "AVENUE JAM's Diplomatic Section connects students to international diplomacy — including opportunities to attend United Nations events. The program is currently based in New York City and open to AVENUE JAM students nationwide.",
  },
  {
    key: "diplomatic.mandate",
    label: "Diplomatic Section — Mission & Mandate",
    page: "Diplomatic Section",
    fallback:
      "The Diplomatic Section extends AVENUE JAM's commitment to civic and human rights education into the world of international diplomacy, giving students direct exposure to global institutions like the United Nations. The program currently operates out of New York City and is open to students from any AVENUE JAM chapter nationwide.",
  },
] as const;

export type ContentKey = (typeof CONTENT_KEYS)[number]["key"];
