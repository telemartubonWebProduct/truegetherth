"use server";

import { randomUUID } from "node:crypto";

import { cookies, headers } from "next/headers";
import { after } from "next/server";

import { consentFromCookies } from "@/lib/analytics/consent";
import { metaCapiConfigured, sendMetaLead } from "@/lib/analytics/meta-capi";
import { getPublishedContent } from "@/lib/content/published";
import { siteUrl } from "@/lib/seo/metadata";
import { createServiceClient } from "@/lib/supabase/service";

import { fieldErrors, formValues, HONEYPOT_FIELD, leadInput, requestSource, type LeadField, type LeadFieldError } from "./form";
import { clientAddress, clientHash } from "./intake";
import { lineLeadConfigured, notifyLineLead } from "./line-notify";
import { todayInThailand } from "@/lib/content/dates";

import { requestablePackages } from "./packages";

// The call-back form's Server Action (M5). It is a public endpoint: it checks
// every field again, then stores the request through submit_lead(), which
// drops repeats, folds a new request into an open one from the same phone and
// rate limits. The visitor sees success only after the database said so.
// A new stored request is also Meta's Lead, sent from here after the answer
// (src/lib/analytics/meta-capi.ts) when the visitor agreed to advertising,
// and is told to the staff on LINE (line-notify.ts) when the lead bot is set.

export type LeadFormState =
  | null
  | { status: "sent"; duplicate: boolean }
  | { status: "invalid"; fields: Partial<Record<LeadField, LeadFieldError>> }
  | { status: "rate_limited" | "failed" | "unavailable" };

export async function submitLead(_previous: LeadFormState, form: FormData): Promise<LeadFormState> {
  // Bots that fill in the hidden field get the answer people get; nothing is stored.
  const trap = form.get(HONEYPOT_FIELD);
  if (typeof trap === "string" && trap.length > 0) return { status: "sent", duplicate: true };

  const parsed = leadInput.safeParse(formValues(form));
  if (!parsed.success) return { status: "invalid", fields: fieldErrors(parsed.error) };
  const service = createServiceClient();
  if (!service) return { status: "unavailable" };

  const input = parsed.data;
  const content = await getPublishedContent();
  const requested = input.packageId ? requestablePackages(content, todayInThailand()).find((item) => item.id === input.packageId) : undefined;
  const packageId = requested?.id;
  const { path, utm } = requestSource(input.source);
  const idempotencyKey = input.idempotencyKey ?? randomUUID();
  const requestHeaders = await headers();

  const { data, error } = await service.client
    .rpc("submit_lead", {
      p_idempotency_key: idempotencyKey,
      p_name: input.name,
      p_phone: input.phone,
      p_province: input.province,
      p_area: input.area,
      p_service: input.service,
      p_package_id: packageId,
      p_preferred_time: input.preferredTime,
      p_note: input.message,
      p_locale: input.locale,
      p_source_path: path,
      p_utm: utm,
      p_consent_version: content.site.consent.policyVersion,
      p_client_hash: clientHash(clientAddress(requestHeaders), service.secretKey),
    })
    .single();
  if (error || !data) {
    console.error("Storing a call-back request failed", { code: error?.code });
    return { status: "failed" };
  }
  if (data.outcome === "rate_limited") return { status: "rate_limited" };
  const duplicate = data.outcome === "duplicate";

  // Only a new request, only with consent to advertising, only on the site's own domain.
  const consent = consentFromCookies(requestHeaders.get("cookie") ?? "", content.site.consent.policyVersion);
  const site = siteUrl();
  // The staff hear of a new request at once; one sent again is already in their chat.
  if (!duplicate && lineLeadConfigured()) {
    const told = {
      name: input.name,
      phone: input.phone,
      province: input.province,
      area: input.area,
      service: input.service,
      packageName: requested?.name.th,
      preferredTime: input.preferredTime,
      note: input.message,
      sourcePath: path,
      utm,
      adminUrl: data.lead_id ? new URL(`/admin/leads/${data.lead_id}`, site).toString() : undefined,
    };
    after(() => notifyLineLead(told).then(() => undefined));
  }
  if (!duplicate && consent?.ads && metaCapiConfigured() && requestHeaders.get("host") === site.host) {
    const cookieStore = await cookies();
    const lead = {
      eventId: idempotencyKey,
      eventSourceUrl: new URL(path ?? "/", site).toString(),
      phone: input.phone,
      clientIp: clientAddress(requestHeaders),
      userAgent: requestHeaders.get("user-agent"),
      fbp: cookieStore.get("_fbp")?.value ?? null,
      fbc: cookieStore.get("_fbc")?.value ?? null,
      service: input.service,
      packageId,
    };
    after(() => sendMetaLead(lead));
  }
  return { status: "sent", duplicate };
}
