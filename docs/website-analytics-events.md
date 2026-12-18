# Website analytics events

Website GA measurement runs only on `datus.ai` and `www.datus.ai`. Local,
private-network, preview and other hostnames do not load this website's SDK
or send these events. This does not configure the separate documentation,
DOSI or Studio applications, or permanently remove historical GA records.

## Landing pages and campaigns

The website records one explicit initial `page_view` after GA configuration.
`page_location` remains the origin and pathname, without query parameters or
fragments. Only the current arrival's `utm_source`, `utm_medium`, `utm_campaign`
and `utm_content` can become Google's `campaign_source`, `campaign_medium`,
`campaign_name` and `campaign_content` on that initial view. This preserves
marketing attribution while keeping the full URL out of measurement.

Use campaign identifiers of at most 100 ASCII letters, digits, dots, underscores
or hyphens, starting with a letter or digit. Duplicate fields and other values,
including email addresses, links and free text, are ignored. A valid, unambiguous
source is required; no default source or campaign is invented. `utm_term`, click
identifiers, sign-in codes and unrelated URL fields are not copied. These labels
are not separately stored or applied to later events. Back/forward-cache restores
record their existing single view without replaying the initial campaign.

The existing three consent states and production-host restriction still apply.
This is separate from the consent-gated Studio link handoff, which retains its
existing source, placement and storage behavior.

## Form progression

All custom form events require a current usage-analytics acceptance and an
allowed form path. They send only `method`, `locale`, `page_path` and the
transport setting. No field values, field names, selected stacks, query
strings, receiver responses or error messages are included.

| Event | Trigger | Meaning |
| --- | --- | --- |
| `lead_form_start` | First form edit or stack selection per visit/opening, while measurement is allowed | Started editing; focus alone does not count |
| `lead_form_submit` | Valid form is about to be sent | A delivery attempt, including retries |
| `lead_form_error` | Delivery fails or no receiver is configured | Unsuccessful attempt, without the error response |
| `generate_lead` | Receiver acknowledges successful submission | Received enquiry; not a scheduled meeting or a qualified sale |

`method` distinguishes `website_demo_form`, `enterprise_page_form` and
`enterprise_inquiry_dialog`. Only the existing `generate_lead` event represents
a received enquiry. Native enhanced-measurement `form_start` and `form_submit`
remain separate events; do not add them to the custom progression counts or
use them as proof of receiver success. SDK failures must not block submission.

## Studio and other links

`website_cta_click` measures navigation intent. `destination` is one of `studio`,
`demo`, `github` or `contact`; `placement` is `navigation`, `body` or `footer`.
The event includes the public page path and locale, never link query values.

A Studio click is not a new account. A verified `sign_up` measurement requires
Studio-side account-creation acknowledgement, distinction from returning-user
login, and Studio's own GA choice and measurement configuration. Website UTM
handoff does not by itself establish a cross-domain GA session or backend signup
record. Do not infer registrations or activation from website link clicks.

## Row-level security example

On the English and Chinese row-level security test pages, `rls_example_action`
records a cell selection (`inspect`), a scenario choice (`scenario`) or a
request for the generated ZIP (`download_request`). The payload includes
only the action, public page path, locale and transport type. The production
host and analytics consent checks apply. A request does not confirm the file
was saved. These interactions are separate from forms and sales enquiries.

## Verification

- `node scripts/test-row-security.mjs` after a full build checks the example,
  downloaded files, internal links and event isolation in a local browser.

- `npm run test:analytics-host`: real browser origin/SDK/CTA/lead isolation;
  all external requests intercepted.
- `npm run test:analytics-campaign`: initial-view attribution, query redaction,
  consent and cached-document returns. Set `DATUS_GTAG_SDK_PATH` to a locally
  downloaded public gtag SDK to verify its actual collection payloads; all
  external requests remain intercepted.
- `npm run test:cta-measurement`: consent, destinations and field redaction.
- `npm run test:demo-form`: isolated local receiver; three forms in EN/ZH,
  acceptance/refusal, invalid inputs, errors, retries and received enquiries.
- `npm run build:all && npm run test:cookie-consent`: rendered pages and
  three-state consent, expiry, storage restrictions and cross-tab withdrawal.

Reports must identify their hostnames, dates and property timezone. Creating a
custom field is not historical backfill. Validate production ingestion separately
from browser interception tests; these tests send no events to live GA and create
no real enquiries or accounts.
