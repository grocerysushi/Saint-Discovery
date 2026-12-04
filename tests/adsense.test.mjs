import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';

const root = path.resolve(import.meta.dirname, '..');

function loadModule(file, mocks = {}) {
  const loaded = { exports: {} };
  const code = ts.transpileModule(fs.readFileSync(path.join(root, file), 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  vm.runInNewContext(code, {
    module: loaded,
    exports: loaded.exports,
    __dirname: path.dirname(path.join(root, file)),
    process: { env: { NODE_ENV: 'production' } },
    require(specifier) {
      if (specifier in mocks) return mocks[specifier];
      throw new Error(`Unexpected require: ${specifier}`);
    },
  });
  return loaded.exports;
}

function parseCsp(headerValue) {
  const directives = new Map();
  for (const part of headerValue.split(';')) {
    const tokens = part.trim().split(/\s+/).filter(Boolean);
    if (tokens.length > 0) directives.set(tokens[0], tokens.slice(1));
  }
  return directives;
}

test('Content-Security-Policy allows Google AdSense frames, scripts, connections and images', async () => {
  const nextConfig = loadModule('next.config.ts').default;
  const headerGroups = await nextConfig.headers();
  const globalHeaders = headerGroups.find(group => group.source === '/:path*')?.headers ?? [];
  const cspHeader = globalHeaders.find(header => header.key === 'Content-Security-Policy')?.value ?? '';
  assert.ok(cspHeader.length > 0, 'CSP header must be configured');

  const csp = parseCsp(cspHeader);

  const frameSrc = csp.get('frame-src') ?? [];
  assert.ok(!frameSrc.includes("'none'"), 'frame-src must not block all iframes');
  for (const origin of [
    'https://*.doubleclick.net',
    'https://*.googlesyndication.com',
    'https://*.adtrafficquality.google',
    'https://www.google.com',
    'https://fundingchoicesmessages.google.com',
  ]) {
    assert.ok(frameSrc.includes(origin), `frame-src missing ${origin}`);
  }

  const scriptSrc = csp.get('script-src') ?? [];
  for (const origin of [
    'https://pagead2.googlesyndication.com',
    'https://*.googlesyndication.com',
    'https://*.doubleclick.net',
    'https://*.adtrafficquality.google',
    'https://adservice.google.com',
  ]) {
    assert.ok(scriptSrc.includes(origin), `script-src missing ${origin}`);
  }

  const connectSrc = csp.get('connect-src') ?? [];
  for (const origin of [
    'https://*.googlesyndication.com',
    'https://*.doubleclick.net',
    'https://*.adtrafficquality.google',
  ]) {
    assert.ok(connectSrc.includes(origin), `connect-src missing ${origin}`);
  }

  const imgSrc = csp.get('img-src') ?? [];
  for (const origin of [
    'https://*.googlesyndication.com',
    'https://*.doubleclick.net',
    'https://*.adtrafficquality.google',
  ]) {
    assert.ok(imgSrc.includes(origin), `img-src missing ${origin}`);
  }
});

test('AdSense loads on all public pages and excludes admin, preview, and tokenized email routes', () => {
  const { isAdSenseEligiblePath } = loadModule('components/AdSenseScript.tsx', {
    'next/script': () => null,
    'next/navigation': { usePathname: () => '/' },
    react: { useSyncExternalStore: () => false },
    'react/jsx-runtime': { jsx: () => null },
    '@/lib/visitor-privacy': { analyticsAllowed: () => true },
  });

  for (const eligible of [
    '/',
    '/quiz',
    '/quiz/results/francis-of-assisi',
    '/saints/francis-of-assisi',
    '/blog',
    '/blog/what-is-prayer-catholic-guide-beginners',
    '/feast-days',
    '/feast-days/december',
    '/patron-saint-of',
    '/patron-saint-of/students',
    '/resources',
    '/resources/teachers',
    '/resources/reading',
    '/saint-of-day',
    '/confirmation-saint-guide',
    '/about',
    '/editorial-policy',
    '/editorial-policy/corrections',
    '/privacy',
    '/app-privacy',
    '/subscribed',
    '/unsubscribed',
  ]) {
    assert.equal(isAdSenseEligiblePath(eligible), true, `expected ${eligible} to allow AdSense`);
  }

  for (const excluded of [
    '',
    '/admin',
    '/admin/blog',
    '/admin/blog/123',
    '/%61dmin/blog',
    '/api/subscribe',
    '/design-preview/result',
    '/confirm',
    '/unsubscribe',
  ]) {
    assert.equal(isAdSenseEligiblePath(excluded), false, `expected ${excluded} to exclude AdSense`);
  }
});
