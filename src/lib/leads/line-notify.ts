import "server-only";

import { serviceLabels, timeLabels } from "./labels";
import { provinceName } from "./provinces";

// A new call-back request, told to the staff on LINE: after the request is
// stored, the lead bot (a LINE Messaging API channel) pushes one text message
// to the staff's chat or group, so somebody can call back in minutes instead
// of when the inbox is next opened. The same bot and the same two variables as
// the company's other site, so one channel can serve both:
//   LINE_LEAD_CHANNEL_ACCESS_TOKEN  the channel access token of the lead bot
//   LINE_LEAD_TARGET_ID             the user or group id to tell; several, comma separated
// Off while either is unset. The message goes to the staff only and carries
// what the visitor agreed to give for the call back.

const PUSH_URL = "https://api.line.me/v2/bot/message/push";

export type LineLead = {
  name: string;
  phone: string;
  /** TH-XX, as the form stores it. */
  province: string;
  area?: string;
  service: keyof typeof serviceLabels;
  /** The package's Thai name, when the request names one. */
  packageName?: string;
  preferredTime: keyof typeof timeLabels;
  note?: string;
  /** The page the request was sent from. */
  sourcePath?: string;
  utm: Record<string, string>;
  /** The request's page in the back office. */
  adminUrl?: string;
};

const env = (name: string) => (process.env[name] ?? "").trim().replace(/^['"]|['"]$/g, "");

const targets = () =>
  env("LINE_LEAD_TARGET_ID")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export function lineLeadConfigured(): boolean {
  return Boolean(env("LINE_LEAD_CHANNEL_ACCESS_TOKEN")) && targets().length > 0;
}

/** The message the staff read: who to call, about what, and where the request is. */
export function lineLeadMessage(lead: LineLead): string {
  const campaign = [lead.utm.utm_source, lead.utm.utm_campaign].filter(Boolean).join(" / ");
  const lines = [
    `ลูกค้าขอให้ติดต่อกลับ: ${serviceLabels[lead.service]}`,
    "",
    `ชื่อ: ${lead.name}`,
    `เบอร์โทร: ${lead.phone}`,
    `จังหวัด: ${provinceName(lead.province, "th")}${lead.area ? ` (${lead.area})` : ""}`,
    lead.packageName ? `แพ็กเกจที่สนใจ: ${lead.packageName}` : null,
    `เวลาที่สะดวก: ${timeLabels[lead.preferredTime]}`,
    lead.note ? `ข้อความ: ${lead.note}` : null,
    lead.sourcePath ? `มาจากหน้า: ${lead.sourcePath}${campaign ? ` (${campaign})` : ""}` : null,
    lead.adminUrl ? "" : null,
    lead.adminUrl ? `เปิดคำขอ: ${lead.adminUrl}` : null,
  ];
  // LINE takes up to 5000 characters in a text message; the form's limits keep it far below.
  return lines.filter((line): line is string => line !== null).join("\n").slice(0, 4900);
}

/** Pushes the message to every target; a failure is logged without the token and never reaches the visitor. */
export async function notifyLineLead(lead: LineLead): Promise<boolean> {
  const token = env("LINE_LEAD_CHANNEL_ACCESS_TOKEN");
  const to = targets();
  if (!token || to.length === 0) return false;
  const text = lineLeadMessage(lead);
  const results = await Promise.all(
    to.map(async (target) => {
      try {
        const response = await fetch(PUSH_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ to: target, messages: [{ type: "text", text }] }),
          signal: AbortSignal.timeout(8000),
        });
        if (!response.ok) console.error("LINE refused a call-back notification", { status: response.status, body: (await response.text().catch(() => "")).slice(0, 300) });
        return response.ok;
      } catch (error) {
        console.error("Telling LINE about a call-back request failed", { message: error instanceof Error ? error.message : String(error) });
        return false;
      }
    }),
  );
  return results.some(Boolean);
}
