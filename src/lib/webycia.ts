import { recordStudentSyncLog } from "@/lib/student-store";
import type { PublicStudent } from "@/lib/student-types";

/**
 * Webycia OS notification.
 *
 * The student row in Supabase is already the source Webycia OS reads. When a
 * webhook is configured we also push the event so the OS updates instantly.
 * Delivery is best-effort: a registration never fails because the OS is down.
 */

export type WebyciaNoticeType =
  | "student.registered"
  | "student.updated"
  | "student.login";

export interface WebyciaNotice {
  type: WebyciaNoticeType;
  student: PublicStudent;
}

export type WebyciaDelivery = "webhook" | "supabase" | "offline";

export async function notifyWebyciaOs(notice: WebyciaNotice): Promise<WebyciaDelivery> {
  const url = process.env.WEBYCIA_OS_WEBHOOK_URL?.trim();
  const token = process.env.WEBYCIA_OS_TOKEN?.trim();
  let delivered = false;

  if (url) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          source: "formacionycia",
          type: notice.type,
          student: notice.student,
        }),
        signal: AbortSignal.timeout(2500),
      });
      delivered = response.ok;
    } catch {
      delivered = false;
    }
  }

  await recordStudentSyncLog(notice.student.id, notice.type, delivered, {
    email: notice.student.email,
    municipality: notice.student.municipality,
  });

  if (delivered) return "webhook";
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) return "supabase";
  return "offline";
}
