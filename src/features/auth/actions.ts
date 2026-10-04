"use server";
import { z } from "zod";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import { authIsConfigured } from "@/lib/env";
import { validated } from "@/lib/validation";
export async function googleSignIn(form: FormData) {
  validated(
    z.object({ intent: z.literal("google") }),
    Object.fromEntries(form),
  );
  if (!authIsConfigured()) redirect("/masuk?error=unavailable");
  try {
    await signIn("google", { redirectTo: "/beranda" });
  } catch (error) {
    if (error instanceof AuthError) redirect("/masuk?error=signin");
    throw error;
  }
}
export async function logout(form: FormData) {
  validated(
    z.object({ intent: z.literal("logout") }),
    Object.fromEntries(form),
  );
  await signOut({ redirectTo: "/masuk" });
}
