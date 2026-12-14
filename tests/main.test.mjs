import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const source = readFileSync(new URL('../assets/js/main.js', import.meta.url), 'utf8');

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
