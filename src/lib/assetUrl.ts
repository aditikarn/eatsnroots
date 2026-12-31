/**
 * Universal asset URL resolver that works identically across:
 * 1. Root deployments (http://localhost:4000/, https://eatsnroots.com/)
 * 2. Subpath / folder deployments (https://host.com/eatsnroots/, GitHub Pages /repo/, /dist/)
 * 3. Vite dev server (http://localhost:5173/)
 *
 * In Vite production bundles (`base: './'`), this module lives at `<APP_ROOT>/assets/index-xxx.js`,
 * so `new URL('../', import.meta.url).href` reliably recovers the exact `<APP_ROOT>/` folder
 * regardless of the current BrowserRouter or HashRouter route.
 */
function detectAppRootUrl(): string {
  if (import.meta.env.DEV) {
    return '/';
  }
  try {
    const resolved = new URL('../', import.meta.url).href;
    if (resolved && !resolved.includes('/src/')) {
      return resolved.endsWith('/') ? resolved : `${resolved}/`;
    }
  } catch {
    // Fallback below
  }
  return './';
}

export const APP_ROOT_URL = detectAppRootUrl();

/**
 * Resolves a static asset path (e.g. `/images/logo.png` or `/videos/lotus-pond.mp4`)
 * against the detected app root URL so it never 404s on subpath hosts.
 */
export function assetUrl(path?: string): string {
  if (!path) return '';
  const localOriginMatch = path.match(/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(\/.*)$/i);
  if (localOriginMatch) {
    path = localOriginMatch[1];
  }
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('data:') ||
    path.startsWith('blob:')
  ) {
    return path;
  }
  const clean = path.replace(/^\.?\//, '');
  return `${APP_ROOT_URL}${clean}`;
}

/**
 * Recursively rewrites `/images/...`, `/videos/...`, and `/uploads/...` strings (plus any
 * accidentally saved `http://localhost:.../images/...` URLs) inside the database payload
 * so dynamically loaded products, journey stages, factory gallery, and CMS media work everywhere.
 */
export function normalizeAssetUrlsInData<T>(value: T): T {
  if (typeof value === 'string') {
    const localMatch = value.match(
      /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(\/(?:images|videos|uploads)\/.*)$/i
    );
    if (localMatch) {
      return assetUrl(localMatch[1]) as unknown as T;
    }
    if (
      value.startsWith('/images/') ||
      value.startsWith('/videos/') ||
      value.startsWith('/uploads/') ||
      value.startsWith('./images/') ||
      value.startsWith('./videos/') ||
      value.startsWith('./uploads/')
    ) {
      return assetUrl(value) as unknown as T;
    }
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => normalizeAssetUrlsInData(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = normalizeAssetUrlsInData(v);
    }
    return out as T;
  }
  return value;
}
