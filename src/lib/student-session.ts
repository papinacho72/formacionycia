import { cookies } from "next/headers";

import { STUDENT_COOKIE, verifyStudentSessionToken } from "@/lib/student-auth";
import { findStudentById } from "@/lib/student-store";
import type { Student } from "@/lib/student-types";

/**
 * Session resolution for the student portal.
 *
 * Route handlers use `readStudentFromRequest` so they stay testable with a
 * plain Request; server components use `getSessionStudent` with next/headers.
 */

export async function studentFromToken(
  token: string | null | undefined,
): Promise<Student | null> {
  const payload = verifyStudentSessionToken(token);
  if (!payload) return null;

  const student = await findStudentById(payload.studentId);
  if (!student || student.status !== "active") return null;
  if (student.sessionVersion !== payload.version) return null;
  return student;
}

export function readStudentCookie(request: Request): string | null {
  const header = request.headers.get("cookie");
  if (!header) return null;

  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    const name = part.slice(0, index).trim();
    if (name !== STUDENT_COOKIE) continue;
    const raw = part.slice(index + 1).trim();
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  }
  return null;
}

export async function readStudentFromRequest(request: Request): Promise<Student | null> {
  return studentFromToken(readStudentCookie(request));
}

export async function getSessionStudent(): Promise<Student | null> {
  const store = await cookies();
  return studentFromToken(store.get(STUDENT_COOKIE)?.value ?? null);
}
