/** Cloudflare's published edge ranges (cloudflare.com/ips, read 2 Dec 2026).
    Only a request whose real peer sits in one of these came through
    Cloudflare, so only then is its cf-connecting-ip header honest. */
const CLOUDFLARE_RANGES = [
  "173.245.48.0/20",
  "103.21.244.0/22",
  "103.22.200.0/22",
  "103.31.4.0/22",
  "141.101.64.0/18",
  "108.162.192.0/18",
  "190.93.240.0/20",
  "188.114.96.0/20",
  "197.234.240.0/22",
  "198.41.128.0/17",
  "162.158.0.0/15",
  "104.16.0.0/13",
  "104.24.0.0/14",
  "172.64.0.0/13",
  "131.0.72.0/22",
  "2400:cb00::/32",
  "2606:4700::/32",
  "2803:f800::/32",
  "2405:b500::/32",
  "2405:8100::/32",
  "2a06:98c0::/29",
  "2c0f:f248::/32",
];

interface Address {
  value: bigint;
  bits: 32 | 128;
}

function parseV4(text: string): bigint | null {
  const parts = text.split(".");
  if (parts.length !== 4) {
    return null;
  }
  let value = BigInt(0);
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part) || Number(part) > 255) {
      return null;
    }
    value = (value << BigInt(8)) + BigInt(part);
  }
  return value;
}

function parseV6(text: string): bigint | null {
  const halves = text.split("::");
  if (halves.length > 2) {
    return null;
  }
  const groups = (half: string) => (half ? half.split(":") : []);
  const head = groups(halves[0]);
  const tail = halves.length === 2 ? groups(halves[1]) : [];
  const missing = 8 - head.length - tail.length;
  if (halves.length === 1 ? missing !== 0 : missing < 1) {
    return null;
  }
  let value = BigInt(0);
  for (const group of [
    ...head,
    ...Array(Math.max(0, missing)).fill("0"),
    ...tail,
  ]) {
    if (!/^[\da-f]{1,4}$/i.test(group)) {
      return null;
    }
    value = (value << BigInt(16)) + BigInt(Number.parseInt(group, 16));
  }
  return value;
}

/** Reads an IPv4 or IPv6 address; an IPv4-mapped IPv6 one counts as IPv4 */
function parseAddress(raw: string): Address | null {
  const text = raw
    .trim()
    .toLowerCase()
    .replace(/^::ffff:(?=\d+\.)/, "");
  const v4 = parseV4(text);
  if (v4 !== null) {
    return { value: v4, bits: 32 };
  }
  const v6 = text.includes(":") ? parseV6(text) : null;
  return v6 === null ? null : { value: v6, bits: 128 };
}

const RANGES = CLOUDFLARE_RANGES.map((cidr) => {
  const [base, size] = cidr.split("/");
  const address = parseAddress(base) as Address;
  const shift = BigInt(address.bits - Number(size));
  return { ...address, shift, prefix: address.value >> shift };
});

export function isCloudflareAddress(raw: string): boolean {
  const address = parseAddress(raw);
  return (
    address !== null &&
    RANGES.some(
      (range) =>
        range.bits === address.bits &&
        address.value >> range.shift === range.prefix
    )
  );
}

/** The address that actually connected to the site. The server's proxy
    (Traefik) sets x-real-ip from the connection itself and drops any copy a
    visitor sends, so a visitor can't choose it. */
const peerAddress = (headers: Headers) =>
  headers.get("x-real-ip")?.trim() ||
  headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ||
  "";

/** The visitor's address for rate limits. Cloudflare's header is honoured
    only when the peer is Cloudflare; anyone calling the server directly is
    keyed on their own connection instead of a header they wrote. */
export function clientIp(headers: Headers): string {
  const peer = peerAddress(headers);
  const viaCloudflare = headers.get("cf-connecting-ip")?.trim();
  if (!peer) {
    return viaCloudflare || "unknown";
  }
  return isCloudflareAddress(peer) ? viaCloudflare || peer : peer;
}
