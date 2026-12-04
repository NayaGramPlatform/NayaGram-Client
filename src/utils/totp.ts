const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function normalizeBase32(input: string): string {
  return input.toUpperCase().replace(/[^A-Z2-7]/g, '');
}

export function isValidBase32(input: string): boolean {
  const cleaned = normalizeBase32(input);
  return cleaned.length >= 8;
}

export function decodeBase32(input: string): Uint8Array {
  const cleaned = normalizeBase32(input);
  let bits = 0;
  let value = 0;
  const output: number[] = [];

  for (let i = 0; i < cleaned.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(cleaned[i]);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      output.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }

  return new Uint8Array(output);
}

export function generateRandomBase32Secret(length = 16): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += BASE32_ALPHABET[bytes[i] % BASE32_ALPHABET.length];
  }
  return out;
}

export async function generateTotpCode(
  base32Secret: string,
  options: { digits?: 6 | 8; period?: number; timestampMs?: number } = {}
): Promise<string> {
  const digits = options.digits ?? 6;
  const period = options.period ?? 30;
  const timestampMs = options.timestampMs ?? Date.now();

  const keyBytes = decodeBase32(base32Secret);
  if (keyBytes.length === 0) {
    return '0'.repeat(digits);
  }

  const counter = Math.floor(timestampMs / 1000 / period);
  const counterBuf = new ArrayBuffer(8);
  const view = new DataView(counterBuf);
  const high = Math.floor(counter / 0x100000000);
  const low = counter >>> 0;
  view.setUint32(0, high, false);
  view.setUint32(4, low, false);

  const keyCopy = new Uint8Array(keyBytes.length);
  keyCopy.set(keyBytes);

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyCopy.buffer,
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign('HMAC', cryptoKey, counterBuf);
  const hmac = new Uint8Array(signature);

  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  const mod = Math.pow(10, digits);
  return String(binary % mod).padStart(digits, '0');
}

export function getRemainingSeconds(period = 30, timestampMs = Date.now()): number {
  const elapsed = Math.floor(timestampMs / 1000) % period;
  return period - elapsed;
}
