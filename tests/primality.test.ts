import { afterEach, describe, expect, it, vi } from 'vitest';
import { isPrimeFermat, isPrimeMillerRabin } from '../src/index';
import { getRandomBigInt } from '../src/internal';

afterEach(() => vi.unstubAllGlobals());

function useBaseOffset(offset: number) {
  vi.stubGlobal('crypto', { getRandomValues: (bytes: Uint8Array) => {
    bytes.fill(0);
    bytes[bytes.length - 1] = offset;
    return bytes;
  } });
}

for (const [name, test] of [['Fermat', isPrimeFermat], ['Miller-Rabin', isPrimeMillerRabin]] as const) {
  describe(name, () => {
    it('handles primes, negatives, zero and even composites', () => {
      for (const n of [-7n, 0n, 1n, 4n, 100n]) expect(test(n)).toBe(false);
      for (const n of [2n, 3n, 5n, 17n, 104729n, (1n << 61n) - 1n]) expect(test(n)).toBe(true);
    });
    it('tests large primes beyond the Number range', () => {
      expect(test((1n << 1279n) - 1n)).toBe(true);
    });
    it('rejects large odd composites without Number conversion', () => {
      useBaseOffset(1); // base 3 divides the candidate
      expect(test(3n * ((1n << 1024n) + 1n))).toBe(false);
    });
    it.each([0, -1, NaN, Infinity, -Infinity, 1.5, Number.MAX_SAFE_INTEGER + 1])('rejects invalid round count %s', k => {
      for (const n of [2n, 9n]) expect(() => test(n, k)).toThrow(RangeError);
    });
    it('rejects non-bigint inputs from JavaScript', () => {
      for (const n of [17, '17', null, undefined]) {
        expect(() => test(n as unknown as bigint)).toThrow(TypeError);
      }
    });
    it('fails explicitly when Web Crypto is missing', () => {
      vi.stubGlobal('crypto', undefined);
      expect(() => test(17n)).toThrow('crypto.getRandomValues');
      expect(test(2n)).toBe(true);
    });
  });
}

it('shows both Fermat outcomes for Carmichael 561 with controlled bases', () => {
  useBaseOffset(0);
  expect(isPrimeFermat(561n)).toBe(true);
  expect(isPrimeMillerRabin(561n)).toBe(false);
  useBaseOffset(1);
  expect(isPrimeFermat(561n)).toBe(false);
});

it('detects a strong pseudoprime after a misleading first round', () => {
  useBaseOffset(0);
  expect(isPrimeMillerRabin(2047n, 1)).toBe(true);
  let calls = 0;
  vi.stubGlobal('crypto', { getRandomValues: (bytes: Uint8Array) => {
    bytes.fill(0);
    bytes[bytes.length - 1] = calls++ === 0 ? 0 : 1;
    return bytes;
  } });
  expect(isPrimeMillerRabin(2047n, 2)).toBe(false);
  expect(calls).toBe(2);
});

it('matches exact trial division below 1000 using base 2', () => {
  // The smallest base-2 strong pseudoprime is 2047.
  useBaseOffset(0);
  for (let n = 0; n < 1000; n++) {
    let prime = n >= 2;
    for (let d = 2; d * d <= n; d++) if (n % d === 0) { prime = false; break; }
    expect(isPrimeMillerRabin(BigInt(n), 1), String(n)).toBe(prime);
  }
});

describe('uniform BigInt sampling', () => {
  it('includes both endpoints and rejects samples above the range', () => {
    const samples = [0xff, 5, 0]; // mask to 3 bits: 7 is rejected, 5 accepted
    const rng = vi.fn((bytes: Uint8Array) => { bytes.fill(samples.shift()!); return bytes; });
    vi.stubGlobal('crypto', { getRandomValues: rng });
    expect(getRandomBigInt(2n, 7n)).toBe(7n);
    expect(rng).toHaveBeenCalledTimes(2);
    expect(getRandomBigInt(2n, 7n)).toBe(2n);
  });
  it('samples the upper bits of bounds beyond Number.MAX_VALUE', () => {
    vi.stubGlobal('crypto', { getRandomValues: (bytes: Uint8Array) => {
      bytes.fill(0); bytes[0] = 1; return bytes;
    } });
    const range = 1n << 1024n;
    expect(getRandomBigInt(2n, range + 2n)).toBe(range + 2n);
  });
  it('handles singleton and invalid intervals', () => {
    expect(getRandomBigInt(5n, 5n)).toBe(5n);
    expect(() => getRandomBigInt(5n, 4n)).toThrow(RangeError);
  });
});
