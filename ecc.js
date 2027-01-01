/**
 * Elliptic-curve arithmetic on small curves y² = x³ + ax + b (mod p). Each function returns its
 * working as well as its answer, so that the page can show it. Nothing here knows about the page.
 *
 * Each curve has a prime number of points, `order`, counting the point at infinity. So every other
 * point is a generator, and multiplying one by 1 to order - 1 never passes through infinity.
 */
export const CURVES = [
  { p: 17, a: 2, b: 2, base: { x: 5, y: 1 }, order: 19 },
  { p: 43, a: 1, b: 3, base: { x: 2, y: 20 }, order: 47 },
  { p: 97, a: 3, b: 2, base: { x: 1, y: 43 }, order: 103 },
];

/** The remainder, which is never negative, unlike with %. */
export function mod(number, p) {
  return ((number % p) + p) % p;
}

/** The number that gives 1 when multiplied by `number`, modulo p. Small enough to search for. */
export function inverse(number, p) {
  for (let i = 1; i < p; i++) if (mod(number * i, p) === 1) return i;
  throw new Error(`${number} has no inverse modulo ${p}`);
}

export function isOnCurve({ x, y }, { p, a, b }) {
  const inRange = [x, y].every((n) => Number.isInteger(n) && n >= 0 && n < p);
  return inRange && mod(y ** 2, p) === mod(x ** 3 + a * x + b, p);
}

export function points(curve) {
  const all = [];
  for (let x = 0; x < curve.p; x++) {
    for (let y = 0; y < curve.p; y++) if (isOnCurve({ x, y }, curve)) all.push({ x, y });
  }
  return all;
}

const same = (one, other) => one.x === other.x && one.y === other.y;

/** Adds two points whose sum is not the point at infinity. */
export function add(left, right, { p, a }) {
  const doubled = same(left, right);
  // The slope of the line through both points, or of the tangent if they are the same point.
  const top = doubled ? 3 * left.x ** 2 + a : right.y - left.y;
  const bottom = doubled ? 2 * left.y : right.x - left.x;
  const inverted = inverse(bottom, p);
  const slope = mod(mod(top, p) * inverted, p);
  const x = mod(slope ** 2 - left.x - right.x, p);
  const y = mod(slope * (left.x - x) - left.y, p);
  return { left, right, doubled, top, bottom, inverted, slope, point: { x, y } };
}

/** times × point, by doubling and adding. `times` must be from 1 to order - 1. */
export function multiply(times, point, curve) {
  const doubles = [];
  const sums = [];
  let result = null;
  let total = 0;
  let current = point;
  for (let size = 1; size <= times; size *= 2) {
    const used = Math.floor(times / size) % 2 === 1;
    if (size > 1) {
      const working = add(current, current, curve);
      current = working.point;
      doubles.push({ size, used, ...working });
    }
    if (!used) continue;
    if (result === null) {
      result = current;
    } else {
      const working = add(result, current, curve);
      sums.push({ leftSize: total, rightSize: size, ...working });
      result = working.point;
    }
    total += size;
  }
  return { doubles, sums, result };
}

/** The shared point's x hides the digit: add it, and keep the last digit. */
export function hide(digit, shared) {
  return mod(digit + shared.x, 10);
}
export function reveal(hidden, shared) {
  return mod(hidden - shared.x, 10);
}
