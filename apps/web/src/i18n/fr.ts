import type { Ctx, Strings } from './en';

// Vouvoiement, as in the app. French spacing: \u202f before ? ! ; and \u00a0 before : and inside « ».
const per = { day: 'jour', week: 'semaine', month: 'mois' } as const;
const this_ = { day: 'aujourd’hui', week: 'cette semaine', month: 'ce mois-ci' } as const;

export const fr: Strings = {
  meta: {
    homeTitle: 'ToughLove · Des limites fermes pour Instagram et TikTok',
    homeDescription: (c: Ctx) => `ToughLove verrouille ${c.apps} quand votre limite du jour est atteinte. Plus de temps coûte un peu, exprès.`,
    suffix: 'ToughLove',
  },
  nav: { skip: 'Aller au contenu', home: 'Accueil ToughLove', main: 'Principal', how: 'Fonctionnement', pricing: 'Tarifs', privacy: 'Confidentialité' },
  lang: { label: 'Langue', current: 'Français' },
  footer: {
    adults: (c: Ctx) => `ToughLove est réservé aux adultes (${c.age}\u00a0ans et plus). Pas de pub, pas de pistage publicitaire.`,
    legal: 'Mentions légales',
    privacy: 'Confidentialité',
    terms: 'Conditions',
    support: 'Aide',
  },
  units: { min: 'min', perMonth: '/ mois', once: 'une fois' },
  plans: {
    days90: '3 mois',
    annual: '1 an',
    lifetime: 'À vie',
    billedEvery3: (price: string) => `${price} facturés tous les 3\u00a0mois`,
    billedYear: (price: string) => `${price} facturés par an`,
    payOnce: 'Un seul paiement, pour toujours',
    trial: (days: number) => `Essai gratuit de ${days}\u00a0jours`,
    noSub: 'Sans abonnement',
    best: 'Le plus avantageux',
  },
  goals: { sleep: 'Sommeil', fitness: 'Sport', family: 'Famille', hobbies: 'Loisirs', reading: 'Lecture' },
  alternatives: [
    { title: 'Niveaux de gris', body: 'Passez votre écran en gris dans les réglages d’accessibilité. Les fils d’actualité perdent beaucoup de leur attrait.' },
    { title: 'Minuteurs intégrés', body: 'Temps d’écran (iPhone) ou Bien-être numérique (Android) peuvent fixer des limites souples.' },
    { title: 'Déplacez les apps', body: 'Rangez-les dans un dossier hors de l’écran d’accueil pour ajouter un moment de friction.' },
  ],
  resetPer: (c: Ctx) => `${c.maxResets}\u00a0déblocage gratuit par ${per[c.period]}`,
  home: {
    eyebrow: 'Le temps d’écran, sans les échappatoires',
    h1: 'Moins de scroll.<br />Des limites plus fermes.',
    lede: (c: Ctx) => `ToughLove verrouille ${c.apps} quand votre limite du jour est atteinte. Envie de plus de temps\u202f? Ça coûte un peu. C’est cette pause qui compte.`,
    notify: 'Prévenez-moi au lancement',
    notifySubject: 'Prévenez-moi au lancement de ToughLove',
    seeApp: 'Voir l’app',
    note: (c: Ctx) => `Bientôt sur iPhone et Android · essai gratuit de ${c.trialDays}\u00a0jours · ${c.age}+`,
    tryIt: 'Essayez\u00a0: touchez le bouton de l’écran de blocage.',
    appEyebrow: 'L’app',
    appTitle: 'Discrète par nature',
    appLede: 'Pas de séries, pas de badges, pas d’alertes rouges. Réglez-la une fois, puis vivez votre journée.',
    carousel: 'Écrans de l’app, faites défiler sur le côté',
    captions: {
      limit: 'Une limite quotidienne commune, par paliers de 5\u00a0minutes.',
      today: 'Votre journée en un coup d’œil, et le temps regagné.',
      shield: 'À la limite, l’app est verrouillée. Impossible de l’ignorer.',
      fit: 'Un court test d’adéquation, parce que ce n’est pas pour tout le monde.',
      goals: 'Jusqu’à trois objectifs pour le temps regagné.',
      paywall: 'Des formules simples. Prix des stores.',
    },
    howEyebrow: 'Fonctionnement',
    howTitle: 'Trois étapes. Ensuite, tout roule.',
    step1: 'Choisissez vos apps',
    step1Body: (c: Ctx) => `Choisissez ${c.apps}. ToughLove ne mesure que celles-là, avec les outils Temps d’écran de votre téléphone.`,
    step2: 'Fixez une limite',
    step2Body: 'Un simple sélecteur, rien à taper. Une limite commune ou une par app\u00a0: à vous de voir.',
    step3: 'Atteignez-la, et arrêtez',
    step3Body: (c: Ctx, reset: string) => `L’app reste verrouillée jusqu’à minuit. Du temps en plus coûte à partir de ${c.extraFrom}. Vous avez ${reset} pour les vraies urgences.`,
    fitEyebrow: 'Un test honnête',
    fitTitle: 'ToughLove n’est pas pour tout le monde',
    fitLede: 'Si un verrou strict vous semble trop pour l’instant, c’est normal. Avant de payer quoi que ce soit, un court test vous propose des options gratuites plus douces\u00a0:',
    pricingEyebrow: 'Tarifs',
    pricingTitle: (c: Ctx) => `Commencez par ${c.trialDays}\u00a0jours gratuits`,
    pricingLede: 'Aucun prélèvement avant la fin de l’essai. Résiliez quand vous voulez dans les réglages de l’App Store ou de Google Play.',
    extra: (items: string) => `Temps en plus après votre limite\u00a0: ${items}. Prix de lancement\u00a0; votre store affiche le prix local définitif.`,
    extraItem: (minutes: number, price: string) => `+${minutes}\u00a0min pour ${price}`,
    privacyEyebrow: 'Confidentialité',
    privacyTitle: 'Nous comptons des minutes. C’est tout.',
    privacyLede: 'ToughLove ne voit jamais ce que vous regardez ou publiez. Pas de pub, pas de pistage publicitaire, et vos données restent dans l’UE.',
    privacyLink: 'Voir exactement ce que nous collectons',
    facts: [
      'Les minutes par jour des apps choisies',
      'Votre e-mail, pour votre compte',
      'Vos limites et vos objectifs',
      'Jamais\u00a0: contenus, messages, position, contacts',
      'Jamais\u00a0: SDK publicitaires ni identifiants publicitaires',
    ],
    faqTitle: 'Questions',
    faqs: (c: Ctx) => [
      {
        q: 'Je ne peux pas simplement le désactiver\u202f?',
        a: 'Sur iPhone, il faudrait retirer l’accès à Temps d’écran dans Réglages\u00a0; sur Android, désactiver le service d’accessibilité. C’est une friction voulue, pas une cage. ToughLove fonctionne parce que le contourner demande plus d’effort que de poser le téléphone.',
      },
      {
        q: 'Pourquoi payer pour du temps en plus\u202f?',
        a: `Parce qu’un bouton «\u00a0ignorer la limite\u00a0» gratuit est justement ce qui fait échouer les outils intégrés. Une petite somme (à partir de ${c.extraFrom}) suffit pour vous demander si ces minutes en valent la peine.`,
      },
      {
        q: 'Avec quelles apps ça marche\u202f?',
        a: `${c.apps} au lancement${c.optional ? `, puis ${c.optional} en option` : ''}. Vous choisissez celles à limiter.`,
      },
      {
        q: 'Que voyez-vous de mon téléphone\u202f?',
        a: 'Uniquement le total de minutes par jour des apps choisies. Jamais ce que vous regardez, publiez ou lisez, ni votre position ou vos contacts. Pas de pub, pas de pistage publicitaire.',
      },
      {
        q: 'C’est pour qui\u202f?',
        a: `Pour les adultes (${c.age}\u00a0ans et plus) qui ont déjà essayé des outils plus doux et veulent quelque chose de plus ferme. Si ce n’est pas encore votre cas, le test vous orientera vers des options gratuites.`,
      },
    ],
    closingTitle: 'Retrouvez vos soirées',
    closingLede: 'Nous vous enverrons un seul e-mail au lancement de ToughLove. Rien d’autre.',
    writeUs: (c: Ctx) => `Ou écrivez-nous à ${c.email}`,
    resetTitle: 'Utiliser votre déblocage gratuit\u202f?',
    resetBody: (c: Ctx, reset: string) => `Vous avez ${reset}. Il débloque ${c.firstApp} pour le reste de la journée.`,
    useReset: 'Débloquer',
    keepLocked: 'Garder verrouillé',
    added: 'Ajouté',
    moreMinutes: (m: string) => `${m}\u00a0minutes de plus`,
    moreBody: 'Faites-en bon usage. Le verrou revient ensuite.',
    unlockedTitle: 'Débloqué pour aujourd’hui',
    unlockedBody: 'Déblocage utilisé. Le prochain sera disponible le mois prochain.',
  },
  plan: {
    eyebrow: 'Avant l’ouverture',
    title: 'Essayez votre plan dès maintenant',
    lede: 'Trois questions rapides, une minute environ. Vos réponses restent dans ce navigateur.',
    opens: (date: string) => `Ouverture le ${date}`,
    opensIn: 'Ouverture {when}',
    platforms: 'iPhone et Android',
    hourUnit: 'h',
    step: 'Étape {n} sur 4',
    q1: 'Quelles apps vous prennent du temps\u202f?',
    q1Hint: 'Choisissez-en autant que vous voulez.',
    q2: 'Combien de temps par jour, au total\u00a0?',
    q2Hint: 'Une estimation suffit. Temps d’écran (iPhone) ou Bien-être numérique (Android) l’indique.',
    q2Aria: 'Minutes par jour',
    q3: 'À quoi servira ce temps\u202f?',
    q3Hint: 'Jusqu’à trois. L’écran de verrouillage vous le rappellera.',
    next: 'Suivant',
    back: 'Retour',
    seePlan: 'Voir mon plan',
    again: 'Modifier mes réponses',
    resultTitle: 'Votre plan',
    backEachWeek: 'regagnées chaque semaine',
    forGoals: 'pour {goals}',
    limitOn: 'Limite de {limit} par jour sur {apps}',
    limitLabel: 'Limite quotidienne',
    kept: 'Dans votre limite',
    timeBack: 'Temps regagné',
    weekAria: 'Votre semaine\u00a0: environ {before} par jour aujourd’hui, {limit} avec ToughLove',
    joinTitle: 'Recevez un seul e-mail à l’ouverture',
    emailLabel: 'E-mail',
    emailPlaceholder: 'vous@exemple.fr',
    consent: 'J’accepte de recevoir un e-mail de ToughLove à l’ouverture de l’app. Je peux me désinscrire à tout moment.',
    privacy: 'Nous gardons seulement votre e-mail, sa langue et la date de votre accord, et les supprimons dans les 30 jours suivant l’e-mail de lancement.',
    privacyLink: 'Politique de confidentialité',
    join: 'M’inscrire',
    joining: 'Inscription…',
    badEmail: 'Cette adresse e-mail ne semble pas correcte.',
    needConsent: 'Cochez la case pour que nous puissions vous écrire une fois.',
    failed: 'L’inscription n’a pas abouti. Vérifiez votre connexion et réessayez.',
    doneTitle: 'Consultez votre boîte mail',
    doneBody: 'Nous vous avons envoyé un lien de confirmation. Tant que vous ne l’avez pas touché, vous n’êtes pas inscrit. Rien reçu\u00a0? Regardez dans les spams ou écrivez-nous.',
    listedTitle: 'Vous êtes inscrit',
    listedBody: 'Nous vous écrirons une fois, à l’ouverture de ToughLove. Pour être retiré de la liste, écrivez-nous.',
    noScript: 'Cette partie nécessite JavaScript. Pour être prévenu de l’ouverture, écrivez-nous\u00a0:',
  },
  waitlist: {
    title: 'Liste d’attente',
    description: 'Confirmez ou retirez votre inscription à la liste d’attente de ToughLove.',
    confirmTitle: 'Confirmez votre inscription',
    confirmBody: 'Un seul e-mail à l’ouverture de ToughLove, le {date}. Rien d’autre.',
    confirm: 'Confirmer',
    confirming: 'Confirmation…',
    confirmedTitle: 'Vous êtes inscrit',
    confirmedBody: 'Nous vous écrirons une fois, le {date}. Pour être retiré de la liste, utilisez le lien de l’e-mail.',
    expiredTitle: 'Ce lien a expiré',
    expiredBody: 'Inscrivez-vous à nouveau en bas de la page d’accueil et nous vous en enverrons un autre.',
    removeTitle: 'Retirer votre e-mail\u202f?',
    removeBody: 'Votre adresse sera supprimée de la liste d’attente. Nous ne vous écrirons pas.',
    remove: 'Me retirer',
    removing: 'Suppression…',
    removedTitle: 'C’est fait',
    removedBody: 'Votre e-mail a été retiré de la liste.',
    removeGoneTitle: 'Rien à retirer',
    removeGoneBody: 'Cette adresse ne figure plus sur la liste.',
    failed: 'Cela n’a pas abouti. Vérifiez votre connexion et réessayez.',
    missingTitle: 'Rien à confirmer',
    missingBody: 'Ouvrez cette page depuis le lien de votre e-mail.',
    home: 'Retour à l’accueil',
  },
  screens: {
    fitProgress: 'Question 3 sur 6',
    fitStep: 'Test d’adéquation · 3 sur 6',
    fitQuestion: 'Payer pour du temps en plus vous ferait-il réfléchir\u202f?',
    fitHelper: 'ToughLove demande une petite somme pour débloquer du temps en plus une fois votre limite atteinte.',
    yes: 'Oui',
    no: 'Non',
    continue: 'Continuer',
    goalsTitle: 'Qu’allez-vous en faire\u202f?',
    goalsPick: 'Choisissez-en jusqu’à trois.',
    goalsAbout: 'Avec votre nouvelle limite, cela fait environ',
    goalsWeek: '5\u00a0h par semaine',
    goalsFor: 'pour le sommeil, la famille et la lecture.',
    limitTitle: 'Limite quotidienne',
    limitShared: (c: Ctx) => `Une limite commune pour ${c.apps}.`,
    limitStepper: (c: Ctx) => `Sélecteur réglé sur ${c.limitMinutes}\u00a0minutes`,
    limitSteps: (c: Ctx) => `Par paliers de ${c.stepMinutes}\u00a0minutes. Rien à taper.`,
    limitBoth: 'Les deux apps ensemble',
    limitPerApp: 'Une limite par app',
    limitSave: 'Enregistrer',
    paywallTitle: (c: Ctx) => `Commencez par ${c.trialDays}\u00a0jours gratuits`,
    paywallCancel: 'Résiliez quand vous voulez dans les réglages du store.',
    startTrial: 'Commencer l’essai gratuit',
    restore: 'Restaurer les achats',
    resting: (app: string) => `${app} se repose`,
    used: 'Vous avez utilisé vos 30\u00a0minutes du jour. Réouverture à minuit.',
    useReset: (c: Ctx) => `Déblocage gratuit (${c.maxResets} restant ${this_[c.period]})`,
    today: 'Aujourd’hui',
    dailyLimit: 'Limite quotidienne',
    of30: 'sur 30\u00a0min',
    usedAria: '22\u00a0minutes utilisées sur 30',
    reclaimed: 'Temps regagné cette semaine',
    reclaimedValue: '3\u00a0h\u00a040',
    reclaimedAria: 'Temps regagné par rapport à une semaine normale',
    reclaimedNote: 'par rapport à une semaine normale · de quoi lire deux soirées',
  },
  legal: {
    updated: (date: string) => `Dernière mise à jour\u00a0: ${date}`,
    translationNote: 'Ceci est une traduction. En cas de différence, la version anglaise fait foi.',
  },
  support: {
    title: 'Aide',
    description: 'Aide pour ToughLove\u00a0: autorisations, limites, achats et compte.',
    body: (c: Ctx) => `
<p>Écrivez à <a href="${c.mailto()}">${c.email}</a>. Une vraie personne lit chaque message.</p>
<h2>Configurer les autorisations</h2>
<ul>
  <li><strong>iPhone\u00a0:</strong> ToughLove demande l’accès à Temps d’écran pendant la configuration. Si vous avez refusé, allez dans Réglages → Temps d’écran → Apps avec accès à Temps d’écran et activez ToughLove.</li>
  <li><strong>Android\u00a0:</strong> activez l’accès aux données d’utilisation (Paramètres → Applications → Accès spécifiques des applications → Accès aux données d’utilisation) et le service d’accessibilité ToughLove (Paramètres → Accessibilité).</li>
</ul>
<h2>Limites</h2>
<ul>
  <li>Les limites se réinitialisent à minuit, heure locale.</li>
  <li>Vous avez ${c.maxResets}\u00a0déblocage gratuit par ${per[c.period]}, valable pour le reste de la journée.</li>
  <li>Le temps en plus s’achète depuis l’écran de blocage. Sur iPhone, touchez «\u00a0Obtenir plus de temps\u00a0», puis la notification qui s’affiche.</li>
</ul>
<h2>Achats</h2>
<ul>
  <li>Nouveau téléphone\u202f? Utilisez «\u00a0Restaurer les achats\u00a0» dans Réglages ou sur l’écran des formules.</li>
  <li>Pour résilier, allez dans vos abonnements App Store ou Google Play. Supprimer l’app ou votre compte n’arrête pas la facturation.</li>
</ul>
<h2 id="delete">Supprimer votre compte</h2>
<p><strong>Dans l’app\u00a0:</strong> Réglages → Supprimer le compte. C’est immédiat.</p>
<p><strong>Sans l’app\u00a0:</strong> écrivez à <a href="${c.mailto('Delete my ToughLove account')}">${c.email}</a> depuis l’adresse avec laquelle vous vous connectez, avec l’objet «\u00a0Delete my ToughLove account\u00a0». Nous confirmons et supprimons le compte sous 30\u00a0jours.</p>
<p>Supprimés\u00a0: votre compte et votre e-mail, vos choix du test, vos objectifs, vos limites, vos minutes par jour, les achats que nous conservons et, si vous partagiez les statistiques, votre profil statistique. Conservé de notre côté\u00a0: rien. Apple, Google et RevenueCat conservent leurs propres traces d’achat, comme la loi l’exige. Supprimer votre compte n’annule pas un abonnement\u00a0: faites-le dans les réglages de l’App Store ou de Google Play.</p>`,
  },
  terms: {
    title: 'Conditions d’utilisation',
    description: 'Les conditions d’utilisation de ToughLove.',
    body: (c: Ctx) => `
<h2>Qui peut utiliser ToughLove</h2>
<p>Vous devez avoir ${c.age}\u00a0ans ou plus. En créant un compte, vous le confirmez.</p>
<h2>Ce que fait ToughLove, et ce qu’il ne fait pas</h2>
<p>ToughLove utilise les fonctions de temps d’écran de votre téléphone pour limiter les apps que vous choisissez. Il ajoute de la friction\u00a0; il ne peut pas rendre une app impossible à ouvrir. Vous pouvez toujours retirer ses autorisations dans les réglages de votre téléphone. ToughLove n’est pas un service médical ou thérapeutique.</p>
<h2>Abonnements et essai</h2>
<ul>
  <li>Les nouveaux abonnés profitent d’un essai gratuit de ${c.trialDays}\u00a0jours. Le prélèvement a lieu à la fin de l’essai, sauf résiliation au moins 24\u00a0heures avant.</li>
  <li>Les abonnements se renouvellent automatiquement. Gérez-les ou résiliez-les dans les réglages de votre compte App Store ou Google Play.</li>
  <li>Les prix sont affichés dans l’app avant l’achat, dans votre devise locale.</li>
  <li>Les remboursements sont gérés par Apple ou Google selon leurs conditions.</li>
</ul>
<h2>Temps en plus</h2>
<p>Les achats de temps en plus sont ponctuels et utilisés immédiatement. Ils débloquent l’app choisie pendant le nombre de minutes indiqué, le jour de l’achat.</p>
<h2>Votre compte</h2>
<p>Vous pouvez supprimer votre compte à tout moment dans l’app. La <a href="${c.privacyHref}">politique de confidentialité</a> précise ce que cela supprime.</p>
<h2>Contact</h2>
<p><a href="${c.mailto()}">${c.email}</a></p>`,
  },
  privacy: {
    title: 'Politique de confidentialité',
    description: 'Exactement ce que ToughLove collecte, pourquoi, et qui le traite.',
    body: (c: Ctx) => `
<p>ToughLove est conçu pour collecter le moins possible. Cette page liste chaque donnée que l’app conserve, pourquoi nous en avons besoin et qui la traite pour nous. Nous ne vendons pas de données, n’affichons pas de publicité et n’utilisons pas d’identifiants publicitaires.</p>
<h2>Responsable du traitement</h2>
<p>Le responsable du traitement est l’éditeur de ToughLove. Pour toute question sur vos données, écrivez à <a href="${c.mailto()}">${c.email}</a>.</p>
<h2>Ce que nous collectons, pourquoi, et sur quelle base légale</h2>
<div class="table-scroll">
<table>
<thead><tr><th>Donnée</th><th>Pourquoi</th><th>Base légale (RGPD)</th></tr></thead>
<tbody>
<tr><td>Adresse e-mail</td><td>Pour créer votre compte et vous connecter (lien par e-mail, connexion Apple ou Google)</td><td>Contrat</td></tr>
<tr><td>Confirmation d’âge (${c.age}+)</td><td>Pour réserver l’app aux adultes. Nous enregistrons seulement «\u00a0confirmé\u00a0», jamais votre date de naissance</td><td>Obligation légale, contrat</td></tr>
<tr><td>Choix du test d’adéquation</td><td>Pour adapter la configuration. Ce que vous <em>tapez</em> dans le test reste sur votre téléphone et ne nous est jamais envoyé</td><td>Contrat</td></tr>
<tr><td>Catégories d’objectifs (trois au maximum)</td><td>Pour montrer le temps que vous pourriez regagner. Un objectif que vous tapez vous-même reste sur votre téléphone</td><td>Contrat</td></tr>
<tr><td>Vos limites et l’usage des déblocages</td><td>Pour appliquer les limites que vous fixez</td><td>Contrat</td></tr>
<tr><td>Minutes par jour pour chaque app choisie</td><td>Pour vos bilans quotidiens, hebdomadaires et mensuels, liés à votre compte pour que l’historique survive à un changement de téléphone. Uniquement des totaux, comme «\u00a0Instagram, 34\u00a0min, 30\u00a0nov.\u00a0»</td><td>Contrat</td></tr>
<tr><td>Achats (produit, date, référence de transaction du store)</td><td>Pour débloquer votre formule et le temps en plus, et pour la comptabilité</td><td>Contrat, obligation légale</td></tr>
<tr><td>Événements de statistiques produit (ex. «\u00a0limite fixée\u00a0», «\u00a0écran des formules vu\u00a0», «\u00a0verrou du coucher activé\u00a0»), <strong>uniquement si vous activez «\u00a0Partager des statistiques anonymes\u00a0»</strong></td><td>Pour améliorer la prise en main et les tarifs. Liés à un identifiant de compte aléatoire, jamais à votre e-mail. Aucune position (GeoIP désactivé). Désactivé par défaut\u00a0; vous pouvez l’arrêter à tout moment dans Réglages</td><td>Consentement</td></tr>
<tr><td>Un e-mail de suivi, seulement si vous le demandez</td><td>Voir «\u00a0Prise de contact plus tard\u00a0» ci-dessous</td><td>Consentement</td></tr>
<tr><td>E-mail et langue pour la liste d’attente (site web), seulement si vous vous inscrivez</td><td>Pour envoyer un seul e-mail à l’ouverture de ToughLove. Conservés avec la date de votre accord et supprimés dans les 30 jours suivant cet e-mail. Si nous vous envoyons un lien de confirmation et que vous ne confirmez pas sous 7 jours, votre inscription est supprimée. Pour éviter les abus, une empreinte (hachage) de votre adresse IP est conservée 24 heures</td><td>Consentement</td></tr>
</tbody>
</table>
</div>
<h2>Ce que nous ne collectons jamais</h2>
<ul>
  <li>Ce que vous regardez, publiez, lisez ou tapez dans une app</li>
  <li>Historique de navigation, messages, contacts, photos ou position précise</li>
  <li>Identifiants publicitaires (IDFA / identifiant publicitaire Android). L’app ne contient aucun SDK publicitaire</li>
</ul>
<p>Sur iPhone, le framework Temps d’écran d’Apple donne à ToughLove des jetons opaques pour les apps que vous choisissez. Ces jetons ne quittent jamais votre appareil.</p>
<h2>Qui traite les données pour nous</h2>
<ul>
  <li><strong>Supabase</strong>\u00a0: compte, base de données et authentification, hébergés dans l’UE</li>
  <li><strong>Resend</strong>\u00a0: envoie les e-mails de confirmation et de lancement de la liste d’attente. Peut traiter des données aux États-Unis, dans le cadre du Data Privacy Framework UE–États-Unis ou de clauses contractuelles types</li>
  <li><strong>PostHog</strong>\u00a0: statistiques produit (seulement avec votre consentement), cloud UE</li>
  <li><strong>RevenueCat</strong>, <strong>Apple</strong> et <strong>Google</strong>\u00a0: achats et abonnements</li>
  <li><strong>Apple</strong> / <strong>Google</strong>\u00a0: connexion facultative</li>
</ul>
<p>RevenueCat, Apple et Google peuvent traiter des données aux États-Unis. Ces transferts reposent sur le cadre de protection des données UE–États-Unis (Data Privacy Framework) ou sur les clauses contractuelles types de la Commission européenne.</p>
<p>Les notifications (l’alerte quelques minutes avant votre limite, le rappel deux jours avant la fin d’un essai gratuit, et les bilans facultatifs du matin et de la semaine) sont programmées sur votre téléphone. Leur contenu ne passe pas par nos serveurs.</p>
<h2>Prise de contact plus tard</h2>
<p>Si le test indique que ToughLove ne vous convient pas encore, nous pouvons proposer de reprendre contact dans quelques semaines. Nous ne vous écrivons que si vous cochez cette case, et vous pouvez retirer votre accord à tout moment.</p>
<h2>Vos droits</h2>
<p>Vous pouvez supprimer votre compte à tout moment dans l’app (Réglages → Supprimer le compte), ou sans l’app en suivant les étapes de la <a href="${c.supportDeleteHref}">page d’aide</a>. La suppression efface votre compte, tout ce qui est listé ci-dessus, les données sur ce téléphone et, si vous partagiez les statistiques, votre profil statistique. Supprimer votre compte n’annule pas un abonnement\u00a0: faites-le dans les réglages de l’App Store ou de Google Play.</p>
<p>Le RGPD vous permet aussi de demander une copie de vos données, de les faire corriger, de vous opposer à leur utilisation ou de la limiter, et de retirer votre consentement à tout moment (pour les statistiques\u00a0: Réglages → Partager des statistiques anonymes). Écrivez à <a href="${c.mailto()}">${c.email}</a>. Vous pouvez aussi déposer une réclamation auprès d’une autorité de protection des données\u00a0: en Irlande, la Data Protection Commission (dataprotection.ie), ou l’autorité de votre pays dans l’UE (en France, la CNIL).</p>
<h2>Durée de conservation</h2>
<p>Nous conservons vos données tant que votre compte existe et les supprimons quand vous supprimez votre compte. Les traces d’achat que la loi impose pour la comptabilité sont conservées par Apple, Google et RevenueCat selon leurs propres règles.</p>
<h2>Âge</h2>
<p>ToughLove est réservé aux personnes de ${c.age}\u00a0ans et plus. Si vous avez moins de ${c.age}\u00a0ans, nous ne créons pas de compte.</p>
<h2>Ce site</h2>
<p>Ce site ne dépose aucun cookie, ne charge aucun script ni police de tiers et n’utilise aucune statistique. Il retient la langue choisie dans le stockage local de votre navigateur, qui ne quitte jamais votre appareil. Le plan de la page d’accueil est calculé dans votre navigateur\u00a0: vos réponses ne sont jamais envoyées. Si vous rejoignez la liste d’attente, seuls votre e-mail, sa langue et la date de votre accord sont enregistrés (chez Supabase, dans l’UE). Pour être retiré de la liste, écrivez à <a href="${c.mailto()}">${c.email}</a>.</p>`,
  },
  notFound: {
    title: 'Page introuvable',
    description: 'Cette page n’existe pas.',
    h1: 'Rien à faire défiler ici',
    lede: 'Cette page n’existe pas. C’est peut-être mieux ainsi.',
    back: 'Retour à l’accueil',
  },
  callback: {
    title: 'Connexion',
    description: 'Retour vers l’app ToughLove.',
    opening: 'Ouverture de ToughLove…',
    hint: 'Si rien ne se passe, touchez le bouton ci-dessous. Ouvrez ce lien sur le téléphone où vous l’avez demandé.',
    open: 'Ouvrir ToughLove',
    nothingTitle: 'Rien à ouvrir',
    nothingBody: 'Cette page termine la connexion depuis un lien reçu par e-mail. Demandez un nouveau lien dans l’app.',
    testAppTitle: 'Ouvrez ce lien dans l’app de test',
    testAppBody: 'Ce lien de connexion est destiné à Expo Go, et ce site n’est pas configuré pour transmettre les liens de l’app de test. Reconnectez-vous une fois l’option activée, ou utilisez l’app installée.',
  },
  listAnd: (items: string[]) => (items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`),
};
