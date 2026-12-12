import { de } from './de';
import { en, type Ctx, type Strings } from './en';
import { es } from './es';
import { fr } from './fr';
import { pl } from './pl';
import { pt } from './pt';

import { LOCALES, OTHER_LOCALES, type Locale } from './routing';

export type { Ctx, Strings };
export * from './routing';

const catalogs: Record<Locale, Strings> = { en, fr, de, es, pt, pl };
export const strings = (lang: Locale): Strings => catalogs[lang];

/** Each language in its own name, so people can find theirs. */
export const LANGUAGE_NAMES: Record<Locale, string> = Object.fromEntries(LOCALES.map((l) => [l, catalogs[l].lang.current])) as Record<Locale, string>;

/** Number, currency and date formatting per language (Portugal, not Brazil; Spain, not Latin America). */
export const INTL: Record<Locale, string> = { en: 'en-IE', fr: 'fr-FR', de: 'de-DE', es: 'es-ES', pt: 'pt-PT', pl: 'pl-PL' };

export const staticLocalePaths = () => OTHER_LOCALES.map((lang) => ({ params: { lang } }));
