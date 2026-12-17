# Website newsletter signup

The website uses the public `datusai` Buttondown newsletter. The public form
endpoint is configured in `src/config/buttondown.mjs`; no API key is needed.

## Visitor flow

1. Enter an email on `/newsletter/`, `/zh/newsletter/` or a footer signup form.
2. The browser posts a normal HTML form to Buttondown. The website does not use
   `fetch`, proxy the email or infer success from a browser event.
3. Buttondown handles its response, validation, possible CAPTCHA and double
   opt-in confirmation. Configure the [shared return pages](whitepaper-delivery.md#shared-return-pages)
   only after deployment and verification.
4. Buttondown is authoritative for pending, confirmed and unsubscribed status.

The same form renderer serves React marketing pages and the static English
blog. Both form and privacy-link text are localized for marketing pages.

## Data and measurement

Only an email is requested from the visitor. Hidden metadata records newsletter
intent, the website signup source, language, form placement, notice version
and canonical page path. With JavaScript disabled, the source page falls back
to `website`. Query strings and arbitrary form text are not copied into source
metadata. Buttondown records its own subscription and technical information.

### Newsletter language preference

The language preference follows the page where the visitor signs up.

| Signup page | Buttondown form field | Stored preference |
|---|---|---|
| Chinese `/zh/…` | `metadata__lang` | `chinese` |
| English, including `/blog/…` | `metadata__lang` | `english` |

The hidden value is rendered from the page locale, so it also works without
JavaScript. Browser language, location and analytics consent do not change it.
`locale` (`en` / `zh`) remains signup context; use `lang` for newsletter audiences.
Do not introduce a second `preferred_language` key.

In Buttondown, view a subscriber's Notes → Metadata to inspect `lang`. For a
language-specific send, use Custom audience → Metadata → `lang` = `chinese`
or `english`, together with the intended active subscriber status. The website
does not translate messages or configure these audiences automatically.

Mocked tests verify the outgoing field. Actual persistence and any update to
an existing subscriber must be checked in the owner's Buttondown account;
no existing contact profiles are changed by the website code.

`newsletter_form_submit` measures a valid native submit attempt. It is **not** a
confirmed subscriber, a `sign_up` or a `generate_lead` event. It runs only on
`datus.ai` and `www.datus.ai` after analytics consent and carries no email.
For 30 minutes a tab can use a form type, locale and timestamp in
sessionStorage to display the appropriate return instructions. English
newsletter signup clears any previous hint and uses the default route.
No contact details are saved there. Email tracking settings stay unchanged.

Related disclosures are in Privacy P3/P5/P7/P8/P11 and the Cookie Policy's
third-party-services section. Preserve the existing notice and effective-date
requirements when reviewing a policy revision for publication.

## Checks

- `npm run build:all` checks bilingual full HTML, metadata, canonicals and sitemap.
- Start a local preview, then run
  `DATUS_PREVIEW_URL=http://127.0.0.1:4289 npm run test:newsletter`.
- Browser tests intercept every Buttondown submission; they never create real
  contacts or send confirmation emails.
- End-to-end delivery and unsubscribe testing requires an explicitly designated
  test inbox. Never test by submitting invented addresses to the live receiver.

References: [HTML embedding](https://docs.buttondown.com/building-your-subscriber-base),
[double opt-in](https://docs.buttondown.com/double-opt-in).
