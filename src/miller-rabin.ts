import { getRandomBigInt, powerModular, validateInput } from './internal';

/**
 * Returns false for composites, or true for probable primes.
 * For a fixed odd composite and independent uniform bases, the probability
 * of passing all k rounds is at most 4 ** -k. Defaults to 40 rounds.
 * @throws TypeError for non-bigint inputs.
 * @throws RangeError unless k is a positive safe integer.
 */
export function isPrimeMillerRabin(n: bigint, k: number = 40): boolean {
  validateInput(n, k);
  if (n <= 1n) return false;
  if (n <= 3n) return true;
  if (n % 2n === 0n) return false;
  let d = n - 1n;
  let s = 0;
  while (d % 2n === 0n) {
    d /= 2n;
    s++;
  }
  witness: for (let i = 0; i < k; i++) {
    const a = getRandomBigInt(2n, n - 2n);
    let x = powerModular(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    for (let r = 1; r < s; r++) {
      x = (x * x) % n;
      if (x === n - 1n) continue witness;
      if (x === 1n) return false;
    }
    return false;
  }
  return true;
}
