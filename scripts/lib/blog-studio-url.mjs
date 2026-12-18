import { studioUrl } from "../../src/lib/studio-url.mjs";

/** Identify a public blog page without replacing an authored placement tag. */
export function blogStudioUrl(href, canonical) {
  const destination = new URL(href);
  if (destination.origin !== "https://studio.datus.ai") return href;

  const content = destination.searchParams.get("utm_content")?.trim();
  if (!content || content === "blog_header" || content === "blog_cta") {
    let page;
    try { page = new URL(canonical); } catch { return studioUrl(href); }
    // Derive tags only from the site's public canonical path, never its query.
    if (page.origin === "https://datus.ai" && /^\/(?:zh\/)?blog\/(?:[a-z0-9_-]+\/)*$/.test(page.pathname)) {
      const key = page.pathname === "/blog/" ? "blog_index"
        : page.pathname === "/zh/blog/" ? "zh_blog_index"
        : page.pathname.replace(/^\/+|\/+$/g, "").replace(/[/-]+/g, "_");
      const placement = content === "blog_header" ? "header" : content === "blog_cta" ? "cta" : "body";
      destination.searchParams.set("utm_content", `${key}_${placement}`);
    }
  }
  return studioUrl(destination.href);
}
