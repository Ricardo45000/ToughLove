/** Language routing only: no copy here, so the browser script stays tiny. */
export const LOCALES = ['en', 'fr', 'de', 'es', 'pt', 'pl'] as const;
export type Locale = (typeof LOCALES)[number];
/** English lives at the root, the others under /xx. */
export const DEFAULT_LOCALE: Locale = 'en';
export const OTHER_LOCALES = LOCALES.filter((l) => l !== DEFAULT_LOCALE);

export const isLocale = (s: string | undefined): s is Locale => !!s && (LOCALES as readonly string[]).includes(s);

/** "/privacy" in French is "/fr/privacy"; the home page is "/" or "/fr". */
export function localePath(lang: Locale, path: string): string {
  if (lang === DEFAULT_LOCALE) return path;
  return path === '/' ? `/${lang}` : `/${lang}${path}`;
}

/** The page path without its language prefix, so the switcher can keep you on the same page. */
export function stripLocale(pathname: string): string {
  const m = pathname.match(/^\/([a-z]{2})(\/.*)?$/);
  if (m && isLocale(m[1]) && m[1] !== DEFAULT_LOCALE) return m[2] || '/';
  return pathname || '/';
}
