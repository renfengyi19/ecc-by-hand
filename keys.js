import { CURVES, mod } from './ecc.js';
import { multiplySteps } from './multiply-steps.js';
import { $, choices, slider, step, sum } from './page.js';
import { drawPlot, show } from './plot.js';

/** Part 1: choose a curve and a private number, which give the public point. */
export function startKeys({ onChange }) {
  let curve;
  const secret = slider('secret', update);
  const mark = choices($('curves'), CURVES, choose, equation);

  function choose(chosen) {
    curve = chosen;
    mark(curve);
    secret.setRange(2, curve.order - 1);
    update();
  }

  function update() {
    const { p, a, b, base, order } = curve;
    const d = secret.value;
    const { html, result, route } = multiplySteps(d, base, 'G', 'Q', curve);
    const right = base.x ** 3 + a * base.x + b;

    $('key-steps').innerHTML =
      step(
        `Start at the public point G = ${show(base)}`,
        `Everybody uses the same curve and the same G. “mod ${p}” means: divide by ${p} and keep ` +
          'only the remainder. G is on the curve because both sides leave the same remainder.',
        sum(`y² = ${base.y}² = ${base.y ** 2} → <b>${mod(base.y ** 2, p)}</b>`) +
          sum(
            `${cubic(curve)} = ${base.x}³ + ${a} × ${base.x} + ${b} = ${right} → ` +
              `<b>${mod(right, p)}</b>`,
          ),
      ) +
      step(
        `Add G to itself until you have ${d} of them`,
        'To add two points, draw a line through them (or the tangent, for a point and itself), ' +
          'find where it meets the curve again, and mirror that point. The arithmetic below does ' +
          'exactly that. Open a line to see it.',
        html,
      );
    $('key-steps').querySelector('details').open = true; // an example of what is inside
    drawPlot($('key-plot'), curve, { G: base, Q: result }, route);
    $('public-key').textContent = `Q = ${show(result)}`;
    $('private-key').textContent = `d = ${d}`;
    $('guess-note').textContent =
      `Going from d to Q is quick. Going back from Q to d means trying up to ${order - 1} numbers ` +
      'here. On a real curve, no computer today could finish the search.';
    onChange({ curve, d, Q: result });
  }

  choose(CURVES[0]);
}

const cubic = ({ a, b }) => `x³ + ${a === 1 ? '' : a}x + ${b}`;
const equation = (curve) => `y² = ${cubic(curve)} (mod ${curve.p})`;
