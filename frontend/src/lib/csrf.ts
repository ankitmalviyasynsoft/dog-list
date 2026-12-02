const CSRF_STORAGE_KEY = "dog_registry_csrf_token";

let memoryCsrfToken = "";

export function setCsrfToken(token: string): void {
  memoryCsrfToken = token;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(CSRF_STORAGE_KEY, token);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }
}

export function clearCsrfToken(): void {
  memoryCsrfToken = "";
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(CSRF_STORAGE_KEY);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }
}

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

export function getCsrfToken(): string {
  if (memoryCsrfToken) {
    return memoryCsrfToken;
  }

  if (typeof window !== "undefined") {
    try {
      const stored = window.sessionStorage.getItem(CSRF_STORAGE_KEY);
      if (stored) {
        memoryCsrfToken = stored;
        return stored;
      }
    } catch {
      // Ignore storage failures
    }
  }

  return getCsrfTokenFromCookie();
}
