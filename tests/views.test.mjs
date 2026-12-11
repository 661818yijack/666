import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

// Exercise the shipped code with a minimal DOM stub. Layout, touch targets and
// browser event propagation still need verification in a real browser.
const page = readFileSync(new URL('../web/index.html', import.meta.url), 'utf8');
const entities = { quot: '"', lt: '<', gt: '>', amp: '&', '#x27': "'" };
const frame = page.match(/data-srcdoc="([^"]+)"/)[1]
  .replace(/&(quot|lt|gt|amp|#x27);/g, (_, name) => entities[name]);
const app = frame.split('<div id="sixes-ej">')[1].split('<script>')[1].split('</script>')[0];
const navigation = frame.match(/<script id="codex-visualization-carousel">([\s\S]*?)<\/script>/)[1];
const views = Array.from(frame.matchAll(/<section data-variant="([^"]+)"/g), m => m[1]);
const [cards, tree, reading, paired, routes, orbit] = views;

function element() {
  const selectors = new Map();
  return {
    dataset: {}, events: {}, children: [], style: { setProperty() {} },
    focus() {},
    addEventListener(name, handler) { this.events[name] = handler; },
    setAttribute(key, value) { this[key] = value; },
    hasAttribute(key) { return key in this; },
    append(...children) { this.children.push(...children); },
    appendChild(child) { this.append(child); },
    querySelector(selector) {
      if (selector.startsWith('button')) return null;
      if (!selectors.has(selector)) selectors.set(selector, element());
      return selectors.get(selector);
    },
  };
}

function start() {
  const root = element();
  const carousel = element();
  const intent = element();
  const panels = views.map(variant => ({ ...element(), dataset: { variant } }));
  const surfaces = panels.map(parentElement => ({ ...element(), parentElement }));
  root.querySelectorAll = selector => selector === '.six' ? surfaces : [];
  carousel.querySelectorAll = selector => selector === ':scope > [data-variant]' ? panels : [];
  const document = {
    ...element(),
    createElement: element,
    getElementById: id => ({ 'sixes-ej': root, 'intent-select': intent })[id],
    querySelectorAll: selector => selector === '.viz-carousel' ? [carousel] : [],
  };
  runInNewContext(app, { document });
  runInNewContext(navigation, { document, window: element() });

  const markup = view => surfaces[views.indexOf(view)].innerHTML;
  const text = view => markup(view).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  function click(view, action) {
    const surface = surfaces[views.indexOf(view)];
    assert.ok(markup(view).includes('data-do="' + action + '"'), view + ' is missing ' + action);
    const button = { dataset: { do: action }, closest: () => surface };
    root.events.click({ target: { closest: () => button } });
  }
  function pin(side, value) {
    assert.ok(markup(paired).includes('data-side="' + side + '"'));
    const select = { dataset: { side: String(side) }, value: String(value) };
    root.events.change({ target: { closest: () => select } });
  }
  function choose(view) {
    intent.value = String(views.indexOf(view));
    intent.events.change();
    assert.equal(carousel.dataset.activeVariant, view);
    assert.deepEqual(panels.filter(p => !p.hidden).map(p => p.dataset.variant), [view]);
  }
  return { markup, text, click, pin, choose, intent, carousel };
}

test('all six task shortcuts select exactly one view and the arrows update the task', () => {
  assert.deepEqual(views, ['Outcome cards', 'Branch map', 'Reading path', 'Paired paths', 'Route map', 'Orbit']);
  const options = frame.match(/<select id="intent-select">([\s\S]*?)<\/select>/)[1];
  assert.deepEqual(Array.from(options.matchAll(/<option value="(\d)">([^<]+)/g), m => [m[1], m[2]]), [
    ['0', 'Scan possible outcomes'], ['1', 'Find where paths split'], ['2', 'Follow one path'],
    ['3', 'Compare two options'], ['4', 'Check one level across paths'], ['5', 'Explore from the goal'],
  ]);
  const { choose, carousel, intent, text } = start();
  for (const view of views) {
    choose(view);
    assert.ok(text(view).includes('How should 666 open on a phone?'));
  }
  carousel.children[0].querySelector('.viz-carousel-next').events.click();
  assert.equal(intent.value, '0');
  assert.equal(carousel.dataset.activeVariant, cards);
});

test('each level-three change updates only the three downstream levels and can be reversed', () => {
  const { click, text, markup } = start();
  // Five plain text steps surround the interactive assumption at level three.
  const steps = view => Array.from(markup(view).matchAll(/<div class="what">([^<]+)<\/div>/g), m => m[1]);
  for (let path = 0; path < 6; path++) {
    click(cards, 'card:' + path);
    const before = steps(reading);
    assert.equal(before.length, 5);
    assert.deepEqual(steps(cards), [...before].reverse());
    click(cards, 'flip:' + path + ':1');
    const after = steps(reading);
    assert.equal(after.length, 5);
    assert.deepEqual(after.slice(0, 2), before.slice(0, 2));
    for (const i of [2, 3, 4]) assert.notEqual(after[i], before[i]);
    for (const view of views) assert.ok(text(view).includes(after[4]), view);
    click(tree, 'flip:' + path + ':0');
    assert.deepEqual(steps(orbit), before);
    click(cards, 'return');
  }
});

test('all 36 route stops open the requested path and depth', () => {
  const { click, text, markup } = start();
  assert.equal(markup(routes).match(/data-do="station:/g).length, 36);
  for (let path = 0; path < 6; path++) {
    for (let depth = 0; depth < 6; depth++) {
      click(routes, 'station:' + path + ':' + depth);
      assert.ok(text(routes).includes('ABCDEF'[path] + ' · ' + views[(path + 1) % 6] + ' / L' + (depth + 1)));
    }
  }
});

test('changing the zoom assumption leaves the independent reading path intact', () => {
  const { click, text, choose } = start();
  choose(orbit);
  click(orbit, 'pick:0');
  assert.match(text(paired), /Keep the shared parent in view/);
  assert.match(text(paired), /Show both choices at the fork/);
  choose(reading);
  click(reading, 'flip:0:1');
  choose(paired);
  assert.doesNotMatch(text(paired), /Keep the shared parent in view/);
  assert.match(text(paired), /Open on the full map/);
  assert.match(text(paired), /Show both choices at the fork/);
});

test('excluding every option and then restoring them preserves edited assumptions', () => {
  const { click, text, markup } = start();
  click(reading, 'flip:0:1');
  click(cards, 'options');
  for (let i = 0; i < 6; i++) click(cards, 'drop:' + i);
  click(cards, 'options');
  for (const view of views) assert.match(text(view), /All six options ruled out/);
  click(orbit, 'options');
  for (let i = 0; i < 6; i++) click(orbit, 'restore:' + i);
  click(orbit, 'options');
  assert.equal(markup(cards).match(/data-do="card:/g).length, 6);
  assert.match(text(reading), /Open on the full map/);
});

test('a pinned pair survives other edits and a removed member needs an explicit replacement', () => {
  const { click, text, markup, pin, choose } = start();
  const selected = () => Array.from(markup(paired).matchAll(/<option value="(\d)" selected/g), m => m[1]);
  choose(paired);
  pin(0, 1);
  pin(1, 2);
  assert.deepEqual(selected(), ['1', '2']);
  choose(orbit);
  click(orbit, 'pick:4');
  click(orbit, 'drop:4');
  assert.ok(markup(orbit).includes('data-do="restore:4"'));
  assert.doesNotMatch(text(paired), /Orbit/);
  assert.deepEqual(selected(), ['1', '2']);
  click(reading, 'options');
  click(reading, 'drop:2');
  click(reading, 'options');
  choose(paired);
  assert.match(text(paired), /Reading path is still selected/);
  assert.deepEqual(selected(), []);
  click(paired, 'replace:3');
  assert.deepEqual(selected(), ['1', '3']);
});
