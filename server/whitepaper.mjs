// Same-origin handler for POST /api/whitepaper/. Only the server holds the API key.
const route = '/resources/semantic-layer-whitepaper/';
const resource = 'semantic-layer-whitepaper';
const languages = { en: 'english', zh: 'chinese' };
const reply = (status, code) => Response.json({ code }, {
  status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
});

function subscriber(data) {
  if (!data || typeof data !== 'object') return;
  const text = key => typeof data[key] === 'string' ? data[key].trim() : '';
  const locale = text('metadata__locale');
  const email = text('email');
  const name = text('metadata__name');
  const company = text('metadata__company');
  if (!Object.hasOwn(languages, locale) || text('metadata__privacy_consent') !== 'agreed' ||
      !name || name.length > 100 || !company || company.length > 160 ||
      email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
  const lang = languages[locale];
  // Construct fields here. Never forward browser-supplied tags, status, or URLs.
  return {
    email_address: email, type: 'unactivated', tags: [resource + '-' + locale],
    metadata: {
      name, company, locale, privacy_consent: 'agreed', notice_version: '2026-12-15',
      requested_resource: resource, request_type: 'whitepaper', signup_source: 'datus_website',
      placement: 'whitepaper_page', resource_language: lang,
      source_page: (locale === 'zh' ? '/zh' : '') + route,
      ...(data.metadata__website_newsletter_opt_in === 'true'
        ? { website_newsletter_opt_in: 'true', lang } : {}),
    },
  };
}

export async function requestGuide(request, getKey, send = fetch) {
  const url = new URL(request.url);
  if (url.pathname !== '/api/whitepaper/' || request.method !== 'POST') return reply(405, 'method');
  if (request.headers.get('origin') !== url.origin ||
      request.headers.get('content-type')?.split(';')[0] !== 'application/json') return reply(403, 'origin');
  if (Number(request.headers.get('content-length')) > 8192) return reply(413, 'invalid');
  const data = subscriber(await request.json().catch(() => null));
  if (!data) return reply(400, 'invalid');
  try {
    const key = (await getKey())?.trim();
    if (!key) return reply(503, 'unavailable');
    const headers = { Authorization: 'Token ' + key, Accept: 'application/json' };
    const options = { headers, redirect: 'error', signal: AbortSignal.timeout(15000) };
    const account = await send('https://api.buttondown.com/v1/newsletters', options);
    if (!account.ok) return reply(503, 'unavailable');
    const list = (await account.json()).results.find(item => item.username === 'datusai');
    if (!list?.id) return reply(503, 'unavailable');
    // Keep the default duplicate policy. Do not rewrite an existing subscription or consent.
    const res = await send('https://api.buttondown.com/v1/subscribers', {
      ...options, method: 'POST', body: JSON.stringify(data),
      headers: { ...headers, 'Buttondown-Context': list.id, 'Content-Type': 'application/json' },
    });
    if (res.status === 429) return reply(429, 'delay');
    if (!res.ok) return reply(502, 'unavailable');
    const saved = await res.json();
    if (!saved.id || saved.type !== 'unactivated') return reply(502, 'unavailable');
    return reply(202, 'check_inbox');
  } catch {
    return reply(503, 'unavailable');
  }
}

// Mount only this route behind the website's request limits on a server or edge runtime.
export default {
  fetch(request, env) {
    const origin = new URL(request.url).origin;
    if (origin !== 'https://datus.ai' && origin !== 'https://www.datus.ai') return reply(403, 'origin');
    return requestGuide(request, () => env.DATUS_BUTTONDOWN_KEY);
  },
};
