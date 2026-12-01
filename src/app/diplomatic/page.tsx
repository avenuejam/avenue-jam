import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { Section, SectionHeading } from "@/components/Section";
import { Button } from "@/components/Button";
import { getContentValue } from "@/lib/data/content";

export const metadata: Metadata = {
  title: "Diplomatic Section",
  description:
    "The AVENUE JAM Diplomatic Section connects students to international diplomacy, including United Nations events. Based in New York City, open to students nationwide.",
};

// "Diplomatic Section" in the United Nations' six official working
// languages — a stylistic nod to international affairs, not a claim of UN
// affiliation, accreditation, or recognition (see the disclaimer below).
// English is the page's own title, so only the other five appear here.
const TRANSLATIONS = [
  { code: "FR", language: "Français", text: "Section Diplomatique" },
  { code: "ES", language: "Español", text: "Sección Diplomática" },
  { code: "AR", language: "العربية", text: "القسم الدبلوماسي", dir: "rtl" as const },
  { code: "ZH", language: "中文", text: "外交处" },
  { code: "RU", language: "Русский", text: "Дипломатический отдел" },
];

const PILLARS = [
  {
    title: "United Nations Exposure",
    body: "Opportunities for students to attend United Nations events and other international diplomacy convenings in New York City.",
  },
  {
    title: "Open Nationwide",
    body: "Based in New York City, but open to AVENUE JAM students from any chapter across the country.",
  },
  {
    title: "Youth Participation",
    body: "A way for students to take part directly in global diplomacy, not just learn about it from a classroom.",
  },
];

const EXPLORE_LINKS = [
  {
    title: "Diplomatic Representatives",
    body: "Meet the students and staff leading AVENUE JAM's Diplomatic Section.",
    href: "/diplomatic/leadership",
  },
  {
    title: "Programs & Initiatives",
    body: "How the Diplomatic Section connects students to international diplomacy, including UN events in New York City.",
    href: "/diplomatic/programs",
  },
  {
    title: "News & Announcements",
    body: "Updates and announcements from the Diplomatic Section.",
    href: "/diplomatic/news",
  },
  {
    title: "Events",
    body: "UN visits, conferences, and other Diplomatic Section events.",
    href: "/diplomatic/events",
  },
];

export default async function DiplomaticSectionPage() {
  const [overview, mandate] = await Promise.all([
    getContentValue("diplomatic.overview"),
    getContentValue("diplomatic.mandate"),
  ]);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-500">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, white 1px, transparent 1px), radial-gradient(circle at 60% 70%, white 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <Container className="relative py-20 sm:py-28">
          <p className="text-sm font-semibold uppercase tracking-wider text-white/90">
            AVENUE JAM Diplomatic Section
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-6xl">Diplomatic Section</h1>

          <style>{`
            @keyframes dipFloatA { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(5px, -12px); } }
            @keyframes dipFloatB { 0%, 100% { transform: translate(0, 4px); } 50% { transform: translate(-7px, -6px); } }
            @keyframes dipFloatC { 0%, 100% { transform: translate(0, -5px); } 50% { transform: translate(6px, 9px); } }
          `}</style>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            {TRANSLATIONS.map((t, i) => (
              <div
                key={t.language}
                style={{
                  animation: `${["dipFloatA", "dipFloatB", "dipFloatC"][i % 3]} ${7 + i}s ease-in-out infinite`,
                  animationDelay: `${i * 0.5}s`,
                }}
                className="flex items-center gap-3 rounded-full border border-white/15 bg-white/10 px-4 py-2 shadow-sm backdrop-blur-sm transition-colors hover:bg-white/15"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-[10px] font-bold tracking-wide text-white">
                  {t.code}
                </span>
                <div>
                  <p dir={t.dir} className="text-sm font-semibold leading-tight text-white">
                    {t.text}
                  </p>
                  <p className="text-[10px] uppercase tracking-wide text-white/50">{t.language}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-10 max-w-2xl text-lg leading-relaxed text-white/95">{overview}</p>
        </Container>
      </section>

      <Section>
        <SectionHeading eyebrow="Mission & Mandate" title="Our Mandate" description={mandate} />
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {PILLARS.map((pillar) => (
            <div key={pillar.title} className="rounded-xl border border-neutral-200 bg-white p-6">
              <h3 className="font-semibold text-brand-950">{pillar.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{pillar.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-sm text-neutral-500">
          The Diplomatic Section is a program of AVENUE JAM, not a separate organization, and does not claim
          diplomatic recognition, governmental authority, or official accreditation with any international body.
        </p>
      </Section>

      <Section tone="neutral">
        <SectionHeading eyebrow="Explore" title="Learn more" />
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {EXPLORE_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex flex-col rounded-xl border border-neutral-200 bg-white p-6 transition-colors hover:border-brand-300 hover:shadow-md"
            >
              <h3 className="font-semibold text-brand-950">{link.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-neutral-600">{link.body}</p>
              <span className="mt-4 text-sm font-semibold text-brand-700">Learn more &rarr;</span>
            </Link>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Button href="/diplomatic/apply" size="lg">
            Apply to the Diplomatic Section &rarr;
          </Button>
        </div>
      </Section>
    </>
  );
}
