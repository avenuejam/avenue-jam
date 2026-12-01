// Canonical regional-leadership regions (README.md "Planned dashboards").
// Values match the free-text Chapter.region strings used elsewhere (see
// admin/chapters/page.tsx's REGION_ORDER, which imports the order from here).
//
// State Leads cover an entire state; Special Regional Coordinators cover a
// metro area within one. ChapterApplication has no region field of its own
// (only free-text city/state — see prisma/schema.prisma), so applications
// scoping for an SR falls back to `homeState`: an SR coordinator sees every
// pending application from their state, not just their metro area.
export type RegionType = "STATE" | "SPECIAL_REGION";

export type Region = {
  /** Matches Chapter.region exactly. */
  name: string;
  type: RegionType;
  /** The two-letter state an SR region sits in; used to scope applications (which only carry `state`). */
  homeState: string;
};

export const REGIONS: Region[] = [
  { name: "Florida State", type: "STATE", homeState: "FL" },
  { name: "New York State", type: "STATE", homeState: "NY" },
  { name: "New Jersey State", type: "STATE", homeState: "NJ" },
  { name: "Texas State", type: "STATE", homeState: "TX" },
  { name: "New York City SR", type: "SPECIAL_REGION", homeState: "NY" },
  { name: "Long Island SR", type: "SPECIAL_REGION", homeState: "NY" },
  { name: "Nashville SR", type: "SPECIAL_REGION", homeState: "TN" },
  { name: "Houston SR", type: "SPECIAL_REGION", homeState: "TX" },
  { name: "Dallas-Fort Worth SR", type: "SPECIAL_REGION", homeState: "TX" },
  { name: "Austin SR", type: "SPECIAL_REGION", homeState: "TX" },
  { name: "Miami-Dade SR", type: "SPECIAL_REGION", homeState: "FL" },
  { name: "Broward SR", type: "SPECIAL_REGION", homeState: "FL" },
];

export const REGION_NAMES = REGIONS.map((r) => r.name);

export function getRegion(name: string): Region | undefined {
  return REGIONS.find((r) => r.name === name);
}

/**
 * States (application.state values, e.g. "FL") a regional leader's
 * assignment should match against when scoping ChapterApplication rows,
 * which have no region field of their own.
 */
export function homeStatesForRegion(regionName: string): string[] {
  const region = getRegion(regionName);
  return region ? [region.homeState] : [];
}

/** Whether a ChapterApplication's free-text `state` falls within a region's scope. */
export function stateMatchesRegion(state: string, regionName: string): boolean {
  const allowed = homeStatesForRegion(regionName);
  return allowed.some((s) => s.toLowerCase() === state.trim().toLowerCase());
}
