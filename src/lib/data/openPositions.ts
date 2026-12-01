import { prisma } from "@/lib/prisma";
import { OPEN_POSITIONS } from "@/lib/constants";
import type { UserRole } from "@prisma/client";

// National corporate-team positions that map 1:1 to an account role — if any
// active user already holds the role, the position is no longer "open".
// ("Fundraising Officer" has no corresponding UserRole yet, so it can't be
// tracked this way and always shows as open, same as before this change.)
const SINGLE_ROLE_POSITIONS: Record<string, UserRole> = {
  "Director of National Central Operations": "DIRECTOR_OF_NATIONAL_CENTRAL_OPERATIONS",
  "Curriculum Liaison": "PROGRAMS_CURRICULUM_OFFICER",
  "Communications Officer": "COMMUNICATIONS_OFFICER",
  "Recruitment Officer": "RECRUITMENT_OUTREACH_OFFICER",
};

// Region display text, matching src/lib/regions.ts region names to the
// public-facing labels (with example cities) previously hardcoded on
// /get-involved. Order below matches the original page's display order.
const REGION_DISPLAY: Record<string, string> = {
  "Houston SR": "Houston",
  "Austin SR": "Austin",
  "Dallas-Fort Worth SR": "Dallas–Fort Worth",
  "Miami-Dade SR": "Miami-Dade County",
  "Broward SR": "Broward County",
  "New York City SR": "New York City",
  "Long Island SR": "Long Island",
  "Nashville SR": "Nashville",
  "Texas State": "Texas State (ex. Houston, Austin, Dallas–Fort Worth)",
  "New York State": "New York State (ex. New York, Brooklyn, Queens, Richmond, Bronx)",
  "Florida State": "Florida State (ex. Miami-Dade, Broward)",
};

const SRC_REGION_ORDER = [
  "Houston SR",
  "Austin SR",
  "Dallas-Fort Worth SR",
  "Miami-Dade SR",
  "Broward SR",
  "New York City SR",
  "Long Island SR",
  "Nashville SR",
];

const STATE_LEAD_REGION_ORDER = ["Texas State", "New York State", "Florida State", "New Jersey State"];

export type OpenPosition = { label: string; regions?: string[] };

/**
 * The corporate-team positions still open for applicants, derived from who
 * currently holds each role/region rather than a static list — appointing a
 * State Lead, Special Regional Coordinator, or any other mapped role
 * automatically removes it (or just their region) from this list.
 */
export async function getOpenPositions(): Promise<OpenPosition[]> {
  const relevantRoles = [
    ...Object.values(SINGLE_ROLE_POSITIONS),
    "STATE_LEAD",
    "SPECIAL_REGIONAL_COORDINATOR",
  ] as UserRole[];

  const activeHolders = await prisma.user.findMany({
    where: { active: true, role: { in: relevantRoles } },
    select: { role: true, regionAssignment: true },
  });

  const filledRoles = new Set(activeHolders.map((u) => u.role));
  const filledRegions = new Set(
    activeHolders
      .filter((u) => u.role === "STATE_LEAD" || u.role === "SPECIAL_REGIONAL_COORDINATOR")
      .map((u) => u.regionAssignment)
      .filter((r): r is string => Boolean(r)),
  );

  const positions: OpenPosition[] = [];
  for (const label of OPEN_POSITIONS) {
    if (label === "Other / Not Listed") continue;

    if (label === "Special Regional Coordinator") {
      const regions = SRC_REGION_ORDER.filter((r) => !filledRegions.has(r)).map((r) => REGION_DISPLAY[r] ?? r);
      if (regions.length > 0) positions.push({ label, regions });
      continue;
    }

    if (label === "State Lead") {
      const regions = STATE_LEAD_REGION_ORDER.filter((r) => !filledRegions.has(r)).map((r) => REGION_DISPLAY[r] ?? r);
      if (regions.length > 0) positions.push({ label, regions });
      continue;
    }

    const mappedRole = SINGLE_ROLE_POSITIONS[label];
    if (mappedRole && filledRoles.has(mappedRole)) continue;

    positions.push({ label });
  }

  return positions;
}

/** Flat label list (open positions + "Other / Not Listed"), for the interview-request form's dropdown. */
export async function getOpenPositionLabels(): Promise<string[]> {
  const positions = await getOpenPositions();
  return [...positions.map((p) => p.label), "Other / Not Listed"];
}
