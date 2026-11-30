import { allSoulsPost } from "./all-souls-day";

// Pages shipped in the repo rather than the CMS. The blog sitemap and RSS feed
// read this list so a guide cannot be published and then left out of discovery.
export function evergreenBlogPosts() {
  return [allSoulsPost];
}

export function withEvergreenSlugs(slugs: string[]) {
  const seen = new Set(slugs);
  return [...slugs, ...evergreenBlogPosts().map(post => post.slug).filter(slug => !seen.has(slug))];
}
