import { hide } from './ecc.js';
import { multiplySteps } from './multiply-steps.js';
import { $, choices, goTo, random, slider, step, sum } from './page.js';
import { drawPlot, show } from './plot.js';

const DIGITS = Array.from({ length: 10 }, (_, digit) => digit);

/** Part 2: hide a digit using the public key. Calls onChange with what was sent, or null. */
export function startEncrypt({ onChange, onDeliver }) {
  let keys = null;
  let digit = null;
  const once = slider('once', update);

  const choose = (value) => {
    digit = value;
    update();
  };
  const mark = choices($('digits'), DIGITS, choose);
  $('random-digit').addEventListener('click', () => choose(random(DIGITS)));
  $('deliver').addEventListener('click', () => {
    goTo($('decrypt'));
    onDeliver();
  });

  function update() {
    mark(digit);
    $('encrypt-locked').hidden = digit !== null;
    $('encrypt-work').hidden = digit === null;
    if (digit === null) {
      onChange(null);
      return;
    }
    const { curve, Q } = keys;
    const k = once.value;
    const R = multiplySteps(k, curve.base, 'G', 'R', curve);
    const S = multiplySteps(k, Q, 'Q', 'S', curve);
    const hidden = hide(digit, S.result);
    const total = digit + S.result.x;

    $('encrypt-steps').innerHTML =
      step(
        `Work out R = kG = ${k}G`,
        'R goes along with the message. It tells the owner of the key which k was used, without ' +
          'giving k away.',
        R.html,
      ) +
      step(
        `Work out the shared point S = kQ = ${k}Q`,
        'This uses the public key Q. Only you and the owner of the private key can work out S, so ' +
          'it is never sent.',
        S.html,
      ) +
      step(
        'Hide the digit behind S',
        `Add the x of S, which is ${S.result.x}, to your digit and keep only the last digit.`,
        sum(`c = ${digit} + ${S.result.x} = ${total} → <b>${hidden}</b>`),
      );
    drawPlot($('encrypt-plot'), curve, { G: curve.base, Q, R: R.result, S: S.result });
    $('encrypted').textContent = hidden;
    $('encrypted-point').textContent = `R = ${show(R.result)}`;
    onChange({ digit, hidden, R: R.result });
  }

  return {
    setKeys(newKeys) {
      const newCurve = keys?.curve !== newKeys.curve;
      keys = newKeys;
      if (newCurve) once.setRange(2, keys.curve.order - 1);
      update();
    },
  };
}
