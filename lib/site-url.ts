export const DEFAULT_SITE_URL = "https://youhodlers-kw89.onrender.com";

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, "");
}

export function resolveSiteUrl(pathOrUrl?: string): string {
  const base = getSiteUrl();
  if (!pathOrUrl || !pathOrUrl.trim()) {
    return base;
  }
  const trimmed = pathOrUrl.trim();
  if (trimmed.startsWith("/")) {
    return `${base}${trimmed}`;
  }
  return trimmed;
}
