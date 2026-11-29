import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {collectSignals} from '../src/checks.mjs';

test('small text in SVG is measured at the size drawn on screen', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({viewport: {width: 390, height: 844}});
    await page.setContent(`<!doctype html><body style="font-size:16px">
      <svg viewBox="0 0 40 10" width="160" height="40"><text x="0" y="8" font-size="7">LOGO</text></svg>
      <svg viewBox="0 0 160 40" width="160" height="40"><text x="0" y="20" font-size="7">TINY</text></svg>
      <p style="font-size:10px">Fine print here</p>
    </body>`);
    const raw = await collectSignals(page, {primaryPattern: '^$'});
    const texts = raw.smallText.map(s => s.text);
    assert.ok(!texts.includes('LOGO'), 'scaled-up SVG text drawn at 28px is not small');
    assert.ok(texts.includes('TINY'), 'SVG text drawn at 7px is small');
    assert.ok(texts.includes('Fine print here'), 'HTML text under 12px is still reported');
  } finally {
    await browser.close();
  }
});
