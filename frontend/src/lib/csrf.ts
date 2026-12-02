export function getCsrfTokenFromCookie(): string {
  if (typeof document === "undefined") {
    return "";
  }

  const pairs = document.cookie.split(";");
  for (const pair of pairs) {
    const trimmed = pair.trim();
    if (trimmed.startsWith("csrf_token=")) {
      return decodeURIComponent(trimmed.slice("csrf_token=".length));
    }
  }
  return "";
}
