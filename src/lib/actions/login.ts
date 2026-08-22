"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { CHAPTER_LEADERSHIP_ROLES } from "@/lib/auth";

export type LoginState = {
  status: "idle" | "error";
  message?: string;
};

async function attemptLogin(formData: FormData, audience: "staff" | "chapter"): Promise<LoginState> {
  const email = formData.get("email");
  const password = formData.get("password");

  try {
    await signIn("credentials", { email, password, redirect: false });
  } catch (error) {
    if (error instanceof AuthError) {
      return { status: "error", message: "Invalid email or password." };
    }
    throw error;
  }

  // Determined from the DB by the submitted email, not the just-set session
  // cookie — reading the session back in the same action risks seeing a
  // stale pre-request snapshot instead of what signIn() just wrote.
  const user = typeof email === "string" ? await prisma.user.findUnique({ where: { email } }) : null;
  const isChapterRole = !!user && CHAPTER_LEADERSHIP_ROLES.includes(user.role);

  if (!user || (audience === "chapter") !== isChapterRole) {
    await signOut({ redirect: false });
    return {
      status: "error",
      message:
        audience === "chapter"
          ? "This isn't a chapter-leadership account. National and regional staff should use Staff Login instead."
          : "Chapter accounts sign in at Chapter Login, not Staff Login.",
    };
  }

  redirect(audience === "chapter" ? "/resources" : "/admin");
}

export async function loginStaff(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  return attemptLogin(formData, "staff");
}

export async function loginChapter(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  return attemptLogin(formData, "chapter");
}
