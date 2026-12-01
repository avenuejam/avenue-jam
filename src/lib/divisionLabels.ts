import type { LeadershipDivision } from "@prisma/client";

export const DIVISION_LABELS: Record<LeadershipDivision, string> = {
  EXECUTIVE_OFFICE: "Office of the Executive Director",
  EXECUTIVE_BOARD: "Office of the National Executive Board",
  NATIONAL_CENTRAL_OPERATIONS: "Department of National Central Operations",
  GEOGRAPHIC_LEADERSHIP: "Geographic Leadership",
  DIPLOMATIC_SECTION: "AVENUE JAM Diplomatic Section",
  CHAPTER_LEADERSHIP: "Chapter Leadership",
};

export const DIVISION_ORDER: LeadershipDivision[] = [
  "EXECUTIVE_OFFICE",
  "EXECUTIVE_BOARD",
  "NATIONAL_CENTRAL_OPERATIONS",
  "GEOGRAPHIC_LEADERSHIP",
  "DIPLOMATIC_SECTION",
  "CHAPTER_LEADERSHIP",
];
