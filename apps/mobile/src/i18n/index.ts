import { getLocales } from 'expo-localization';
import de from './de';
import en, { type Catalog, type UIKey } from './en';
import es from './es';
import fr from './fr';
import pl from './pl';
import pt from './pt';

/**
 * Translations. English is the source (`en.ts`); every other language must
 * have every key (TypeScript and __tests__/i18n.test.ts check it).
 *
 * The app follows the phone's language, or English if we don't have it, and
 * Settings can override it. `t()` is a plain function so non-React code
 * (notifications, formatting) can use it; the root layout re-renders the
 * whole app when the language changes.
 *
 * Copy that lives in remote config (onboarding questions, goals) is
 * translated with `tc(key, englishFromConfig)`: the bundled translation if
 * there is one, else the config's own text. So a new question added in
 * remote config shows in English until it's translated here.
 */
export const LOCALES = ['en', 'fr', 'de', 'es', 'pt', 'pl'] as const;
export type Locale = (typeof LOCALES)[number];
export type TKey = UIKey;
export type LanguageChoice = 'system' | Locale;

/** Each language's own name, for the Settings picker. */
export const LANGUAGE_NAMES: Record<Locale, string> = {
  en: 'English',
  fr: 'Français',
  de: 'Deutsch',
  es: 'Español',
  pt: 'Português',
  pl: 'Polski',
};

const catalogs: Record<Locale, Catalog> = { en, fr, de, es, pt, pl };

const isLocale = (x: string | null | undefined): x is Locale => !!x && (LOCALES as readonly string[]).includes(x);

export function deviceLocale(): Locale {
  try {
    for (const l of getLocales()) if (isLocale(l.languageCode)) return l.languageCode;
  } catch {
    // No locale info (tests): English.
  }
  return 'en';
}

let current: Locale = deviceLocale();

export function getLocale(): Locale {
  return current;
}

export function setLocale(choice: LanguageChoice): Locale {
  current = choice === 'system' ? deviceLocale() : choice;
  return current;
}

/** BCP 47 tag for Intl (dates, numbers): the phone's region when it matches the language, e.g. "fr-BE". */
export function intlLocale(): string {
  try {
    const match = getLocales().find((l) => l.languageCode === current);
    if (match?.languageTag) return match.languageTag;
  } catch {
    // fall through
  }
  return current;
}

type Params = Record<string, string | number>;

function interpolate(text: string, params?: Params): string {
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in params ? String(params[k]) : m));
}

/**
 * Plural forms each language writes, in order, separated by "|".
 * English-like: "1 day|{count} days". Polish has three:
 * "{count} minuta|{count} minuty|{count} minut" (1 / 2–4 / 5+, 12–14 too).
 * The form is chosen with Intl.PluralRules, so the rules are the language's own.
 */
export const PLURAL_FORMS: Record<Locale, readonly Intl.LDMLPluralRule[]> = {
  en: ['one', 'other'],
  fr: ['one', 'other'],
  de: ['one', 'other'],
  es: ['one', 'other'],
  pt: ['one', 'other'],
  pl: ['one', 'few', 'many'],
};

function pick(text: string, params?: Params): string {
  if (!text.includes('|') || params?.count === undefined) return text;
  const forms = text.split('|');
  const n = Number(params.count);
  let rule: Intl.LDMLPluralRule = n === 1 ? 'one' : 'other';
  try {
    rule = new Intl.PluralRules(current).select(n);
  } catch {
    // Old engine without PluralRules: the simple rule above.
  }
  const index = PLURAL_FORMS[current].indexOf(rule);
  return forms[index === -1 ? forms.length - 1 : index] ?? forms[forms.length - 1]!;
}

export function t(key: TKey, params?: Params): string {
  const text = catalogs[current][key] ?? en[key];
  return interpolate(pick(text, params), params);
}

/** Remote-config copy: the bundled translation for `key`, or the config's English text. */
export function tc(key: string, fallback: string): string {
  if (current === 'en') return fallback;
  return catalogs[current].config[key] ?? fallback;
}

/**
 * "A, B and C". Spanish writes "e" instead of "y" before an "i" sound
 * ("Facebook e Instagram"), but not before a diphthong ("y hielo").
 */
export function listAnd(items: string[]): string {
  if (items.length < 2) return items[0] ?? '';
  const last = items[items.length - 1]!;
  const text = t('common.listAnd', { list: items.slice(0, -1).join(', '), last });
  if (current === 'es' && /^h?[iíIÍ](?![aeiouáéóú])/.test(last)) return text.replace(/ y (?=[^ ]*$)/, ' e ');
  return text;
}

/**
 * A noun inside a sentence ("for: sleep, reading"). German capitalises nouns,
 * so it keeps the case; other languages lowercase.
 */
export function lowerNoun(s: string): string {
  return current === 'de' ? s : s.toLocaleLowerCase(intlLocale());
}

export { catalogs };
