import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { loadTs } from './load-ts.mjs';

const read = file => fs.readFileSync(new URL(`../${file.replace(/^\.next\//, `${process.env.SAINT_BUILD_DIR || '.next'}/`)}`, import.meta.url), 'utf8');
const saints = await loadTs('lib/saints.ts').getAllSaints();
const { reviews, getBiographyReview, isPublishedSaintSlug } = loadTs('lib/saint-reviews.ts');
const { getSaintContribution } = loadTs('lib/saint-contributions.ts');
const { getProfileUpdatedOn } = loadTs('lib/profile-updates.ts');
const { getDirectoryEvidenceNote } = loadTs('lib/directory-editorial.ts');
const { isTemplateV2 } = loadTs('lib/saint-devotions.ts');
const { DIRECTORY_PAGE_SIZE } = loadTs('lib/directory-page.ts');
const { saintSearchSummary } = loadTs('lib/saint-seo.ts');
const { getSaintReaderGuide } = loadTs('lib/saint-reader-guides.ts');

const origin = 'https://www.saintdiscoveryquiz.com';
const html = route => read(`.next/server/app/${route}.html`);

// /resources reads searchParams for its server-rendered pagination, so it is not
// prerendered. Serve the finished build with `next start` and fetch every page.
let server;
after(() => server?.kill());
const directoryPages = (async () => {
  const probe = http.createServer(); probe.listen(0, '127.0.0.1'); await once(probe, 'listening');
  const port = probe.address().port; await new Promise(resolve => probe.close(resolve));
  server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
    cwd: new URL('..', import.meta.url), windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = ''; server.stdout.on('data', d => { output += d; }); server.stderr.on('data', d => { output += d; });
  const local = `http://127.0.0.1:${port}`;
  let ready = false;
  for (let i = 0; i < 120 && !ready; i++) {
    try { ready = (await fetch(`${local}/robots.txt`)).ok; } catch { /* Startup. */ }
    if (!ready) await new Promise(resolve => setTimeout(resolve, 250));
  }
  assert.ok(ready, output);
  const pageCount = Math.ceil(saints.length / DIRECTORY_PAGE_SIZE);
  const pages = [];
  for (let page = 1; page <= pageCount; page++) {
    const response = await fetch(`${local}/resources${page > 1 ? `?page=${page}` : ''}`);
    assert.equal(response.status, 200, `/resources page ${page}`);
    pages.push(await response.text());
  }
  const pastEnd = await fetch(`${local}/resources?page=${pageCount + 1}`);
  assert.equal(pastEnd.status, 404, 'directory must not render pages past the catalog');
  return pages;
})();
directoryPages.catch(() => {}); // Each test that needs it awaits and reports the failure.
const decode = value => value.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const meta = (source, key) => decode(source.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`))?.[1] ?? '');
const jsonLd = source => [...source.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));

test('guided reading is rendered, canonical, linked and dated without claiming a directory-wide review', () => {
  const source = html('resources/reading');
  assert.ok(source.includes(`rel="canonical" href="${origin}/resources/reading"`));
  assert.equal((source.match(/<h1\b/g) ?? []).length, 1);
  const { READING_PATHS } = loadTs('lib/reading-paths.ts');
  for (const path of READING_PATHS) {
    assert.ok(decode(source).includes(path.exercise));
    for (const slug of path.slugs) assert.ok(source.includes(`href="/saints/${slug}#reading-guide"`));
  }
  assert.ok(read('.next/server/app/sitemap.xml.body').includes(`<loc>${origin}/resources/reading</loc>`));
  assert.match(decode(html('editorial-policy')), /not a fresh fact-check of every directory entry/);
  assert.match(html('saints/ignatius-of-loyola'), /Biography source comparison recorded/);
  assert.match(html('saints/peter-faber'), /omelia-santissimo-nome-gesu/);
});

test('public sharing metadata and sourced patronage context survive production rendering', () => {
  for (const route of ['about', 'privacy', 'editorial-policy', 'patron-saint-of', 'patron-saint-of/italy', 'patron-saint-of/goldsmiths', 'patron-saint-of/african-americans']) {
    const source = html(route);
    assert.equal(meta(source, 'og:url'), `${origin}/${route}`, route);
    assert.ok(meta(source, 'og:title') && meta(source, 'og:description') && meta(source, 'og:image'), route);
    assert.ok(meta(source, 'twitter:title') && meta(source, 'twitter:description'), route);
  }
  assert.match(html('patron-saint-of/italy'), /href="\/saints\/catherine-of-siena"/);
  assert.match(html('patron-saint-of/italy'), /hf_p-xii_brief_19390618_patroni-italia/);
  assert.ok(!loadTs('lib/patronage.ts').getTopicBySlug('the-americas'), 'A topic supported only by an excluded observance is unpublished');
  assert.match(html('patron-saint-of/goldsmiths'), /later legend/);
  assert.match(html('patron-saint-of/african-americans'), /franciscanmedia.org/);
  const home = html('index');
  assert.equal((home.match(/<main\b/g) ?? []).length, 1);
  assert.ok(home.replace(/<!-- -->/g, '').includes(`>${saints.length} saint biographies to explore`), `home page must show the ${saints.length}-saint catalog count`);
  assert.match(home, /Who can I discover in the saint directory/);
  assert.match(home, /Checking your local day/);
  assert.doesNotMatch(home, /<section class="liturgical-banner"[^>]*data-calendar-date=/);
  assert.doesNotMatch(home, /<html[^>]*data-liturgical-color=/);
});

test('life guides have indexable content, citations, sitemap entries, and reciprocal biography links', () => {
  const { PATRON_GUIDES } = loadTs('lib/patron-guides.ts');
  const sitemap = read('.next/server/app/sitemap.xml.body');
  const index = html('patron-saint-of');
  for (const guide of PATRON_GUIDES) {
    const route = `/patron-saint-of/${guide.slug}`;
    const source = html(route.slice(1));
    const rendered = decode(source.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, ''));
    assert.equal((source.match(/<h1\b/g) ?? []).length, 1, guide.slug);
    assert.ok(source.includes(`rel="canonical" href="${origin}${route}"`), guide.slug);
    assert.equal(meta(source, 'description'), guide.description, guide.slug);
    assert.ok(!/noindex/.test(meta(source, 'robots')), guide.slug);
    assert.equal(sitemap.split(`<loc>${origin}${route}</loc>`).length - 1, 1, guide.slug);
    assert.ok(index.includes(`href="${route}"`), guide.slug);
    assert.ok(rendered.includes(guide.distinction), guide.slug);
    const article = jsonLd(source).flatMap(item => item['@graph'] ?? [item]).find(item => item['@type'] === 'Article');
    assert.equal(article?.dateModified, guide.reviewedOn, guide.slug);
    for (const entry of guide.saints) {
      assert.ok(rendered.includes(entry.explanation), `${guide.slug}: explanation`);
      assert.ok(source.includes(`href="/saints/${entry.slug}"`), `${guide.slug}: biography link`);
      assert.ok(html(`saints/${entry.slug}`).includes(`href="${route}"`), `${guide.slug}: reverse link`);
      for (const citation of entry.sources) {
        assert.ok(source.includes(`href="${citation.url.replace(/&/g, '&amp;')}"`), citation.url);
        assert.ok(article.citation.includes(citation.url), citation.url);
      }
    }
  }
});

test('confirmation guide is discoverable and recommends only reviewed Catholic saints', async () => {
  const source = html('confirmation-saint-guide');
  const { CONFIRMATION_PICKS, CONFIRMATION_FAQS } = loadTs('lib/confirmation-guide.ts');
  assert.equal((source.match(/<h1\b/g) ?? []).length, 1);
  assert.ok(source.includes(`rel="canonical" href="${origin}/confirmation-saint-guide"`));
  assert.ok(read('.next/server/app/sitemap.xml.body').includes(`${origin}/confirmation-saint-guide`));
  assert.ok((await directoryPages)[0].includes('href="/confirmation-saint-guide"'));
  for (const pick of CONFIRMATION_PICKS) {
    assert.equal(reviews[pick.slug]?.status, 'source-reviewed', pick.slug);
    assert.equal(reviews[pick.slug]?.kind, 'saint', pick.slug);
    assert.ok(source.includes(`href="/saints/${pick.slug}"`), pick.slug);
  }
  for (const id of ['choosing', 'explore-saints', 'my-shortlist', 'questions', 'guide-sources']) {
    assert.ok(source.includes(`id="${id}"`), id);
  }
  assert.match(decode(source), /How to pick a saint for Confirmation/);
  const faq = jsonLd(source).flatMap(item => Array.isArray(item) ? item : item['@graph'] ?? [item]).find(item => item['@type'] === 'FAQPage');
  assert.ok(faq, 'confirmation FAQPage');
  for (const item of CONFIRMATION_FAQS) {
    assert.ok(decode(source).includes(item.q), item.q);
    assert.equal(faq.mainEntity.find(entry => entry.name === item.q)?.acceptedAnswer?.text, item.a);
  }
});

test('the All Souls guide is static HTML with valid article, breadcrumb, and FAQ schema', () => {
  const source = html('blog/what-is-all-souls-day');
  const visible = decode(source.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, ''));
  assert.equal((source.match(/<h1\b/g) ?? []).length, 1);
  assert.match(visible, /Tuesday, November 2, 2027/);
  assert.match(source, /rel="canonical" href="https:\/\/www\.saintdiscoveryquiz\.com\/blog\/what-is-all-souls-day"/);
  assert.ok(!/noindex/.test(meta(source, 'robots')));
  assert.match(source, /href="\/blog\/what-is-all-saints-day-2026"/);
  assert.match(source, /href="\/saints\/odilo-of-cluny"/);
  assert.match(source, /id="when-is-all-souls-day-in-2027"/);
  assert.match(source, /id="article-section-/);
  const data = jsonLd(source).flatMap(item => Array.isArray(item) ? item : item['@graph'] ?? [item]);
  const article = data.find(item => item['@type'] === 'BlogPosting');
  const faq = data.find(item => item['@type'] === 'FAQPage');
  const crumbs = data.find(item => item['@type'] === 'BreadcrumbList');
  assert.equal(article.headline, 'What Is All Souls\' Day? Tuesday, November 2, 2027');
  assert.equal(article.url, 'https://www.saintdiscoveryquiz.com/blog/what-is-all-souls-day');
  assert.equal(crumbs.itemListElement.at(-1).item, article.url);
  assert.equal(faq.mainEntity.length, 3);
  for (const question of faq.mainEntity) {
    assert.equal(question['@type'], 'Question');
    assert.equal(question.acceptedAnswer['@type'], 'Answer');
    assert.ok(visible.includes(question.name), question.name);
    assert.ok(visible.includes(question.acceptedAnswer.text), question.acceptedAnswer.text);
  }
  const targets = [...visible.matchAll(/href="(#[^"]+|\/[^"]*)"/g)].map(match => match[1]);
  for (const target of targets) {
    if (!target.startsWith('#')) continue;
    assert.ok(source.includes(`id="${target.slice(1)}"`), target);
  }
});

test('every saint has a unique canonical, readable server-rendered content, and matching article/breadcrumb metadata', () => {
  const titles = new Set();
  const { getSaintArtwork } = loadTs('lib/saint-artwork.ts');
  for (const saint of saints) {
    const source = html(`saints/${saint.slug}`);
    const canonical = `${origin}/saints/${saint.slug}`;
    assert.equal(source.match(/<link rel="canonical" href="([^"]+)"/)?.[1], canonical, saint.slug);
    const title = decode(source.match(/<title>(.*?)<\/title>/)?.[1] ?? '');
    assert.ok(title.includes(saint.name), saint.slug);
    assert.ok(!titles.has(title), `Duplicate title: ${title}`);
    titles.add(title);
    const description = meta(source, 'description');
    assert.equal(description, saintSearchSummary(saint).description, saint.slug);
    // Reviewed descriptions (reader guides, v2 searchDescription) may use a shorter form of the name.
    const curated = description === saint.searchDescription || description === getSaintReaderGuide(saint.slug)?.description;
    if (!curated) assert.ok(description.includes(saint.name), saint.slug);
    assert.ok(description.length <= 160, saint.slug);
    assert.equal((source.match(/<h1\b/g) ?? []).length, 1, saint.slug);
    assert.ok(!/noindex/.test(meta(source, 'robots')), saint.slug);
    assert.ok(meta(source, 'og:image').startsWith(`${canonical}/opengraph-image`), saint.slug);
    assert.ok(meta(source, 'twitter:image').startsWith(`${canonical}/opengraph-image`), saint.slug);
    const data = jsonLd(source);
    const article = data.find(item => item['@type'] === 'Article');
    assert.equal(article?.url, canonical, saint.slug);
    assert.equal(article?.mainEntityOfPage?.['@id'], canonical, saint.slug);
    const artwork = getSaintArtwork(saint);
    const figure = source.match(/<figure class="biography-artwork"[\s\S]*?<\/figure>/)?.[0];
    assert.ok(figure && /<img\b/.test(figure), `${saint.slug}: artwork must render without client JavaScript`);
    const artworkAlt = decode(figure.match(/<img\b[^>]*\balt="([^"]*)"/)?.[1] ?? '');
    assert.ok(artworkAlt.length > 0, `${saint.slug}: artwork alternative text`);
    if (artwork.symbolic) {
      assert.ok(artworkAlt.includes(saint.name) && /not a portrait/i.test(artworkAlt), saint.slug);
      assert.ok(decode(figure).includes('Not a portrait'), saint.slug);
      assert.equal(article.image, undefined, `${saint.slug}: symbolic artwork is not a portrait in structured data`);
    } else {
      assert.equal(artworkAlt, artwork.alt, saint.slug);
      assert.equal(article.image, `${origin}${artwork.src}`, saint.slug);
      assert.ok(decode(figure).includes(artwork.generated ? 'AI-generated illustration' : artwork.credit), saint.slug);
      if (!artwork.generated) assert.ok(figure.includes(`href="${artwork.source.replace(/&/g, '&amp;')}"`), saint.slug);
    }
    assert.ok(source.includes('id="sources"'), `${saint.slug}: missing sources`);
    const renderedContent = decode(source.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, ''));
    const guide = getSaintReaderGuide(saint.slug);
    if (guide?.faqPage) {
      const faq = data.find(item => item['@type'] === 'FAQPage');
      assert.equal(faq?.['@type'], 'FAQPage', saint.slug);
      assert.equal(faq.mainEntity.length, guide.questions.length, saint.slug);
      for (const question of faq.mainEntity) {
        assert.equal(question['@type'], 'Question');
        assert.equal(question.acceptedAnswer['@type'], 'Answer');
        assert.ok(renderedContent.includes(question.name), `${saint.slug}: ${question.name}`);
        assert.ok(renderedContent.includes(question.acceptedAnswer.text), `${saint.slug}: FAQ answer not visible`);
      }
      assert.ok(title.startsWith(guide.title), title);
      assert.ok(title.length <= 60, `${title.length}: ${title}`);
      assert.ok(description.length <= 155, description);
    }
    for (const paragraph of reviews[saint.slug].biography) {
      assert.ok(renderedContent.includes(paragraph), `${saint.slug}: missing server-rendered biography paragraph`);
    }
    const contribution = getSaintContribution(saint.slug);
    assert.equal(article.dateModified, getProfileUpdatedOn(saint.slug), saint.slug);

    if (contribution) {
      const rendered = decode(source.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, ''));
      assert.ok(rendered.includes(contribution.title), `${saint.slug}: contribution heading`);
      for (const paragraph of contribution.paragraphs) assert.ok(rendered.includes(paragraph), `${saint.slug}: contribution body`);
      // Template v2 replaces the contribution reflection with curated reflectionPrompts.
      if (!isTemplateV2(saint)) assert.ok(rendered.includes(contribution.reflection), `${saint.slug}: original reflection`);
      for (const citation of contribution.sources) {
        assert.ok(source.includes(`href="${citation.url.replace(/&/g, '&amp;')}"`), `${saint.slug}: source link`);
        assert.ok(article.citation.includes(citation.url), `${saint.slug}: structured citation`);
      }
      const sitemap = read('.next/server/app/sitemap.xml.body');
      // Next.js writes <image:image> between <loc> and <lastmod>, so read the whole entry.
      const entry = sitemap.split('<url>').find(block => block.includes(`<loc>${canonical}</loc>`)) ?? '';
      assert.ok(entry.includes(`<lastmod>${getProfileUpdatedOn(saint.slug)}T00:00:00.000Z</lastmod>`), `${saint.slug}: sitemap content date`);

    }
    const note = getDirectoryEvidenceNote(saint.slug);
    assert.deepEqual(article.citation, [...new Set([...getBiographyReview(saint.slug).sources, ...(getSaintReaderGuide(saint.slug)?.questions.flatMap(question => question.sources) ?? []), ...(contribution?.sources ?? []), ...(note?.history.sources ?? []), ...(note?.calendar.sources ?? [])].map(entry => entry.url))], saint.slug);
    for (const citation of article.citation) assert.ok(source.includes(`href="${citation.replace(/&/g, '&amp;')}"`), saint.slug);
    assert.ok(!data.some(item => item['@type'] === 'ProfilePage'), saint.slug);
    if (isTemplateV2(saint)) {
      for (const prompt of saint.reflectionPrompts ?? []) assert.ok(renderedContent.includes(prompt), `${saint.slug}: v2 reflection prompt`);
    }
    const crumbs = data.find(item => item['@type'] === 'BreadcrumbList');
    assert.equal(crumbs?.itemListElement.at(-1)?.item, canonical, saint.slug);
    for (const match of source.matchAll(/href="#(biography|prayer|questions)"/g)) {
      assert.ok(source.includes(`id="${match[1]}"`), `${saint.slug}: missing section target`);
    }
  }
});

test('duplicate routes redirect and unresolved identities stay out of search discovery', async () => {
  const sitemap = read('.next/server/app/sitemap.xml.body');
  const directory = (await directoryPages).join('\n');
  const routesManifest = JSON.parse(read('.next/routes-manifest.json'));
  const redirects = new Map(routesManifest.redirects.map(entry => [entry.source, entry]));
  for (const [slug, review] of Object.entries(reviews)) {
    if (review.status === 'duplicate' && isPublishedSaintSlug(slug)) {
      const redirect = redirects.get(`/saints/${slug}`);
      assert.ok(redirect, `${slug}: missing config redirect`);
      assert.equal(redirect.statusCode, 308, slug);
      assert.equal(redirect.destination, `/saints/${review.canonical_slug}`, slug);
      assert.ok(!fs.existsSync(new URL(`../${process.env.SAINT_BUILD_DIR || '.next'}/server/app/saints/${slug}.html`, import.meta.url)), `${slug}: duplicate slug should redirect at the edge rather than prerender HTML`);
    } else if (!isPublishedSaintSlug(slug)) {
      assert.ok(!fs.existsSync(new URL(`../${process.env.SAINT_BUILD_DIR || '.next'}/server/app/saints/${slug}.html`, import.meta.url)), `${slug}: excluded route must not be prerendered`);
    } else continue;
    assert.ok(!sitemap.includes(`<loc>${origin}/saints/${slug}</loc>`), slug);
    assert.ok(!directory.includes(`href="/saints/${slug}"`), slug);
  }
});

test('directory and sitemap expose every saint without executing client JavaScript', async () => {
  const pages = await directoryPages;
  const directory = pages.join('\n');
  const sitemap = read('.next/server/app/sitemap.xml.body');
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
  assert.equal(new Set(urls).size, urls.length, 'Duplicate sitemap URLs');
  for (const saint of saints) {
    assert.ok(directory.includes(`href="/saints/${saint.slug}"`), saint.slug);
    assert.ok(urls.includes(`${origin}/saints/${saint.slug}`), saint.slug);
  }
  assert.ok(urls.every(url => url.startsWith(`${origin}/`)));
  assert.ok(urls.includes(`${origin}/quiz`));
  const items = pages.flatMap((source, index) => {
    const collection = jsonLd(source).find(item => item['@type'] === 'CollectionPage');
    assert.equal(collection.mainEntity.numberOfItems, collection.mainEntity.itemListElement.length, `page ${index + 1}`);
    return collection.mainEntity.itemListElement;
  });
  assert.deepEqual(items.map(item => item.position), Array.from({ length: saints.length }, (_, i) => i + 1));
  assert.deepEqual(new Set(items.map(item => item.url)), new Set(saints.map(saint => `${origin}/saints/${saint.slug}`)));
  const robots = read('.next/server/app/robots.txt.body');
  assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
});

test('quiz is indexable with a distinct canonical and meaningful initial content', () => {
  const source = html('quiz');
  assert.ok(source.includes(`rel="canonical" href="${origin}/quiz"`));
  assert.doesNotMatch(meta(source, 'robots'), /noindex/i);
  assert.match(meta(source, 'robots'), /index/i);
  assert.match(meta(source, 'description'), /Take the Catholic saint quiz/);
  assert.match(decode(source), /Answer questions about your values and interests/);
});
