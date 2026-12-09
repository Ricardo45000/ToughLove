import type { Ctx, Strings } from './en';

// Du-Form, as in the app.
const per = { day: 'Tag', week: 'Woche', month: 'Monat' } as const;
const this_ = { day: 'heute', week: 'diese Woche', month: 'diesen Monat' } as const;

export const de: Strings = {
  meta: {
    homeTitle: 'ToughLove · Feste Limits für Instagram und TikTok',
    homeDescription: (c: Ctx) => `ToughLove sperrt ${c.apps}, sobald dein Tageslimit erreicht ist. Mehr Zeit kostet ein wenig, mit Absicht.`,
    suffix: 'ToughLove',
  },
  nav: { skip: 'Zum Inhalt', home: 'ToughLove Startseite', main: 'Hauptmenü', how: 'So funktioniert’s', pricing: 'Preise', privacy: 'Datenschutz' },
  lang: { label: 'Sprache', current: 'Deutsch' },
  footer: {
    adults: (c: Ctx) => `ToughLove ist für Erwachsene (ab ${c.age}). Keine Werbung, kein Werbe-Tracking.`,
    legal: 'Rechtliches',
    privacy: 'Datenschutz',
    terms: 'Nutzungsbedingungen',
    support: 'Hilfe',
  },
  units: { min: 'Min.', perMonth: '/ Monat', once: 'einmalig' },
  plans: {
    days90: '3 Monate',
    annual: '1 Jahr',
    lifetime: 'Lifetime',
    billedEvery3: (price: string) => `${price} alle 3\u00a0Monate`,
    billedYear: (price: string) => `${price} pro Jahr`,
    payOnce: 'Einmal zahlen, für immer behalten',
    trial: (days: number) => `${days}\u00a0Tage kostenlos testen`,
    noSub: 'Kein Abo',
    best: 'Bester Preis',
  },
  goals: { sleep: 'Schlaf', fitness: 'Fitness', family: 'Familie', hobbies: 'Hobbys', reading: 'Lesen' },
  alternatives: [
    { title: 'Graustufen', body: 'Stell deinen Bildschirm in den Bedienungshilfen auf Grau. Feeds verlieren viel von ihrem Sog.' },
    { title: 'Eingebaute Timer', body: 'Bildschirmzeit (iPhone) oder Digital Wellbeing (Android) können sanfte Tageslimits setzen.' },
    { title: 'Apps verschieben', body: 'Leg sie in einen Ordner abseits des Home-Bildschirms, für einen Moment Reibung.' },
  ],
  resetPer: (c: Ctx) => `${c.maxResets} kostenlosen Reset pro ${per[c.period]}`,
  home: {
    eyebrow: 'Bildschirmzeit, ohne Schlupflöcher',
    h1: 'Weniger scrollen.<br />Feste Limits.',
    lede: (c: Ctx) => `ToughLove sperrt ${c.apps}, sobald dein Tageslimit erreicht ist. Mehr Zeit? Kostet ein wenig. Genau diese Pause zählt.`,
    notify: 'Zum Start benachrichtigen',
    notifySubject: 'Sag mir Bescheid, wenn ToughLove startet',
    seeApp: 'Die App ansehen',
    note: (c: Ctx) => `Bald für iPhone und Android · ${c.trialDays}\u00a0Tage kostenlos · ab ${c.age}`,
    tryIt: 'Probier’s aus: Tipp auf den Button im Sperrbildschirm.',
    appEyebrow: 'Die App',
    appTitle: 'Bewusst ruhig',
    appLede: 'Keine Streaks, keine Badges, keine roten Warnungen. Einmal einstellen, dann deinen Tag leben.',
    carousel: 'App-Bildschirme, seitlich scrollen',
    captions: {
      limit: 'Ein gemeinsames Tageslimit, in 5-Minuten-Schritten.',
      today: 'Dein Tag auf einen Blick, und die zurückgewonnene Zeit.',
      shield: 'Am Limit ist die App gesperrt. Nicht wegklickbar.',
      fit: 'Ein kurzer Passt-das-Check, denn es ist nicht für alle.',
      goals: 'Bis zu drei Ziele für die gewonnene Zeit.',
      paywall: 'Einfache Pläne. Es gelten die Store-Preise.',
    },
    howEyebrow: 'So funktioniert’s',
    howTitle: 'Drei Schritte. Danach läuft es von selbst.',
    step1: 'Apps auswählen',
    step1Body: (c: Ctx) => `Wähl ${c.apps}. ToughLove misst nur diese, mit der Bildschirmzeit deines Handys.`,
    step2: 'Ein Limit setzen',
    step2Body: 'Mit einem einfachen Regler, ohne Tippen. Ein gemeinsames Limit oder eins pro App: du entscheidest.',
    step3: 'Limit erreicht, Schluss',
    step3Body: (c: Ctx, reset: string) => `Die App bleibt bis Mitternacht gesperrt. Extra Zeit kostet ab ${c.extraFrom}. Für echte Notfälle hast du ${reset}.`,
    fitEyebrow: 'Ehrlicher Check',
    fitTitle: 'ToughLove ist nicht für alle',
    fitLede: 'Wenn dir eine strenge Sperre gerade zu viel ist, ist das völlig okay. Bevor du etwas bezahlst, schlägt dir ein kurzer Check sanftere, kostenlose Optionen vor:',
    pricingEyebrow: 'Preise',
    pricingTitle: (c: Ctx) => `${c.trialDays}\u00a0Tage kostenlos testen`,
    pricingLede: 'Keine Abbuchung vor Ende des Testzeitraums. Jederzeit in den Einstellungen von App Store oder Google Play kündbar.',
    extra: (items: string) => `Extra Zeit nach deinem Limit: ${items}. Startpreise; dein Store zeigt den endgültigen lokalen Preis.`,
    extraItem: (minutes: number, price: string) => `+${minutes}\u00a0Min. für ${price}`,
    privacyEyebrow: 'Datenschutz',
    privacyTitle: 'Wir zählen Minuten. Mehr nicht.',
    privacyLede: 'ToughLove sieht nie, was du anschaust oder postest. Keine Werbung, kein Werbe-Tracking, und deine Daten bleiben in der EU.',
    privacyLink: 'Genau nachlesen, was wir erheben',
    facts: [
      'Tägliche Minuten für die gewählten Apps',
      'Deine E-Mail-Adresse, für dein Konto',
      'Deine Limits und Ziele',
      'Nie: Inhalte, Nachrichten, Standort, Kontakte',
      'Nie: Werbe-SDKs oder Werbe-IDs',
    ],
    faqTitle: 'Fragen',
    faqs: (c: Ctx) => [
      {
        q: 'Kann ich es nicht einfach ausschalten?',
        a: 'Auf dem iPhone müsstest du den Zugriff auf die Bildschirmzeit in den Einstellungen entziehen, auf Android den Bedienungshilfe-Dienst ausschalten. Das ist gewollte Reibung, kein Käfig. ToughLove wirkt, weil das Umgehen mehr Mühe macht, als das Handy wegzulegen.',
      },
      {
        q: 'Warum für extra Zeit bezahlen?',
        a: `Weil ein kostenloser „Limit ignorieren“-Button genau das ist, woran die eingebauten Tools scheitern. Ein kleiner Betrag (ab ${c.extraFrom}) reicht, damit du dich fragst, ob dir diese Minuten das wert sind.`,
      },
      {
        q: 'Mit welchen Apps funktioniert es?',
        a: `${c.apps} zum Start${c.optional ? `, ${c.optional} folgt als Option` : ''}. Du entscheidest, welche du begrenzt.`,
      },
      {
        q: 'Was seht ihr von meinem Handy?',
        a: 'Nur die täglichen Minuten für die gewählten Apps. Nie, was du anschaust, postest oder liest, und weder Standort noch Kontakte. Keine Werbung, kein Werbe-Tracking.',
      },
      {
        q: 'Für wen ist es?',
        a: `Für Erwachsene (ab ${c.age}), die sanftere Tools schon ausprobiert haben und etwas Festeres wollen. Wenn das noch nicht auf dich zutrifft, zeigt dir der Check stattdessen kostenlose Optionen.`,
      },
    ],
    closingTitle: 'Hol dir deine Abende zurück',
    closingLede: 'Wir schicken dir eine einzige E-Mail, wenn ToughLove startet. Sonst nichts.',
    writeUs: (c: Ctx) => `Oder schreib uns an ${c.email}`,
    resetTitle: 'Kostenlosen Reset nutzen?',
    resetBody: (c: Ctx, reset: string) => `Du hast ${reset}. Er entsperrt ${c.firstApp} für den Rest des Tages.`,
    useReset: 'Reset nutzen',
    keepLocked: 'Gesperrt lassen',
    added: 'Hinzugefügt',
    moreMinutes: (m: string) => `${m}\u00a0Minuten mehr`,
    moreBody: 'Nutz sie gut. Danach greift die Sperre wieder.',
    unlockedTitle: 'Für heute entsperrt',
    unlockedBody: 'Reset genutzt. Der nächste ist nächsten Monat verfügbar.',
  },
  plan: {
    eyebrow: 'Vor dem Start',
    title: 'Probier deinen Plan schon jetzt',
    lede: 'Drei kurze Fragen, etwa eine Minute. Deine Antworten bleiben in diesem Browser.',
    opens: (date: string) => `Start am ${date}`,
    opensIn: 'Start {when}',
    platforms: 'iPhone und Android',
    hourUnit: 'Std.',
    step: 'Schritt {n} von 4',
    q1: 'Welche Apps kosten dich Zeit?',
    q1Hint: 'Wähle beliebig viele.',
    q2: 'Wie lange am Tag, alles zusammen?',
    q2Hint: 'Eine Schätzung reicht. Bildschirmzeit (iPhone) oder Digital Wellbeing (Android) zeigt es dir.',
    q2Aria: 'Minuten pro Tag',
    q3: 'Wofür ist die Zeit?',
    q3Hint: 'Bis zu drei. Der Sperrbildschirm erinnert dich daran.',
    next: 'Weiter',
    back: 'Zurück',
    seePlan: 'Meinen Plan zeigen',
    again: 'Antworten ändern',
    resultTitle: 'Dein Plan',
    backEachWeek: 'pro Woche zurück',
    forGoals: 'für {goals}',
    limitOn: 'Limit {limit} am Tag für {apps}',
    limitLabel: 'Tageslimit',
    kept: 'Innerhalb deines Limits',
    timeBack: 'Gewonnene Zeit',
    weekAria: 'Deine Woche: heute etwa {before} am Tag, mit ToughLove {limit}',
    joinTitle: 'Eine einzige E-Mail zum Start',
    emailLabel: 'E-Mail',
    emailPlaceholder: 'du@beispiel.de',
    consent: 'Ich möchte eine E-Mail von ToughLove erhalten, wenn die App startet. Ich kann mich jederzeit abmelden.',
    privacy: 'Wir speichern nur deine E-Mail, ihre Sprache und wann du zugestimmt hast, und löschen sie spätestens 30 Tage nach der Start-E-Mail.',
    privacyLink: 'Datenschutzerklärung',
    join: 'Eintragen',
    joining: 'Wird eingetragen…',
    badEmail: 'Diese E-Mail-Adresse sieht nicht richtig aus.',
    needConsent: 'Setz das Häkchen, damit wir dir einmal schreiben dürfen.',
    failed: 'Das hat nicht geklappt. Prüf deine Verbindung und versuch es noch einmal.',
    doneTitle: 'Schau in dein Postfach',
    doneBody: 'Wir haben dir einen Bestätigungslink geschickt. Erst wenn du ihn antippst, stehst du auf der Liste. Nichts da? Schau im Spam nach oder schreib uns.',
    listedTitle: 'Du stehst auf der Liste',
    listedBody: 'Wir schreiben dir einmal, wenn ToughLove startet. Um von der Liste genommen zu werden, schreib uns.',
    noScript: 'Dieser Teil braucht JavaScript. Wenn du zum Start benachrichtigt werden willst, schreib uns:',
  },
  waitlist: {
    title: 'Warteliste',
    description: 'Bestätige oder entferne deinen Platz auf der ToughLove-Warteliste.',
    confirmTitle: 'Bestätige deinen Platz',
    confirmBody: 'Eine einzige E-Mail zum Start von ToughLove am {date}. Sonst nichts.',
    confirm: 'Bestätigen',
    confirming: 'Wird bestätigt…',
    confirmedTitle: 'Du stehst auf der Liste',
    confirmedBody: 'Wir schreiben dir einmal, am {date}. Um von der Liste genommen zu werden, nutz den Link in der E-Mail.',
    expiredTitle: 'Dieser Link ist abgelaufen',
    expiredBody: 'Trag dich unten auf der Startseite neu ein, dann schicken wir dir einen neuen.',
    removeTitle: 'E-Mail entfernen?',
    removeBody: 'Deine Adresse wird von der Warteliste gelöscht. Wir schreiben dir nicht.',
    remove: 'Mich entfernen',
    removing: 'Wird entfernt…',
    removedTitle: 'Entfernt',
    removedBody: 'Deine E-Mail steht nicht mehr auf der Liste.',
    removeGoneTitle: 'Nichts zu entfernen',
    removeGoneBody: 'Diese Adresse steht nicht mehr auf der Liste.',
    failed: 'Das hat nicht geklappt. Prüf deine Verbindung und versuch es noch einmal.',
    missingTitle: 'Nichts zu bestätigen',
    missingBody: 'Öffne diese Seite über den Link in deiner E-Mail.',
    home: 'Zur Startseite',
  },
  screens: {
    fitProgress: 'Frage 3 von 6',
    fitStep: 'Check · 3 von 6',
    fitQuestion: 'Würde dich Bezahlen für extra Zeit zum Nachdenken bringen?',
    fitHelper: 'ToughLove verlangt einen kleinen Betrag, um nach deinem Limit mehr Zeit freizuschalten.',
    yes: 'Ja',
    no: 'Nein',
    continue: 'Weiter',
    goalsTitle: 'Was machst du mit der Zeit?',
    goalsPick: 'Wähl bis zu drei.',
    goalsAbout: 'Mit deinem neuen Limit sind das etwa',
    goalsWeek: '5\u00a0Std. pro Woche',
    goalsFor: 'für Schlaf, Familie und Lesen.',
    limitTitle: 'Tageslimit',
    limitShared: (c: Ctx) => `Ein gemeinsames Limit für ${c.apps}.`,
    limitStepper: (c: Ctx) => `Regler auf ${c.limitMinutes}\u00a0Minuten`,
    limitSteps: (c: Ctx) => `In ${c.stepMinutes}-Minuten-Schritten. Ohne Tippen.`,
    limitBoth: 'Beide Apps zusammen',
    limitPerApp: 'Ein Limit pro App',
    limitSave: 'Limit speichern',
    paywallTitle: (c: Ctx) => `${c.trialDays}\u00a0Tage kostenlos testen`,
    paywallCancel: 'Jederzeit in den Store-Einstellungen kündbar.',
    startTrial: 'Kostenlos testen',
    restore: 'Käufe wiederherstellen',
    resting: (app: string) => `${app} macht Pause`,
    used: 'Du hast heute deine 30\u00a0Minuten genutzt. Um Mitternacht geht’s wieder.',
    useReset: (c: Ctx) => `Kostenloser Reset (${c.maxResets} übrig ${this_[c.period]})`,
    today: 'Heute',
    dailyLimit: 'Tageslimit',
    of30: 'von 30\u00a0Min.',
    usedAria: '22 von 30 Minuten genutzt',
    reclaimed: 'Diese Woche zurückgewonnen',
    reclaimedValue: '3\u00a0Std. 40\u00a0Min.',
    reclaimedAria: 'Zurückgewonnene Zeit im Vergleich zu einer normalen Woche',
    reclaimedNote: 'ggü. deiner normalen Woche · genug für zwei Leseabende',
  },
  legal: {
    updated: (date: string) => `Zuletzt aktualisiert am ${date}`,
    translationNote: 'Dies ist eine Übersetzung. Bei Abweichungen gilt die englische Fassung.',
  },
  support: {
    title: 'Hilfe',
    description: 'Hilfe zu ToughLove: Berechtigungen, Limits, Käufe und dein Konto.',
    body: (c: Ctx) => `
<p>Schreib an <a href="${c.mailto()}">${c.email}</a>. Jede Nachricht liest ein Mensch.</p>
<h2>Berechtigungen einrichten</h2>
<ul>
  <li><strong>iPhone:</strong> ToughLove fragt bei der Einrichtung nach Zugriff auf die Bildschirmzeit. Falls du abgelehnt hast: Einstellungen → Bildschirmzeit → Apps mit Bildschirmzeit-Zugriff, dann ToughLove einschalten.</li>
  <li><strong>Android:</strong> aktiviere den Zugriff auf Nutzungsdaten (Einstellungen → Apps → Spezieller App-Zugriff → Zugriff auf Nutzungsdaten) und den ToughLove-Dienst in den Bedienungshilfen (Einstellungen → Bedienungshilfen).</li>
</ul>
<h2>Limits</h2>
<ul>
  <li>Limits werden um Mitternacht Ortszeit zurückgesetzt.</li>
  <li>Du hast ${c.maxResets} kostenlosen Reset pro ${per[c.period]}; er entsperrt für den Rest des Tages.</li>
  <li>Extra Zeit kaufst du im Sperrbildschirm. Auf dem iPhone tippst du auf „Mehr Zeit“ und dann auf die Mitteilung, die erscheint.</li>
</ul>
<h2>Käufe</h2>
<ul>
  <li>Neues Handy? Nutze „Käufe wiederherstellen“ in den Einstellungen oder auf dem Bildschirm mit den Plänen.</li>
  <li>Zum Kündigen geh zu deinen Abos im App Store oder bei Google Play. Wenn du die App oder dein Konto löschst, endet die Abrechnung nicht.</li>
</ul>
<h2 id="delete">Konto löschen</h2>
<p><strong>In der App:</strong> Einstellungen → Konto löschen. Das passiert sofort.</p>
<p><strong>Ohne die App:</strong> schreib an <a href="${c.mailto('Delete my ToughLove account')}">${c.email}</a>, von der Adresse, mit der du dich anmeldest, mit dem Betreff „Delete my ToughLove account“. Wir bestätigen und löschen innerhalb von 30\u00a0Tagen.</p>
<p>Gelöscht werden: dein Konto und deine E-Mail-Adresse, deine Antworten im Check, Ziele, Limits, tägliche Minuten, die Kaufdaten bei uns und, falls du Statistiken geteilt hast, dein Statistikprofil. Bei uns bleibt: nichts. Apple, Google und RevenueCat bewahren ihre eigenen Kaufbelege auf, wie es das Gesetz verlangt. Das Löschen deines Kontos kündigt kein Abo: Das machst du in den Einstellungen von App Store oder Google Play.</p>`,
  },
  terms: {
    title: 'Nutzungsbedingungen',
    description: 'Die Bedingungen für die Nutzung von ToughLove.',
    body: (c: Ctx) => `
<h2>Wer ToughLove nutzen darf</h2>
<p>Du musst mindestens ${c.age}\u00a0Jahre alt sein. Mit dem Anlegen eines Kontos bestätigst du das.</p>
<h2>Was ToughLove tut, und was nicht</h2>
<p>ToughLove nutzt die Bildschirmzeit-Funktionen deines Handys, um Apps deiner Wahl zu begrenzen. Es schafft Reibung; es kann nicht verhindern, dass eine App überhaupt geöffnet wird. Du kannst die Berechtigungen jederzeit in den Einstellungen deines Handys entziehen. ToughLove ist kein medizinisches oder therapeutisches Angebot.</p>
<h2>Abos und Testzeitraum</h2>
<ul>
  <li>Neue Abonnentinnen und Abonnenten können ${c.trialDays}\u00a0Tage kostenlos testen. Danach wird abgebucht, außer du kündigst mindestens 24\u00a0Stunden vorher.</li>
  <li>Abos verlängern sich automatisch. Verwalte oder kündige sie in den Kontoeinstellungen von App Store oder Google Play.</li>
  <li>Preise werden vor dem Kauf in der App angezeigt, in deiner Landeswährung.</li>
  <li>Erstattungen laufen über Apple oder Google, nach deren Richtlinien.</li>
</ul>
<h2>Extra Zeit</h2>
<p>Käufe von extra Zeit sind einmalig und werden sofort eingelöst. Sie entsperren die gewählte App für die angegebene Anzahl Minuten am Tag des Kaufs.</p>
<h2>Dein Konto</h2>
<p>Du kannst dein Konto jederzeit in der App löschen. Was dabei entfernt wird, steht in der <a href="${c.privacyHref}">Datenschutzerklärung</a>.</p>
<h2>Kontakt</h2>
<p><a href="${c.mailto()}">${c.email}</a></p>`,
  },
  privacy: {
    title: 'Datenschutzerklärung',
    description: 'Genau, was ToughLove erhebt, warum, und wer es verarbeitet.',
    body: (c: Ctx) => `
<p>ToughLove ist so gebaut, dass es so wenig wie möglich erhebt. Diese Seite listet alle Daten, die die App speichert, warum wir sie brauchen und wer sie für uns verarbeitet. Wir verkaufen keine Daten, zeigen keine Werbung und nutzen keine Werbe-IDs.</p>
<h2>Verantwortlicher</h2>
<p>Verantwortlich ist der Herausgeber von ToughLove. Bei allen Fragen zu deinen Daten schreib an <a href="${c.mailto()}">${c.email}</a>.</p>
<h2>Was wir erheben, warum und auf welcher Rechtsgrundlage</h2>
<div class="table-scroll">
<table>
<thead><tr><th>Daten</th><th>Zweck</th><th>Rechtsgrundlage (DSGVO)</th></tr></thead>
<tbody>
<tr><td>E-Mail-Adresse</td><td>Um dein Konto anzulegen und dich anzumelden (E-Mail-Link, Anmeldung mit Apple oder Google)</td><td>Vertrag</td></tr>
<tr><td>Altersbestätigung (ab ${c.age})</td><td>Damit die App nur für Erwachsene ist. Wir speichern nur „bestätigt“, nie dein Geburtsdatum</td><td>Rechtliche Verpflichtung, Vertrag</td></tr>
<tr><td>Antworten im Check</td><td>Um die Einrichtung anzupassen. Was du im Check <em>eintippst</em>, bleibt auf deinem Handy und wird nie an uns gesendet</td><td>Vertrag</td></tr>
<tr><td>Zielkategorien (bis zu drei)</td><td>Um die Zeit zu zeigen, die du zurückgewinnen könntest. Ein selbst eingetipptes Ziel bleibt auf deinem Handy</td><td>Vertrag</td></tr>
<tr><td>Deine Limits und genutzte Resets</td><td>Um die Limits durchzusetzen, die du setzt</td><td>Vertrag</td></tr>
<tr><td>Tägliche Minuten pro gewählter App</td><td>Für deine Tages-, Wochen- und Monatsübersichten, gespeichert mit deinem Konto, damit der Verlauf ein neues Handy übersteht. Nur Summen wie „Instagram, 34\u00a0Min., 30.\u00a0Nov.“</td><td>Vertrag</td></tr>
<tr><td>Käufe (Produkt, Datum, Transaktionsreferenz des Stores)</td><td>Um deinen Plan und extra Zeit freizuschalten, und für die Buchhaltung</td><td>Vertrag, rechtliche Verpflichtung</td></tr>
<tr><td>Nutzungsstatistik-Ereignisse (z.\u00a0B. „Limit gesetzt“, „Pläne angesehen“, „Schlafenszeit-Sperre eingeschaltet“), <strong>nur wenn du „Anonyme Nutzungsstatistik teilen“ einschaltest</strong></td><td>Um Einstieg und Preise zu verbessern. Verknüpft mit einer zufälligen Konto-ID, nie mit deiner E-Mail-Adresse. Kein Standort (GeoIP ist deaktiviert). Standardmäßig aus; du kannst es jederzeit in den Einstellungen ausschalten</td><td>Einwilligung</td></tr>
<tr><td>Eine Nachfrage-E-Mail, nur wenn du darum bittest</td><td>Siehe „Spätere Kontaktaufnahme“ unten</td><td>Einwilligung</td></tr>
<tr><td>E-Mail und Sprache für die Warteliste (Website), nur wenn du dich einträgst</td><td>Um eine einzige E-Mail zum Start von ToughLove zu senden. Gespeichert mit dem Zeitpunkt deiner Einwilligung und spätestens 30 Tage nach dieser E-Mail gelöscht. Wenn wir dir einen Bestätigungslink schicken und du nicht innerhalb von 7 Tagen bestätigst, wird dein Eintrag gelöscht. Gegen Missbrauch des Formulars wird ein Hash deiner IP-Adresse 24 Stunden gespeichert</td><td>Einwilligung</td></tr>
</tbody>
</table>
</div>
<h2>Was wir nie erheben</h2>
<ul>
  <li>Was du in einer App anschaust, postest, liest oder tippst</li>
  <li>Browserverlauf, Nachrichten, Kontakte, Fotos oder deinen genauen Standort</li>
  <li>Werbe-IDs (IDFA / Android-Werbe-ID). In der App gibt es keine Werbe-SDKs</li>
</ul>
<p>Auf dem iPhone gibt Apples Bildschirmzeit-Framework ToughLove anonyme Tokens für die Apps, die du auswählst. Diese Tokens verlassen nie dein Gerät.</p>
<h2>Wer Daten für uns verarbeitet</h2>
<ul>
  <li><strong>Supabase</strong>: Konto, Datenbank und Anmeldung, gehostet in der EU</li>
  <li><strong>Resend</strong>: versendet die Bestätigungs- und Start-E-Mails der Warteliste. Kann Daten in den USA verarbeiten, auf Grundlage des EU-US-Datenschutzrahmens oder von Standardvertragsklauseln</li>
  <li><strong>PostHog</strong>: Nutzungsstatistik (nur mit deiner Einwilligung), EU-Cloud</li>
  <li><strong>RevenueCat</strong>, <strong>Apple</strong> und <strong>Google</strong>: Käufe und Abos</li>
  <li><strong>Apple</strong> / <strong>Google</strong>: optionale Anmeldung</li>
</ul>
<p>RevenueCat, Apple und Google können Daten in den USA verarbeiten. Diese Übermittlungen stützen sich auf das EU-US Data Privacy Framework oder die Standardvertragsklauseln der Europäischen Kommission.</p>
<p>Mitteilungen (der Hinweis kurz vor deinem Limit, die Erinnerung zwei Tage vor Ende eines Testzeitraums und die optionalen Morgen- und Wochenübersichten) werden auf deinem Handy geplant. Ihr Inhalt läuft nicht über unsere Server.</p>
<h2>Spätere Kontaktaufnahme</h2>
<p>Wenn der Check zeigt, dass ToughLove noch nicht zu dir passt, bieten wir vielleicht an, uns in ein paar Wochen zu melden. Wir schreiben dir nur, wenn du das ankreuzt, und du kannst es jederzeit widerrufen.</p>
<h2>Deine Rechte</h2>
<p>Du kannst dein Konto jederzeit in der App löschen (Einstellungen → Konto löschen) oder ohne die App, mit den Schritten auf der <a href="${c.supportDeleteHref}">Hilfeseite</a>. Dabei werden dein Konto, alles oben Genannte, die Daten auf diesem Handy und, falls du Statistiken geteilt hast, dein Statistikprofil gelöscht. Das Löschen deines Kontos kündigt kein Store-Abo; das machst du in den Einstellungen von App Store oder Google Play.</p>
<p>Nach der DSGVO kannst du außerdem eine Kopie deiner Daten verlangen, sie berichtigen lassen, der Nutzung widersprechen oder sie einschränken lassen und deine Einwilligung jederzeit widerrufen (für Statistiken: Einstellungen → Anonyme Nutzungsstatistik teilen). Schreib an <a href="${c.mailto()}">${c.email}</a>. Du hast auch das Recht, dich bei einer Datenschutzaufsichtsbehörde zu beschweren: in Irland bei der Data Protection Commission (dataprotection.ie) oder bei der Behörde in deinem EU-Land.</p>
<h2>Speicherdauer</h2>
<p>Wir speichern deine Daten, solange dein Konto besteht, und löschen sie, wenn du dein Konto löschst. Kaufbelege, die gesetzlich für die Buchhaltung nötig sind, bewahren Apple, Google und RevenueCat nach ihren eigenen Richtlinien auf.</p>
<h2>Alter</h2>
<p>ToughLove ist nur für Menschen ab ${c.age}\u00a0Jahren. Wenn du jünger als ${c.age} bist, legen wir kein Konto an.</p>
<h2>Diese Website</h2>
<p>Diese Website setzt keine Cookies, lädt keine Skripte oder Schriften von Dritten und nutzt keine Statistik. Die gewählte Sprache merkt sie sich im lokalen Speicher deines Browsers; sie verlässt dein Gerät nie. Der Plan auf der Startseite wird in deinem Browser berechnet: Deine Antworten werden nie gesendet. Wenn du dich auf die Warteliste setzt, speichern wir nur deine E-Mail, ihre Sprache und den Zeitpunkt deiner Einwilligung (bei Supabase, in der EU). Um von der Liste genommen zu werden, schreib an <a href="${c.mailto()}">${c.email}</a>.</p>`,
  },
  notFound: {
    title: 'Nicht gefunden',
    description: 'Diese Seite gibt es nicht.',
    h1: 'Hier gibt’s nichts zu scrollen',
    lede: 'Diese Seite gibt es nicht. Vielleicht ist das auch besser so.',
    back: 'Zur Startseite',
  },
  callback: {
    title: 'Anmeldung',
    description: 'Zurück zur ToughLove-App.',
    opening: 'ToughLove wird geöffnet…',
    hint: 'Falls nichts passiert, tipp auf den Button unten. Öffne diesen Link auf dem Handy, auf dem du ihn angefordert hast.',
    open: 'ToughLove öffnen',
    nothingTitle: 'Nichts zu öffnen',
    nothingBody: 'Diese Seite schließt die Anmeldung über einen E-Mail-Link ab. Fordere in der App einen neuen Link an.',
    testAppTitle: 'Öffne diesen Link in der Test-App',
    testAppBody: 'Dieser Anmeldelink ist für Expo Go, aber diese Website leitet Links der Test-App noch nicht weiter. Melde dich erneut an, sobald das eingeschaltet ist, oder nutze die installierte App.',
  },
  listAnd: (items: string[]) => (items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} und ${items[items.length - 1]}`),
};
