import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import ts from 'typescript';
import { loadTs } from './load-ts.mjs';

function load(file, dependencies = {}, globals = {}) {
  const loadedModule = { exports: {} };
  const code = ts.transpileModule(fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  vm.runInNewContext(code, { module: loadedModule, exports: loadedModule.exports, URL, Date, Buffer, console,
    process: { env: { NODE_ENV: 'production' } }, require(name) {
      if (name === './visitor-privacy') return load('lib/visitor-privacy.ts', {}, globals);
      if (name === './traceleaf' || name === '@/lib/traceleaf') return load('lib/traceleaf.ts', {}, globals);
      if (!(name in dependencies)) throw new Error(`Unexpected dependency ${name}`);
      return dependencies[name];
    }, ...globals });
  return loadedModule.exports;
}
const matching = loadTs('lib/scoring.ts');
const { createQuizTracker } = load('lib/quiz-analytics.ts', { './analytics': { track() {} }, './scoring': matching });
test('steps, backtracking, effect replays and restarts have consistent attempt counts', () => {
  const events = [];
  const emit = (name, params) => events.push({ name, params });
  const quiz = createQuizTracker(3, emit);
  quiz.view(1); quiz.view(1);
  assert.equal(events.filter(e => e.name === 'quiz_start').length, 0);
  quiz.answer(1); quiz.view(2); quiz.answer(2); quiz.view(3);
  quiz.back(3); quiz.view(2); quiz.answer(2); quiz.view(3); quiz.answer(3);
  assert.equal(quiz.complete('joseph'), true);
  assert.equal(quiz.complete('joseph'), false);
  quiz.answer(3); quiz.view(3);
  assert.equal(events.filter(e => e.name === 'quiz_start').length, 1);
  assert.equal(events.filter(e => e.name === 'quiz_complete').length, 1);
  assert.equal(events.filter(e => e.name === 'quiz_step_view').length, 3);
  assert.equal(events.filter(e => e.name === 'quiz_step_complete').length, 3);
  assert.equal(events.filter(e => e.name === 'quiz_step_back').length, 1);
  const restart = createQuizTracker(3, emit);
  restart.view(1); restart.answer(1);
  assert.equal(events.filter(e => e.name === 'quiz_start').length, 2);
  assert.doesNotMatch(JSON.stringify(events), /gender|scores|answer_id|email/);
  assert.ok(events.every(event => event.params.quiz_version === '2026-09-30'));
  assert.equal(events.find(event => event.name === 'quiz_complete').params.match_algorithm_version, matching.MATCHING_VERSION);
});

function browserWindow(hostname = 'www.saintdiscoveryquiz.com', storage = new Map()) {
  if (!storage.has('sd:privacy:v1')) storage.set('sd:privacy:v1', JSON.stringify({version:1,analytics:true,classroom:false,expires:Date.now()+86400000}));
  return { location: { hostname, href: `https://${hostname}/subscribed?status=ok&token=private` },
    localStorage: { getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v) } };
}

function boot(window, referrer = 'https://www.saintdiscoveryquiz.com/confirm?token=private', globals = {}) {
  const { ANALYTICS_BOOTSTRAP } = load('lib/analytics-bootstrap.ts', {}, globals);
  const scripts = [], listeners = {}, historyCalls = [], timers = [];
  window.setTimeout = (callback, delay) => timers.push({ callback, delay });
  window.location.reload = () => { window.reloads = (window.reloads || 0) + 1; };
  window.addEventListener = (name, callback) => {
    const previous = listeners[name];
    listeners[name] = (...args) => { previous?.(...args); callback(...args); };
  };
  const history = Object.fromEntries(['pushState', 'replaceState'].map(name => [name, function (_state, _title, url) {
    historyCalls.push({ name, blocked: window['ga-disable-G-C75CMC27YN'] === true });
    if (url != null) window.location.href = new URL(url, window.location.href).href;
  }]));
  const document = { referrer, createElement: () => ({}), head: { appendChild: script => scripts.push(script) } };
  vm.runInNewContext(ANALYTICS_BOOTSTRAP, { window, location: window.location, history, document, URL });
  return { scripts, listeners, history, historyCalls, timers };
}

test('a new visitor starts GA4 automatically without writing an opt-in preference', () => {
  const storage = new Map([['sd:privacy:v1', 'null']]);
  const window = browserWindow(undefined, storage);
  window.sessionStorage = { getItem: key => key === 'sd:privacy-dismissed' ? '1' : null };
  storage.delete('sd:privacy:v1');
  assert.equal(boot(window).scripts.length, 1);
  assert.equal(window['ga-disable-G-C75CMC27YN'], false);
  assert.equal(load('lib/analytics.ts', {}, {window}).track('quiz_complete'), true);
  assert.equal(storage.has('sd:privacy:v1'), false);
  assert.equal(window.dataLayer[0][2].analytics_storage, 'granted');
  assert.equal(window.dataLayer[0][2].ad_storage, undefined);
  assert.equal(window.dataLayer[0][2].ad_user_data, undefined);
});

const traceleafEnv = {
  TRACELEAF_COLLECTOR_URL: 'https://traceleaf.example/api/collect',
  TRACELEAF_SITES_TOKEN: 'test-relay-credential',
};

test('Traceleaf captures allowed insights events behind the existing privacy gate', () => {
  const storage = new Map();
  const window = browserWindow(undefined, storage);
  window.location.origin = 'https://www.saintdiscoveryquiz.com';
  window.location.href = `${window.location.origin}/?query=private&utm_source=newsletter&utm_medium=email&utm_campaign=private%40example.test#hidden`;
  window.navigator = {};
  window.crypto = crypto;
  window.performance = { getEntriesByType: () => [{ loadEventEnd: 214.8 }] };
  const requests = [];
  window.fetch = async (url, request) => requests.push([url, request]);
  const { history, listeners, timers } = boot(window, 'https://search.example/find?query=private', { process: { env: traceleafEnv } });
  listeners.load();
  timers.shift().callback();
  const appStore = { href: 'https://apps.apple.com/us/app/saint-discovery/id6828221648', getAttribute: () => 'home_promotion' };
  listeners.click({ target: { closest: () => appStore } });
  listeners.submit({ target: { getAttribute: () => 'directory_search', querySelector: () => ({ value: 'private' }) } });
  listeners.submit({ target: { getAttribute: () => 'directory_search', querySelector: () => ({ value: ' ' }) } });
  history.pushState({}, '', '/blog/saint-stories');
  listeners.click({ target: { closest: () => ({ href: '/quiz' }) } });
  history.pushState({}, '', '/quiz?answer=private');
  const { track } = load('lib/analytics.ts', {}, { window });
  track('quiz_start', { answer: 'private' });
  track('quiz_complete', { saint_slug: 'private' });
  const attempt = crypto.randomUUID();
  window.traceleaf.track('quiz_start', { attempt });
  window.traceleaf.track('quiz_step', { attempt, step: 1, answer: 'private' });
  window.traceleaf.track('quiz_step', { attempt, step: 21 });
  window.traceleaf.track('quiz_complete', { attempt, saint: 'private' });
  window.traceleaf.track('quiz_load_error', { reason: 'private' });
  history.pushState({}, '', '/quiz/results/private');
  history.pushState({}, '', '/confirm?token=private');
  storage.set('sd:privacy:v1', '{"version":1,"analytics":false,"classroom":true}');
  history.pushState({}, '', '/');
  const payloads = requests.map(([, request]) => JSON.parse(request.body));
  assert.deepEqual(payloads.map(({ type, path, name }) => [type, path, name]), [
    ['pageview', '/', undefined],
    ['event', '/', 'page_performance'],
    ['event', '/', 'app_store_click'],
    ['event', '/', 'directory_search'],
    ['pageview', '/blog/saint-stories', undefined],
    ['event', '/blog/saint-stories', 'article_to_quiz'],
    ['pageview', '/quiz', undefined],
    ['event', '/quiz', 'quiz_start'],
    ['event', '/quiz', 'quiz_step'],
    ['event', '/quiz', 'quiz_complete'],
    ['event', '/quiz', 'quiz_load_error'],
  ]);
  assert.equal(payloads[0].utmSource, 'newsletter');
  assert.equal(payloads[0].utmMedium, 'email');
  assert.equal(payloads[0].utmCampaign, undefined);
  assert.equal(payloads[1].durationMs, 215);
  assert.equal(payloads[2].placement, 'home_promotion');
  assert.equal(payloads[8].step, 1);
  assert.ok(payloads.slice(7, 10).every(payload => payload.attempt === attempt));
  for (const [url, request] of requests) {
    assert.equal(url, '/api/traceleaf/collect');
    assert.equal(request.credentials, 'omit');
    assert.equal(JSON.parse(request.body).referrer, 'https://search.example');
    assert.doesNotMatch(request.body, /private|credential/);
  }
});

test('Traceleaf relay forwards only the supported anonymous event and fails closed for excluded origins and paths', async () => {
  const forwarded = [];
  const { POST } = load('app/api/traceleaf/collect/route.ts', {}, {
    process: { env: traceleafEnv }, AbortSignal, Request, Response, TextDecoder,
    fetch: async (url, request) => { forwarded.push([url.href, request]); return new Response(null, { status: 204 }); },
  });
  const payload = {
    type: 'event', path: '/quiz', name: 'quiz_complete', visitor: 'visitor-1', session: 'session-1',
    attempt: crypto.randomUUID(), saint_slug: 'private', referrer: 'https://search.example/path?query=private',
  };
  const headers = {
    Origin: 'https://www.saintdiscoveryquiz.com', 'Sec-Fetch-Site': 'same-origin',
    'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0 (iPhone) Mobile redacted',
  };
  function request(data, headerOverrides = {}) {
    return POST(new Request('https://www.saintdiscoveryquiz.com/api/traceleaf/collect', {
      method: 'POST', headers: { ...headers, ...headerOverrides }, body: JSON.stringify(data),
    }));
  }
  assert.equal((await request(payload, { Origin: 'https://other.example' })).status, 403);
  assert.equal((await request({ ...payload, path: '/quiz/results/private' })).status, 400);
  assert.equal((await request({ ...payload, name: 'quiz_step', step: 21 })).status, 400);
  assert.equal((await request({ ...payload, name: 'app_store_click', path: '/', placement: 'private' })).status, 400);
  assert.equal((await request(payload, { 'Sec-GPC': '1' })).status, 204);
  assert.equal((await request(payload)).status, 204);
  assert.equal(forwarded.length, 1);
  const [[url, options]] = forwarded;
  assert.equal(url, traceleafEnv.TRACELEAF_COLLECTOR_URL);
  assert.equal(options.headers['User-Agent'], 'Mobile');
  assert.equal(options.headers['OAI-Sites-Authorization'], 'Bearer test-relay-credential');
  assert.deepEqual(JSON.parse(options.body), {
    site: 'saint-discovery-quiz', type: 'event', path: '/quiz', name: 'quiz_complete',
    visitor: 'visitor-1', session: 'session-1', referrer: 'https://search.example', attempt: payload.attempt,
  });
  assert.equal((await request({ ...payload, type: 'pageview', path: '/', utmSource: 'newsletter', utmCampaign: 'name@example.test' })).status, 204);
  assert.equal(JSON.parse(forwarded[1][1].body).utmSource, 'newsletter');
  assert.equal(JSON.parse(forwarded[1][1].body).utmCampaign, undefined);
  assert.equal(JSON.parse(forwarded[1][1].body).attempt, undefined);
});

test('Traceleaf bootstrap flag decouples client emission from build-time server credentials', () => {
  assert.equal(load('lib/traceleaf.ts', {}, { process: { env: { NEXT_PUBLIC_TRACELEAF_ENABLED: 'true' } } }).TRACELEAF_ENABLED, true);
  assert.equal(load('lib/traceleaf.ts', {}, { process: { env: { ...traceleafEnv, NEXT_PUBLIC_TRACELEAF_ENABLED: 'false' } } }).TRACELEAF_ENABLED, false);
  assert.equal(load('lib/traceleaf.ts', {}, { process: { env: traceleafEnv } }).TRACELEAF_ENABLED, true);
  assert.equal(load('lib/traceleaf.ts', {}, { process: { env: {} } }).TRACELEAF_ENABLED, false);
});

test('Traceleaf relay rate limits excessive bursts from a single client IP', async () => {
  let forwarded = 0;
  const fixedNow = 1_700_000_000_000;
  const { POST } = load('app/api/traceleaf/collect/route.ts', {}, {
    process: { env: traceleafEnv }, AbortSignal, Request, Response, TextDecoder,
    Date: { now: () => fixedNow },
    fetch: async () => { forwarded++; return new Response(null, { status: 204 }); },
  });
  const makeRequest = (ip) => POST(new Request('https://www.saintdiscoveryquiz.com/api/traceleaf/collect', {
    method: 'POST',
    headers: {
      Origin: 'https://www.saintdiscoveryquiz.com', 'Sec-Fetch-Site': 'same-origin',
      'Content-Type': 'application/json', 'x-real-ip': ip,
    },
    body: JSON.stringify({ type: 'pageview', path: '/', visitor: 'visitor-1', session: 'session-1' }),
  }));
  for (let i = 0; i < 120; i++) assert.equal((await makeRequest('203.0.113.10')).status, 204);
  const limited = await makeRequest('203.0.113.10');
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get('Retry-After'), '60');
  assert.equal(forwarded, 120);
  assert.equal((await makeRequest('203.0.113.11')).status, 204);
});

test('explicit withdrawal stops the loaded tag on restored focus or navigation', () => {
  for (const trigger of ['focus', 'visibilitychange', 'navigation']) {
    const storage = new Map(), window = browserWindow(undefined, storage);
    const state = boot(window);
    assert.equal(state.scripts.length, 1);
    storage.set('sd:privacy:v1', JSON.stringify({version:1,analytics:false,classroom:false,expires:Date.now()-1}));
    if (trigger === 'navigation') state.history.pushState({}, '', '/quiz');
    else state.listeners[trigger]();
    assert.equal(window['ga-disable-G-C75CMC27YN'], true);
    assert.equal(window.reloads, 1);
    assert.equal(load('lib/analytics.ts', {}, {window}).track('quiz_complete'), false);
  }
});

test('automatic tracking does not schedule legacy consent-expiry reloads', () => {
  const storage = new Map(), window = browserWindow(undefined, storage);
  storage.set('sd:privacy:v1', JSON.stringify({version:1,analytics:true,classroom:false,expires:Date.now()+180*86400000}));
  const {timers} = boot(window);
  assert.equal(timers.length, 0);
});

test('re-enabling keeps search referrers and UTMs without replaying refused events', () => {
  const storage = new Map([['sd:privacy:v1', JSON.stringify({version:1,analytics:false,classroom:false})]]);
  const refused = browserWindow(undefined, storage);
  boot(refused, 'https://www.google.com/');
  assert.equal(load('lib/analytics.ts', {}, {window:refused}).track('quiz_complete'), false);
  assert.equal(refused.dataLayer, undefined);
  storage.set('sd:privacy:v1', JSON.stringify({version:1,analytics:true,classroom:false,expires:Date.now()+86400000}));
  const allowed = browserWindow(undefined, storage);
  allowed.location.href='https://www.saintdiscoveryquiz.com/quiz?utm_source=pinterest&utm_medium=social&utm_campaign=quiz_invite&utm_content=test';
  boot(allowed, 'https://www.google.com/');
  assert.equal(allowed.dataLayer[2][2].page_referrer, 'https://www.google.com/');
  assert.equal(new URL(allowed.dataLayer[2][2].page_location).searchParams.get('utm_campaign'), 'quiz_invite');
  assert.equal(allowed.dataLayer.length, 3);
  assert.equal(load('lib/analytics.ts', {}, {window:allowed}).track('quiz_complete'), true);
  assert.equal(allowed.dataLayer.at(-1)[1], 'quiz_complete');
});
test('bootstrap queues early events after config, strips tokens, keeps campaign attribution', () => {
  const window = browserWindow();
  window.location.href += '&utm_source=newsletter';
  const { scripts } = boot(window);
  assert.equal(scripts.length, 1);
  const { track } = load('lib/analytics.ts', {}, { window });
  assert.equal(track('quiz_complete', { saint_slug: 'joseph' }), true);
  assert.deepEqual(Array.from(window.dataLayer, args => args[0]), ['consent', 'js', 'config', 'event']);
  assert.equal(window.dataLayer[2][1], 'G-C75CMC27YN');
  assert.doesNotMatch(JSON.stringify(window.dataLayer), /private|token=/);
  assert.match(JSON.stringify(window.dataLayer), /utm_source=newsletter/);
});

test('admin, encoded admin, local and preview loads never configure or load Google Analytics', () => {
  for (const url of ['https://www.saintdiscoveryquiz.com/admin', 'https://saintdiscoveryquiz.com/admin/blog?test=1', 'https://www.saintdiscoveryquiz.com/%61dmin/blog', 'http://localhost:3107/', 'http://127.0.0.1:3107/quiz', 'https://preview.vercel.app/blog']) {
    const window = browserWindow(new URL(url).hostname);
    window.location.href = url;
    const { scripts } = boot(window);
    assert.equal(scripts.length, 0);
    assert.equal(window.dataLayer, undefined);
    window.gtag = () => { throw new Error('unexpected event'); };
    assert.equal(load('lib/analytics.ts', {}, { window }).track('quiz_complete'), false);
  }
});

test('Pinterest result link opens the correct profile and reports placement while preserving inbound campaign tags', () => {
  const window = browserWindow();
  window.location.href += '&utm_source=pinterest&utm_medium=social&utm_campaign=saint_of_day&utm_content=2026-10-22_john-paul-ii_pin';
  boot(window);
  const analytics = load('lib/analytics.ts', {}, { window });
  const { default: ResultSocialLinks } = load('components/ResultSocialLinks.tsx', {
    'react/jsx-runtime': { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) },
    'next/image': 'Image', '@/lib/analytics': analytics,
    '@/lib/community': loadTs('lib/community.ts'),
  });
  for (const placement of ['quiz_result', 'shared_result']) {
    const links = ResultSocialLinks({ placement }).props.children;
    const link = links.find(link => link.props.href === 'https://www.pinterest.com/saintdiscoveryquiz/');
    assert.ok(link);
    assert.match(link.props['aria-label'], /Follow Saint Discovery on Pinterest/);
    assert.equal(link.props.target, '_blank');
    link.props.onClick();
    const event = window.dataLayer.at(-1);
    assert.equal(event[1], 'pinterest_profile_click');
    assert.equal(event[2].link_placement, placement);
  }
  const trackedUrl = new URL(window.dataLayer[2][2].page_location);
  assert.equal(trackedUrl.searchParams.get('utm_source'), 'pinterest');
  assert.equal(trackedUrl.searchParams.get('utm_medium'), 'social');
  assert.equal(trackedUrl.searchParams.get('utm_campaign'), 'saint_of_day');
  assert.equal(trackedUrl.searchParams.get('utm_content'), '2026-10-22_john-paul-ii_pin');
  assert.equal(trackedUrl.searchParams.has('token'), false);
});

test('client navigation blocks admin before history listeners and stays blocked until full reload', () => {
  for (const method of ['pushState', 'replaceState']) {
    const window = browserWindow();
    const { history, historyCalls, listeners } = boot(window);
    history[method]({}, '', '/blog');
    assert.equal(historyCalls[0].blocked, false);
    history[method]({}, '', '/admin/blog');
    assert.equal(historyCalls[1].blocked, true);
    history[method]({}, '', '/quiz');
    assert.equal(historyCalls[2].blocked, true);
    assert.equal(load('lib/analytics.ts', {}, { window }).track('quiz_complete'), false);
    assert.equal(typeof listeners.popstate, 'function');
  }
  for (const event of ['popstate', 'pageshow']) {
    const window = browserWindow(); const { listeners } = boot(window);
    window.location.href = 'https://www.saintdiscoveryquiz.com/admin/blog';
    listeners[event]();
    assert.equal(window['ga-disable-G-C75CMC27YN'], true);
  }
});

test('internal and debug traffic are opt-in, mutually exclusive, and absent for readers', () => {
  for (const mode of ['reader', 'internal', 'developer', 'unexpected']) {
    const window = browserWindow(undefined, new Map([['sd:analytics-mode', mode]]));
    boot(window);
    const settings = window.dataLayer[2][2];
    assert.equal(settings.traffic_type, mode === 'internal' ? 'internal' : undefined);
    assert.equal(settings.debug_mode, mode === 'developer' ? true : undefined);
  }
  const window = browserWindow();
  window.localStorage.getItem = () => { throw Error('blocked storage'); };
  boot(window);
  assert.equal(window.dataLayer, undefined, 'blocked storage cannot establish consent');
});

test('cross-tab preference changes stop stale classification without blocking unrelated storage', () => {
  const window = browserWindow(); const { listeners } = boot(window);
  listeners.storage({ key: 'unrelated' });
  assert.equal(window['ga-disable-G-C75CMC27YN'], false);
  listeners.storage({ key: 'sd:analytics-mode' });
  assert.equal(window['ga-disable-G-C75CMC27YN'], true);
  const second = browserWindow(); boot(second).listeners.storage({ key: null });
  assert.equal(second['ga-disable-G-C75CMC27YN'], true);
});
test('SSR, localhost, preview, unavailable or failing Google tag never break the app', () => {
  assert.equal(load('lib/analytics.ts').track('test'), false);
  for (const host of ['localhost', '127.0.0.1', 'preview.vercel.app']) {
    const window = browserWindow(host);
    window.gtag = () => { throw new Error('must not send'); };
    assert.equal(load('lib/analytics.ts', {}, { window }).track('test'), false);
  }
  const window = browserWindow();
  const analytics = load('lib/analytics.ts', {}, { window });
  assert.equal(analytics.track('test'), false);
  window.gtag = () => { throw new Error('blocked'); };
  assert.equal(analytics.track('test'), false);
});
test('confirmed subscriptions deduplicate reloads, allow different receipts, and retry unqueued events', () => {
  const window = browserWindow();
  const receipt = crypto.randomUUID();
  const analytics = load('lib/analytics.ts', {}, { window });
  assert.equal(analytics.trackConfirmedSubscription(receipt), false);
  const events = [];
  window.gtag = (...args) => events.push(args);
  assert.equal(analytics.trackConfirmedSubscription(receipt), true);
  assert.equal(analytics.trackConfirmedSubscription(receipt), false);
  const reload = load('lib/analytics.ts', {}, { window });
  assert.equal(reload.trackConfirmedSubscription(receipt), false);
  assert.equal(reload.trackConfirmedSubscription(crypto.randomUUID()), true);
  assert.equal(reload.trackConfirmedSubscription('forged'), false);
  assert.equal(events.length, 2);
  assert.doesNotMatch(JSON.stringify(events), new RegExp(receipt));
});
test('blocked preference storage never sends conversion events', () => {
  const window = browserWindow(); let count = 0;
  window.localStorage = { getItem() { throw 0; }, setItem() { throw 0; } };
  window.gtag = () => count++;
  const { trackConfirmedSubscription } = load('lib/analytics.ts', {}, { window });
  const receipt = crypto.randomUUID();
  trackConfirmedSubscription(receipt); trackConfirmedSubscription(receipt);
  assert.equal(count, 0);
});

test('refused, malformed and classroom choices never load Analytics, even after legacy expiry', () => {
  for (const choice of ['', 'broken', '{}', JSON.stringify({version:1,analytics:false,classroom:false,expires:Date.now()+86400000}), JSON.stringify({version:1,analytics:true,classroom:true,expires:Date.now()-1}), JSON.stringify({version:1,analytics:false,classroom:false,expires:Date.now()-1})]) {
    const window = browserWindow(undefined, new Map([['sd:privacy:v1',choice]]));
    assert.equal(boot(window).scripts.length, 0);
    assert.equal(window.dataLayer, undefined);
    assert.equal(load('lib/analytics.ts', {}, {window}).track('quiz_complete'), false);
  }
});

test('revocation blocks custom events even before a page reload', () => {
  const storage = new Map(); const window = browserWindow(undefined, storage); boot(window);
  const analytics = load('lib/analytics.ts', {}, {window});
  assert.equal(analytics.track('test'), true);
  storage.set('sd:privacy:v1', JSON.stringify({version:1,analytics:false,classroom:false}));
  assert.equal(analytics.track('test'), false);
  assert.equal(window.dataLayer[2][2].allow_ad_personalization_signals, false);
  assert.equal(window.dataLayer[2][2].allow_google_signals, false);
});

test('cross-tab withdrawal and back-forward restoration disable and reload the tag', () => {
  const storage = new Map(), window = browserWindow(undefined, storage);
  const { listeners } = boot(window);
  storage.set('sd:privacy:v1', JSON.stringify({version:1,analytics:false,classroom:false}));
  listeners.storage({ key: 'sd:privacy:v1' });
  assert.equal(window['ga-disable-G-C75CMC27YN'], true);
  assert.equal(window.reloads, 1);
  listeners.pageshow();
  assert.equal(window.reloads, 2);
});

test('browser privacy signals block default tracking and already enabled custom events', () => {
  for (const navigator of [{globalPrivacyControl:true}, {doNotTrack:'1'}]) {
    const window = browserWindow();
    window.navigator = navigator;
    assert.equal(boot(window).scripts.length, 0);
    assert.equal(load('lib/analytics.ts', {}, {window}).track('quiz_complete'), false);
    const active = browserWindow(); const state = boot(active);
    active.navigator = navigator;
    assert.equal(load('lib/analytics.ts', {}, {window:active}).track('quiz_complete'), false);
    state.listeners.focus();
    assert.equal(active['ga-disable-G-C75CMC27YN'], true);
    assert.equal(active.reloads, 1);
  }
});

test('withdrawal clears only accessible Google Analytics cookies', () => {
  const writes = [];
  const document = { get cookie() { return '_ga=one; _ga_ABC=two; _gid=three; session=private; sd-email-retry=keep'; }, set cookie(value) { writes.push(value); } };
  load('lib/visitor-privacy.ts', {}, { document, location: { hostname: 'www.saintdiscoveryquiz.com' } }).clearAnalyticsCookies();
  assert.equal(writes.length, 9);
  assert.ok(writes.every(value => /^_ga|^_gid/.test(value) && value.includes('Max-Age=0')));
  assert.ok(writes.some(value => value.includes('domain=.saintdiscoveryquiz.com')));
});

const receiptDeps = { 'node:crypto': crypto, './config': { EMAIL_TOKEN_SECRET: 'test-only-secret-'.repeat(4) } };
const receipts = load('lib/emails/conversion-receipt.ts', receiptDeps);
test('receipts require authentic signatures, correct purpose and a live expiry', () => {
  const value = receipts.createConversionReceipt();
  assert.match(receipts.verifyConversionReceipt(value), /^[a-f0-9-]{36}$/);
  assert.equal(receipts.verifyConversionReceipt(value + 'x'), null);
  assert.equal(receipts.verifyConversionReceipt('status=ok'), null);
  assert.equal(receipts.verifyConversionReceipt(), null);
  const future = load('lib/emails/conversion-receipt.ts', receiptDeps, { Date: { now: () => Date.now() + 901000 } });
  assert.equal(future.verifyConversionReceipt(value), null);
  const disabled = load('lib/emails/conversion-receipt.ts', { ...receiptDeps, './config': { EMAIL_TOKEN_SECRET: '' } });
  assert.equal(disabled.verifyConversionReceipt(value), null);
  const tokens = load('lib/emails/tokens.ts', receiptDeps);
  assert.equal(receipts.verifyConversionReceipt(tokens.createToken({ email: 'test@example.invalid', slug: 'joseph', purpose: 'confirm', ttlSeconds: 900 })), null);
});

function confirmRoute({ valid = true, data = true, error = null, throws = false, delivered = true, allow = true } = {}) {
  let calls = 0;
  let sends = 0;
  class Response {
    constructor(_body, options) { Object.assign(this, options); this.cookieValues = {}; this.cookies = { set: (name, value, settings) => { this.cookieValues[name] = { value, ...settings }; } }; }
  }
  const route = load('app/api/confirm/route.ts', {
    'next/server': { NextResponse: Response },
    '@/lib/insforge-admin': { getInsforgeAdmin: () => ({ database: { rpc: async () => { calls++; if (throws) throw Error('offline'); return { data, error }; } } }) },
    '@/lib/saints': { getSaintBySlug: async () => ({ slug: 'joseph' }) },
    '@/lib/emails/tokens': { verifyToken: () => valid ? { email: 'test@example.invalid', slug: 'joseph' } : null, createToken: () => 'test-unsubscribe' },
    '@/lib/emails/render': { buildResultEmail: () => ({}) },
    '@/lib/emails/resend': { sendEmail: async () => { sends++; return { ok: delivered }; } },
    '@/lib/emails/config': { emailLinkOrigin: () => 'https://example.invalid' },
    '@/lib/emails/rateLimit': { circuitAllows: () => true, reserveEmailSend: () => ({ allowed: allow, retryAfter: 60 }) },
    '@/lib/emails/confirmation-flow': { CONFIRM_RETRY_COOKIE: 'sd-email-retry', CONFIRM_RETRY_TTL: 900 },
    '@/lib/data/saint-db-ids.json': {},
    '@/lib/emails/conversion-receipt': receipts,
  }, { console: { warn() {}, info() {} } });
  return { run: () => route.POST({ nextUrl: new URL('https://example.invalid/api/confirm?token=test') }), calls: () => calls, sends: () => sends, GET: route.GET };
}

test('confirmation retries preserve signed recovery without sending on failed saves or cooldowns', async () => {
  for (const options of [{ error: {} }, { throws: true }, { data: null }, { allow: false }]) {
    const route = confirmRoute(options);
    const response = await route.run();
    assert.equal(route.sends(), 0);
    assert.match(response.headers.Location, options.allow === false ? /status=cooldown&retryAfter=60/ : /status=save_failed/);
    assert.equal(response.cookieValues['sd-email-retry'].value, 'test');
    assert.equal(response.cookieValues['sd-email-retry'].httpOnly, true);
    assert.equal(response.cookieValues['sd-email-retry'].path, '/subscribed');
    assert.equal(route.GET, undefined, 'GET cannot confirm or send mail');
  }
  const returning = confirmRoute({ data: false });
  assert.equal((await returning.run()).headers.Location, '/subscribed?status=ok');
  assert.equal(returning.sends(), 1, 'existing subscribers still get their requested result');
});
test('only a newly persisted, verified subscription earns a conversion receipt', async () => {
  for (const options of [{ valid: false }, { data: false }, { error: { code: 'database-failure' } }, { throws: true }, { data: null }]) {
    const route = confirmRoute(options);
    const response = await route.run();
    assert.equal(response.cookieValues[receipts.CONVERSION_COOKIE].maxAge, 0);
    if (options.valid === false) assert.equal(route.calls(), 0);
  }
  for (const delivered of [true, false]) {
    const response = await confirmRoute({ delivered }).run();
    const cookie = response.cookieValues[receipts.CONVERSION_COOKIE];
    assert.ok(receipts.verifyConversionReceipt(cookie.value));
    assert.equal(cookie.httpOnly, true);
    assert.equal(cookie.secure, true);
    assert.equal(cookie.path, '/subscribed');
    assert.equal(response.status, 303);
    assert.equal(response.headers.Location, `/subscribed?status=${delivered ? 'ok' : 'pending'}`);
  }
});
test('forged success URLs do not render the lead tracker without a signed server cookie', async () => {
  for (const value of [undefined, 'forged', receipts.createConversionReceipt()]) {
    const page = load('app/subscribed/page.tsx', {
      'react/jsx-runtime': { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) },
      'next/link': 'Link', '@/components/EmailFlowCard': 'Card', '@/components/LeadPing': 'LeadPing',
      'next/headers': { cookies: async () => ({ get: () => ({ value }) }) },
      '@/lib/emails/conversion-receipt': receipts,
      '@/lib/emails/confirmation-flow': { CONFIRM_RETRY_COOKIE: 'sd-email-retry' },
      '@/lib/emails/tokens': { verifyToken: () => null },
      '@/components/EmailConfirmationForm': 'EmailConfirmationForm',
    });
    const result = await page.default({ searchParams: Promise.resolve({ status: 'ok' }) });
    assert.equal(JSON.stringify(result).includes('LeadPing'), !!receipts.verifyConversionReceipt(value));
  }
});
