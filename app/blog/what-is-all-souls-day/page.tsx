import type { Metadata } from "next";
import Link from "next/link";
import { ArticleView } from "@/components/blog/BlogReader";
import { ALL_SOULS_FAQS, allSoulsContent, allSoulsPost } from "@/lib/all-souls-day";
import { blogArticleSchema, blogBreadcrumbs, blogDescription } from "@/lib/blog-seo";
import { absoluteUrl, faqPageSchema, serializeJsonLd } from "@/lib/seo";

const description = blogDescription(allSoulsContent);
const url = absoluteUrl(`/blog/${allSoulsPost.slug}`);

export const metadata: Metadata = {
  title: allSoulsPost.title,
  description,
  alternates: { canonical: url },
  robots: { index: true, follow: true },
  openGraph: { type: "article", title: allSoulsPost.title, description, url, publishedTime: allSoulsPost.publishedAt, authors: [allSoulsPost.author] },
  twitter: { card: "summary", title: allSoulsPost.title, description },
};

export default function Page() {
  const structuredData = [
    blogArticleSchema(allSoulsContent, allSoulsPost.publishedAt),
    blogBreadcrumbs(allSoulsContent.title, allSoulsContent.slug),
    faqPageSchema(ALL_SOULS_FAQS),
  ];
  return <main className="blog-public site-width">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }} />
    <nav className="blog-breadcrumbs" aria-label="Breadcrumb">
      <ol role="list">
        <li><Link prefetch={false} href="/">Home</Link></li>
        <li>
          <svg aria-hidden="true" focusable="false" viewBox="0 0 16 16"><path d="m6 4 4 4-4 4" /></svg>
          <Link prefetch={false} href="/blog">Blog</Link>
        </li>
        <li className="blog-breadcrumb-current">
          <svg aria-hidden="true" focusable="false" viewBox="0 0 16 16"><path d="m6 4 4 4-4 4" /></svg>
          <span aria-current="page">{allSoulsContent.title}</span>
        </li>
      </ol>
    </nav>
    <ArticleView content={allSoulsContent} date={allSoulsPost.publishedAt} />
    <section className="blog-related-links" aria-labelledby="continue-exploring"><h2 id="continue-exploring">Continue exploring your faith</h2><Link prefetch={false} href="/resources">Read saint biographies →</Link><Link prefetch={false} href="/patron-saint-of">Explore patron-saint guides →</Link><Link prefetch={false} href="/confirmation-saint-guide">Choose a Confirmation saint →</Link><Link prefetch={false} href="/saint-of-day">Today’s saint and reflection →</Link></section>
  </main>;
}
