/** Website measurement belongs to the public website, never preview hosts. */
export function isWebsiteAnalyticsHost(hostname = window.location.hostname): boolean {
  return hostname === 'datus.ai' || hostname === 'www.datus.ai';
}
