# Elliptic curves by hand

Make a key pair on a small elliptic curve, encrypt a digit with it, and decrypt it again. Every
calculation is shown on the page.

**[Try it](https://renfengyi19.github.io/ecc-by-hand/)**

## What it shows

1. **Make keys.** Pick one of three curves, enter your own private number d, and work out the public
   point Q = dG by doubling and adding. A plot shows the way there.
2. **Encrypt.** Pick a digit. Your one-time number k gives the point R = kG, which is sent, and the
   shared point S = kQ, whose x hides the digit.
3. **Decrypt.** Take R and the encrypted digit along, or type them yourself. S = dR is the same
   point, so the digit comes back.

Each step shows only its formula until you ask for the answer.

This follows the idea of ECIES, with the cipher replaced by adding a number to a digit. It is for
learning only: the curves are tiny, so it protects nothing.

## Code

Plain HTML, CSS and JavaScript, with no libraries and no build step.

- [`ecc.js`](ecc.js): the maths, with no knowledge of the page. Each function returns its working.
- [`keys.js`](keys.js), [`encrypt.js`](encrypt.js), [`decrypt.js`](decrypt.js): the three parts
- [`walkthrough.js`](walkthrough.js): steps that show their working only when asked
- [`multiply-steps.js`](multiply-steps.js): the steps of multiplying a point, which all parts share
- [`plot.js`](plot.js): the picture of the curve
- [`page.js`](page.js): helpers for building the page

## Development

```sh
npm install
npm start          # then open http://localhost:8000
npm test           # the maths, for every key, every k and every digit on each curve
npm run test:e2e   # the page in a browser; needs Google Chrome
```

The heading font is [Bricolage Grotesque](https://github.com/ateliertriay/bricolage), under the
[SIL Open Font License](fonts/LICENSE.txt).
