import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import ts from 'typescript';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadTs } from './load-ts.mjs';

const { headingAnchors } = loadTs('lib/blog-layout.ts');
const { applyBlogEditorial, blogEditorialAfterHeading, blogEditorialAnswer, blogEditorialFaqs, blogEditorialRelated, SEASONAL_GUIDES } = loadTs('lib/blog-editorial.ts');
const { faqPageSchema } = loadTs('lib/seo.ts');
const { bodyText } = loadTs('lib/blog.ts');
const { ALL_SOULS_FAQS, allSoulsContent, allSoulsPost } = loadTs('lib/all-souls-day.ts');
const { withEvergreenSlugs } = loadTs('lib/blog-evergreen.ts');
const { CONFIRMATION_FAQS } = loadTs('lib/confirmation-guide.ts');
const { isPublishedSaintSlug } = loadTs('lib/saint-reviews.ts');

const weekday = iso => new Date(`${iso}T00:00:00Z`).getUTCDay();

test('blog heading ids are slugified and the old article-section id remains an alias', () => {
  const nodes = [
    { type: 'paragraph', content: [{ type: 'text', text: 'Lead' }] },
    { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'When is All Saints' }, { type: 'text', text: "' Day in 2026?" }] },
    { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'How is All Saints different from All Souls?' }] },
    { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'How is All Saints different from All Souls?' }] },
    { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: '' }] },
  ];
  const anchors = headingAnchors(nodes);
  assert.equal(anchors.get(1).id, 'when-is-all-saints-day-in-2026');
  assert.equal(anchors.get(1).legacyId, 'article-section-1');
  assert.equal(anchors.get(2).id, 'how-is-all-saints-different-from-all-souls');
  assert.equal(anchors.get(2).legacyId, 'article-section-2');
  assert.equal(anchors.get(3).id, 'how-is-all-saints-different-from-all-souls-2');
  assert.equal(anchors.get(3).legacyId, 'article-section-3');
  assert.equal(anchors.get(4).id, 'article-section-4');
  assert.equal(anchors.get(4).legacyId, 'article-section-4');
  assert.equal(new Set([...anchors.values()].flatMap(anchor => [anchor.id, anchor.legacyId])).size, 7);
});

test('Advent titles, descriptions, and FAQ answers stay within a search snippet and match the schema', () => {
  for (const slug of ['how-to-use-advent-wreath-catholic-guide', 'st-andrew-christmas-novena-how-to-pray', 'saint-andrew-x-shaped-cross-meaning', 'seven-corporal-works-of-mercy-examples']) {
    const content = applyBlogEditorial({ slug, title: 'Old title', excerpt: 'Old excerpt' });
    assert.notEqual(content.title, 'Old title');
    assert.ok(content.title.length <= 60, content.title);
    const excerptLimit = slug === 'st-andrew-christmas-novena-how-to-pray' ? 160 : 155;
    assert.ok(content.excerpt.length <= excerptLimit, `${content.excerpt.length}: ${content.excerpt}`);
    assert.ok(!content.excerpt.endsWith('…'));
    const faqs = blogEditorialFaqs(slug);
    assert.ok(faqs.length >= 3);
    const schema = faqPageSchema(faqs);
    assert.equal(schema['@type'], 'FAQPage');
    assert.equal(schema.mainEntity.length, faqs.length);
    faqs.forEach((faq, index) => {
      assert.equal(schema.mainEntity[index].name, faq.question);
      assert.equal(schema.mainEntity[index].acceptedAnswer['@type'], 'Answer');
      assert.equal(schema.mainEntity[index].acceptedAnswer.text, faq.answer);
      assert.ok(!faq.answer.includes('<'));
    });
  }
  assert.deepEqual(JSON.parse(JSON.stringify(blogEditorialRelated('what-are-o-antiphons-advent-prayers').map(link => link.href))), [
    '/blog/how-to-use-advent-wreath-catholic-guide',
    '/blog/st-andrew-christmas-novena-how-to-pray',
  ]);
  assert.ok(SEASONAL_GUIDES.some(guide => guide.href === '/blog/what-is-all-souls-day'));
  assert.ok(blogEditorialAfterHeading('what-is-all-saints-day-2026', 'how-is-all-saints-different-from-all-souls').href.endsWith('/blog/what-is-all-souls-day'));
});

test('All Souls guide states the verified 2027 date and only links published or sourced pages', () => {
  assert.equal(weekday('2027-11-02'), 2);
  assert.equal(weekday('2027-11-01'), 1);
  assert.equal(weekday('2027-10-31'), 0);
  assert.equal(weekday('2026-11-02'), 1);
  assert.equal(weekday('2026-11-30'), 1);
  assert.equal(weekday('2026-12-13'), 0);
  assert.equal(weekday('2026-12-24'), 4);
  assert.match(allSoulsPost.title, /Tuesday, November 2, 2027/);
  assert.ok(allSoulsPost.excerpt.length <= 160);
  const prose = bodyText(allSoulsContent.body);
  for (const faq of ALL_SOULS_FAQS) {
    assert.ok(prose.includes(faq.question), faq.question);
    assert.ok(prose.includes(faq.answer), faq.answer);
  }
  assert.ok(prose.includes('October 31, 2027'));
  assert.ok(prose.includes('Monday, November 2'));
  assert.ok(!/million|percent|%\b|studies show/i.test(prose));
  assert.ok(bodyText(allSoulsContent.body).split(/\s+/).filter(Boolean).length >= 700);
  const hrefs = [];
  const walk = node => {
    for (const mark of node.marks ?? []) if (mark.type === 'link') hrefs.push(mark.attrs.href);
    for (const child of node.content ?? []) walk(child);
  };
  walk(allSoulsContent.body);
  assert.ok(hrefs.length >= 8);
  for (const href of hrefs) {
    if (href.startsWith('/saints/')) {
      const slug = href.slice('/saints/'.length);
      assert.equal(isPublishedSaintSlug(slug), true, href);
      assert.ok(!['all-souls', 'all-saints'].includes(slug));
    } else if (href.startsWith('/')) {
      assert.match(href, /^\/blog\/[a-z0-9-]+$/);
    } else {
      assert.match(href, /^https:\/\/(www\.)?(vatican\.va|usccb\.org|newadvent\.org)\//);
    }
  }
  assert.deepEqual(JSON.parse(JSON.stringify(withEvergreenSlugs(['what-is-all-souls-day', 'other']))), ['what-is-all-souls-day', 'other']);
  assert.deepEqual(JSON.parse(JSON.stringify(withEvergreenSlugs(['other']))), ['other', 'what-is-all-souls-day']);
});

test('the confirmation guide answers how to pick a saint and keeps the choose wording in its title', () => {
  const pick = CONFIRMATION_FAQS.find(faq => faq.q === 'How do I pick a saint for Confirmation?');
  assert.ok(pick);
  assert.match(pick.a, /Pick a saint/);
  assert.match(pick.a, /choose one virtue/);
  const source = fs.readFileSync(new URL('../app/confirmation-saint-guide/page.tsx', import.meta.url), 'utf8');
  assert.match(source, /How to Choose a Confirmation Saint: Guide & Quiz/);
  assert.match(source, /How to pick a saint for Confirmation/);
  assert.match(source, /faqPageSchema/);
  const description = source.match(/const description = "([^"]+)"/)?.[1] ?? '';
  assert.ok(description.length <= 160, description);
  assert.match(description, /^How to pick a Confirmation saint/);
});

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, '..');
const withExtension = file => fs.existsSync(path.join(root, `${file}.ts`)) ? `${file}.ts` : `${file}.tsx`;
function load(file) {
  const loaded = { exports: {} };
  const code = ts.transpileModule(fs.readFileSync(path.join(root, file), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  vm.runInNewContext(code, { module: loaded, exports: loaded.exports, URL, URLSearchParams, structuredClone, process: { env: {} }, require(specifier) {
    if (specifier === 'next/link') return function TestLink(props) { const clean = { ...props }; delete clean.prefetch; return React.createElement('a', clean); };
    if (specifier === '@/components/StaticImage') return function TestImage(props) { const clean = { ...props }; delete clean.fill; return React.createElement('img', clean); };
    if (specifier.startsWith('@/')) return load(withExtension(specifier.slice(2)));
    if (specifier.startsWith('.')) return load(withExtension(path.join(path.dirname(file), specifier)));
    return require(specifier);
  } });
  return loaded.exports;
}

test('the shared article renderer emits the slug id, the legacy alias, and the Advent FAQ', () => {
  const { ArticleView } = load('components/blog/BlogReader.tsx');
  const html = renderToStaticMarkup(React.createElement(ArticleView, {
    content: {
      title: 'How to Set Up an Advent Wreath: Placement and Lighting',
      slug: 'how-to-use-advent-wreath-catholic-guide',
      excerpt: 'A short deck.',
      author: 'Saint Discovery',
      category: 'Living the seasons',
      cover: '', coverAlt: '', coverCredit: '', ads: false,
      body: { type: 'doc', content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'Lead paragraph for the wreath.' }] },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'What do the candles mean?' }] },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Where did the Advent wreath come from?' }] },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Practical questions' }] },
      ] },
    },
  }));
  assert.match(html, /id="what-do-the-candles-mean"/);
  assert.match(html, /id="article-section-1"/);
  assert.match(html, /href="#what-do-the-candles-mean"/);
  assert.doesNotMatch(html, /href="#article-section-/);
  assert.match(html, /St\. Andrew Christmas Novena/);
  assert.match(html, /href="\/blog\/what-are-o-antiphons-advent-prayers"/);
  assert.match(html, /Where should the candles be placed on an Advent wreath\?/);
  assert.match(html, /The liturgical books do not assign a fixed place to each candle\./);
  assert.match(html, /class="blog-answer"/);
  assert.match(html, /purple the first week, purple the second, pink on the Third Sunday of Advent \(Gaudete Sunday\), and purple the fourth/);
});

test('the weekly snippet pages render the same FAQ text that the schema describes', () => {
  const { ArticleView } = load('components/blog/BlogReader.tsx');
  const slugs = ['how-to-use-advent-wreath-catholic-guide', 'saint-andrew-x-shaped-cross-meaning', 'seven-corporal-works-of-mercy-examples'];
  for (const slug of slugs) {
    const content = applyBlogEditorial({
      slug, title: 'CMS title', excerpt: 'CMS excerpt', author: 'Saint Discovery', category: 'Living the seasons',
      cover: '', coverAlt: '', coverCredit: '', ads: false,
      body: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Lead paragraph.' }] }] },
    });
    const html = renderToStaticMarkup(React.createElement(ArticleView, { content })).replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'");
    assert.ok(html.includes(content.title), content.title);
    assert.ok(html.includes(content.excerpt), content.excerpt);
    const faqs = blogEditorialFaqs(slug);
    const schema = faqPageSchema(faqs);
    assert.equal(JSON.parse(JSON.stringify(schema))['@type'], 'FAQPage');
    for (const faq of faqs) {
      assert.ok(html.includes(faq.question), faq.question);
      assert.ok(html.includes(faq.answer), faq.answer);
      const entity = schema.mainEntity.find(item => item.name === faq.question);
      assert.equal(entity.acceptedAnswer['@type'], 'Answer');
      assert.equal(entity.acceptedAnswer.text, faq.answer);
    }
    const answer = blogEditorialAnswer(slug);
    if (answer) {
      assert.ok(html.includes(answer.heading));
      assert.ok(faqs.some(faq => faq.answer === answer.text));
    }
    for (const link of blogEditorialRelated(slug)) {
      assert.match(link.href, /^\/(?:blog|saints)\/[a-z0-9-]+$/);
      if (link.href.startsWith('/saints/')) assert.equal(isPublishedSaintSlug(link.href.slice('/saints/'.length)), true, link.href);
    }
  }
});
