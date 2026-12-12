import { DEFAULT_LOCALE, isLocale, localePath, stripLocale, type Locale } from '../i18n/routing';

/**
 * Language choice, remembered in this browser only (localStorage, never sent
 * anywhere). First visit to an English page with no saved choice: follow the
 * browser's language if we have it. Explicit /fr, /de… URLs are never
 * redirected, and neither are sign-in links.
 */
const KEY = 'tl.web.lang';
const read = (): string | null => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
const save = (lang: Locale) => {
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    /* private mode: the URL still carries the language */
  }
};

const current = document.body.dataset.lang;
const path = location.pathname;

if (current === DEFAULT_LOCALE && !path.startsWith('/auth')) {
  const saved = read();
  const wanted = isLocale(saved ?? undefined)
    ? (saved as Locale)
    : (navigator.languages ?? [navigator.language]).map((l) => l.slice(0, 2).toLowerCase()).find(isLocale);
  // Only the first match counts: someone with "en-GB, fr" wants English.
  if (wanted && wanted !== DEFAULT_LOCALE) {
    location.replace(localePath(wanted, stripLocale(path)) + location.search + location.hash);
  }
}

document.querySelectorAll<HTMLAnchorElement>('[data-lang-link]').forEach((a) => {
  a.addEventListener('click', () => {
    const lang = a.dataset.langLink;
    if (isLocale(lang)) save(lang);
  });
});

// Close the language menu on outside click or Escape, like a native menu.
const menu = document.querySelector<HTMLDetailsElement>('[data-lang-menu]');
if (menu) {
  document.addEventListener('click', (e) => {
    if (menu.open && !menu.contains(e.target as Node)) menu.open = false;
  });
  menu.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary')?.focus();
    }
  });
}
