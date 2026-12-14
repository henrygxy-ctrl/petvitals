import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { auditNewsletterFunnel, summarizeNewsletterContacts } from "./newsletter-funnel-audit.mjs";

const confirmed = (email, page = "/blog/example") => ({ email, attributes: { "DOUBLE_OPT-IN": "1", SIGNUP_PAGE: page } });
const counts = summarizeNewsletterContacts([
  confirmed("HENRYGXY+mobile@example.invalid"),
  confirmed("HENRYGXY+mobile@gmail.com"),
  confirmed("henrygxy@gmail.com"),
  { email: "pending@example.invalid", attributes: { SIGNUP_PAGE: "/blog/example" } },
  confirmed("allowed@example.invalid"),
  { ...confirmed("marketing@example.invalid"), emailBlacklisted: true },
  confirmed("smtp@example.invalid"),
  confirmed("no-page@example.invalid", "/?email=private@example.invalid"),
], [{ email: "SMTP@example.invalid" }]);
assert.equal(counts.list_contacts, 8);
assert.equal(counts.excluded_test_contacts, 2);
assert.equal(counts.unverified_real_in_list, 1);
assert.equal(counts.confirmed_real_in_list, 5);
assert.equal(counts.sendable_real_in_list, 3);
assert.equal(counts.suppressed_real_in_list, 2);
assert.deepEqual(counts.confirmed_by_signup_page, { "/blog/example": 4, unknown: 1 });
assert.doesNotMatch(JSON.stringify(counts), /@|private/);
console.log("PASS newsletter counts: real confirmations, owner aliases, both suppression scopes and no email output");

const originalFetch = globalThis.fetch;
try {
  const requested = [];
  const batch = Array.from({ length: 100 }, (_, i) => confirmed(`reader${i}@example.invalid`));
  globalThis.fetch = async (url) => {
    requested.push(url);
    const blocks = url.includes("blockedContacts");
    const offset = new URL(url).searchParams.get("offset");
    const contacts = blocks ? (offset === "0" ? batch : [{ email: "last@example.invalid" }])
      : (offset === "0" ? batch : [confirmed("last@example.invalid")]);
    return Response.json({ contacts });
  };
  const result = await auditNewsletterFunnel("test-only", 3);
  assert.equal(requested.length, 4);
  assert.equal(result.confirmed_real_in_list, 101);
  assert.equal(result.sendable_real_in_list, 0);
  assert.equal(result.suppressed_real_in_list, 101);
  globalThis.fetch = async (url) => url.includes("blockedContacts") ? new Response("{}", { status: 503 }) : Response.json({ contacts: [] });
  await assert.rejects(auditNewsletterFunnel("test-only", 3), /lookup failed: 503/);
  globalThis.fetch = async () => Response.json({});
  await assert.rejects(auditNewsletterFunnel("test-only", 3), /no contact list/);
  console.log("PASS newsletter audit: all contact/block pages read; failed lookups do not produce zero-count success");
} finally {
  globalThis.fetch = originalFetch;
}

const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "petvitals-audit-"));
const linkedRoot = path.join(temporary, "repo");
try {
  fs.symlinkSync(path.resolve(import.meta.dirname, ".."), linkedRoot, "junction");
  const cli = spawnSync(process.execPath, [path.join(linkedRoot, "scripts/newsletter-funnel-audit.mjs")], {
    cwd: linkedRoot,
    env: { ...process.env, BREVO_API_KEY: " " },
    encoding: "utf8",
  });
  assert.notEqual(cli.status, 0, "An aliased CLI path must execute configuration validation");
  assert.match(cli.stderr, /Brevo configuration is missing or invalid/);
  console.log("PASS newsletter CLI: junction/symlink invocation executes instead of silently skipping the audit");
} finally {
  if (fs.existsSync(linkedRoot)) {
    if (process.platform === "win32") fs.rmdirSync(linkedRoot);
    else fs.unlinkSync(linkedRoot);
  }
  fs.rmdirSync(temporary);
}
