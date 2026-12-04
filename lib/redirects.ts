export function safeInternalPath(value: unknown): string | null {
  if (typeof value !== "string" || value.length < 1 || value.length > 500)
    return null;
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    /[\r\n]/.test(value)
  )
    return null;
  return value;
}

export function customerRedirectPath(
  value: unknown,
  fallback = "/account",
): string {
  const path = safeInternalPath(value);
  if (!path) return fallback;
  if (/^\/checkout(?:[/?#]|$)/.test(path) || /^\/account(?:[/?#]|$)/.test(path))
    return path;
  return fallback;
}

export function loginUrl(returnTo: string): string {
  return `/login?returnTo=${encodeURIComponent(returnTo)}`;
}
