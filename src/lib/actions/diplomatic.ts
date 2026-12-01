"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { requireDiplomaticSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

// --- Representatives (OrganizationalProfile + DiplomaticAssignment) ---

const representativeSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter a full name."),
  role: z.string().trim().min(2, "Please enter a role/title."),
  country: z.string().trim().optional(),
  region: z.string().trim().optional(),
  delegationId: z.string().trim().optional(),
  bio: z.string().trim().optional(),
  email: z.string().trim().email("Please enter a valid email address.").optional().or(z.literal("")),
  publicVisible: z.enum(["true", "false"]).optional(),
});

export type RepresentativeFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof z.infer<typeof representativeSchema>, string>>;
};

async function uploadPhotoIfPresent(formData: FormData): Promise<string | undefined> {
  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) return undefined;
  if (file.size > MAX_PHOTO_BYTES) throw new Error(`"${file.name}" exceeds the 5MB photo limit.`);
  const blob = await put(`profiles/${crypto.randomUUID()}-${file.name}`, file, { access: "private" });
  return blob.url;
}

export async function createRepresentative(
  _prevState: RepresentativeFormState,
  formData: FormData,
): Promise<RepresentativeFormState> {
  const session = await requireDiplomaticSession();

  const parsed = representativeSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: RepresentativeFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as keyof z.infer<typeof representativeSchema>] = issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  let photoUrl: string | undefined;
  try {
    photoUrl = await uploadPhotoIfPresent(formData);
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "Could not upload photo." };
  }

  const profile = await prisma.organizationalProfile.create({
    data: {
      fullName: parsed.data.fullName,
      title: parsed.data.role,
      division: "DIPLOMATIC_SECTION",
      countryOrState: parsed.data.country || null,
      region: parsed.data.region || null,
      bio: parsed.data.bio || null,
      email: parsed.data.email || null,
      photoUrl: photoUrl ?? null,
      publicVisible: parsed.data.publicVisible === "true",
      diplomaticAssignment: {
        create: {
          role: parsed.data.role,
          country: parsed.data.country || null,
          region: parsed.data.region || null,
          delegationId: parsed.data.delegationId || null,
        },
      },
    },
  });

  await prisma.appointment.create({
    data: {
      profileId: profile.id,
      title: parsed.data.role,
      division: "DIPLOMATIC_SECTION",
      startDate: new Date(),
      current: true,
    },
  });

  await logAudit({
    action: "diplomatic.representative.created",
    entityType: "OrganizationalProfile",
    entityId: profile.id,
    summary: `Diplomatic representative ${profile.fullName} (${parsed.data.role}) appointed`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/diplomatic/representatives");
  revalidatePath("/diplomatic/leadership");
  revalidatePath("/about/leadership");
  redirect("/admin/diplomatic/representatives");
}

export async function updateRepresentative(
  profileId: string,
  _prevState: RepresentativeFormState,
  formData: FormData,
): Promise<RepresentativeFormState> {
  const session = await requireDiplomaticSession();

  const parsed = representativeSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: RepresentativeFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as keyof z.infer<typeof representativeSchema>] = issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  const existing = await prisma.organizationalProfile.findUnique({
    where: { id: profileId },
    include: { diplomaticAssignment: true },
  });
  if (!existing?.diplomaticAssignment) return { status: "error", message: "Representative not found." };

  let photoUrl: string | undefined;
  try {
    photoUrl = await uploadPhotoIfPresent(formData);
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "Could not upload photo." };
  }

  await prisma.organizationalProfile.update({
    where: { id: profileId },
    data: {
      fullName: parsed.data.fullName,
      title: parsed.data.role,
      countryOrState: parsed.data.country || null,
      region: parsed.data.region || null,
      bio: parsed.data.bio || null,
      email: parsed.data.email || null,
      publicVisible: parsed.data.publicVisible === "true",
      ...(photoUrl ? { photoUrl } : {}),
      diplomaticAssignment: {
        update: {
          role: parsed.data.role,
          country: parsed.data.country || null,
          region: parsed.data.region || null,
          delegationId: parsed.data.delegationId || null,
        },
      },
    },
  });

  await logAudit({
    action: "diplomatic.representative.updated",
    entityType: "OrganizationalProfile",
    entityId: profileId,
    summary: `Diplomatic representative ${parsed.data.fullName} updated`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/diplomatic/representatives");
  revalidatePath("/diplomatic/leadership");
  revalidatePath("/about/leadership");
  redirect("/admin/diplomatic/representatives");
}

export async function archiveRepresentative(profileId: string) {
  const session = await requireDiplomaticSession();
  const profile = await prisma.organizationalProfile.update({
    where: { id: profileId },
    data: { status: "ARCHIVED", publicVisible: false },
  });

  await logAudit({
    action: "diplomatic.representative.archived",
    entityType: "OrganizationalProfile",
    entityId: profileId,
    summary: `Diplomatic representative ${profile.fullName} archived`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/diplomatic/representatives");
  revalidatePath("/diplomatic/leadership");
}

// --- Delegations ---

const delegationSchema = z.object({
  name: z.string().trim().min(2, "Please enter a delegation name."),
  description: z.string().trim().optional(),
  country: z.string().trim().optional(),
  status: z.enum(["PLANNED", "ACTIVE", "COMPLETED"]),
  startDate: z.string().trim().optional(),
  endDate: z.string().trim().optional(),
});

export type DelegationFormState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof z.infer<typeof delegationSchema>, string>>;
};

function toDelegationData(parsed: z.infer<typeof delegationSchema>) {
  return {
    name: parsed.name,
    description: parsed.description || null,
    country: parsed.country || null,
    status: parsed.status,
    startDate: parsed.startDate ? new Date(parsed.startDate) : null,
    endDate: parsed.endDate ? new Date(parsed.endDate) : null,
  };
}

export async function createDelegation(
  _prevState: DelegationFormState,
  formData: FormData,
): Promise<DelegationFormState> {
  const session = await requireDiplomaticSession();
  const parsed = delegationSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: DelegationFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) fieldErrors[issue.path[0] as keyof z.infer<typeof delegationSchema>] = issue.message;
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  const delegation = await prisma.delegation.create({ data: toDelegationData(parsed.data) });
  await logAudit({
    action: "diplomatic.delegation.created",
    entityType: "Delegation",
    entityId: delegation.id,
    summary: `Delegation "${delegation.name}" created`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/diplomatic/delegations");
  redirect("/admin/diplomatic/delegations");
}

export async function updateDelegation(
  id: string,
  _prevState: DelegationFormState,
  formData: FormData,
): Promise<DelegationFormState> {
  const session = await requireDiplomaticSession();
  const parsed = delegationSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: DelegationFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) fieldErrors[issue.path[0] as keyof z.infer<typeof delegationSchema>] = issue.message;
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  const delegation = await prisma.delegation.update({ where: { id }, data: toDelegationData(parsed.data) });
  await logAudit({
    action: "diplomatic.delegation.updated",
    entityType: "Delegation",
    entityId: id,
    summary: `Delegation "${delegation.name}" updated`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/diplomatic/delegations");
  redirect("/admin/diplomatic/delegations");
}

export async function deleteDelegation(id: string) {
  const session = await requireDiplomaticSession();
  const delegation = await prisma.delegation.findUnique({ where: { id } });
  if (!delegation) return;

  await prisma.diplomaticAssignment.updateMany({ where: { delegationId: id }, data: { delegationId: null } });
  await prisma.delegation.delete({ where: { id } });

  await logAudit({
    action: "diplomatic.delegation.deleted",
    entityType: "Delegation",
    entityId: id,
    summary: `Delegation "${delegation.name}" deleted`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/diplomatic/delegations");
}

// --- Institutional Partnerships ---

const partnershipSchema = z.object({
  name: z.string().trim().min(2, "Please enter a partner name."),
  type: z.string().trim().optional(),
  description: z.string().trim().optional(),
  website: z.string().trim().optional(),
});

export type InstitutionalPartnershipFormState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof z.infer<typeof partnershipSchema>, string>>;
};

export async function createInstitutionalPartnership(
  _prevState: InstitutionalPartnershipFormState,
  formData: FormData,
): Promise<InstitutionalPartnershipFormState> {
  const session = await requireDiplomaticSession();
  const parsed = partnershipSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: InstitutionalPartnershipFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) fieldErrors[issue.path[0] as keyof z.infer<typeof partnershipSchema>] = issue.message;
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  const partnership = await prisma.institutionalPartnership.create({
    data: {
      name: parsed.data.name,
      type: parsed.data.type || null,
      description: parsed.data.description || null,
      website: parsed.data.website || null,
    },
  });

  await logAudit({
    action: "diplomatic.partnership.created",
    entityType: "InstitutionalPartnership",
    entityId: partnership.id,
    summary: `Institutional partnership "${partnership.name}" added`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/diplomatic/partnerships");
  redirect("/admin/diplomatic/partnerships");
}

export async function deleteInstitutionalPartnership(id: string) {
  const session = await requireDiplomaticSession();
  const partnership = await prisma.institutionalPartnership.findUnique({ where: { id } });
  if (!partnership) return;

  await prisma.institutionalPartnership.delete({ where: { id } });

  await logAudit({
    action: "diplomatic.partnership.deleted",
    entityType: "InstitutionalPartnership",
    entityId: id,
    summary: `Institutional partnership "${partnership.name}" removed`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/diplomatic/partnerships");
}
