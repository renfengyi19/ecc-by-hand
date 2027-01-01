import { mod, multiply } from './ecc.js';
import { sum } from './page.js';
import { show } from './plot.js';

/**
 * The working for times × point, by doubling and adding. `name` is what the point is called, such
 * as G, and `answer` what the result is called.
 */
export function multiplySteps(times, point, name, answer, curve) {
  const { doubles, sums, result } = multiply(times, point, curve);
  const multiple = (size) => (size === 1 ? name : `${size}${name}`);
  const parts = [1, ...doubles.map(({ size }) => size)].filter(
    (size) => Math.floor(times / size) % 2 === 1,
  );

  const html =
    sum(
      parts.length > 1
        ? `${times} = ${parts.join(' + ')}, so ${times}${name} = ${parts.map(multiple).join(' + ')}`
        : `${times} is a power of two, so doubling is enough`,
    ) +
    `<p>Double ${name} = ${show(point)} again and again. The coloured ones are needed.</p>` +
    doubles
      .map((working) => {
        const half = multiple(working.size / 2);
        const title = `${multiple(working.size)} = ${half} + ${half}`;
        return addition(title, working, curve.p, curve.a, working.used);
      })
      .join('') +
    (sums.length ? '<p>Now add up the ones that are needed.</p>' : '') +
    sums
      .map((working) => {
        const { leftSize, rightSize } = working;
        const title =
          `${multiple(leftSize + rightSize)} = ` + `${multiple(leftSize)} + ${multiple(rightSize)}`;
        return addition(title, working, curve.p, curve.a, true);
      })
      .join('') +
    sum(`${answer} = ${times}${name} = <b>${show(result)}</b>`);

  return { html, result, route: [point, ...doubles.map((double) => double.point)] };
}

function addition(title, working, p, a, needed) {
  const { left, right, doubled, top, bottom, inverted, slope, point } = working;
  const [topLeft, bottomLeft] = [mod(top, p), mod(bottom, p)];
  const fraction = doubled
    ? `(3 × ${left.x}² + ${a}) ÷ (2 × ${left.y}) = ${top} ÷ ${bottom}`
    : `(${right.y} − ${left.y}) ÷ (${right.x} − ${left.x}) = ${signed(top)} ÷ ${signed(bottom)}`;
  const reduced = top === topLeft && bottom === bottomLeft ? '' : ` → ${topLeft} ÷ ${bottomLeft}`;
  const x = slope ** 2 - left.x - right.x;
  const y = slope * (left.x - point.x) - left.y;
  return `<details${needed ? ' class="needed"' : ''}>
    <summary>${title} = <b>${show(point)}</b></summary>
    <ul>
      <li>${doubled ? 'Slope of the tangent' : 'Slope of the line'}: ${fraction}${reduced}</li>
      <li>Dividing by ${bottomLeft} is multiplying by ${inverted}, because
        ${bottomLeft} × ${inverted} = ${bottomLeft * inverted} leaves 1. So the slope is
        ${topLeft} × ${inverted} = ${topLeft * inverted} → <b>${slope}</b></li>
      <li>x = ${slope}² − ${left.x} − ${right.x} = ${signed(x)} → <b>${point.x}</b></li>
      <li>y = ${slope} × (${left.x} − ${point.x}) − ${left.y} = ${signed(y)} → <b>${point.y}</b></li>
    </ul>
  </details>`;
}

export const signed = (number) => String(number).replace('-', '−');
