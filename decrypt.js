import { isOnCurve, reveal } from './ecc.js';
import { multiplySteps, signed } from './multiply-steps.js';
import { $, sum, unlock } from './page.js';
import { show } from './plot.js';
import { focus, walkthrough } from './walkthrough.js';

/** Part 3: recover the digit with the private key. */
export function startDecrypt() {
  const inputs = { x: $('received-x'), y: $('received-y'), hidden: $('received-digit') };
  let keys = null;
  let sent = null;

  const clear = () => {
    $('decrypt-steps').replaceChildren();
    $('decrypt-result').hidden = true;
    $('decrypt-status').textContent = '';
  };
  const fill = () => {
    clear();
    inputs.x.value = sent.R.x;
    inputs.y.value = sent.R.y;
    inputs.hidden.value = sent.hidden;
    inputs.x.focus({ preventScroll: true });
  };

  for (const input of Object.values(inputs)) input.addEventListener('input', clear);
  $('use-sent').addEventListener('click', fill);
  $('decrypt-form').addEventListener('submit', (event) => {
    event.preventDefault();
    clear();
    const R = { x: inputs.x.valueAsNumber, y: inputs.y.valueAsNumber };
    const hidden = inputs.hidden.valueAsNumber;
    const problem = !isOnCurve(R, keys.curve)
      ? 'R must be one of the points on the curve. Check both numbers.'
      : !Number.isInteger(hidden) || hidden < 0 || hidden > 9
        ? 'The encrypted digit must be from 0 to 9.'
        : '';
    $('decrypt-status').textContent = problem;
    if (!problem) open(R, hidden);
  });

  function open(R, hidden) {
    const { curve, d } = keys;
    let S, digit;

    const sharePoint = () => {
      S = multiplySteps(d, R, 'R', 'S', curve);
      return {
        title: 'Work out the shared point S',
        why:
          'This is the same point the sender used. They worked out k × Q = k × d × G, and you work ' +
          'out d × R = d × k × G.',
        question: sum(`S = d × R = ${d} × ${show(R)}`),
        answer: S.html,
      };
    };
    const takeAway = () => {
      const { x } = S.result;
      digit = reveal(hidden, S.result);
      const difference = hidden - x;
      const added = digit - difference;
      return {
        title: 'Take S away again',
        why:
          'Subtract the x of S from the encrypted digit. If that is negative, add tens until it is ' +
          'a digit.',
        question: sum('m = (c − x of S) mod 10'),
        answer: sum(
          `m = ${hidden} − ${x} = ` +
            (added ? `${signed(difference)}, and ${signed(difference)} + ${added} = ` : '') +
            `<b>${digit}</b>`,
        ),
      };
    };
    walkthrough($('decrypt-steps'), [sharePoint, takeAway], {
      onDone: () => finish(R, hidden, digit),
    });
  }

  function finish(R, hidden, digit) {
    $('decrypted').textContent = digit;
    const asSent = show(R) === show(sent.R) && hidden === sent.hidden;
    $('decrypt-note').textContent = asSent
      ? 'That is the digit you encrypted.'
      : 'This is not the message you received, so the answer says nothing about your digit.';
    $('decrypt-result').hidden = false;
    focus($('decrypt-result'));
  }

  return {
    deliver: fill,
    /** A new key or a new message makes whatever was decrypted before out of date. */
    setMessage(newKeys, newSent) {
      keys = newKeys;
      sent = newSent;
      for (const input of Object.values(inputs)) input.value = '';
      clear();
      unlock($('decrypt'), sent !== null);
      if (keys) $('decrypt-key').textContent = `d = ${keys.d}`;
    },
  };
}
