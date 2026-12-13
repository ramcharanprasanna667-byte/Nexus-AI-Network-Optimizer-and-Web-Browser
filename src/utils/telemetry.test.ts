import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMPARISON_SCOPES,
  PRODUCTS,
  bpsToMbps,
  buildSparklinePath,
  clampSpeedRatio,
  formatMbps,
  getTelemetrySnapshot,
  parseValidOoklaEmbedUrl,
} from './telemetry';

test('product download specs preserve required placeholder URLs and metadata', () => {
  assert.equal(PRODUCTS.optimizer.downloadUrl, 'YOUR_OPTIMIZER_EXE_URL');
  assert.equal(PRODUCTS.optimizer.version, 'v1.0.0');
  assert.equal(PRODUCTS.optimizer.sizeLabel, '24 MB');
  assert.equal(PRODUCTS.optimizer.highlights.length, 4);

  assert.equal(PRODUCTS.browser.downloadUrl, 'YOUR_BROWSER_EXE_URL');
  assert.equal(PRODUCTS.browser.version, 'v1.0.0');
  assert.equal(PRODUCTS.browser.sizeLabel, '42 MB');
  assert.equal(PRODUCTS.browser.highlights.length, 4);
});

test('simulated preview telemetry snapshot provides expected stock and optimized demo states', () => {
  const stock = getTelemetrySnapshot('stock', 0);
  const optimized = getTelemetrySnapshot('optimized', 0);

  assert.equal(stock.pingMs, 58);
  assert.equal(optimized.pingMs, 19);
  assert.equal(optimized.jitterMs, 0.4);
  assert.equal(optimized.packetLossPct, 0);
  assert.equal(optimized.browserRamMb, 140);
});

test('comparison scopes provide non-fabricated qualitative levels across all scopes', () => {
  for (const scope of Object.values(COMPARISON_SCOPES)) {
    assert.equal(scope.rows.length, 3);
    for (const row of scope.rows) {
      assert.ok(row.optimizedLevel > row.stockLevel);
      assert.ok(row.stockLabel.length > 0);
      assert.ok(row.optimizedLabel.length > 0);
    }
  }
});

test('buildSparklinePath generates valid SVG path commands across sample points', () => {
  const path = buildSparklinePath([58, 35, 19], 200, 60, 10, 75);
  assert.ok(path.startsWith('M 0.0 '));
  assert.ok(path.includes('L 100.0 '));
  assert.ok(path.includes('L 200.0 '));
  assert.equal(buildSparklinePath([], 200, 60), '');
});

test('parseValidOoklaEmbedUrl accepts only HTTPS *.speedtestcustom.com subdomains', () => {
  assert.equal(
    parseValidOoklaEmbedUrl('https://nexus.speedtestcustom.com/'),
    'https://nexus.speedtestcustom.com'
  );
  assert.equal(
    parseValidOoklaEmbedUrl('https://my-isp.speedtestcustom.com/result'),
    'https://my-isp.speedtestcustom.com/result'
  );
  assert.equal(parseValidOoklaEmbedUrl('http://nexus.speedtestcustom.com'), null);
  assert.equal(parseValidOoklaEmbedUrl('https://speedtestcustom.com'), null);
  assert.equal(parseValidOoklaEmbedUrl('https://evil.com/speedtestcustom.com'), null);
  assert.equal(parseValidOoklaEmbedUrl('javascript:alert(1)'), null);
  assert.equal(parseValidOoklaEmbedUrl(''), null);
});

test('speedtest Mbps helpers convert, format, and scale gauge ratio cleanly', () => {
  assert.equal(bpsToMbps(250_000_000), 250);
  assert.equal(bpsToMbps(undefined), null);
  assert.equal(formatMbps(null), '0.0');
  assert.equal(formatMbps(4.567), '4.57');
  assert.equal(formatMbps(42.34), '42.3');
  assert.equal(formatMbps(512.8), '513');
  assert.equal(clampSpeedRatio(0), 0);
  assert.ok(clampSpeedRatio(100) > clampSpeedRatio(10));
  assert.equal(clampSpeedRatio(5000), 1);
});


