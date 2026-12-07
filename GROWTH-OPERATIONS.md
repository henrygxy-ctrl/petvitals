# PetVitals growth operations

## Release and measurement

Run `node scripts/test-sharing-rss.mjs`, `node scripts/test-growth.mjs`, `node scripts/test-ai-referrals.mjs`, `node scripts/test-cleaning-seo.mjs`, and `npm run build` for changes in this funnel. Commit only task changes, push to main, wait for the Vercel commit status, and verify the production pages and feeds.

GA4 uses `G-GDWKQMY31K` and requires visitor analytics consent. A loaded tag is not proof of collected data. Verify an actual collection request and the GA4 report before claiming this works. Never remove consent gating to inflate traffic. Treat test traffic separately from acquisition results.

On 2026-12-07, initialization failed because the `googleTag` wrapper passed an extra undefined argument to the two-argument `js` command. Commit `fa4cdf9` preserves argument count; regression tests reproduced the failure before the fix. The deployed page emitted `page_view` to the correct measurement ID without manual initialization, and GA4 realtime showed one test user. Historical reports may still show the old no-data banner until processing catches up; missing historical data cannot be reconstructed from this fix.

Sharing records `guide_share_start`, `guide_share_complete` for successful native sharing, and `guide_link_copied` for clipboard copies. A copied link is not a confirmed share or visit. Incoming links use `reader_share / referral`; PDF QR links use `printable / referral`. Verify incoming sessions in GA4 before reporting referral growth.

## Pinterest launch

Connect a free business account and claim `www.getpetvitals.com` before enabling publishing. The reviewed five-post feed is:

`https://www.getpetvitals.com/pinterest/rss.xml`

The authorized brand profile is `https://www.pinterest.com/henrygxy/` (display name PetVitals). The owner confirmed China as the actual operator country. The business onboarding country selector did not offer mainland China; do not submit Japan or another invented location. Website claiming succeeded on 2026-12-07. The feed above is connected to the public board `https://www.pinterest.com/henrygxy/petvitals-pet-safety-vet-cost-guides/`. Check actual Pin history and processing errors; saved feed settings do not prove publication.

The general RSS remains available at `/blog/rss.xml`. Both include images. The launch feed uses 1000 x 1500 PNGs and `pinterest / organic_social` links. Preserve item GUIDs and check published Pins before changing the launch list. Updating a feed does not guarantee that an existing item will be republished.

On 2026-12-07, the public board actually contained 44 published Pins, including all five launch articles. Actual Pin URLs are recorded in `outputs/pinterest-pin-inventory-2026-12-07.json` in the execution workspace. One inspected Pin linked to the correct article with `utm_source=Pinterest&utm_medium=organic`; include this platform-added attribution when reading GA4. The saved feed had the query parameter, but the published set matched the general feed; the exact platform cause is unverified. After deploying and verifying `/pinterest/rss.xml` (five portrait items), the existing feed entry was edited to this dedicated URL; Pinterest displayed the saved URL and same board. The old query URL remains compatible and all GUIDs stay unchanged. No second feed or manual duplicate Pin was created. Check subsequent processing and the 44-item inventory before publishing anything else.

Prepare a local launch pack with `node scripts/prepare-growth-launch.mjs <output-directory>`; pass a local base URL as the second argument for pre-release verification. This validates all five image sizes and writes matching copy. This prepares files, and does not publish to any social account.

## Subscription and email

Registration email authorized by the owner: `henrygxy@gmail.com`. Start with free plans and zero advertising spend. Brevo is connected: verified sender 1, newsletter list 3, active confirmation template 1 tagged `optin`. The owner separately authorized the three server-only Production variables and the deployment on 2026-12-07; the live form was verified after deployment. Website forms require server-only `BREVO_API_KEY`, positive `BREVO_NEWSLETTER_LIST_ID`, and a valid `BREVO_DOI_TEMPLATE_ID`.

The owner and the live-form Gmail alias both confirmed their subscriptions; exclude `henrygxy@gmail.com` and its plus aliases from acquisition and weekly campaigns. No weekly campaign has been sent. Gmail sender verification is not domain authentication. The owner explicitly chose an email-only footer on 2026-12-07; the welcome template has no address placeholder or invented postal address. The API key is stored in ignored `.env.local` and Vercel Secret variables, expires 2027-12-06, and may expire after 90 days without use. Never copy its value into this runbook or an execution record.

Brevo welcome workflow 1 (`Welcome message`) is ACTIVE: list 3 entry after confirmation, one-minute delay, template 2 (`PetVitals welcome resources`); contact re-entry is OFF. The owner-only template-2 test was received and inspected in Gmail, with three tagged resource links and a rendered unsubscribe link. The live-form Gmail alias then confirmed, entered the workflow and automatically received the welcome email; workflow activity showed one entry and one completion. Both test addresses successfully unsubscribed through their real email links, and `/smtp/blockedContacts` records `unsubscribedViaEmail` for both. These are sender-specific transactional blocks, not `emailBlacklisted` for marketing. Before EVERY weekly campaign, fetch all pages of both list-3 contacts and `/smtp/blockedContacts`; exclude marketing-blocklisted contacts, transactional-blocklisted contacts, unconfirmed contacts, and owner/test addresses. Never unblock or resubscribe anyone automatically. If either suppression lookup fails, do not send.

Complete and test sender verification, double opt-in, confirmation redirects, unsubscribe and one welcome email before launching weekly mail. Tax, banking and affiliate-account settings are separate. Never expose API keys in public files or logs. Do not buy lists or contact non-subscribers. Sending is limited to one useful email per week to confirmed, non-unsubscribed contacts, with deduplication and a sending record.

## Weekly run

### Search click-through review started 2026-12-07

GSC diagnostic baseline, Web search, all countries/devices, 2026-11-08 through 2026-12-05 (28 days):

| Blog slug | Clicks | Impressions | CTR from counts | Average position |
| --- | ---: | ---: | ---: | ---: |
| disinfectants-safe-for-cats | 19 | 4,211 | 0.45% | 8.1 |
| can-cats-eat-tuna | 4 | 3,131 | 0.13% | 11.7 |
| can-cats-eat-cantaloupe | 1 | 2,354 | 0.04% | 9.6 |
| is-wisteria-poisonous-to-dogs | 3 | 1,163 | 0.26% | 8.2 |
| is-wisteria-toxic-to-cats | 3 | 752 | 0.40% | 7.3 |

These five received focused title/description and entry-content improvements. Tuna also had unsupported mechanistic claims and precise feeding cutoffs removed, with current Cornell, WSAVA and veterinarian-written PetMD references. Cantaloupe now names melon/rockmelon queries; wisteria leads to exposure instructions; the disinfectant change is limited to its title after the previous content update. Preserve these changes through the initial observation period unless there is a factual error.

Review on or after 2026-12-21. When finalized data is available, compare 2026-12-07–2026-12-20 with 2026-11-23–2026-12-06, using the same canonical URLs and filters. The 28-day table above is diagnostic context, not an equal-length comparison. Record incomplete dates and defer a final result until processing catches up. Assess clicks, impressions, CTR and position together, then query/device/country changes; do not call a ranking change or one click a proven title effect.

The first weekly draft is `src/content/newsletter/weekly-2026-12-07.html`, subject “Before your cat walks on a freshly mopped floor”. A fresh paginated recipient audit on 2026-12-07 found two list-3 contacts, both owner/test addresses and both SMTP-blocked, leaving zero eligible real confirmed subscribers. No weekly campaign was sent. Keep the draft until a real eligible audience exists, recheck all suppression lists, refresh its content/date, and create only one send record per campaign.

The owner's weekly growth automation runs Mondays at 10:00 Asia/Shanghai. Compare GSC 7-day periods and 28-day results, and check actual GA4 source/download/subscription/affiliate events. Optimize at most two existing evidence-backed articles and prepare at most five Pins. Send or publish only when the relevant brand account is connected and authorized. Record completed work, actual metrics, missing access and the next action; do not invent traffic, registrations, approvals or revenue.

Focus on cat cleaning safety, practical checklists, and future veterinary cost planning. Do not imply a new policy covers an existing incident. Do not claim veterinary review without evidence. Do not reward insurance quotes or applications with referral incentives. Never purchase a plan or change production environment variables without specific authorization.
