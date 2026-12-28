import test from 'node:test';
import assert from 'node:assert/strict';
import { heavens, declination, V, RAD, SKY, bytes, onSky } from './page.mjs';

/* azimuth and height from JPL Horizons, without refraction, asked for on 28 December 2026 */
const HORIZONS = [
  ['Greenwich, 28 December 2026, 21:00', 2461403.375, 51.48, 0, { Sun: [291.570, -45.269], Moon: [69.946, -10.351], Mercury: [292.525, -47.863], Venus: [5.571, -53.033], Mars: [67.639, -3.410], Jupiter: [76.276, 6.360], Saturn: [231.348, 27.570] }],
  ['Auckland, 1 July 2027, 09:30', 2461587.8958333, -36.85, 174.76, { Sun: [262.403, -50.130], Moon: [188.260, -78.504], Mercury: [245.152, -57.128], Venus: [252.053, -59.922], Mars: [289.742, 18.709], Jupiter: [282.031, -7.303], Saturn: [128.020, -49.738] }],
];
for (const [name, jd, lat, lon, want] of HORIZONS) test(`Sun, Moon and planets: ${name}`, () => {
  const h = heavens((jd - 2440587.5) * 864e5, lat, lon);
  for (const [body, [az, alt]] of Object.entries(want)) {
    const v = h.bodies[body], got = [V.dot(v, h.east), V.dot(v, h.north), V.dot(v, h.up)], ref = [Math.sin(az * RAD) * Math.cos(alt * RAD), Math.cos(az * RAD) * Math.cos(alt * RAD), Math.sin(alt * RAD)];
    const off = Math.acos(Math.min(1, V.dot(got, ref))) / RAD; assert.ok(off < .7, `${body} is ${off.toFixed(2)} degrees off`);
  }
});

/* NOAA's own test values for WMM2025, moved to 2027 with their yearly change. Ours stops at degree eight, and takes the Earth for a ball */
test('how far a compass is off', () => {
  for (const [lat, lon, want] of [[43, 93, .46], [-33, 109, -5.35], [-29, -110, 15.72], [14, 143, -.30], [0, 21, 1.35], [-36, -137, 20.32], [26, 81, .54], [-50, -103, 27.90]]) {
    const got = declination(lat, lon) / RAD; assert.ok(Math.abs(got - want) < 1.5, `${lat}, ${lon}: ${got.toFixed(2)} instead of ${want}`);
  }
});

test('the stars are where their names are', () => {
  const d = bytes(SKY.stars), n = d.byteLength / 6; assert.ok(n > 2000);
  const at = Array.from({ length: n }, (_, i) => onSky(d.getUint16(i * 6, true) / 65536 * 2 * Math.PI, d.getUint16(i * 6 + 2, true) / 65535 * Math.PI - Math.PI / 2));
  for (const [name, ra, dec] of SKY.names) { const v = onSky(ra * RAD, dec * RAD), best = Math.max(...at.map((s) => V.dot(s, v))); assert.ok(best > Math.cos(.05 * RAD), name); }
  assert.equal(SKY.cons.reduce((s, c) => s + c[1], 0) * 8, bytes(SKY.segs).byteLength);
});
