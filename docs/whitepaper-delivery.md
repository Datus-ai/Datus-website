# Semantic layer whitepaper delivery

The two landing pages use the same Buttondown newsletter, `datusai`. The page language selects the resource. The form requires a full name (`metadata__name`), company (`metadata__company`), email and explicit agreement to the Privacy Statement (`metadata__privacy_consent=agreed`). The notice version is recorded separately. Both checkboxes start unchecked. Newsletter consent remains optional. Check that the fields are present on the test contact in Buttondown before enabling delivery. Do not make them required on other newsletter forms.

| Landing page | Buttondown request tag | Requested edition | Delivery file |
| --- | --- | --- | --- |
| /resources/semantic-layer-whitepaper/ | semantic-layer-whitepaper-en | english | semantic-layer-ontology-guide-en.pdf |
| /zh/resources/semantic-layer-whitepaper/ | semantic-layer-whitepaper-zh | chinese | semantic-layer-ontology-guide-zh.pdf |

## Request and receipt

The browser posts the [embedded form](https://docs.buttondown.com/building-your-subscriber-base) directly to the public Buttondown endpoint in `src/config/buttondown.mjs`. No server or private API key is needed. Buttondown handles validation, any CAPTCHA and double opt-in. Only a separate newsletter opt-in sends the marketing preference and newsletter language. Use that preference to filter all marketing audiences, including welcome messages. A confirmed contact alone does not imply marketing consent.

## Shared return pages

After deployment, verify the English and Chinese versions of both pages and the guide's check-email page on datus.ai. Then set these [newsletter settings](https://docs.buttondown.com/api-newsletters-update) for datusai.

| Setting | Destination |
| --- | --- |
| subscription_redirect_url | https://datus.ai/newsletter/submitted/?via=buttondown |
| subscription_confirmation_redirect_url | https://datus.ai/newsletter/confirmed/?via=buttondown |

These settings apply to all signup sources for this newsletter. In the submitting tab, the site can use the form type, URL language and timestamp for 30 minutes to restore the selected instructions. Guide requests go to the localized check-email page after submission. Regular signups see the newsletter instructions. New tabs, expired requests and blocked storage fall back to shared English instructions with a language switcher. The return pages do not verify addresses, count conversions or expose files. Only Buttondown confirms addresses and triggers delivery.

## Before enabling real delivery

1. Confirm the two return settings in the Datus newsletter. The public form fields are visitor input. Never use them as authorization to access private content.
2. Keep [double opt-in](https://docs.buttondown.com/double-opt-in) enabled. Store the fixed URLs to the approved 16-page files only in the appropriate delivery messages. A recipient can forward a static URL.
3. For each immediate `subscriber.confirmed` automation, require both conditions. In the Datus automation API, use `tags` with `contains` and the edition tag ID, plus `metadata.resource_language` with `equals` and the edition value above. Use the private `transactional` message with its archive disabled and no scheduled send. Limit the newsletter welcome and marketing audience to explicitly opted-in readers. Check for a separate global welcome to prevent double sending.
4. Test with authorized inboxes before launch. Include each edition, with and without newsletter consent, newsletter-only signups, pending and previously confirmed requests, and opted-out addresses. Confirm that each link opens the correct file. The confirmation trigger does not cover repeat delivery to an existing verified address. Use a separate verified resend flow if required.

## Troubleshooting delivery

First check the subscriber's confirmation event, edition tag and language. Then check [subscriber automation history](https://docs.buttondown.com/api-subscribers-automations) for the matching whitepaper rule. A pending confirmation reminder is a different action. Check [attempts and deliveries](https://docs.buttondown.com/api-automations-analytics) for the rule, then review the individual delivery or bounce events. Filter changes apply to future confirmations. Use a fresh test address to verify the complete flow.

## Local review

Run `npm run build:all`, then `npm run preview -- --host 127.0.0.1 --port 4291 --strictPort`. Whitepaper delivery is disabled by default on preview hosts. Run the following checks in a second terminal.

- `node scripts/test-whitepaper.mjs` intercepts all submissions, exercises both language editions and checks receipts, consent, repeat visits, challenges and language switching.
- `node scripts/test-guide-links.mjs` checks the Resources menu, homepage spotlight and contextual guide links on desktop and mobile.
- `DATUS_PREVIEW_URL=http://127.0.0.1:4291 npm run test:newsletter` checks newsletter forms, consent and source attribution.

The checks intercept form submissions and send no emails.

### Optional local delivery test

To test a real request from your own inbox, build with `VITE_WHITEPAPER_LIVE=1 npm run build:all` and serve that build on loopback only. The form displays a live-test notice. Run the checks with the same flag. Local submissions bypass website analytics and post directly to the public Buttondown form. Any return page follows the newsletter’s current settings. The local tab cannot pass its language to a different origin. Use a fresh, authorized email address to test confirmation. Rebuild without the flag to turn the option off.
