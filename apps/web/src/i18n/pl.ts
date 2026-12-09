import type { Ctx, Strings } from './en';

// Ty-form, as in the app. "aplikacje Instagram i TikTok" keeps brand names in
// the nominative; \u00a0 after one-letter words (w, i, z, o) so they never end a line.
const per = { day: 'dzień', week: 'tydzień', month: 'miesiąc' } as const;
const this_ = { day: 'dziś', week: 'w\u00a0tym tygodniu', month: 'w\u00a0tym miesiącu' } as const;
const apps = (c: Ctx) => `aplikacje ${c.apps}`;

export const pl: Strings = {
  meta: {
    homeTitle: 'ToughLove · Twarde limity dla Instagrama i TikToka',
    homeDescription: (c: Ctx) => `ToughLove blokuje ${apps(c)}, gdy skończy się twój dzienny limit. Więcej czasu kosztuje trochę, celowo.`,
    suffix: 'ToughLove',
  },
  nav: { skip: 'Przejdź do treści', home: 'Strona główna ToughLove', main: 'Główne', how: 'Jak to działa', pricing: 'Cennik', privacy: 'Prywatność' },
  lang: { label: 'Język', current: 'Polski' },
  footer: {
    adults: (c: Ctx) => `ToughLove jest dla dorosłych (${c.age}+). Bez reklam i\u00a0śledzenia reklamowego.`,
    legal: 'Informacje prawne',
    privacy: 'Prywatność',
    terms: 'Regulamin',
    support: 'Pomoc',
  },
  units: { min: 'min', perMonth: '/ mies.', once: 'jednorazowo' },
  plans: {
    days90: '3 miesiące',
    annual: '1 rok',
    lifetime: 'Lifetime',
    billedEvery3: (price: string) => `${price} co 3\u00a0miesiące`,
    billedYear: (price: string) => `${price} rocznie`,
    payOnce: 'Płacisz raz, masz na zawsze',
    trial: (days: number) => `${days}\u00a0dni za darmo`,
    noSub: 'Bez subskrypcji',
    best: 'Najkorzystniej',
  },
  goals: { sleep: 'Sen', fitness: 'Ruch', family: 'Rodzina', hobbies: 'Pasje', reading: 'Czytanie' },
  alternatives: [
    { title: 'Skala szarości', body: 'Ustaw szary ekran w\u00a0ułatwieniach dostępu. Kanały tracą wtedy sporo ze swojej siły przyciągania.' },
    { title: 'Wbudowane limity', body: 'Czas przed ekranem (iPhone) lub Cyfrowa równowaga (Android) ustawią łagodne dzienne limity.' },
    { title: 'Przenieś aplikacje', body: 'Schowaj je do folderu poza ekranem głównym, żeby dodać chwilę oporu.' },
  ],
  resetPer: (c: Ctx) => `${c.maxResets}\u00a0darmowy reset na ${per[c.period]}`,
  home: {
    eyebrow: 'Czas przed ekranem, bez furtek',
    h1: 'Mniej scrollowania.<br />Twardsze limity.',
    lede: (c: Ctx) => `ToughLove blokuje ${apps(c)}, gdy skończy się twój dzienny limit. Chcesz więcej czasu? Kosztuje trochę. O\u00a0tę pauzę właśnie chodzi.`,
    notify: 'Daj znać o\u00a0premierze',
    notifySubject: 'Dajcie znać, gdy ToughLove wystartuje',
    seeApp: 'Zobacz aplikację',
    note: (c: Ctx) => `Wkrótce na iPhone’a i\u00a0Androida · ${c.trialDays}\u00a0dni za darmo · ${c.age}+`,
    tryIt: 'Wypróbuj: dotknij przycisku na ekranie blokady.',
    appEyebrow: 'Aplikacja',
    appTitle: 'Spokojna z\u00a0założenia',
    appLede: 'Bez serii, odznak i\u00a0czerwonych alertów. Ustaw raz i\u00a0wracaj do swojego dnia.',
    carousel: 'Ekrany aplikacji, przewiń w\u00a0bok',
    captions: {
      limit: 'Wspólny limit dzienny, ustawiany co 5\u00a0minut.',
      today: 'Twój dzień w\u00a0skrócie i\u00a0odzyskany czas.',
      shield: 'Po limicie aplikacja jest zablokowana. Nie da się tego zamknąć.',
      fit: 'Krótki test dopasowania, bo to nie jest dla każdego.',
      goals: 'Do trzech celów na odzyskany czas.',
      paywall: 'Proste plany. Obowiązują ceny ze sklepu.',
    },
    howEyebrow: 'Jak to działa',
    howTitle: 'Trzy kroki. Potem działa samo.',
    step1: 'Wybierz aplikacje',
    step1Body: (c: Ctx) => `Wybierz ${apps(c)}. ToughLove mierzy tylko je, korzystając z\u00a0narzędzi Czasu przed ekranem w\u00a0twoim telefonie.`,
    step2: 'Ustaw jeden limit',
    step2Body: 'Prostym przełącznikiem, bez wpisywania. Jeden wspólny limit albo osobny dla każdej aplikacji: ty decydujesz.',
    step3: 'Dojdź do niego i\u00a0przestań',
    step3Body: (c: Ctx, reset: string) => `Aplikacja jest zablokowana do północy. Dodatkowy czas kosztuje od ${c.extraFrom}. Na prawdziwe awarie masz ${reset}.`,
    fitEyebrow: 'Uczciwy test',
    fitTitle: 'ToughLove nie jest dla każdego',
    fitLede: 'Jeśli ścisła blokada brzmi teraz jak przesada, nic nie szkodzi. Zanim cokolwiek zapłacisz, krótki test zaproponuje łagodniejsze, darmowe sposoby:',
    pricingEyebrow: 'Cennik',
    pricingTitle: (c: Ctx) => `Zacznij od ${c.trialDays}\u00a0dni za darmo`,
    pricingLede: 'Żadnych opłat do końca okresu próbnego. Anuluj w\u00a0dowolnej chwili w\u00a0ustawieniach App Store lub Google Play.',
    extra: (items: string) => `Dodatkowy czas po limicie: ${items}. Ceny na start; sklep pokaże ostateczną cenę lokalną.`,
    extraItem: (minutes: number, price: string) => `+${minutes}\u00a0min za ${price}`,
    privacyEyebrow: 'Prywatność',
    privacyTitle: 'Liczymy minuty. I\u00a0tyle.',
    privacyLede: 'ToughLove nigdy nie widzi, co oglądasz ani publikujesz. Bez reklam i\u00a0śledzenia reklamowego, a\u00a0twoje dane zostają w\u00a0UE.',
    privacyLink: 'Zobacz dokładnie, co zbieramy',
    facts: [
      'Dzienne minuty w\u00a0wybranych aplikacjach',
      'Twój e-mail, do konta',
      'Twoje limity i\u00a0cele',
      'Nigdy: treści, wiadomości, lokalizacja, kontakty',
      'Nigdy: reklamowe SDK ani identyfikatory reklamowe',
    ],
    faqTitle: 'Pytania',
    faqs: (c: Ctx) => [
      {
        q: 'Nie mogę po prostu tego wyłączyć?',
        a: 'Na iPhonie trzeba by cofnąć dostęp do Czasu przed ekranem w\u00a0Ustawieniach, a\u00a0na Androidzie wyłączyć usługę ułatwień dostępu. To celowy opór, nie klatka. ToughLove działa, bo obejście go wymaga więcej wysiłku niż odłożenie telefonu.',
      },
      {
        q: 'Po co płacić za dodatkowy czas?',
        a: `Bo darmowy przycisk „ignoruj limit” to właśnie to, przez co wbudowane narzędzia nie działają. Niewielka opłata (od ${c.extraFrom}) wystarczy, żeby zapytać siebie, czy te minuty są tego warte.`,
      },
      {
        q: 'Z\u00a0jakimi aplikacjami działa?',
        a: `Na start: ${c.apps}${c.optional ? `, później opcjonalnie także ${c.optional}` : ''}. Ty wybierasz, które ograniczyć.`,
      },
      {
        q: 'Co widzicie z\u00a0mojego telefonu?',
        a: 'Tylko dzienne sumy minut w\u00a0wybranych aplikacjach. Nigdy tego, co oglądasz, publikujesz czy czytasz, ani lokalizacji czy kontaktów. Bez reklam i\u00a0śledzenia reklamowego.',
      },
      {
        q: 'Dla kogo to jest?',
        a: `Dla dorosłych (${c.age}+), którzy próbowali już łagodniejszych narzędzi i\u00a0chcą czegoś twardszego. Jeśli to jeszcze nie ty, test wskaże ci darmowe sposoby.`,
      },
    ],
    closingTitle: 'Odzyskaj swoje wieczory',
    closingLede: 'Wyślemy jeden e-mail, gdy ToughLove wystartuje. Nic więcej.',
    writeUs: (c: Ctx) => `Albo napisz do nas: ${c.email}`,
    resetTitle: 'Użyć darmowego resetu?',
    resetBody: (c: Ctx, reset: string) => `Masz ${reset}. Odblokowuje aplikację ${c.firstApp} do końca dnia.`,
    useReset: 'Użyj resetu',
    keepLocked: 'Zostaw blokadę',
    added: 'Dodano',
    moreMinutes: (m: string) => `${m}\u00a0minut więcej`,
    moreBody: 'Wykorzystaj je dobrze. Potem blokada wróci.',
    unlockedTitle: 'Odblokowane na dziś',
    unlockedBody: 'Reset wykorzystany. Następny będzie dostępny w\u00a0przyszłym miesiącu.',
  },
  plan: {
    eyebrow: 'Przed premierą',
    title: 'Sprawdź swój plan już teraz',
    lede: 'Trzy krótkie pytania, około minuty. Twoje odpowiedzi zostają w\u00a0tej przeglądarce.',
    opens: (date: string) => `Premiera ${date}`,
    opensIn: 'Premiera {when}',
    platforms: 'iPhone i\u00a0Android',
    hourUnit: 'godz.',
    step: 'Krok {n} z\u00a04',
    q1: 'Które aplikacje zabierają ci czas?',
    q1Hint: 'Wybierz dowolne.',
    q2: 'Ile czasu dziennie, łącznie?',
    q2Hint: 'Wystarczy szacunek. Pokaże to Czas przed ekranem (iPhone) lub Cyfrowa równowaga (Android).',
    q2Aria: 'Minuty dziennie',
    q3: 'Na co chcesz ten czas?',
    q3Hint: 'Maksymalnie trzy. Ekran blokady będzie ci o\u00a0tym przypominał.',
    next: 'Dalej',
    back: 'Wstecz',
    seePlan: 'Pokaż mój plan',
    again: 'Zmień odpowiedzi',
    resultTitle: 'Twój plan',
    backEachWeek: 'odzyskanych co tydzień',
    forGoals: 'na: {goals}',
    limitOn: 'Limit {limit} dziennie: {apps}',
    limitLabel: 'Limit dzienny',
    kept: 'W\u00a0ramach limitu',
    timeBack: 'Odzyskany czas',
    weekAria: 'Twój tydzień: teraz około {before} dziennie, z\u00a0ToughLove {limit}',
    joinTitle: 'Jeden e-mail w\u00a0dniu premiery',
    emailLabel: 'E-mail',
    emailPlaceholder: 'ty@przyklad.pl',
    consent: 'Chcę dostać jeden e-mail od ToughLove, gdy aplikacja będzie dostępna. Mogę zrezygnować w\u00a0każdej chwili.',
    privacy: 'Przechowujemy tylko twój e-mail, jego język i\u00a0datę zgody i\u00a0usuwamy je w\u00a0ciągu 30 dni od e-maila o\u00a0premierze.',
    privacyLink: 'Polityka prywatności',
    join: 'Zapisz mnie',
    joining: 'Zapisywanie…',
    badEmail: 'Ten adres e-mail wygląda na niepoprawny.',
    needConsent: 'Zaznacz pole, żebyśmy mogli napisać do ciebie raz.',
    failed: 'Nie udało się. Sprawdź połączenie i\u00a0spróbuj ponownie.',
    doneTitle: 'Sprawdź skrzynkę',
    doneBody: 'Wysłaliśmy ci link do potwierdzenia. Dopóki go nie klikniesz, nie jesteś na liście. Nic nie przyszło? Sprawdź spam albo napisz do nas.',
    listedTitle: 'Jesteś na liście',
    listedBody: 'Napiszemy raz, gdy ToughLove będzie dostępny. Aby zniknąć z\u00a0listy, napisz do nas.',
    noScript: 'Ta część wymaga JavaScriptu. Aby dowiedzieć się o\u00a0premierze, napisz do nas:',
  },
  waitlist: {
    title: 'Lista oczekujących',
    description: 'Potwierdź lub usuń swoje miejsce na liście oczekujących ToughLove.',
    confirmTitle: 'Potwierdź swoje miejsce',
    confirmBody: 'Jeden e-mail w\u00a0dniu premiery ToughLove, {date}. Nic więcej.',
    confirm: 'Potwierdź',
    confirming: 'Potwierdzanie…',
    confirmedTitle: 'Jesteś na liście',
    confirmedBody: 'Napiszemy raz, {date}. Aby zniknąć z\u00a0listy, użyj linku z\u00a0e-maila.',
    expiredTitle: 'Ten link wygasł',
    expiredBody: 'Zapisz się ponownie na dole strony głównej, a\u00a0wyślemy nowy.',
    removeTitle: 'Usunąć twój e-mail?',
    removeBody: 'Twój adres zostanie usunięty z\u00a0listy oczekujących. Nie napiszemy.',
    remove: 'Usuń mnie',
    removing: 'Usuwanie…',
    removedTitle: 'Usunięto',
    removedBody: 'Twojego e-maila nie ma już na liście.',
    removeGoneTitle: 'Nie ma czego usuwać',
    removeGoneBody: 'Tego adresu nie ma już na liście.',
    failed: 'Nie udało się. Sprawdź połączenie i\u00a0spróbuj ponownie.',
    missingTitle: 'Nie ma czego potwierdzać',
    missingBody: 'Otwórz tę stronę z\u00a0linku w\u00a0e-mailu.',
    home: 'Wróć na stronę główną',
  },
  screens: {
    fitProgress: 'Pytanie 3 z\u00a06',
    fitStep: 'Test · 3 z\u00a06',
    fitQuestion: 'Czy płacenie za dodatkowy czas skłoniłoby cię do namysłu?',
    fitHelper: 'ToughLove pobiera niewielką opłatę za odblokowanie dodatkowego czasu po osiągnięciu limitu.',
    yes: 'Tak',
    no: 'Nie',
    continue: 'Dalej',
    goalsTitle: 'Co zrobisz z\u00a0tym czasem?',
    goalsPick: 'Wybierz do trzech.',
    goalsAbout: 'Przy nowym limicie to około',
    goalsWeek: '5\u00a0h tygodniowo',
    goalsFor: 'na sen, rodzinę i\u00a0czytanie.',
    limitTitle: 'Limit dzienny',
    limitShared: (c: Ctx) => `Jeden wspólny limit dla aplikacji ${c.apps}.`,
    limitStepper: (c: Ctx) => `Przełącznik ustawiony na ${c.limitMinutes}\u00a0minut`,
    limitSteps: (c: Ctx) => `Zmiana co ${c.stepMinutes}\u00a0minut. Bez wpisywania.`,
    limitBoth: 'Obie aplikacje razem',
    limitPerApp: 'Osobny limit dla każdej',
    limitSave: 'Zapisz limit',
    paywallTitle: (c: Ctx) => `Zacznij od ${c.trialDays}\u00a0dni za darmo`,
    paywallCancel: 'Anuluj w\u00a0dowolnej chwili w\u00a0ustawieniach sklepu.',
    startTrial: 'Zacznij darmowy okres próbny',
    restore: 'Przywróć zakupy',
    resting: (app: string) => `${app} odpoczywa`,
    used: 'Wykorzystano dzisiejsze 30\u00a0minut. Otworzy się znowu o\u00a0północy.',
    useReset: (c: Ctx) => `Darmowy reset (zostało: ${c.maxResets} ${this_[c.period]})`,
    today: 'Dziś',
    dailyLimit: 'Limit dzienny',
    of30: 'z\u00a030\u00a0min',
    usedAria: 'Wykorzystano 22 z\u00a030 minut',
    reclaimed: 'Czas odzyskany w\u00a0tym tygodniu',
    reclaimedValue: '3\u00a0h 40\u00a0min',
    reclaimedAria: 'Odzyskany czas w\u00a0porównaniu ze zwykłym tygodniem',
    reclaimedNote: 'w\u00a0porównaniu ze zwykłym tygodniem · starczy na dwa wieczory z\u00a0książką',
  },
  legal: {
    updated: (date: string) => `Ostatnia aktualizacja: ${date}`,
    translationNote: 'To jest tłumaczenie. W\u00a0razie rozbieżności rozstrzyga wersja angielska.',
  },
  support: {
    title: 'Pomoc',
    description: 'Pomoc w\u00a0ToughLove: uprawnienia, limity, zakupy i\u00a0konto.',
    body: (c: Ctx) => `
<p>Napisz na <a href="${c.mailto()}">${c.email}</a>. Każdą wiadomość czyta człowiek.</p>
<h2>Ustawianie uprawnień</h2>
<ul>
  <li><strong>iPhone:</strong> ToughLove prosi o\u00a0dostęp do Czasu przed ekranem podczas konfiguracji. Jeśli dostęp nie został przyznany, wejdź w\u00a0Ustawienia → Czas przed ekranem → Aplikacje z\u00a0dostępem do Czasu przed ekranem i\u00a0włącz ToughLove.</li>
  <li><strong>Android:</strong> włącz dostęp do danych o\u00a0użyciu (Ustawienia → Aplikacje → Specjalny dostęp aplikacji → Dostęp do danych o\u00a0użyciu) i\u00a0usługę ułatwień dostępu ToughLove (Ustawienia → Ułatwienia dostępu).</li>
</ul>
<h2>Limity</h2>
<ul>
  <li>Limity zerują się o\u00a0północy czasu lokalnego.</li>
  <li>Masz ${c.maxResets}\u00a0darmowy reset na ${per[c.period]}; odblokowuje do końca dnia.</li>
  <li>Dodatkowy czas kupisz na ekranie blokady. Na iPhonie dotknij „Więcej czasu”, a\u00a0potem powiadomienia, które się pojawi.</li>
</ul>
<h2>Zakupy</h2>
<ul>
  <li>Nowy telefon? Użyj opcji „Przywróć zakupy” w\u00a0Ustawieniach albo na ekranie planów.</li>
  <li>Aby anulować, przejdź do subskrypcji w\u00a0App Store lub Google Play. Usunięcie aplikacji ani konta nie zatrzymuje płatności.</li>
</ul>
<h2 id="delete">Usuwanie konta</h2>
<p><strong>W\u00a0aplikacji:</strong> Ustawienia → Usuń konto. Dzieje się to od razu.</p>
<p><strong>Bez aplikacji:</strong> napisz na <a href="${c.mailto('Delete my ToughLove account')}">${c.email}</a> z\u00a0adresu, którym się logujesz, z\u00a0tematem „Delete my ToughLove account”. Potwierdzimy i\u00a0usuniemy konto w\u00a0ciągu 30\u00a0dni.</p>
<p>Usuwamy: twoje konto i\u00a0e-mail, odpowiedzi z\u00a0testu, cele, limity, dzienne minuty, przechowywane przez nas dane zakupów oraz, jeśli statystyki były włączone, twój profil statystyk. U\u00a0nas nie zostaje nic. Apple, Google i\u00a0RevenueCat przechowują własne dane zakupów, jak wymaga prawo. Usunięcie konta nie anuluje subskrypcji: zrób to w\u00a0ustawieniach App Store lub Google Play.</p>`,
  },
  terms: {
    title: 'Regulamin',
    description: 'Zasady korzystania z\u00a0ToughLove.',
    body: (c: Ctx) => `
<h2>Kto może korzystać z\u00a0ToughLove</h2>
<p>Musisz mieć co najmniej ${c.age}\u00a0lat. Zakładając konto, potwierdzasz to.</p>
<h2>Co ToughLove robi, a\u00a0czego nie</h2>
<p>ToughLove korzysta z\u00a0funkcji czasu przed ekranem w\u00a0twoim telefonie, by ograniczać wybrane aplikacje. Dodaje opór; nie może sprawić, że aplikacji nie da się otworzyć. Zawsze możesz odebrać mu uprawnienia w\u00a0ustawieniach telefonu. ToughLove nie jest usługą medyczną ani terapeutyczną.</p>
<h2>Subskrypcje i\u00a0okres próbny</h2>
<ul>
  <li>Nowi subskrybenci mają ${c.trialDays}\u00a0dni za darmo. Po ich upływie pobieramy opłatę, chyba że anulujesz co najmniej 24\u00a0godziny wcześniej.</li>
  <li>Subskrypcje odnawiają się automatycznie. Zarządzasz nimi i\u00a0anulujesz je w\u00a0ustawieniach konta App Store lub Google Play.</li>
  <li>Ceny widać w\u00a0aplikacji przed zakupem, w\u00a0twojej walucie.</li>
  <li>Zwrotami zajmują się Apple lub Google zgodnie ze swoimi zasadami.</li>
</ul>
<h2>Dodatkowy czas</h2>
<p>Zakupy dodatkowego czasu są jednorazowe i\u00a0wykorzystywane od razu. Odblokowują wybraną aplikację na podaną liczbę minut w\u00a0dniu zakupu.</p>
<h2>Twoje konto</h2>
<p>Możesz usunąć konto w\u00a0każdej chwili w\u00a0aplikacji. Co zostaje usunięte, opisuje <a href="${c.privacyHref}">polityka prywatności</a>.</p>
<h2>Kontakt</h2>
<p><a href="${c.mailto()}">${c.email}</a></p>`,
  },
  privacy: {
    title: 'Polityka prywatności',
    description: 'Dokładnie, co zbiera ToughLove, po co i\u00a0kto to przetwarza.',
    body: (c: Ctx) => `
<p>ToughLove zbiera jak najmniej. Ta strona wymienia wszystkie dane, które przechowuje aplikacja, po co ich potrzebujemy i\u00a0kto przetwarza je w\u00a0naszym imieniu. Nie sprzedajemy danych, nie wyświetlamy reklam ani nie używamy identyfikatorów reklamowych.</p>
<h2>Administrator danych</h2>
<p>Administratorem danych jest wydawca ToughLove. We wszystkich sprawach dotyczących twoich danych napisz na <a href="${c.mailto()}">${c.email}</a>.</p>
<h2>Co zbieramy, po co i\u00a0na jakiej podstawie prawnej</h2>
<div class="table-scroll">
<table>
<thead><tr><th>Dane</th><th>Cel</th><th>Podstawa prawna (RODO)</th></tr></thead>
<tbody>
<tr><td>Adres e-mail</td><td>Do założenia konta i\u00a0logowania (link e-mailem, logowanie przez Apple lub Google)</td><td>Umowa</td></tr>
<tr><td>Potwierdzenie wieku (${c.age}+)</td><td>Żeby aplikacja była tylko dla dorosłych. Zapisujemy tylko „potwierdzono”, nigdy daty urodzenia</td><td>Obowiązek prawny, umowa</td></tr>
<tr><td>Odpowiedzi z\u00a0testu</td><td>Do dopasowania konfiguracji. To, co <em>wpiszesz</em> w\u00a0teście, zostaje w\u00a0telefonie i\u00a0nigdy do nas nie trafia</td><td>Umowa</td></tr>
<tr><td>Kategorie celów (do trzech)</td><td>Żeby pokazać, ile czasu możesz odzyskać. Cel wpisany samodzielnie zostaje w\u00a0telefonie</td><td>Umowa</td></tr>
<tr><td>Twoje limity i\u00a0wykorzystane resety</td><td>Do egzekwowania ustawionych limitów</td><td>Umowa</td></tr>
<tr><td>Dzienne minuty w\u00a0każdej wybranej aplikacji</td><td>Do podsumowań dziennych, tygodniowych i\u00a0miesięcznych, przechowywanych z\u00a0kontem, żeby historia przetrwała zmianę telefonu. Tylko sumy, np. „Instagram, 34\u00a0min, 30\u00a0lis”</td><td>Umowa</td></tr>
<tr><td>Zakupy (produkt, data, numer transakcji w\u00a0sklepie)</td><td>Do odblokowania planu i\u00a0dodatkowego czasu oraz do księgowości</td><td>Umowa, obowiązek prawny</td></tr>
<tr><td>Zdarzenia statystyk użycia (np. „ustawiono limit”, „wyświetlono plany”, „włączono blokadę na noc”), <strong>tylko jeśli włączysz „Udostępniaj anonimowe statystyki”</strong></td><td>Do ulepszania pierwszych kroków i\u00a0cen. Powiązane z\u00a0losowym identyfikatorem konta, nigdy z\u00a0e-mailem. Bez lokalizacji (GeoIP wyłączone). Domyślnie wyłączone; możesz to wyłączyć w\u00a0każdej chwili w\u00a0Ustawieniach</td><td>Zgoda</td></tr>
<tr><td>E-mail z\u00a0przypomnieniem, tylko jeśli o\u00a0niego poprosisz</td><td>Zob. „Kontakt w\u00a0późniejszym terminie” poniżej</td><td>Zgoda</td></tr>
<tr><td>E-mail i\u00a0język z\u00a0listy oczekujących (strona), tylko jeśli się zapiszesz</td><td>Aby wysłać jeden e-mail, gdy ToughLove będzie dostępny. Przechowywane z\u00a0datą zgody i\u00a0usuwane w\u00a0ciągu 30 dni od tego e-maila. Jeśli wyślemy ci link potwierdzający, a\u00a0nie potwierdzisz w\u00a0ciągu 7 dni, twój zapis zostanie usunięty. Aby zapobiec nadużyciom formularza, skrót (hash) twojego adresu IP przechowujemy przez 24 godziny</td><td>Zgoda</td></tr>
</tbody>
</table>
</div>
<h2>Czego nigdy nie zbieramy</h2>
<ul>
  <li>Tego, co oglądasz, publikujesz, czytasz lub piszesz w\u00a0jakiejkolwiek aplikacji</li>
  <li>Historii przeglądania, wiadomości, kontaktów, zdjęć ani dokładnej lokalizacji</li>
  <li>Identyfikatorów reklamowych (IDFA / identyfikator reklamowy Androida). W\u00a0aplikacji nie ma reklamowych SDK</li>
</ul>
<p>Na iPhonie framework Czasu przed ekranem od Apple przekazuje ToughLove anonimowe tokeny wybranych aplikacji. Te tokeny nigdy nie opuszczają twojego urządzenia.</p>
<h2>Kto przetwarza dane w\u00a0naszym imieniu</h2>
<ul>
  <li><strong>Supabase</strong>: konto, baza danych i\u00a0logowanie, serwery w\u00a0UE</li>
  <li><strong>Resend</strong>: wysyła e-maile z\u00a0potwierdzeniem i\u00a0o\u00a0premierze z\u00a0listy oczekujących. Może przetwarzać dane w\u00a0USA na podstawie Ram ochrony danych UE-USA lub standardowych klauzul umownych</li>
  <li><strong>PostHog</strong>: statystyki użycia (tylko za twoją zgodą), chmura w\u00a0UE</li>
  <li><strong>RevenueCat</strong>, <strong>Apple</strong> i\u00a0<strong>Google</strong>: zakupy i\u00a0subskrypcje</li>
  <li><strong>Apple</strong> / <strong>Google</strong>: opcjonalne logowanie</li>
</ul>
<p>RevenueCat, Apple i\u00a0Google mogą przetwarzać dane w\u00a0Stanach Zjednoczonych. Takie przekazania opierają się na ramach ochrony danych UE-USA (Data Privacy Framework) lub na standardowych klauzulach umownych Komisji Europejskiej.</p>
<p>Powiadomienia (uprzedzenie kilka minut przed limitem, przypomnienie dwa dni przed końcem okresu próbnego oraz opcjonalne podsumowania poranne i\u00a0tygodniowe) są planowane w\u00a0twoim telefonie. Ich treść nie przechodzi przez nasze serwery.</p>
<h2>Kontakt w\u00a0późniejszym terminie</h2>
<p>Jeśli test pokaże, że ToughLove to jeszcze nie to dla ciebie, możemy zaproponować kontakt za kilka tygodni. Piszemy tylko wtedy, gdy zaznaczysz tę opcję, a\u00a0zgodę możesz wycofać w\u00a0każdej chwili.</p>
<h2>Twoje prawa</h2>
<p>Możesz usunąć konto w\u00a0każdej chwili w\u00a0aplikacji (Ustawienia → Usuń konto) albo bez aplikacji, według kroków na <a href="${c.supportDeleteHref}">stronie pomocy</a>. Usunięcie obejmuje konto, wszystko, co wymieniono powyżej, dane w\u00a0tym telefonie oraz, jeśli statystyki były włączone, twój profil statystyk. Usunięcie konta nie anuluje subskrypcji w\u00a0sklepie; zrób to w\u00a0ustawieniach App Store lub Google Play.</p>
<p>Na mocy RODO możesz też poprosić o\u00a0kopię swoich danych, ich sprostowanie, sprzeciwić się ich wykorzystaniu lub je ograniczyć oraz w\u00a0każdej chwili wycofać zgodę (dla statystyk: Ustawienia → Udostępniaj anonimowe statystyki). Napisz na <a href="${c.mailto()}">${c.email}</a>. Masz też prawo wnieść skargę do organu ochrony danych: w\u00a0Irlandii do Data Protection Commission (dataprotection.ie) lub do organu w\u00a0swoim kraju UE (w\u00a0Polsce: Prezes UODO).</p>
<h2>Okres przechowywania</h2>
<p>Przechowujemy dane, dopóki istnieje twoje konto, i\u00a0usuwamy je, gdy usuniesz konto. Dane zakupów, których przechowywania wymaga prawo na potrzeby księgowości, przechowują Apple, Google i\u00a0RevenueCat według własnych zasad.</p>
<h2>Wiek</h2>
<p>ToughLove jest tylko dla osób, które mają co najmniej ${c.age}\u00a0lat. Jeśli masz mniej niż ${c.age}\u00a0lat, nie zakładamy konta.</p>
<h2>Ta strona</h2>
<p>Ta strona nie używa plików cookie, nie ładuje skryptów ani czcionek z\u00a0zewnątrz i\u00a0nie zbiera statystyk. Zapamiętuje wybrany język w\u00a0pamięci lokalnej przeglądarki, która nigdy nie opuszcza twojego urządzenia. Plan na stronie głównej jest liczony w\u00a0twojej przeglądarce: twoje odpowiedzi nigdy nie są wysyłane. Jeśli zapiszesz się na listę oczekujących, zapisujemy tylko twój e-mail, jego język i\u00a0datę zgody (w\u00a0Supabase, w\u00a0UE). Aby zniknąć z\u00a0listy, napisz na <a href="${c.mailto()}">${c.email}</a>.</p>`,
  },
  notFound: {
    title: 'Nie znaleziono',
    description: 'Ta strona nie istnieje.',
    h1: 'Tu nie ma czego scrollować',
    lede: 'Ta strona nie istnieje. Może to i\u00a0lepiej.',
    back: 'Wróć na stronę główną',
  },
  callback: {
    title: 'Logowanie',
    description: 'Wracamy do aplikacji ToughLove.',
    opening: 'Otwieramy ToughLove…',
    hint: 'Jeśli nic się nie dzieje, dotknij przycisku poniżej. Otwórz ten link na telefonie, na którym o\u00a0niego poproszono.',
    open: 'Otwórz ToughLove',
    nothingTitle: 'Nie ma czego otworzyć',
    nothingBody: 'Ta strona kończy logowanie z\u00a0linku w\u00a0e-mailu. Poproś aplikację o\u00a0nowy link.',
    testAppTitle: 'Otwórz ten link w\u00a0aplikacji testowej',
    testAppBody: 'Ten link logowania jest dla Expo Go, a\u00a0ta strona nie przekazuje jeszcze linków aplikacji testowej. Zaloguj się ponownie, gdy to zostanie włączone, albo użyj zainstalowanej aplikacji.',
  },
  listAnd: (items: string[]) => (items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} i\u00a0${items[items.length - 1]}`),
};
