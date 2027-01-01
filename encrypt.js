import { hide } from './ecc.js';
import { multiplySteps } from './multiply-steps.js';
import { $, choices, goTo, random, sum, unlock } from './page.js';
import { drawPlot, show } from './plot.js';
import { askMultiplier, focus, walkthrough } from './walkthrough.js';

const DIGITS = Array.from({ length: 10 }, (_, digit) => digit);

/** Part 2: hide a digit using the public key. Calls onChange with what was sent, or null. */
export function startEncrypt({ onChange, onDeliver }) {
  const section = $('encrypt');
  let keys = null;
  let digit = null;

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

  function undo() {
    $('encrypt-result').hidden = true;
    onChange(null);
  }

  function update() {
    mark(digit);
    unlock(section, keys !== null);
    undo();
    if (keys === null || digit === null) {
      $('encrypt-steps').replaceChildren();
      return;
    }
    const { curve, Q } = keys;
    let k, R, S, hidden;

    const chooseOnce = () => ({
      title: 'Choose a secret number k for this message',
      why:
        `Enter a whole number from 2 to ${curve.order - 1}. Use a new one for every message, so ` +
        'that the same digit looks different each time.',
      ask: askMultiplier('k', curve.order, (number) => (k = number)),
    });
    const sendPoint = () => {
      R = multiplySteps(k, curve.base, 'G', 'R', curve);
      return {
        title: 'Work out the point R to send along',
        why:
          'It lets the owner of the private key undo the encryption, without giving k away to ' +
          'anybody else.',
        question: sum(`R = k × G = ${k} × ${show(curve.base)}`),
        answer: R.html,
      };
    };
    const sharePoint = () => {
      S = multiplySteps(k, Q, 'Q', 'S', curve);
      return {
        title: 'Work out the shared point S',
        why:
          'This uses the public key Q. Only you and the owner of the private key can work out S, ' +
          'so it is never sent.',
        question: sum(`S = k × Q = ${k} × ${show(Q)}`),
        answer: S.html,
      };
    };
    const hideDigit = () => {
      const { x } = S.result;
      hidden = hide(digit, S.result);
      return {
        title: 'Hide the digit behind S',
        why: 'Add the x of S to your digit and keep only the last digit.',
        question: sum(`c = (m + x of S) mod 10`),
        answer: sum(`c = ${digit} + ${x} = ${digit + x} → <b>${hidden}</b>`),
      };
    };

    walkthrough($('encrypt-steps'), [chooseOnce, sendPoint, sharePoint, hideDigit], {
      onUndo: undo,
      onDone() {
        $('encrypted').textContent = hidden;
        $('encrypted-point').textContent = `R = ${show(R.result)}`;
        $('encrypt-result').hidden = false;
        drawPlot($('encrypt-plot'), curve, { G: curve.base, Q, R: R.result, S: S.result });
        focus($('encrypt-result'));
        onChange({ digit, hidden, R: R.result });
      },
    });
  }

  return {
    setKeys(newKeys) {
      keys = newKeys;
      update();
    },
  };
}
