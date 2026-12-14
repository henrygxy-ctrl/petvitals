import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

export function summarizeNewsletterContacts(contacts, blocks) {
  const blocked = new Set(blocks.map((contact) => contact.email.toLowerCase()));
  const result = {
    list_contacts: contacts.length,
    excluded_test_contacts: 0,
    unverified_real_in_list: 0,
    confirmed_real_in_list: 0,
    sendable_real_in_list: 0,
    suppressed_real_in_list: 0,
    confirmed_by_signup_page: {},
  };
  for (const contact of contacts) {
    const email = contact.email.toLowerCase();
    if (/^henrygxy(?:\+[^@]*)?@gmail\.com$/.test(email)) {
      result.excluded_test_contacts++;
      continue;
    }
    if (String(contact.attributes?.["DOUBLE_OPT-IN"]) !== "1") {
      result.unverified_real_in_list++;
      continue;
    }
    result.confirmed_real_in_list++;
    const rawPage = contact.attributes?.SIGNUP_PAGE;
    const page = typeof rawPage === "string" && /^\/(?!\/)[a-z0-9/_.-]*$/i.test(rawPage) ? rawPage : "unknown";
    result.confirmed_by_signup_page[page] = (result.confirmed_by_signup_page[page] || 0) + 1;
    if (contact.emailBlacklisted || blocked.has(email)) result.suppressed_real_in_list++;
    else result.sendable_real_in_list++;
  }
  return result;
}

export async function auditNewsletterFunnel(apiKey, listId) {
  async function readAll(endpoint) {
    const contacts = [];
    for (let offset = 0; ; offset += 100) {
      const response = await fetch(`https://api.brevo.com/v3${endpoint}?limit=100&offset=${offset}`, {
        headers: { "api-key": apiKey },
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) throw new Error(`Brevo lookup failed: ${response.status}`);
      const data = await response.json();
      if (!Array.isArray(data.contacts)) throw new Error("Brevo lookup returned no contact list");
      contacts.push(...data.contacts);
      if (data.contacts.length < 100) return contacts;
    }
  }
  const contacts = await readAll(`/contacts/lists/${listId}/contacts`);
  const blocks = await readAll("/smtp/blockedContacts");
  return {
    generated_at: new Date().toISOString(),
    scope: "Current list snapshot; not a count of confirmations during a date range",
    ...summarizeNewsletterContacts(contacts, blocks),
  };
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { default: nextEnv } = await import("@next/env");
  nextEnv.loadEnvConfig(process.cwd());
  const apiKey = process.env.BREVO_API_KEY?.trim();
  const listId = Number(process.env.BREVO_NEWSLETTER_LIST_ID);
  if (!apiKey || !Number.isSafeInteger(listId) || listId <= 0) throw new Error("Brevo configuration is missing or invalid");
  console.log(JSON.stringify(await auditNewsletterFunnel(apiKey, listId), null, 2));
}
