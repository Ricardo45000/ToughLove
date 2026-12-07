# Translation guide

For whoever reviews or adds a language. Files: `apps/mobile/src/i18n/*.ts`
(English source: `en.ts`). Change only the text in quotes.

## Never change
- `{words}` in braces: the app fills them in (`{time}` → "1 h 40 min",
  `{apps}` → "Instagram and TikTok").
- `|` splits plural forms: `"1 minute left|{count} minutes left"`. Keep
  the number of forms your language uses (`PLURAL_FORMS` in
  `src/i18n/index.ts`), even when they read the same: two for English,
  French, German, Spanish, Portuguese; three for Polish
  (`"{count} minuta|{count} minuty|{count} minut"`: 1 / 2–4 / 5+, and
  12–14 take the third form, 22–24 the second).
- ` ` and ` ` are no-break spaces (see Typography).

## Voice
- Short, calm, direct. No exclamation marks, no guilt, no "streaks".
- French: "vous". German: "du". Spanish (Spain): "tú", never "vosotros" or
  "usted". Portuguese (Portugal): third person without "você" ("Escolha o
  seu plano"). Polish: "ty".
- Gender-neutral: the reader's gender is unknown. Avoid "prêt", "listo",
  "pronto", "content" about the reader; rephrase.
- Apple and Google names exactly as on the phone: Temps d’écran /
  Bildschirmzeit / Tiempo de uso / Tempo de ecrã; Bien-être numérique /
  Digital Wellbeing / Bienestar digital / Bem-estar digital.

## Grammar traps in this app
- `{time}` can be "1 h" or "45 min": write sentences whose verb and
  adjectives don't agree with it ("Aún tienes {time}", not "Quedan {time}").
- "This week/month" goes through `periodThis.*`, so each language can agree
  in gender ("esta semana", "este mes", "cette semaine").
- Lists: the app joins them with `common.listAnd`. Spanish "y" becomes "e"
  before an "i" sound ("Facebook e Instagram"); the code handles it.
- App names keep their own spelling; "app" is feminine in Spanish and
  Portuguese ("bloqueada").
- German nouns stay capitalised mid-sentence (goals: "Zeit für: Schlaf").
- Polish declines names ("na Instagramie"), and the app can't. So `{apps}`
  and `{app}` only appear where the base form is correct: before a colon
  ("{apps}: blokada do końca dnia") or as a direct object of masculine
  names ("Otwórz {app}").
- Polish past tense shows gender ("kliknąłem/kliknęłam"): use the present
  tense or a noun ("Dotykanie „Ignoruj limit”", "Limit wykorzystany").
- Polish verbs agree with the number: "została 1 minuta / zostały 2
  minuty / zostało 5 minut". That's why those keys carry `{count}`.

## Typography (already applied; keep it when editing)
- French: narrow no-break space before `? ! ;` and inside « », no-break
  space before `:`. Apostrophe ’, not '.
- German quotes „…“; Polish „…”; Spanish and Portuguese «…»; Spanish opens
  questions with ¿.
- Polish: a one-letter word (a, i, o, u, w, z) is followed by a no-break
  space, so it never ends a line.
- Numbers never separate from their units across lines ("7 h", "5 s").

## Adding a language
Add it to `LOCALES` and `LANGUAGE_NAMES` in `src/i18n/index.ts`, create the
catalog, and add the code to `supportedLocales` in `app.config.ts`
(needs a new native build). `npm test` fails until every key is there.
