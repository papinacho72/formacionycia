import { recordAssociateSyncLog } from "@/lib/associate-store";
import type { PublicAssociate } from "@/lib/associate-types";

/**
 * Webycia OS notification for the associate portal.
 *
 * The associate row in Supabase is already the source Webycia OS reads for
 * validation and alta in `Empresas & Convenios FUNDAE`. When a webhook is
 * configured we also push the event so the OS updates instantly. Delivery is
 * best-effort: an alta never fails because the OS is down.
 */

export type WebyciaAssociateNoticeType =
  | "associate.registered"
  | "associate.updated"
  | "associate.offer.published";

export interface WebyciaAssociateNotice {
  type: WebyciaAssociateNoticeType;
  associate: PublicAssociate;
  offerId?: string;
}

export type WebyciaDelivery = "webhook" | "supabase" | "offline";

export async function notifyWebyciaAssociate(
  notice: WebyciaAssociateNotice,
): Promise<WebyciaDelivery> {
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
          associate: notice.associate,
          ...(notice.offerId ? { offerId: notice.offerId } : {}),
        }),
        signal: AbortSignal.timeout(2500),
      });
      delivered = response.ok;
    } catch {
      delivered = false;
    }
  }

  await recordAssociateSyncLog(notice.associate.id, notice.type, delivered, {
    email: notice.associate.email,
    cif: notice.associate.cif,
    convenioStatus: notice.associate.convenioStatus,
    ...(notice.offerId ? { offerId: notice.offerId } : {}),
  });

  if (delivered) return "webhook";
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) return "supabase";
  return "offline";
}
