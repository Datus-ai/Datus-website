const FIELDS = {
  utm_source: "campaign_source",
  utm_medium: "campaign_medium",
  utm_campaign: "campaign_name",
  utm_content: "campaign_content",
} as const;

/** Current-arrival campaign labels only; never retain the raw URL or search terms. */
export function analyticsCampaign(search: string): Record<string, string> {
  const params = new URLSearchParams(search);
  const labels: Record<string, string> = {};
  for (const [key, field] of Object.entries(FIELDS)) {
    const values = params.getAll(key);
    if (values.length !== 1) continue;
    const value = values[0].trim();
    // Marketing identifiers, not free text, email addresses, links or query fragments.
    if (/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,99}$/.test(value)) labels[field] = value;
  }
  // An invalid or ambiguous source must not leave a partial invented campaign.
  return labels.campaign_source ? labels : {};
}
