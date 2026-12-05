const normalize = (ip: string): string => ip.trim().replace(/^::ffff:/i, '');

/**
 * The client IP for rate limiting. `X-Forwarded-For` is honoured only when the
 * direct peer is listed in `inbound_proxies` (comma/space separated IPs, or `*`);
 * the chain is walked right to left past every trusted hop, so a client cannot
 * spoof an address by prepending its own entries.
 */
export function resolveClientIp(
  peer: string,
  forwardedFor: string | undefined,
  inboundProxies: string,
): string {
  const trusted = inboundProxies
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(normalize);
  const isTrusted = (ip: string) => trusted.includes('*') || trusted.includes(normalize(ip));
  if (!forwardedFor || !isTrusted(peer)) return peer;
  const hops = forwardedFor.split(',').map(normalize).filter(Boolean);
  for (let i = hops.length - 1; i >= 0; i--) {
    if (!isTrusted(hops[i]!) || i === 0) return hops[i]!;
  }
  return peer;
}
