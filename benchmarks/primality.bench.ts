import { bench, describe } from 'vitest';
import { isPrimeFermat, isPrimeMillerRabin } from '../src/index';

for (const bits of [127, 521, 1279]) {
  const prime = (1n << BigInt(bits)) - 1n;
  describe(`${bits}-bit Mersenne prime; equal round counts`, () => {
    bench('Miller-Rabin (5 rounds)', () => { isPrimeMillerRabin(prime, 5); }, { time: 100, iterations: 5 });
    bench('Fermat (5 rounds)', () => { isPrimeFermat(prime, 5); }, { time: 100, iterations: 5 });
  });
}
