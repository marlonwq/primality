# Primality

A zero-runtime-dependency TypeScript library for probabilistic primality testing with BigInt. Includes Miller-Rabin and Fermat, with uniformly sampled bases from Web Crypto.

[![NPM Version](https://img.shields.io/npm/v/@marlonwq/primality)](https://www.npmjs.com/package/@marlonwq/primality)
[![NPM Downloads](https://img.shields.io/npm/dt/@marlonwq/primality)](https://www.npmjs.com/package/@marlonwq/primality)
[![GitHub Repo stars](https://img.shields.io/github/stars/marlonwq/primality)](https://github.com/marlonwq/primality)
[![License](https://img.shields.io/npm/l/@marlonwq/primality)](https://github.com/marlonwq/primality/blob/main/LICENSE)

## Requirements

Node.js 20+ or a browser with BigInt and `globalThis.crypto.getRandomValues`. Browser use requires an ESM-capable bundler or equivalent package resolution. Web Crypto must be available when random rounds are needed; the library throws instead of falling back to `Math.random()`.

Both algorithms run synchronously. For large inputs in a browser, run them in a Web Worker to keep the interface responsive. Input size and round count determine execution time and memory use; arbitrary precision does not mean unlimited resources.

## Installation

```sh
pnpm add @marlonwq/primality
```

## Usage

```typescript
import { isPrimeMillerRabin, isPrimeFermat } from '@marlonwq/primality';

isPrimeMillerRabin(104729n); // true
isPrimeMillerRabin(104729n, 40); // 40 rounds (the default)
isPrimeMillerRabin(9n); // false
isPrimeFermat(104729n); // true; defaults to 5 rounds

// 561 is composite. Fermat may return true OR false, depending on the bases.
isPrimeFermat(561n);
```

CommonJS is also supported:

```javascript
const { isPrimeMillerRabin } = require('@marlonwq/primality');
```

## API contract

- `isPrimeMillerRabin(n: bigint, k = 40): boolean`
- `isPrimeFermat(n: bigint, iterations = 5): boolean`

`false` means the input is not prime. `true` means it passed the test and is a **probable prime**, not a primality proof. Negative integers, zero and one return `false`.

The input must be a `bigint`; other types throw `TypeError`. Round counts must be positive safe integers; zero, negative, fractional, infinite and `NaN` values throw `RangeError`. Validation happens even for small inputs that need no random rounds. Convert decimal strings directly with `BigInt(text)` rather than converting through `Number`.

Only the two functions exported from the package root are public API. Internal helpers and deep implementation paths are unsupported.

## Mathematics and accuracy

Fermat's little theorem states that for a prime p and an integer a **not divisible by p**, a^(p-1) is congruent to 1 modulo p. The converse is false. Carmichael numbers satisfy this congruence for every base coprime to the candidate. A base sharing a factor with a Carmichael number can still expose it, so the result for 561 is not fixed. Increasing Fermat's round count does not give Miller-Rabin's error bound.

For an odd candidate n greater than 3, Miller-Rabin:

1. Writes n-1 as 2^s * d, with d odd.
2. Samples a base uniformly from the inclusive interval [2, n-2].
3. Computes x = a^d mod n. This round passes if x is 1 or n-1.
4. Otherwise squares x modulo n up to s-1 times. The round passes if n-1 is reached; otherwise the candidate is composite.
5. Repeats for all requested rounds. The candidate is a probable prime only if every round passes.

For a **fixed odd composite candidate** and independent uniformly sampled bases, the probability of passing all k Miller-Rabin rounds is at most 4^(-k). At 40 rounds this is 2^(-80), approximately 8.27e-25. This is a bound on the test accepting a given composite, not the posterior probability that an arbitrary accepted input is composite.

Both algorithms preserve integer precision throughout modular arithmetic and base generation. Random bytes come from `crypto.getRandomValues`; masking and rejection sampling avoid modulo bias.

Reference: [Handbook of Applied Cryptography, Chapter 4](https://cacr.uwaterloo.ca/hac/about/chap4.pdf).

## Scope

This package is not an audited cryptographic system or a prime-generation API. BigInt operations are not guaranteed to be constant-time. Use reviewed cryptographic implementations for key generation. Prefer Miller-Rabin for general primality testing; Fermat is useful for learning and comparing algorithms.

## Development and benchmarks

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm build
pnpm check:package
pnpm bench
```

`pnpm typecheck` checks `src/`, `tests/` and `benchmarks/`. `pnpm test:watch` runs tests in watch mode. Tests include controlled random bases, Carmichael and strong pseudoprime examples, invalid arguments, and 1279-bit inputs. CI checks Node.js 20, 22 and 24 on Linux and Windows.

Benchmarks compare both algorithms at five rounds on 127-, 521- and 1279-bit Mersenne primes, including random-base generation. Equal round counts do **not** imply equal confidence. Results depend on the runtime, hardware and input distribution; no universal speed advantage is claimed. To compare a future WebAssembly implementation, use the same inputs and round counts and include conversion and initialization costs.

## Releases

See [CHANGELOG.md](CHANGELOG.md) for released changes. The version in `package.json` changes only during release preparation.

Use semver: breaking changes require a major bump, backward-compatible fixes a patch, and additive compatible features a minor. Version 2.0.0 was major because of the Node.js 20+/Web Crypto requirement and the package export restrictions.

Publishing is triggered by pushing a `v*` tag. `.github/workflows/publish.yml` runs the full validation through `prepublishOnly` and publishes with npm trusted publishing (OIDC), so no long-lived npm token is stored. The workflow skips tags whose version is already on the registry, so older tags such as `v1.0.0` are harmless.

One-time setup: in npmjs.com, open the package settings, go to **Trusted publishing**, add GitHub Actions with user `marlonwq`, repository `primality`, workflow filename `publish.yml`, and allow `npm publish`. The first publish from a new configuration must succeed within 2 days.

Before running `npm version`, move the Unreleased changelog entry into an actual dated release section and commit it. Then, on a clean working tree:

```sh
npm version major   # or minor/patch; creates the version commit and tag
git push origin main --follow-tags
```

GitHub Actions validates, builds and publishes the package with provenance. Afterwards, create a GitHub Release from the pushed tag and reuse the changelog notes, and confirm with `npm view @marlonwq/primality version`.

## License

[MIT](LICENSE)
