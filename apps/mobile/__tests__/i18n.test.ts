import { afterEach, describe, expect, it } from '@jest/globals';
import { DEFAULT_CONFIG } from '../src/config/defaults';
import { catalogs, listAnd, LOCALES, lowerNoun, PLURAL_FORMS, setLocale, t, tc } from '../src/i18n';

const placeholders = (s: string) => [...new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort();
const { config: enConfig, ...enUi } = catalogs.en;

/** Every remote-config string the app passes to tc(), with its key. */
function configCopy(): Record<string, string> {
  const o = DEFAULT_CONFIG.onboarding;
  const out: Record<string, string> = {
    'welcome.title': o.welcome.title,
    'welcome.body': o.welcome.body,
    'notReady.title': o.notReady.title,
    'notReady.body': o.notReady.body,
    'notReady.checkBack': o.notReady.checkBackLabel,
    'goals.freeTextPrompt': o.goals.freeTextPrompt,
  };
  for (const q of o.questions) {
    out[`q.${q.id}.prompt`] = q.prompt;
    if (q.helper) out[`q.${q.id}.helper`] = q.helper;
    for (const opt of q.options) out[`q.${q.id}.${opt.id}`] = opt.label;
  }
  o.notReady.freeAlternatives.forEach((a, i) => {
    out[`notReady.alt${i}.title`] = a.title;
    out[`notReady.alt${i}.body`] = a.body;
    if (a.ios) out[`notReady.alt${i}.ios`] = a.ios;
    if (a.android) out[`notReady.alt${i}.android`] = a.android;
  });
  for (const g of o.goals.categories) {
    out[`goal.${g.id}`] = g.label;
    if (g.suggestion) out[`goal.${g.id}.suggestion`] = g.suggestion;
  }
  for (const p of DEFAULT_CONFIG.pricing.plans) out[`plan.${p.id}`] = p.label;
  return out;
}

afterEach(() => {
  setLocale('en');
});

describe('i18n catalogs', () => {
  it.each(LOCALES.filter((l) => l !== 'en'))('%s has every key, with the same placeholders and plural forms', (locale) => {
    const { config, ...ui } = catalogs[locale];
    expect(Object.keys(ui).sort()).toEqual(Object.keys(enUi).sort());
    expect(Object.keys(config).sort()).toEqual(Object.keys(enConfig).sort());
    for (const [key, en] of Object.entries({ ...enUi, ...enConfig })) {
      const text = (ui as Record<string, string>)[key] ?? config[key]!;
      expect([key, placeholders(text)]).toEqual([key, placeholders(en)]);
      const forms = en.includes('|') ? PLURAL_FORMS[locale].length : 1;
      expect([key, text.split('|').length]).toEqual([key, forms]);
      expect([key, text.trim().length > 0]).toEqual([key, true]);
    }
  });

  it('translates all bundled remote-config copy, and the English matches the config', () => {
    for (const [key, english] of Object.entries(configCopy())) {
      expect([key, enConfig[key]]).toEqual([key, english]);
    }
  });
});

describe('t()', () => {
  it('interpolates and picks plurals', () => {
    expect(t('fit.about', { count: 1 })).toBe('About 1 quick question.');
    expect(t('fit.about', { count: 6 })).toBe('About 6 quick questions.');
    expect(t('settings.limitLine', { apps: 'TikTok', time: '30 min' })).toBe('TikTok: 30 min a day');
  });

  it('uses the language’s own plural rules', () => {
    setLocale('fr');
    // French treats 0 as singular.
    expect(t('notif.warnTitle', { count: 0 })).toBe('Encore 0 minute');
    expect(t('notif.warnTitle', { count: 2 })).toBe('Encore 2 minutes');
  });

  it('falls back to the config text for untranslated remote copy', () => {
    setLocale('de');
    expect(tc('goal.sleep', 'Sleep')).toBe('Schlaf');
    expect(tc('q.new_question.prompt', 'A brand new question?')).toBe('A brand new question?');
    setLocale('en');
    expect(tc('goal.sleep', 'Sleep (remote edit)')).toBe('Sleep (remote edit)');
  });

  it('keeps German nouns capitalised', () => {
    setLocale('de');
    expect(lowerNoun('Schlaf')).toBe('Schlaf');
    setLocale('fr');
    expect(lowerNoun('Sommeil')).toBe('sommeil');
  });

  it('joins lists the Spanish way before an "i" sound', () => {
    setLocale('es');
    expect(listAnd(['Facebook', 'Instagram'])).toBe('Facebook e Instagram');
    expect(listAnd(['Reddit', 'TikTok', 'Instagram'])).toBe('Reddit, TikTok e Instagram');
    expect(listAnd(['Instagram', 'TikTok'])).toBe('Instagram y TikTok');
    setLocale('pt');
    expect(listAnd(['Facebook', 'Instagram'])).toBe('Facebook e Instagram');
  });

  it('keeps French punctuation and numbers off the line start', () => {
    setLocale('fr');
    expect(t('pause.why', { app: 'TikTok' })).toBe('Pourquoi ouvrir TikTok maintenant\u202f?');
    expect(t('time.hMin', { h: 1, m: 40 })).toBe('1\u00a0h 40\u00a0min');
  });

  it('agrees "this week" / "this month" in gendered languages', () => {
    setLocale('es');
    expect(t('lock.useReset', { count: 1, when: t('periodThis.week') })).toBe('Usar mi reinicio gratis (queda 1 esta semana)');
    setLocale('fr');
    expect(t('lock.useReset', { count: 1, when: t('periodThis.week') })).toBe('Utiliser ma remise à zéro gratuite (encore 1 cette semaine)');
  });

  it('uses all three Polish plural forms, including 12–14 and 22', () => {
    setLocale('pl');
    expect(t('notif.warnTitle', { count: 1 })).toBe('Została 1 minuta');
    expect(t('notif.warnTitle', { count: 2 })).toBe('Zostały 2 minuty');
    expect(t('notif.warnTitle', { count: 5 })).toBe('Zostało 5 minut');
    expect(t('notif.warnTitle', { count: 12 })).toBe('Zostało 12 minut');
    expect(t('notif.warnTitle', { count: 22 })).toBe('Zostały 22 minuty');
    expect(t('plan.everyMonths', { count: 3 })).toBe('co 3 miesiące');
  });

  it('keeps Polish one-letter words off the end of a line', () => {
    setLocale('pl');
    expect(listAnd(['Instagram', 'TikTok'])).toBe('Instagram i\u00a0TikTok');
  });
});
