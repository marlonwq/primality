/** Internal helpers; not part of the package's public API. */
export function validateInput(n: bigint, iterations: number): void {
  if (typeof n !== 'bigint') throw new TypeError('n must be a bigint');
  if (!Number.isSafeInteger(iterations) || iterations <= 0) {
    throw new RangeError('iterations must be a positive safe integer');
  }
}

/** Uniform sample from [min, max], without converting the bounds to Number. */
export function getRandomBigInt(min: bigint, max: bigint): bigint {
  if (max < min) throw new RangeError('max must be >= min');
  const range = max - min;
  if (range === 0n) return min;
  const crypto = globalThis.crypto;
  if (!crypto || typeof crypto.getRandomValues !== 'function') {
    throw new Error('Web Crypto crypto.getRandomValues is required');
  }
  const bits = range.toString(2).length;
  const bytes = new Uint8Array(Math.ceil(bits / 8));
  const mask = 0xff >>> (bytes.length * 8 - bits);
  for (;;) {
    // Web Crypto limits each call to 65,536 bytes.
    for (let offset = 0; offset < bytes.length; offset += 65536) {
      crypto.getRandomValues(bytes.subarray(offset, offset + 65536));
    }
    bytes[0] &= mask;
    let value = 0n;
    for (const byte of bytes) value = (value << 8n) | BigInt(byte);
    // Rejection, rather than modulo reduction, avoids bias.
    if (value <= range) return min + value;
  }
}

export function powerModular(base: bigint, exp: bigint, mod: bigint): bigint {
  let result = 1n;
  base %= mod;
  while (exp > 0n) {
    if (exp % 2n === 1n) result = (result * base) % mod;
    exp /= 2n;
    if (exp > 0n) base = (base * base) % mod;
  }
  return result;
}
