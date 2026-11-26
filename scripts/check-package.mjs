import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import * as esm from '@marlonwq/primality';
const require = createRequire(import.meta.url);
const cjs = require('@marlonwq/primality');
for (const api of [esm, cjs]) {
  assert.equal(api.isPrimeMillerRabin(104729n), true);
  assert.equal(api.isPrimeMillerRabin(561n), false);
  assert.equal(api.isPrimeFermat((1n << 1279n) - 1n), true);
  assert.throws(() => api.isPrimeMillerRabin(9n, 0), RangeError);
}
console.log('ESM and CommonJS package entry points passed.');
