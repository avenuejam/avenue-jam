"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePortalSession, requireOwnChapter, requireDiplomaticSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const schema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, "Please enter a slug.")
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens."),
  title: z.string().trim().min(2, "Please enter a title."),
  scope: z.enum(["NATIONAL", "REGIONAL", "CHAPTER", "DIPLOMATIC"]),
  startsAt: z.string().trim().min(1, "Please choose a start date/time."),
  endsAt: z.string().trim().optional(),
  location: z.string().trim().min(2, "Please enter a location."),
  description: z.string().trim().min(10, "Please enter a description (at least 10 characters)."),
  registerUrl: z.string().trim().optional(),
  chapterId: z.string().trim().optional(),
});

export type EventFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof z.infer<typeof schema>, string>>;
};

function toEventData(parsed: z.infer<typeof schema>) {
  return {
    slug: parsed.slug,
    title: parsed.title,
    scope: parsed.scope,
    startsAt: new Date(parsed.startsAt),
    endsAt: parsed.endsAt ? new Date(parsed.endsAt) : null,
    location: parsed.location,
    description: parsed.description,
    registerUrl: parsed.registerUrl || null,
    chapterId: parsed.chapterId || null,
  };
}

export async function createEvent(
  _prevState: EventFormState,
  formData: FormData,
): Promise<EventFormState> {
  await requirePortalSession();

  const parsed = schema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: EventFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as keyof z.infer<typeof schema>] = issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  const existing = await prisma.event.findUnique({ where: { slug: parsed.data.slug } });
  if (existing) {
    return {
      status: "error",
      message: "An event with that slug already exists.",
      fieldErrors: { slug: "This slug is taken." },
    };
  }

  await prisma.event.create({ data: toEventData(parsed.data) });
  revalidatePath("/admin/events");
  revalidatePath("/events");
  revalidatePath("/");
  redirect("/admin/events");
}

export async function updateEvent(
  id: string,
  _prevState: EventFormState,
  formData: FormData,
): Promise<EventFormState> {
  await requirePortalSession();

  const parsed = schema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: EventFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as keyof z.infer<typeof schema>] = issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  const existing = await prisma.event.findUnique({ where: { slug: parsed.data.slug } });
  if (existing && existing.id !== id) {
    return {
      status: "error",
      message: "An event with that slug already exists.",
      fieldErrors: { slug: "This slug is taken." },
    };
  }

  await prisma.event.update({ where: { id }, data: toEventData(parsed.data) });
  revalidatePath("/admin/events");
  revalidatePath("/events");
  revalidatePath("/");
  redirect("/admin/events");
}

export async function deleteEvent(id: string) {
  await requirePortalSession();
  await prisma.event.delete({ where: { id } });
  revalidatePath("/admin/events");
  revalidatePath("/events");
  revalidatePath("/");
}

// --- Chapter-leadership self-service (own chapter's events only) ---
//
// scope and chapterId are never taken from the submitted form — always
// forced to CHAPTER / the caller's own chapter, regardless of what a
// (reused) EventForm's hidden fields might contain.

const ownEventSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, "Please enter a slug.")
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens."),
  title: z.string().trim().min(2, "Please enter a title."),
  startsAt: z.string().trim().min(1, "Please choose a start date/time."),
  endsAt: z.string().trim().optional(),
  location: z.string().trim().min(2, "Please enter a location."),
  description: z.string().trim().min(10, "Please enter a description (at least 10 characters)."),
  registerUrl: z.string().trim().optional(),
});

export type OwnEventFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof z.infer<typeof ownEventSchema>, string>>;
};

function toOwnEventData(parsed: z.infer<typeof ownEventSchema>, chapterId: string) {
  return {
    slug: parsed.slug,
    title: parsed.title,
    scope: "CHAPTER" as const,
    startsAt: new Date(parsed.startsAt),
    endsAt: parsed.endsAt ? new Date(parsed.endsAt) : null,
    location: parsed.location,
    description: parsed.description,
    registerUrl: parsed.registerUrl || null,
    chapterId,
  };
}

export async function createOwnChapterEvent(
  _prevState: OwnEventFormState,
  formData: FormData,
): Promise<OwnEventFormState> {
  const { chapter } = await requireOwnChapter();

  const parsed = ownEventSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: OwnEventFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as keyof z.infer<typeof ownEventSchema>] = issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  const existing = await prisma.event.findUnique({ where: { slug: parsed.data.slug } });
  if (existing) {
    return {
      status: "error",
      message: "An event with that slug already exists.",
      fieldErrors: { slug: "This slug is taken." },
    };
  }

  await prisma.event.create({ data: toOwnEventData(parsed.data, chapter.id) });
  revalidatePath("/admin/my-chapter/events");
  revalidatePath("/events");
  revalidatePath("/");
  redirect("/admin/my-chapter/events");
}

export async function updateOwnChapterEvent(
  id: string,
  _prevState: OwnEventFormState,
  formData: FormData,
): Promise<OwnEventFormState> {
  const { chapter } = await requireOwnChapter();

  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing || existing.chapterId !== chapter.id) {
    return { status: "error", message: "This event doesn't belong to your chapter." };
  }

  const parsed = ownEventSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: OwnEventFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as keyof z.infer<typeof ownEventSchema>] = issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  const slugTaken = await prisma.event.findUnique({ where: { slug: parsed.data.slug } });
  if (slugTaken && slugTaken.id !== id) {
    return {
      status: "error",
      message: "An event with that slug already exists.",
      fieldErrors: { slug: "This slug is taken." },
    };
  }

  await prisma.event.update({ where: { id }, data: toOwnEventData(parsed.data, chapter.id) });
  revalidatePath("/admin/my-chapter/events");
  revalidatePath("/events");
  revalidatePath("/");
  redirect("/admin/my-chapter/events");
}

export async function deleteOwnChapterEvent(id: string) {
  const { chapter } = await requireOwnChapter();

  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing || existing.chapterId !== chapter.id) return;

  await prisma.event.delete({ where: { id } });
  revalidatePath("/admin/my-chapter/events");
  revalidatePath("/events");
  revalidatePath("/");
}

// --- Diplomatic Section (own scope's events only) ---
//
// scope and chapterId are never taken from the submitted form — always
// forced to DIPLOMATIC / null, same discipline as the chapter-leadership
// actions above.

export async function createDiplomaticEvent(
  _prevState: OwnEventFormState,
  formData: FormData,
): Promise<OwnEventFormState> {
  const session = await requireDiplomaticSession();

  const parsed = ownEventSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: OwnEventFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as keyof z.infer<typeof ownEventSchema>] = issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  const existing = await prisma.event.findUnique({ where: { slug: parsed.data.slug } });
  if (existing) {
    return {
      status: "error",
      message: "An event with that slug already exists.",
      fieldErrors: { slug: "This slug is taken." },
    };
  }

  const created = await prisma.event.create({
    data: { ...toOwnEventData(parsed.data, ""), scope: "DIPLOMATIC", chapterId: null },
  });

  await logAudit({
    action: "diplomatic.event.created",
    entityType: "Event",
    entityId: created.id,
    summary: `Diplomatic Section event "${created.title}" created`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/diplomatic/events");
  revalidatePath("/diplomatic/events");
  revalidatePath("/events");
  revalidatePath("/");
  redirect("/admin/diplomatic/events");
}

export async function updateDiplomaticEvent(
  id: string,
  _prevState: OwnEventFormState,
  formData: FormData,
): Promise<OwnEventFormState> {
  const session = await requireDiplomaticSession();

  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing || existing.scope !== "DIPLOMATIC") {
    return { status: "error", message: "This event isn't a Diplomatic Section event." };
  }

  const parsed = ownEventSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: OwnEventFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as keyof z.infer<typeof ownEventSchema>] = issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  const slugTaken = await prisma.event.findUnique({ where: { slug: parsed.data.slug } });
  if (slugTaken && slugTaken.id !== id) {
    return {
      status: "error",
      message: "An event with that slug already exists.",
      fieldErrors: { slug: "This slug is taken." },
    };
  }

  await prisma.event.update({
    where: { id },
    data: { ...toOwnEventData(parsed.data, ""), scope: "DIPLOMATIC", chapterId: null },
  });

  await logAudit({
    action: "diplomatic.event.updated",
    entityType: "Event",
    entityId: id,
    summary: `Diplomatic Section event "${parsed.data.title}" updated`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/diplomatic/events");
  revalidatePath("/diplomatic/events");
  revalidatePath("/events");
  revalidatePath("/");
  redirect("/admin/diplomatic/events");
}

export async function deleteDiplomaticEvent(id: string) {
  const session = await requireDiplomaticSession();

  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing || existing.scope !== "DIPLOMATIC") return;

  await prisma.event.delete({ where: { id } });

  await logAudit({
    action: "diplomatic.event.deleted",
    entityType: "Event",
    entityId: id,
    summary: `Diplomatic Section event "${existing.title}" deleted`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/diplomatic/events");
  revalidatePath("/diplomatic/events");
  revalidatePath("/events");
  revalidatePath("/");
}
