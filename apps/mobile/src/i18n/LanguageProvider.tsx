import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { keys, readJson, writeJson } from '@/lib/storage';
import { getLocale, LOCALES, setLocale, type LanguageChoice, type Locale } from './index';

type LanguageState = { locale: Locale; choice: LanguageChoice; setChoice: (c: LanguageChoice) => void };

const LanguageContext = createContext<LanguageState>({ locale: getLocale(), choice: 'system', setChoice: () => undefined });

const isChoice = (x: unknown): x is LanguageChoice => x === 'system' || (LOCALES as readonly unknown[]).includes(x);

/**
 * Holds the language. Children render once the saved choice is loaded (a
 * single AsyncStorage read), so the first screen is already in the right
 * language. Route screens call `useLanguage()` so they re-render when it
 * changes; their child components follow.
 */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [choice, setChoiceState] = useState<LanguageChoice>('system');
  const [locale, setLocaleState] = useState<Locale>(getLocale());

  useEffect(() => {
    void readJson<unknown>(keys.language).then((saved) => {
      const c = isChoice(saved) ? saved : 'system';
      setChoiceState(c);
      setLocaleState(setLocale(c));
      setReady(true);
    });
  }, []);

  const setChoice = useCallback((c: LanguageChoice) => {
    setChoiceState(c);
    setLocaleState(setLocale(c));
    void writeJson(keys.language, c);
  }, []);

  // Web: screen readers pick their voice from <html lang>.
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo(() => ({ locale, choice, setChoice }), [locale, choice, setChoice]);
  if (!ready) return null;
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageState {
  return useContext(LanguageContext);
}
