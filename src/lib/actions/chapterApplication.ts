"use server";

import { z } from "zod";
import { put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { isSpamSubmission } from "@/lib/honeypot";

const schema = z.object({
  applicantName: z.string().trim().min(2, "Please enter your full name."),
  email: z.string().trim().email("Please enter a valid email address."),
  schoolOrOrganization: z.string().trim().min(2, "Please enter your school or organization."),
  city: z.string().trim().min(1, "Please enter a city."),
  state: z.string().trim().min(2, "Please enter a state."),
  proposedChapterName: z.string().trim().min(2, "Please enter a proposed chapter name."),
  motivation: z.string().trim().min(20, "Please share a bit more (at least 20 characters)."),
  leadershipExperience: z.string().trim().min(10, "Please describe relevant experience."),
  advisorName: z.string().trim().min(2, "Please enter your advisor's name."),
  advisorEmail: z.string().trim().email("Please enter a valid advisor email address."),
  advisorPhone: z.string().trim().optional(),
});

export type ChapterApplicationState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof z.infer<typeof schema>, string>>;
};

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB per file

export async function submitChapterApplication(
  _prevState: ChapterApplicationState,
  formData: FormData,
): Promise<ChapterApplicationState> {
  if (isSpamSubmission(formData)) {
    return {
      status: "success",
      message:
        "Thank you! Your chapter application has been submitted for national review. You'll hear from our Chapter Development team within 2-3 weeks.",
    };
  }

  const raw = Object.fromEntries(formData.entries());
  const parsed = schema.safeParse(raw);

  if (!parsed.success) {
    const fieldErrors: ChapterApplicationState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof z.infer<typeof schema>;
      fieldErrors[key] = issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  const files = formData
    .getAll("fileUploads")
    .filter((f): f is File => f instanceof File && f.size > 0);

  // Private Blob storage — the uploaded file is never reachable from a
  // public URL. Downloads go through the authenticated
  // /api/chapter-applications/[id]/files/[index] route instead (see that
  // route for the actual access-control boundary).
  const storedFiles: { url: string; fileName: string }[] = [];

  if (files.length > 0) {
    const applicationId = crypto.randomUUID();

    for (const file of files) {
      if (file.size > MAX_FILE_BYTES) {
        return {
          status: "error",
          message: `"${file.name}" exceeds the 10MB upload limit.`,
        };
      }
      const safeName = file.name.replace(/[^a-zA-Z0-9_.-]/g, "_");
      const blob = await put(`chapter-applications/${applicationId}/${safeName}`, file, { access: "private" });
      storedFiles.push({ url: blob.url, fileName: file.name });
    }
  }

  await prisma.chapterApplication.create({
    data: {
      ...parsed.data,
      fileUploads: storedFiles.length > 0 ? JSON.stringify(storedFiles) : null,
    },
  });

  return {
    status: "success",
    message:
      "Thank you! Your chapter application has been submitted for national review. You'll hear from our Chapter Development team within 2-3 weeks.",
  };
}
