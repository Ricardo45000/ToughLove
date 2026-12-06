import { afterEach, describe, expect, it } from '@jest/globals';
import { DEFAULT_CONFIG } from '../src/config/defaults';
import { catalogs, LOCALES, lowerNoun, setLocale, t, tc } from '../src/i18n';

const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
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
      expect([key, text.split('|').length]).toEqual([key, en.split('|').length]);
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
});
