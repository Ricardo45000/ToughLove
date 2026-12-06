# Translation guide

For whoever reviews or adds a language. Files: `apps/mobile/src/i18n/*.ts`
(English source: `en.ts`). Change only the text in quotes.

## Never change
- `{words}` in braces: the app fills them in (`{time}` → "1 h 40 min",
  `{apps}` → "Instagram and TikTok").
- `|` splits singular and plural: `"1 minute left|{count} minutes left"`.
  Keep exactly one `|` where English has one, even if both sides are the same.
- ` ` and ` ` are no-break spaces (see Typography).

## Voice
- Short, calm, direct. No exclamation marks, no guilt, no "streaks".
- French: "vous". German: "du". Spanish (Spain): "tú", never "vosotros" or
  "usted". Portuguese (Portugal): third person without "você" ("Escolha o
  seu plano").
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

## Typography (already applied; keep it when editing)
- French: narrow no-break space before `? ! ;` and inside « », no-break
  space before `:`. Apostrophe ’, not '.
- German quotes „…“; Spanish and Portuguese «…»; Spanish opens questions
  with ¿.
- Numbers never separate from their units across lines ("7 h", "5 s").

## Adding a language
Add it to `LOCALES` and `LANGUAGE_NAMES` in `src/i18n/index.ts`, create the
catalog, and add the code to `supportedLocales` in `app.config.ts`
(needs a new native build). `npm test` fails until every key is there.
