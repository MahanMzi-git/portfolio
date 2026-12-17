import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const source = readFileSync(new URL('../assets/js/main.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const sourceCss = readFileSync(new URL('../pfstyle.css', import.meta.url), 'utf8');

function page({ reduced = false, position = 0, buttonPresent = true } = {}) {
  const events = {};
  const classes = new Set();
  const button = {
    hidden: true,
    classList: { toggle(name, enabled) { enabled ? classes.add(name) : classes.delete(name); } },
    addEventListener(name, fn) { events[name] = fn; },
  };
  const home = { focus() { document.activeElement = home; } };
  const document = {
    activeElement: null,
    getElementById(id) { return id === 'home' ? home : buttonPresent ? button : null; },
  };
  const preference = { matches: reduced };
  const window = {
    scrollY: position,
    matchMedia() { return preference; },
    addEventListener(name, fn) { events[name] = fn; },
    scrollTo(options) { window.lastScroll = options; window.scrollY = options.top; },
  };
  runInNewContext(source, { window, document });
  return { events, button, document, window, home, classes, preference };
}

test('restored scroll position shows control; returning to top hides it', () => {
  const p = page({ position: 500 });
  assert.equal(p.button.hidden, false);
  p.window.scrollY = 0;
  p.events.scroll();
  assert.equal(p.button.hidden, true);
});

test('a focused control remains available until blur', () => {
  const p = page({ position: 500 });
  p.document.activeElement = p.button;
  p.window.scrollY = 0;
  p.events.scroll();
  assert.equal(p.button.hidden, false);
  p.document.activeElement = null;
  p.events.blur();
  assert.equal(p.button.hidden, true);
});

test('back to top moves focus home and respects live motion preference', () => {
  for (const reduced of [false, true]) {
    const p = page({ position: 500 });
    p.preference.matches = reduced;
    p.events.click();
    assert.equal(p.document.activeElement, p.home);
    assert.equal(p.window.lastScroll.top, 0);
    assert.equal(p.window.lastScroll.behavior, reduced ? 'auto' : 'smooth');
    assert.equal(p.button.hidden, true);
  }
});

test('missing optional scroll control does not throw', () => {
  assert.doesNotThrow(() => page({ buttonPresent: false }));
});

test('English and Persian switch localized text without changing page layout direction', () => {
  const attrs = {};
  const node = {
    dataset: { en: 'About', fa: 'درباره من' },
    setAttribute(name, value) { attrs[name] = value; },
  };
  const buttons = ['en', 'fa'].map((language) => ({
    dataset: { language },
    attributes: {},
    addEventListener(name, fn) { this.listener = fn; },
    setAttribute(name, value) { this.attributes[name] = value; },
  }));
  const document = {
    documentElement: { lang: 'en', dir: 'ltr' },
    getElementById() { return null; },
    querySelectorAll(selector) { return selector === '[data-language]' ? buttons : [node]; },
    querySelector() { return null; },
  };
  const window = {
    matchMedia() { return { matches: false }; },
    localStorage: { getItem() { return 'en'; }, setItem() {} },
  };
  runInNewContext(source, { window, document });

  buttons[1].listener();
  assert.equal(node.textContent, 'درباره من');
  assert.equal(node.lang, 'fa');
  assert.equal(node.dir, 'rtl');
  assert.equal(document.documentElement.lang, 'fa');
  assert.equal(document.documentElement.dir, 'ltr');
  assert.equal(buttons[1].attributes['aria-pressed'], 'true');

  buttons[0].listener();
  assert.equal(node.textContent, 'About');
  assert.equal(node.lang, 'en');
  assert.equal(node.dir, 'ltr');
  assert.equal(document.documentElement.dir, 'ltr');
});

test('all visible section copy and controls have Persian localization or an approved English-only label', () => {
  const translatedTags = [...html.matchAll(/<[a-z][\w-]*\b(?=[^>]*\bdata-en=)([^>]*)>/g)];
  assert.ok(translatedTags.length > 65, 'expected whole-page localized content');
  for (const [, attributes] of translatedTags) {
    assert.match(attributes, /\bdata-fa="[^"]+"/, 'every English string needs a Persian counterpart');
  }
  const visibleElements = [...html.matchAll(/<(h[1-6]|p|label|button|a)\b([^>]*)>([\s\S]*?)<\/\1>/gi)];
  const intentionallyEnglish = new Set([
    'CI/CD Monitoring Dashboard', 'Flexair — iOS Flight Booking App',
    'Personal Portfolio', 'University Event Manager',
    'Part Software Group', 'Mianbor Digital Marketing Agency',
    'Cyprus International University', 'IBM', 'Udemy', 'GitHub',
  ]);
  for (const [, tag, attributes, inner] of visibleElements) {
    const text = inner.replace(/<svg\b[\s\S]*?<\/svg>/gi, '').replace(/<[^>]+>/g, '').trim();
    if (!text || /\bdata-language=/.test(attributes)) continue;
    if (/\bdata-en=/.test(attributes) || /\bdata-localize-attribute=/.test(attributes)) continue;
    if (/\bdir="ltr"/.test(attributes) && /\blang="en"/.test(attributes) && intentionallyEnglish.has(text)) continue;
    if (tag === 'p' && /class="edu-school"/.test(attributes) && /\bdata-en=/.test(inner)) continue;
    if (tag === 'a' && /\bdata-en=/.test(inner)) continue;
    if (tag === 'a' && /class="contact-info-card"/.test(attributes) && /class="contact-value" lang="en" dir="ltr"/.test(inner)) continue;
    assert.fail(`Unlocalized user-facing ${tag}: ${text || attributes}`);
  }
  assert.match(html, /<html lang="en" dir="ltr">/);
  assert.match(html, /<section class="about-section"[^>]*dir="ltr"/);
  assert.match(html, /<section class="skills-section"[^>]*dir="ltr"/);
  for (const section of ['projects', 'education', 'experience', 'contact']) {
    assert.match(html, new RegExp(`<section class="${section}-section"[^>]*dir="ltr"`), `${section} must remain LTR`);
  }
  assert.match(html, /<meta name="description"[^>]*data-en="[^"]+"[^>]*data-fa="[^"]+"[^>]*data-localize-attribute="content"/);
  assert.match(html, /<title data-en="[^"]+" data-fa="[^"]+">/);
  assert.match(html, /data-localize-attribute="aria-label"/);
  assert.match(html, /data-localize-attribute="[^"]*\btitle\b/);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    const names = [...tag.matchAll(/\s([a-z_:][\w:.-]*)(?=\s*=)/gi)].map(([, name]) => name.toLowerCase());
    const duplicates = names.filter((name, index) => names.indexOf(name) !== index);
    assert.deepEqual(duplicates, [], `duplicate HTML attribute prevents browser parsing: ${tag.slice(0, 120)}`);
  }
  const approvedProjects = ['cafe-menu-events', 'arman-shop', 'MUZE-by-MZIco', 'perfume-onlineshop', 'FlexAir_ios'];
  for (const project of approvedProjects) {
    assert.equal((html.match(new RegExp(`<h3[^>]*>\\s*${project}\\s*</h3>`, 'g')) ?? []).length, 1,
      `${project} appears exactly once in the carousel`);
  }
  assert.equal((html.match(/class="project-link"/g) ?? []).length, 0,
    'unconfirmed repository URLs are not presented as project links');
  assert.match(sourceCss, /\[lang="fa"\]\[dir="rtl"\]\s*\{\s*text-align:\s*right;/);
  assert.match(sourceCss, /\.language-switch \[lang="fa"\]\[dir="rtl"\]\s*\{\s*text-align:\s*center;/);
});

test('runtime language switch covers sections, attributes, embedded English terms and FA→EN restoration', () => {
  const events = {};
  const makeNode = (dataset = {}, initialText = '') => ({
    dataset, textContent: initialText, lang: 'en', dir: 'ltr', attributes: {}, children: [],
    setAttribute(name, value) { this.attributes[name] = value; },
    hasAttribute(name) { return name === 'data-localize-container' && Boolean(this.dataset.localizeContainer); },
    replaceChildren(...children) { this.children = children; this.textContent = children.map((child) => child.textContent).join(''); },
    addEventListener(name, fn) { this.listeners ??= {}; this.listeners[name] = fn; },
  });
  const paragraph = makeNode({ en: 'Using Jenkins keeps the pipeline clear.', fa: 'استفاده از [[Jenkins]] خط لوله را روشن نگه می‌دارد.' }, 'Using Jenkins keeps the pipeline clear.');
  const title = makeNode({ en: 'Projects', fa: 'پروژه‌ها', localizeAttribute: 'content aria-label' });
  const titleEl = makeNode();
  title.setAttribute = (name, value) => { titleEl.attributes[name] = value; };
  const nav = makeNode({ localizeContainer: '' });
  const status = makeNode();
  const buttons = ['en', 'fa'].map((language) => makeNode({ language }));
  const document = {
    documentElement: { lang: 'en', dir: 'ltr' }, activeElement: null,
    getElementById(id) { return id === 'language-status' ? status : null; },
    querySelectorAll(selector) {
      if (selector === '[data-language]') return buttons;
      if (selector === '[data-localize-container]') return [nav];
      return [paragraph, title];
    },
    querySelector() { return null; },
    createTextNode(value) { return { textContent: value }; },
    createElement(tag) { return { tag, textContent: '', lang: '', dir: '' }; },
  };
  const window = {
    matchMedia() { return { matches: false }; },
    localStorage: { getItem() { return 'en'; }, setItem() {} },
  };
  runInNewContext(source, { window, document });
  buttons[1].listeners.click();
  assert.equal(paragraph.textContent, 'استفاده از Jenkins خط لوله را روشن نگه می‌دارد.');
  assert.deepEqual(paragraph.children.map((child) => child.tag ?? 'text'), ['text', 'bdi', 'text']);
  assert.equal(paragraph.children[1].lang, 'en');
  assert.equal(paragraph.children[1].dir, 'ltr');
  assert.equal(paragraph.lang, 'fa');
  assert.equal(paragraph.dir, 'rtl');
  assert.equal(titleEl.attributes.content, 'پروژه‌ها');
  assert.equal(titleEl.attributes['aria-label'], 'پروژه‌ها');
  assert.equal(nav.lang, 'fa');
  assert.equal(nav.dir, 'rtl');
  assert.equal(document.documentElement.dir, 'ltr');
  buttons[0].listeners.click();
  assert.equal(paragraph.textContent, 'Using Jenkins keeps the pipeline clear.');
  assert.equal(paragraph.lang, 'en');
  assert.equal(paragraph.dir, 'ltr');
  assert.equal(titleEl.attributes.content, 'Projects');
  assert.equal(titleEl.attributes['aria-label'], 'Projects');
  assert.equal(nav.dir, 'ltr');
  assert.equal(document.documentElement.lang, 'en');
  assert.equal(document.documentElement.dir, 'ltr');
});

test('all page localization entries switch to FA and restore their source English values', () => {
  const decode = (value) => value.replace(/&amp;/g, '&');
  const localizedNodes = [...html.matchAll(/<([a-z][\w-]*)\b([^>]*\bdata-en="([^"]*)"[^>]*\bdata-fa="([^"]*)"[^>]*)>/gi)]
    .map(([, , attributes, en, fa]) => {
    const localizedAttribute = attributes.match(/\bdata-localize-attribute="([^"]+)"/)?.[1];
      const node = {
        dataset: { en: decode(en), fa: decode(fa), localizeAttribute: localizedAttribute },
        textContent: decode(en), lang: 'en', dir: 'ltr', attributes: {}, children: [],
        hasAttribute() { return false; },
        setAttribute(name, value) { this.attributes[name] = value; },
        replaceChildren(...children) { this.children = children; this.textContent = children.map((child) => child.textContent).join(''); },
      };
      return node;
    });
  assert.ok(localizedNodes.length >= 70, `expected full page coverage, found ${localizedNodes.length}`);
  const buttons = ['en', 'fa'].map((language) => ({
    dataset: { language }, setAttribute(name, value) { this[name] = value; },
    addEventListener(name, listener) { this.listener = listener; },
  }));
  const document = {
    documentElement: { lang: 'en', dir: 'ltr' }, activeElement: null,
    getElementById() { return null; },
    querySelectorAll(selector) { return selector === '[data-language]' ? buttons : localizedNodes; },
    querySelector() { return null; },
    createTextNode(value) { return { textContent: value }; },
    createElement(tag) { return { tag, textContent: '', lang: '', dir: '' }; },
  };
  const window = { matchMedia() { return { matches: false }; }, localStorage: { getItem() { return 'en'; }, setItem() {} } };
  runInNewContext(source, { window, document });
  const asVisibleText = (node) => node.dataset.fa.replace(/\[\[([^\]]+)\]\]/g, '$1');
  buttons[1].listener();
  for (const node of localizedNodes) {
    const expected = asVisibleText(node);
    if (node.dataset.localizeAttribute) {
      for (const attribute of node.dataset.localizeAttribute.split(/\s+/)) assert.equal(node.attributes[attribute], expected);
    }
    else {
      assert.equal(node.textContent, expected);
      assert.equal(node.lang, 'fa');
      assert.equal(node.dir, 'rtl');
    }
  }
  assert.equal(document.documentElement.lang, 'fa');
  assert.equal(document.documentElement.dir, 'ltr');
  buttons[0].listener();
  for (const node of localizedNodes) {
    if (node.dataset.localizeAttribute) {
      for (const attribute of node.dataset.localizeAttribute.split(/\s+/)) assert.equal(node.attributes[attribute], node.dataset.en);
    }
    else {
      assert.equal(node.textContent, node.dataset.en);
      assert.equal(node.lang, 'en');
      assert.equal(node.dir, 'ltr');
    }
  }
  assert.equal(document.documentElement.lang, 'en');
  assert.equal(document.documentElement.dir, 'ltr');
});

test('Skills cards use exactly the approved categories and skill names without fake controls', () => {
  const expected = new Map([
    ['Frontend', ['React', 'Vite', 'TypeScript', 'Tailwind CSS', 'HTML', 'CSS', 'JavaScript']],
    ['Backend', ['Python', 'Django', 'REST API']],
    ['Database', ['PostgreSQL']],
    ['AI &amp; Machine Learning', ['Artificial Intelligence', 'Machine Learning', 'Deep Learning', 'PyTorch', 'NLP', 'LLMs']],
    ['Tools &amp; Engineering', ['Git', 'Docker', 'Jenkins', 'OOP', 'Agile', 'DevOps']],
  ]);
  const cards = [...html.matchAll(/<article class="skills-card ui-surface"[^>]*>([\s\S]*?)<\/article>/g)];
  assert.equal(cards.length, expected.size);
  const actual = new Map();
  for (const [, card] of cards) {
    const category = card.match(/<h3[^>]*data-en="([^"]+)"/)?.[1];
    const skills = [...card.matchAll(/<span lang="en" dir="ltr">([^<]+)<\/span>/g)].map(([, skill]) => skill);
    assert.ok(category, 'each card needs a category heading');
    assert.doesNotMatch(card, /<(?:a|button|input)\b/i, 'informational cards must not imply interaction');
    actual.set(category, skills);
  }
  assert.deepEqual(actual, expected);
});

test('What I Do section is removed and DevOps is listed as an English LTR skill', () => {
  assert.doesNotMatch(html, /capabilities-section|capabilities-heading|DevOps in practice|I also have experience with DevOps tools/);
  assert.match(html, /<h3 id="skills-engineering"[^>]*data-en="Tools &amp; Engineering"/);
  assert.match(html, /<li><span lang="en" dir="ltr">DevOps<\/span><\/li>/);
  const engineeringCard = html.match(/<article class="skills-card ui-surface" aria-labelledby="skills-engineering">([\s\S]*?)<\/article>/)?.[1];
  assert.ok(engineeringCard);
  assert.match(engineeringCard, /<span lang="en" dir="ltr">DevOps<\/span>/);
});

test('Freelance Software Developer timeline entry matches the approved scope in both languages', () => {
  const item = html.match(/<div class="timeline-item">(?=[\s\S]*?data-en="Freelance Software Developer")[\s\S]*?<\/div>\s*<\/div>/)?.[0];
  assert.ok(item);
  assert.match(item, /data-en="Freelance Software Developer" data-fa="[^"]+"/);
  assert.match(item, /data-en="November 2025 – Present" data-fa="[^"]+"/);
  assert.match(item, /data-en="Freelance \/ Self-employed" data-fa="[^"]+"/);
  assert.match(item, /data-en="Web Design, Web Development, Software Development" data-fa="[^"]+"/);
  assert.doesNotMatch(item, /client|achievement|employer/i);
  assert.match(html, /<section class="experience-section" id="experience" dir="ltr"/);
});

test('About and Skills use a single-column layout below 40rem', () => {
  assert.match(html, /<section class="about-section"[^>]*dir="ltr"/);
  assert.match(html, /<section class="skills-section"[^>]*dir="ltr"/);
  assert.match(sourceCss, /@media \(max-width: 40rem\)[\s\S]*?\.about-layout\{ grid-template-columns:1fr;/);
  assert.match(sourceCss, /@media \(max-width: 40rem\)[\s\S]*?\.skills-grid\{ grid-template-columns:1fr;/);
});
