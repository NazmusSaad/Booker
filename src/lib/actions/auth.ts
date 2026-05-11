"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_NAME, COOKIE_MAX_AGE, hashPassword } from "@/lib/auth";

type LoginResult = { success: true } | { error: string };

export async function login(formData: FormData): Promise<LoginResult> {
  const password = formData.get("password");
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword) {
    return { error: "ADMIN_PASSWORD is not configured on the server." };
  }

  if (typeof password !== "string" || password !== adminPassword) {
    return { error: "Incorrect password." };
  }

  const token = await hashPassword(adminPassword);

  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
    secure: process.env.NODE_ENV === "production",
  });

  return { success: true };
}

export async function logout() {
  (await cookies()).delete(COOKIE_NAME);
  redirect("/admin/login");
}
