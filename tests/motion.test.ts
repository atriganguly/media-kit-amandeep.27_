import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { countableAt, easeOutExpo, formatCountable, parseCountable } from '../src/motion/countable.ts';
import { isMotionAllowed } from '../src/motion/env.ts';
import { filledItems, folio, hasText, numberPages } from '../src/pages/pages.ts';
import {
  areaPath,
  barPercent,
  donutArcs,
  growthSeries,
  linePath,
  scalePoints,
  type Box,
} from '../src/ui/chartMath.ts';

describe('parseCountable', () => {
  it('splits prefix, number and suffix', () => {
    assert.deepEqual(parseCountable('2.4M'), { prefix: '', value: 2.4, decimals: 1, grouped: false, suffix: 'M', source: '2.4M' });
    assert.deepEqual(parseCountable('$1,200'), { prefix: '$', value: 1200, decimals: 0, grouped: true, suffix: '', source: '$1,200' });
    assert.equal(parseCountable('x3')?.prefix, 'x');
    assert.equal(parseCountable('x3')?.value, 3);
    assert.equal(parseCountable('4.8%')?.suffix, '%');
    assert.equal(parseCountable('12.6K')?.decimals, 1);
    assert.equal(parseCountable('+38% YoY')?.suffix, '% YoY');
    assert.equal(parseCountable('1,234,567.89')?.value, 1234567.89);
  });

  it('returns null for strings that should stay static', () => {
    for (const s of ['', 'Top 5%-10%', '18-24', 'On request', '007', '4K60', 'v1.2.3', 42 as unknown as string, 'x'.repeat(80) + '1']) {
      assert.equal(parseCountable(s), null, JSON.stringify(s));
    }
  });

  it('final frame always equals the input exactly', () => {
    for (const s of ['2.4M', '4.8%', '$1,200', '12.6K', 'x3', '0.5%', '€12k', '1,000,000+', '98.20%', '3x', '#1', '£2,450 / post']) {
      const c = parseCountable(s);
      assert.ok(c, s);
      assert.equal(formatCountable(c, c.value), s);
      assert.equal(countableAt(c, 1), s);
      assert.equal(countableAt(c, 5), s);
    }
  });

  it('frames keep the shape and never exceed the target', () => {
    const c = parseCountable('$1,200.50')!;
    assert.equal(countableAt(c, 0), '$0.00');
    let prev = -1;
    for (let t = 0; t < 1; t += 0.05) {
      const frame = countableAt(c, t);
      assert.match(frame, /^\$\d{1,3}(,\d{3})*\.\d{2}$/);
      const n = Number(frame.replace(/[$,]/g, ''));
      assert.ok(n >= prev && n <= 1200.5, frame);
      prev = n;
    }
  });

  it('easeOutExpo is clamped and monotone', () => {
    assert.equal(easeOutExpo(-1), 0);
    assert.equal(easeOutExpo(Number.NaN), 0);
    assert.equal(easeOutExpo(1), 1);
    assert.equal(easeOutExpo(2), 1);
    assert.ok(easeOutExpo(0.3) < easeOutExpo(0.6));
  });
});

describe('isMotionAllowed', () => {
  it('is on by default and off for automation, reduced motion, print and opt-outs', () => {
    assert.equal(isMotionAllowed({}), true);
    assert.equal(isMotionAllowed({ webdriver: true }), false);
    assert.equal(isMotionAllowed({ reducedMotion: true }), false);
    assert.equal(isMotionAllowed({ print: true }), false);
    assert.equal(isMotionAllowed({ attr: 'off' }), false);
    assert.equal(isMotionAllowed({ query: 'off' }), false);
    assert.equal(isMotionAllowed({ attr: 'on', query: null }), true);
  });
});

/** Removes every gated block; returns [outside, insideBlocks]. */
function splitGate(css: string): [string, string[]] {
  const marker = '@media screen and (prefers-reduced-motion: no-preference) {';
  const inside: string[] = [];
  let out = css;
  for (let at = out.indexOf(marker); at !== -1; at = out.indexOf(marker)) {
    let depth = 0;
    let end = at + marker.length - 1;
    for (; end < out.length; end++) {
      if (out[end] === '{') depth++;
      else if (out[end] === '}' && --depth === 0) break;
    }
    inside.push(out.slice(at, end + 1));
    out = out.slice(0, at) + out.slice(end + 1);
  }
  return [out, inside];
}

describe('motion CSS safety contract', () => {
  const files = ['src/styles/motion.css', 'src/ui/ui.css', 'src/embed/embed.css'];
  // Properties that hide or move content, on the selectors the motion kit animates.
  const hidden = [
    /(^|[^-\w])opacity:\s*0(\.0*)?\s*(;|$)/m,
    /clip-path:\s*inset\(100%/,
    /scale:\s*0[\s;]/,
    /stroke-dashoffset:\s*1\b/,
    /stroke-dasharray:\s*0 100/,
    /filter:\s*blur/,
    /translate:\s*0 var\(--reveal/,
  ];
  const animated = /data-reveal|is-revealed|is-drawn|ui-chart__(line|area|dot|value)|ui-bar__fill|ui-donut__seg|marquee__(track|group|clone)/;

  for (const file of files) {
    it(`${file}: hidden states and animations live only inside the motion gate`, () => {
      const css = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      const [outside, inside] = splitGate(css);
      for (const [, selector, body] of outside.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        if (/animation(-name)?:\s*(?!none)[a-z]/.test(body)) assert.fail(`${file}: animation outside the gate on ${selector.trim()}`);
        if (!animated.test(selector)) continue;
        for (const pattern of hidden) assert.doesNotMatch(body, pattern, `${file}: ${selector.trim()} hides content outside the gate`);
      }
      assert.ok(inside.length > 0, `${file}: no motion gate found`);
      for (const block of inside) {
        const selectors = block
          .split('\n')
          .filter((l) => /\{\s*$/.test(l) && !l.includes('@media') && !l.includes('@keyframes') && !/^\s*(to|from|\d+%)\s*\{/.test(l));
        for (const sel of selectors) {
          assert.match(sel, /html\.js-motion:not\(\[data-motion='off'\]\)/, `${file}: ungated selector ${sel.trim()}`);
        }
      }
    });
  }
});

describe('pages helpers', () => {
  it('numberPages drops hidden pages and numbers the rest', () => {
    const pages = numberPages([
      { id: 'overview', label: 'Overview' },
      { id: 'story', label: 'Story', show: false },
      { id: 'audience', label: 'Audience', show: true },
    ]);
    assert.deepEqual(pages, [
      { id: 'overview', label: 'Overview', index: 1, total: 2 },
      { id: 'audience', label: 'Audience', index: 2, total: 2 },
    ]);
  });

  it('folio pads numbers', () => {
    assert.equal(folio(2, 5), '02 / 05');
    assert.equal(folio(12, 12), '12 / 12');
  });

  it('filledItems hides blank editor rows (ids and zeros do not count)', () => {
    const rows = [
      { id: 'x-1', quote: '', name: '  ' },
      { id: 'x-2', quote: 'Great', name: '' },
    ];
    assert.deepEqual(filledItems(rows), [rows[1]]);
    assert.deepEqual(filledItems([{ label: '', value: 0 }, { label: '', value: 3 }]), [{ label: '', value: 3 }]);
    assert.deepEqual(filledItems([{ label: '', value: 3 }], ['label']), []);
    assert.deepEqual(filledItems(undefined), []);
    assert.equal(hasText(' a '), true);
    assert.equal(hasText('  '), false);
  });
});

describe('chart geometry', () => {
  const box: Box = { width: 600, height: 200, top: 10, right: 10, bottom: 10, left: 10 };

  it('growthSeries keeps labelled finite points only', () => {
    assert.deepEqual(growthSeries([{ label: '', value: 0 }, { label: 'Jan', value: 5 }, { label: 'Feb', value: Number.NaN }]), [
      { label: 'Jan', value: 5 },
    ]);
    assert.deepEqual(growthSeries(undefined), []);
  });

  it('scalePoints maps min to the bottom and max to the top, evenly spaced', () => {
    const pts = scalePoints([10, 20, 30], box);
    assert.deepEqual(pts, [
      { x: 10, y: 190 },
      { x: 300, y: 100 },
      { x: 590, y: 10 },
    ]);
    assert.deepEqual(scalePoints([5, 5], box).map((p) => p.y), [100, 100]);
    assert.equal(scalePoints([50, 100], box, { fromZero: true })[0].y, 100);
  });

  it('linePath is a valid path that hits every point and never overshoots', () => {
    const pts = scalePoints([1, 3, 2, 8, 8, 9], box);
    const d = linePath(pts);
    assert.match(d, /^M[\d.]+,[\d.]+(C[\d.-]+,[\d.-]+ [\d.-]+,[\d.-]+ [\d.]+,[\d.]+)+$/);
    for (const p of pts) assert.ok(d.includes(`${p.x},${p.y}`));
    const ys = [...d.matchAll(/[\s,C]([\d.-]+),([\d.-]+)/g)].map((m) => Number(m[2]));
    assert.ok(Math.min(...ys) >= box.top - 0.01 && Math.max(...ys) <= box.height - box.bottom + 0.01);
    assert.equal(linePath([]), '');
    assert.equal(linePath([{ x: 1, y: 2 }, { x: 3, y: 4 }]), 'M1,2L3,4');
    assert.match(areaPath(pts, 200), /L590,200L10,200Z$/);
  });

  it('barPercent and donutArcs', () => {
    assert.equal(barPercent(50, 200), 25);
    assert.equal(barPercent(500, 200), 100);
    assert.equal(barPercent(5, 0), 0);
    assert.deepEqual(donutArcs([1, 1, 2]), [
      { start: 0, length: 25 },
      { start: 25, length: 25 },
      { start: 50, length: 50 },
    ]);
    assert.deepEqual(donutArcs([0, -3]), [
      { start: 0, length: 0 },
      { start: 0, length: 0 },
    ]);
  });
});
