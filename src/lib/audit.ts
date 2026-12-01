import { prisma } from "@/lib/prisma";

/**
 * Records an administrative action for the dashboard activity feed and the
 * audit trail. Fire-and-forget from the caller's perspective — failures are
 * swallowed (logged) rather than breaking the action that triggered them;
 * the audit trail should never be the reason a legitimate admin action fails.
 */
export async function logAudit(entry: {
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  actorId?: string;
}) {
  try {
    await prisma.auditLog.create({ data: entry });
  } catch (error) {
    console.error("Failed to write audit log entry", entry, error);
  }
}
