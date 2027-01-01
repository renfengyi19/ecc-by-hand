import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CURVES, add, hide, inverse, isOnCurve, mod, multiply, points, reveal } from '../ecc.js';

const isPrime = (n) =>
  n > 1 && !Array.from({ length: n }, (_, i) => i).some((i) => i > 1 && n % i === 0);

test('each curve has the prime number of points it claims', () => {
  for (const curve of CURVES) {
    assert.ok(isPrime(curve.p) && isPrime(curve.order));
    assert.notEqual(mod(4 * curve.a ** 3 + 27 * curve.b ** 2, curve.p), 0);
    assert.equal(points(curve).length + 1, curve.order);
    assert.ok(isOnCurve(curve.base, curve));
  }
});

test('known multiples of (5, 1) on y² = x³ + 2x + 2 (mod 17)', () => {
  const [curve] = CURVES;
  const expected = { 2: [6, 3], 3: [10, 6], 4: [3, 1], 9: [7, 6], 18: [5, 16] };
  for (const [times, [x, y]] of Object.entries(expected)) {
    assert.deepEqual(multiply(Number(times), curve.base, curve).result, { x, y });
  }
});

test('doubling and adding agrees with adding one at a time, and visits every point', () => {
  for (const curve of CURVES) {
    const seen = new Set();
    let expected = curve.base;
    for (let times = 1; times < curve.order; times++) {
      if (times > 1) expected = add(expected, curve.base, curve).point;
      const { result } = multiply(times, curve.base, curve);
      assert.deepEqual(result, expected);
      assert.ok(isOnCurve(result, curve));
      seen.add(`${result.x},${result.y}`);
    }
    assert.equal(seen.size, curve.order - 1);
  }
});

test('both sides reach the same point, and every digit survives the round trip', () => {
  for (const curve of CURVES) {
    for (let d = 2; d < curve.order; d++) {
      const Q = multiply(d, curve.base, curve).result;
      for (let k = 2; k < curve.order; k++) {
        const R = multiply(k, curve.base, curve).result;
        const sender = multiply(k, Q, curve).result;
        const receiver = multiply(d, R, curve).result;
        assert.deepEqual(receiver, sender);
        for (let m = 0; m <= 9; m++) assert.equal(reveal(hide(m, sender), receiver), m);
      }
    }
  }
});

test('inverses multiply to 1, also for negative numbers', () => {
  for (const n of [1, 2, 16, -3]) assert.equal(mod(n * inverse(n, 17), 17), 1);
  assert.throws(() => inverse(0, 17));
});
