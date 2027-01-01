import { points } from './ecc.js';

const SIZE = 100;
const MARGIN = 5;

/**
 * Draws all points of a curve, with some of them marked. `marks` maps a name to a point, and
 * `route` is a list of points to join with a dashed line.
 */
export function drawPlot(svg, curve, marks, route = []) {
  const scale = (SIZE - 2 * MARGIN) / (curve.p - 1);
  const place = ({ x, y }) => [MARGIN + x * scale, SIZE - MARGIN - y * scale];
  const radius = Math.min(1.1, scale * 0.65);

  const dots = points(curve).map((point) => {
    const [cx, cy] = place(point);
    return `<circle class="point" cx="${cx}" cy="${cy}" r="${radius}"><title>${show(point)}</title></circle>`;
  });
  const line = `<polyline class="route" points="${route.map((point) => place(point)).join(' ')}"/>`;

  // Two names can share a point, so they also share a label.
  const named = new Map();
  for (const [name, point] of Object.entries(marks)) {
    const key = show(point);
    named.set(key, { point, names: [...(named.get(key)?.names ?? []), name] });
  }
  const labels = [...named.values()].map(({ point, names }) => {
    const [x, y] = place(point);
    const nearRight = x > SIZE - 15;
    return (
      `<circle class="mark ${names[0]}" cx="${x}" cy="${y}" r="2"><title>${show(point)}</title></circle>` +
      `<text x="${x + (nearRight ? -2.8 : 2.8)}" y="${Math.max(y - 1, 5)}"` +
      ` text-anchor="${nearRight ? 'end' : 'start'}">${names.join(', ')}</text>`
    );
  });

  svg.setAttribute('viewBox', `0 0 ${SIZE} ${SIZE}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute(
    'aria-label',
    `The ${curve.order - 1} points of the curve. ` +
      Object.entries(marks)
        .map(([name, point]) => `${name} is at ${show(point)}.`)
        .join(' '),
  );
  svg.innerHTML =
    `<rect class="frame" x="1" y="1" width="${SIZE - 2}" height="${SIZE - 2}" rx="3"/>` +
    dots.join('') +
    line +
    labels.join('');
}

export const show = ({ x, y }) => `(${x}, ${y})`;
