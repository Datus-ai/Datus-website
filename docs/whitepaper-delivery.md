# Semantic layer whitepaper delivery

The two landing pages use the same Buttondown newsletter, `datusai`. The page language selects the resource. The form requires a full name (`metadata__name`), company (`metadata__company`), email and explicit agreement to the Privacy Statement (`metadata__privacy_consent=agreed`). The notice version is recorded separately. Both checkboxes start unchecked. Newsletter consent remains optional. Check that the fields are present on the test contact in Buttondown before enabling delivery. Do not make them required on other newsletter forms.

| Landing page | Buttondown request tag | Requested edition | Delivery file |
| --- | --- | --- | --- |
| /resources/semantic-layer-whitepaper/ | semantic-layer-whitepaper-en | english | semantic-layer-ontology-guide-en.pdf |
| /zh/resources/semantic-layer-whitepaper/ | semantic-layer-whitepaper-zh | chinese | semantic-layer-ontology-guide-zh.pdf |

## Request and receipt

Use the same-origin server handler in `server/whitepaper.mjs` for `POST /api/whitepaper/`. Set `DATUS_BUTTONDOWN_KEY` only in the server secret store. The code scopes requests to the Datus newsletter and creates an `unactivated` subscriber through the [Buttondown API](https://docs.buttondown.com/api-subscribers-create). The server selects the tag, resource, notice version and language. It sends newsletter consent and newsletter language only when the separate checkbox is selected. Leave the global newsletter redirects unchanged.

Only an accepted pending request takes the reader to `check-email/` under their current guide path. The receipt explains email confirmation and the follow-up download message. It contains no email address, verification control or file URL. A page visit provides no evidence of verification, delivery or download. Failed or duplicate requests keep the form available for correction. Do not change an existing subscriber’s status to force a resend.

## Before enabling real delivery

1. The static GitHub Pages build does not run the handler. Route only `/api/whitepaper/` to a server or worker on the website origin before releasing the form. Apply request-rate limits and abuse controls, disable request-body logging and check that an invalid submission is rejected. Do not expose credentials in the static build.
2. Keep [double opt-in](https://docs.buttondown.com/double-opt-in) enabled. Store the fixed URLs to the approved 16-page files only in the appropriate delivery messages. A recipient can forward a static URL.
3. For each immediate `subscriber.confirmed` automation, require both conditions. In the Datus automation API, use `tags` with `contains` and the edition tag ID, plus `metadata.resource_language` with `equals` and the edition value above. Use the private `transactional` message with its archive disabled and no scheduled send. Limit the newsletter welcome and marketing audience to explicitly opted-in readers. Check for a separate global welcome to prevent double sending.
4. Test with authorized inboxes before launch. Include each edition, with and without newsletter consent, newsletter-only signups, pending and previously confirmed requests, and opted-out addresses. Confirm that each link opens the correct file. The confirmation trigger does not cover repeat delivery to an existing verified address. Use a separate verified resend flow if required.

## Troubleshooting delivery

First check the subscriber's confirmation event, edition tag and language. Then check [subscriber automation history](https://docs.buttondown.com/api-subscribers-automations) for the matching whitepaper rule. A pending confirmation reminder is a different action. Check [attempts and deliveries](https://docs.buttondown.com/api-automations-analytics) for the rule, then review the individual delivery or bounce events. Filter changes apply to future confirmations. Use a fresh test address to verify the complete flow.

## Local review

Run `npm run build:all`, then `npm run preview -- --host 127.0.0.1 --port 4291 --strictPort`. The default preview only shows the receipt and rejects POSTs. Run `node scripts/test-whitepaper.mjs` and `node scripts/test-guide-links.mjs` from a second terminal. The latter checks the Resources menu, the homepage spotlight and contextual guide links on desktop and mobile.

For live manual tests, start with `DATUS_WHITEPAPER_LIVE=1 npm run preview -- --host 127.0.0.1 --port 4291 --strictPort`. Only loopback requests can use this mode. The local server reads the Datus key from the user's Buttondown configuration at request time. Manual submissions can create contacts and send email. Local testing skips the analytics event. Restart without the flag to restore the simulation.

Run `DATUS_WHITEPAPER_LIVE=1 node scripts/test-whitepaper.mjs` against the enabled preview. The test intercepts every browser POST, simulates failed and accepted requests, and verifies both languages without creating contacts. Run `node scripts/test-whitepaper-server.mjs` for additional server checks.
