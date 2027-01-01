import { CURVES, mod } from './ecc.js';
import { multiplySteps } from './multiply-steps.js';
import { $, choices, sum, unlock } from './page.js';
import { drawPlot, show } from './plot.js';
import { askMultiplier, focus, walkthrough } from './walkthrough.js';

/**
 * Part 1: choose a curve and a private number, which give the public point. Calls onChange with
 * them, or null while they are not complete.
 */
export function startKeys({ onChange }) {
  const section = $('keys');
  const mark = choices($('curves'), CURVES, start, equation);
  unlock(section, false);
  onChange(null);

  function start(curve) {
    const { p, a, b, base, order } = curve;
    const right = base.x ** 3 + a * base.x + b;
    let d, Q;

    const undo = () => {
      $('key-pair').hidden = true;
      $('route-note').hidden = true;
      drawPlot($('key-plot'), curve, { G: base });
      onChange(null);
    };
    mark(curve);
    unlock(section, true);
    undo();

    const checkBase = () => ({
      title: `Check that the public point G = ${show(base)} is on the curve`,
      why:
        `Everybody uses the same curve and the same G. “mod ${p}” means: divide by ${p} and keep ` +
        'only the remainder. Both sides of the equation must leave the same one.',
      question: sum(`y² mod ${p}`) + sum(`${cubic(curve)} mod ${p}`),
      answer:
        sum(`y² = ${base.y}² = ${base.y ** 2} → <b>${mod(base.y ** 2, p)}</b>`) +
        sum(
          `${cubic(curve)} = ${base.x}³ + ${a} × ${base.x} + ${b} = ${right} → ` +
            `<b>${mod(right, p)}</b> ✓`,
        ),
    });
    const chooseSecret = () => ({
      title: 'Choose your private number d',
      why:
        `Adding G to itself visits all ${order - 1} points and then starts over, after ${order} ` +
        `steps. So enter a whole number from 2 to ${order - 1}. It does not have to be a prime.`,
      ask: askMultiplier('d', order, (number) => (d = number)),
    });
    const multiply = () => {
      Q = multiplySteps(d, base, 'G', 'Q', curve);
      return {
        title: 'Work out the public point Q',
        why:
          `Add G to itself until you have ${d} of them. To add two points, draw a line through ` +
          'them (or the tangent, for a point and itself), find where it meets the curve again, ' +
          'and mirror that point.',
        question: sum(`Q = d × G = ${d} × ${show(base)}`),
        answer: '<p>Open any line to see its arithmetic.</p>' + Q.html,
      };
    };

    walkthrough($('key-steps'), [checkBase, chooseSecret, multiply], {
      onUndo: undo,
      onDone() {
        drawPlot($('key-plot'), curve, { G: base, Q: Q.result }, Q.route);
        $('route-note').hidden = false;
        $('public-key').textContent = `Q = ${show(Q.result)}`;
        $('private-key').textContent = `d = ${d}`;
        $('guess-note').textContent =
          `Going from d to Q is quick. Going back from Q to d means trying up to ${order - 1} ` +
          'numbers here. On a real curve, no computer today could finish the search.';
        $('key-pair').hidden = false;
        focus($('key-pair'));
        onChange({ curve, d, Q: Q.result });
      },
    });
  }
}

const cubic = ({ a, b }) => `x³ + ${a === 1 ? '' : a}x + ${b}`;
const equation = (curve) => `y² = ${cubic(curve)} (mod ${curve.p})`;
