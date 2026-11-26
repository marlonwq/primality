import { getRandomBigInt, powerModular, validateInput } from './internal';

/**
 * Returns false for composites, or true for probable primes.
 * Carmichael numbers can pass every round; prefer Miller-Rabin.
 * @throws TypeError for non-bigint inputs.
 * @throws RangeError unless iterations is a positive safe integer.
 */
export function isPrimeFermat(n: bigint, iterations: number = 5): boolean {
  validateInput(n, iterations);
  if (n <= 1n) return false;
  if (n <= 3n) return true;
  if (n % 2n === 0n) return false;
  for (let i = 0; i < iterations; i++) {
    const a = getRandomBigInt(2n, n - 2n);
    if (powerModular(a, n - 1n, n) !== 1n) return false;
  }
  return true;
}
