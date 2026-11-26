# Changelog

## [2.0.0] - 2026-11-26

### Breaking changes

- Require Node.js 20+ or a browser exposing Web Crypto and BigInt. No insecure random fallback is provided.
- Define package exports for the public root entry point and package.json; unsupported implementation deep imports are no longer accessible.
- Reject invalid argument types and non-positive, non-integer or unsafe round counts explicitly, including on small inputs.

### Fixed

- Preserve BigInt precision when generating Fermat bases, including candidates beyond Number.MAX_VALUE.
- Sample the full inclusive base interval [2, n-2] uniformly using random bytes and rejection sampling.
- Share modular exponentiation and random-base generation between both algorithms.
- Correct Carmichael examples, Fermat's theorem conditions and the interpretation of Miller-Rabin's error bound.

### Development

- Add deterministic regression tests, large-number cases and cross-checks against trial division.
- Add benchmarks with equal round counts and no unsupported performance claims.
- Add Linux/Windows CI across Node.js 20, 22 and 24, package smoke checks, and pre-publication validation.
- Emit ES2020-compatible CommonJS/ESM builds with matching type declarations.
