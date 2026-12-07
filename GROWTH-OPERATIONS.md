# PetVitals growth operations

## Release and measurement

Run `node scripts/test-sharing-rss.mjs`, `node scripts/test-growth.mjs`, `node scripts/test-ai-referrals.mjs`, `node scripts/test-cleaning-seo.mjs`, and `npm run build` for changes in this funnel. Commit only task changes, push to main, wait for the Vercel commit status, and verify the production pages and feeds.

GA4 uses `G-GDWKQMY31K` and requires visitor analytics consent. A loaded tag is not proof of collected data. Verify an actual collection request and the GA4 report before claiming this works. Never remove consent gating to inflate traffic. Treat test traffic separately from acquisition results.

Sharing records `guide_share_start`, `guide_share_complete` for successful native sharing, and `guide_link_copied` for clipboard copies. A copied link is not a confirmed share or visit. Incoming links use `reader_share / referral`; PDF QR links use `printable / referral`. Verify incoming sessions in GA4 before reporting referral growth.

## Pinterest launch

Connect a free business account and claim `www.getpetvitals.com` before enabling publishing. The reviewed five-post feed is:

`https://www.getpetvitals.com/blog/rss.xml?channel=pinterest`

The authorized brand profile is `https://www.pinterest.com/henrygxy/` (display name PetVitals). The owner confirmed China as the actual operator country. The business onboarding country selector did not offer mainland China; do not submit Japan or another invented location. Organic profile settings and website claiming are accessible separately. Website verification is in root metadata; confirm the claim in Pinterest before publishing.

The general RSS remains available at `/blog/rss.xml`. Both include images. The launch feed uses 1000 x 1500 PNGs and `pinterest / organic_social` links. Preserve item GUIDs and check published Pins before changing the launch list. Updating a feed does not guarantee that an existing item will be republished.

Prepare a local launch pack with `node scripts/prepare-growth-launch.mjs <output-directory>`; pass a local base URL as the second argument for pre-release verification. This validates all five image sizes and writes matching copy. This prepares files, and does not publish to any social account.

## Subscription and email

Registration email authorized by the owner: `henrygxy@gmail.com`. Start with free plans and zero advertising spend. Brevo is connected: verified sender 1, newsletter list 3, active confirmation template 1 tagged `optin`. The owner separately authorized the three server-only Production variables and the deployment on 2026-12-07; the live form was verified after deployment. Website forms require server-only `BREVO_API_KEY`, positive `BREVO_NEWSLETTER_LIST_ID`, and a valid `BREVO_DOI_TEMPLATE_ID`.

The owner-only confirmation test was delivered and confirmed; exclude this subscriber from acquisition metrics. The live-form Gmail alias test returned the pending-confirmation message, but its delivery was not verified. No weekly campaign has been sent. Gmail sender verification is not domain authentication. Welcome/unsubscribe end-to-end validation and a real mailing address for the welcome template remain outstanding; do not send unresolved placeholders. The API key is stored in ignored `.env.local` and Vercel Secret variables, expires 2027-12-06, and may expire after 90 days without use. Never copy its value into this runbook or an execution record.

Complete and test sender verification, double opt-in, confirmation redirects, unsubscribe and one welcome email before launching weekly mail. Tax, banking and affiliate-account settings are separate. Never expose API keys in public files or logs. Do not buy lists or contact non-subscribers. Sending is limited to one useful email per week to confirmed, non-unsubscribed contacts, with deduplication and a sending record.

## Weekly run

The owner's weekly growth automation runs Mondays at 10:00 Asia/Shanghai. Compare GSC 7-day periods and 28-day results, and check actual GA4 source/download/subscription/affiliate events. Optimize at most two existing evidence-backed articles and prepare at most five Pins. Send or publish only when the relevant brand account is connected and authorized. Record completed work, actual metrics, missing access and the next action; do not invent traffic, registrations, approvals or revenue.

Focus on cat cleaning safety, practical checklists, and future veterinary cost planning. Do not imply a new policy covers an existing incident. Do not claim veterinary review without evidence. Do not reward insurance quotes or applications with referral incentives. Never purchase a plan or change production environment variables without specific authorization.
