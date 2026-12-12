import type { Ctx, Strings } from './en';

// Tuteo, Spain, as in the app.
const per = { day: 'día', week: 'semana', month: 'mes' } as const;
const this_ = { day: 'hoy', week: 'esta semana', month: 'este mes' } as const;

export const es: Strings = {
  meta: {
    homeTitle: 'ToughLove · Límites firmes para Instagram y TikTok',
    homeDescription: (c: Ctx) => `ToughLove bloquea ${c.apps} cuando llegas a tu límite diario. Más tiempo cuesta un poco, a propósito.`,
    suffix: 'ToughLove',
  },
  nav: { skip: 'Ir al contenido', home: 'Inicio de ToughLove', main: 'Principal', how: 'Cómo funciona', pricing: 'Precios', privacy: 'Privacidad' },
  lang: { label: 'Idioma', current: 'Español' },
  footer: {
    adults: (c: Ctx) => `ToughLove es para adultos (${c.age}+). Sin anuncios ni rastreo publicitario.`,
    legal: 'Legal',
    privacy: 'Privacidad',
    terms: 'Condiciones',
    support: 'Ayuda',
  },
  units: { min: 'min', perMonth: '/ mes', once: 'una vez' },
  plans: {
    days90: '3 meses',
    annual: '1 año',
    lifetime: 'Lifetime',
    billedEvery3: (price: string) => `${price} cada 3\u00a0meses`,
    billedYear: (price: string) => `${price} al año`,
    payOnce: 'Pagas una vez y es tuyo',
    trial: (days: number) => `${days}\u00a0días de prueba gratis`,
    noSub: 'Sin suscripción',
    best: 'Mejor precio',
  },
  goals: { sleep: 'Dormir', fitness: 'Deporte', family: 'Familia', hobbies: 'Aficiones', reading: 'Lectura' },
  alternatives: [
    { title: 'Escala de grises', body: 'Pon la pantalla en gris en los ajustes de accesibilidad. Los feeds pierden gran parte de su atractivo.' },
    { title: 'Temporizadores del sistema', body: 'Tiempo de uso (iPhone) o Bienestar digital (Android) pueden poner límites diarios suaves.' },
    { title: 'Mueve las apps', body: 'Ponlas en una carpeta fuera de la pantalla de inicio para añadir un momento de fricción.' },
  ],
  resetPer: (c: Ctx) => `${c.maxResets} desbloqueo gratis al ${per[c.period]}`,
  home: {
    eyebrow: 'Tiempo de pantalla, sin trampas',
    h1: 'Menos scroll.<br />Límites más firmes.',
    lede: (c: Ctx) => `ToughLove bloquea ${c.apps} cuando llegas a tu límite diario. ¿Quieres más tiempo? Cuesta un poco. Esa pausa es la clave.`,
    notify: 'Avísame del lanzamiento',
    notifySubject: 'Avísame cuando salga ToughLove',
    seeApp: 'Ver la app',
    note: (c: Ctx) => `Pronto en iPhone y Android · ${c.trialDays}\u00a0días de prueba gratis · ${c.age}+`,
    tryIt: 'Pruébalo: toca el botón de la pantalla de bloqueo.',
    appEyebrow: 'La app',
    appTitle: 'Tranquila por diseño',
    appLede: 'Sin rachas, sin insignias, sin alertas rojas. Configúrala una vez y sigue con tu día.',
    carousel: 'Pantallas de la app, desliza de lado',
    captions: {
      limit: 'Un límite diario compartido, en pasos de 5\u00a0minutos.',
      today: 'Tu día de un vistazo, y el tiempo que has recuperado.',
      shield: 'Al llegar al límite, la app se bloquea. No se puede cerrar.',
      fit: 'Un breve test, porque no es para todo el mundo.',
      goals: 'Hasta tres objetivos para el tiempo que recuperas.',
      paywall: 'Planes sencillos. Se aplican los precios de la tienda.',
    },
    howEyebrow: 'Cómo funciona',
    howTitle: 'Tres pasos. Después, en piloto automático.',
    step1: 'Elige tus apps',
    step1Body: (c: Ctx) => `Elige ${c.apps}. ToughLove solo mide esas, con las herramientas de Tiempo de uso de tu móvil.`,
    step2: 'Pon un límite',
    step2Body: 'Con un selector sencillo, sin escribir. Un límite compartido o uno por app: tú decides.',
    step3: 'Llega a él, y para',
    step3Body: (c: Ctx, reset: string) => `La app se bloquea hasta medianoche. El tiempo extra cuesta desde ${c.extraFrom}. Tienes ${reset} para emergencias de verdad.`,
    fitEyebrow: 'Un test honesto',
    fitTitle: 'ToughLove no es para todo el mundo',
    fitLede: 'Si ahora mismo un bloqueo estricto te parece demasiado, no pasa nada. Antes de pagar nada, un breve test te sugiere opciones gratis y más suaves:',
    pricingEyebrow: 'Precios',
    pricingTitle: (c: Ctx) => `Empieza con ${c.trialDays}\u00a0días gratis`,
    pricingLede: 'Sin cargos hasta que termine la prueba. Cancela cuando quieras en los ajustes de App Store o Google Play.',
    extra: (items: string) => `Tiempo extra después del límite: ${items}. Precios de lanzamiento; tu tienda muestra el precio local final.`,
    extraItem: (minutes: number, price: string) => `+${minutes}\u00a0min por ${price}`,
    privacyEyebrow: 'Privacidad',
    privacyTitle: 'Contamos minutos. Nada más.',
    privacyLede: 'ToughLove nunca ve lo que miras o publicas. Sin anuncios ni rastreo publicitario, y tus datos se quedan en la UE.',
    privacyLink: 'Lee exactamente qué recogemos',
    facts: [
      'Minutos diarios de las apps que elegiste',
      'Tu correo, para tu cuenta',
      'Tus límites y objetivos',
      'Nunca: contenido, mensajes, ubicación, contactos',
      'Nunca: SDK publicitarios ni identificadores de publicidad',
    ],
    faqTitle: 'Preguntas',
    faqs: (c: Ctx) => [
      {
        q: '¿No puedo desactivarlo sin más?',
        a: 'En iPhone tendrías que quitar el acceso a Tiempo de uso en Ajustes; en Android, desactivar el servicio de accesibilidad. Es fricción a propósito, no una jaula. ToughLove funciona porque saltárselo cuesta más esfuerzo que dejar el móvil.',
      },
      {
        q: '¿Por qué pagar por tiempo extra?',
        a: `Porque un botón gratis de «ignorar límite» es justo lo que hizo fracasar a las herramientas del sistema. Una pequeña cantidad (desde ${c.extraFrom}) basta para preguntarte si esos minutos merecen la pena.`,
      },
      {
        q: '¿Con qué apps funciona?',
        a: `${c.apps} en el lanzamiento${c.optional ? `, y ${c.optional} más adelante como opción` : ''}. Tú eliges cuáles limitar.`,
      },
      {
        q: '¿Qué veis de mi móvil?',
        a: 'Solo el total de minutos diarios de las apps que elegiste. Nunca lo que ves, publicas o lees, ni tu ubicación ni tus contactos. Sin anuncios ni rastreo publicitario.',
      },
      {
        q: '¿Para quién es?',
        a: `Para adultos (${c.age}+) que ya han probado herramientas más suaves y quieren algo más firme. Si todavía no es tu caso, el test te llevará a opciones gratis.`,
      },
    ],
    closingTitle: 'Recupera tus tardes',
    closingLede: 'Te enviaremos un solo correo cuando salga ToughLove. Nada más.',
    writeUs: (c: Ctx) => `O escríbenos a ${c.email}`,
    resetTitle: '¿Usar tu desbloqueo gratis?',
    resetBody: (c: Ctx, reset: string) => `Tienes ${reset}. Desbloquea ${c.firstApp} el resto del día.`,
    useReset: 'Usar desbloqueo',
    keepLocked: 'Mantener bloqueada',
    added: 'Añadido',
    moreMinutes: (m: string) => `${m}\u00a0minutos más`,
    moreBody: 'Aprovéchalos. El bloqueo vuelve cuando se acaben.',
    unlockedTitle: 'Desbloqueada por hoy',
    unlockedBody: 'Desbloqueo usado. El siguiente estará disponible el mes que viene.',
  },
  plan: {
    eyebrow: 'Antes del lanzamiento',
    title: 'Prueba tu plan ya',
    lede: 'Tres preguntas rápidas, un minuto más o menos. Tus respuestas se quedan en este navegador.',
    opens: (date: string) => `Disponible el ${date}`,
    opensIn: 'Disponible {when}',
    platforms: 'iPhone y Android',
    hourUnit: 'h',
    step: 'Paso {n} de 4',
    q1: '¿Qué apps te quitan tiempo?',
    q1Hint: 'Elige las que quieras.',
    q2: '¿Cuánto tiempo al día, en total?',
    q2Hint: 'Basta con una estimación. Tiempo de uso (iPhone) o Bienestar digital (Android) te lo muestra.',
    q2Aria: 'Minutos al día',
    q3: '¿Para qué quieres ese tiempo?',
    q3Hint: 'Hasta tres. La pantalla de bloqueo te lo recordará.',
    next: 'Siguiente',
    back: 'Atrás',
    seePlan: 'Ver mi plan',
    again: 'Cambiar respuestas',
    resultTitle: 'Tu plan',
    backEachWeek: 'que recuperas cada semana',
    forGoals: 'para {goals}',
    limitOn: 'Límite de {limit} al día en {apps}',
    limitLabel: 'Límite diario',
    kept: 'Dentro de tu límite',
    timeBack: 'Tiempo recuperado',
    weekAria: 'Tu semana: unos {before} al día ahora, {limit} con ToughLove',
    joinTitle: 'Recibe un solo correo en el lanzamiento',
    emailLabel: 'Correo electrónico',
    emailPlaceholder: 'tu@ejemplo.com',
    consent: 'Quiero recibir un correo de ToughLove cuando la app esté disponible. Puedo darme de baja cuando quiera.',
    privacy: 'Solo guardamos tu correo, su idioma y cuándo diste tu consentimiento, y los borramos en los 30 días siguientes al correo del lanzamiento.',
    privacyLink: 'Política de privacidad',
    join: 'Apuntarme',
    joining: 'Apuntándote…',
    badEmail: 'Ese correo no parece correcto.',
    needConsent: 'Marca la casilla para que podamos escribirte una vez.',
    failed: 'No se ha podido completar. Revisa tu conexión y vuelve a intentarlo.',
    doneTitle: 'Revisa tu correo',
    doneBody: 'Te hemos enviado un enlace de confirmación. Hasta que lo toques, no estás en la lista. ¿No llega? Mira en spam o escríbenos.',
    listedTitle: 'Ya estás en la lista',
    listedBody: 'Te escribiremos una vez, cuando ToughLove esté disponible. Para salir de la lista, escríbenos.',
    noScript: 'Esta parte necesita JavaScript. Para saber cuándo sale ToughLove, escríbenos:',
  },
  waitlist: {
    title: 'Lista de espera',
    description: 'Confirma o retira tu plaza en la lista de espera de ToughLove.',
    confirmTitle: 'Confirma tu plaza',
    confirmBody: 'Un solo correo cuando ToughLove esté disponible, el {date}. Nada más.',
    confirm: 'Confirmar',
    confirming: 'Confirmando…',
    confirmedTitle: 'Ya estás en la lista',
    confirmedBody: 'Te escribiremos una vez, el {date}. Para salir de la lista, usa el enlace del correo.',
    expiredTitle: 'Este enlace ha caducado',
    expiredBody: 'Apúntate de nuevo al final de la página de inicio y te enviaremos otro.',
    removeTitle: '¿Quitar tu correo?',
    removeBody: 'Tu dirección se borrará de la lista de espera. No te escribiremos.',
    remove: 'Quitarme',
    removing: 'Quitando…',
    removedTitle: 'Hecho',
    removedBody: 'Tu correo ya no está en la lista.',
    removeGoneTitle: 'Nada que quitar',
    removeGoneBody: 'Esta dirección ya no está en la lista.',
    failed: 'No se ha podido completar. Revisa tu conexión y vuelve a intentarlo.',
    missingTitle: 'Nada que confirmar',
    missingBody: 'Abre esta página desde el enlace de tu correo.',
    home: 'Volver al inicio',
  },
  screens: {
    fitProgress: 'Pregunta 3 de 6',
    fitStep: 'Test · 3 de 6',
    fitQuestion: '¿Pagar por tiempo extra te haría pararte a pensar?',
    fitHelper: 'ToughLove cobra una pequeña cantidad por desbloquear más tiempo cuando llegas a tu límite.',
    yes: 'Sí',
    no: 'No',
    continue: 'Continuar',
    goalsTitle: '¿Qué harás con él?',
    goalsPick: 'Elige hasta tres.',
    goalsAbout: 'Con tu nuevo límite, son unas',
    goalsWeek: '5\u00a0h a la semana',
    goalsFor: 'para dormir, la familia y leer.',
    limitTitle: 'Límite diario',
    limitShared: (c: Ctx) => `Un límite compartido para ${c.apps}.`,
    limitStepper: (c: Ctx) => `Selector en ${c.limitMinutes}\u00a0minutos`,
    limitSteps: (c: Ctx) => `En pasos de ${c.stepMinutes}\u00a0minutos. Sin escribir.`,
    limitBoth: 'Las dos apps juntas',
    limitPerApp: 'Un límite por app',
    limitSave: 'Guardar límite',
    paywallTitle: (c: Ctx) => `Empieza con ${c.trialDays}\u00a0días gratis`,
    paywallCancel: 'Cancela cuando quieras en los ajustes de la tienda.',
    startTrial: 'Empezar la prueba gratis',
    restore: 'Restaurar compras',
    resting: (app: string) => `${app} está descansando`,
    used: 'Has usado tus 30\u00a0minutos de hoy. Se abre otra vez a medianoche.',
    useReset: (c: Ctx) => `Desbloqueo gratis (te queda ${c.maxResets} ${this_[c.period]})`,
    today: 'Hoy',
    dailyLimit: 'Límite diario',
    of30: 'de 30\u00a0min',
    usedAria: '22 de 30 minutos usados',
    reclaimed: 'Tiempo recuperado esta semana',
    reclaimedValue: '3\u00a0h 40\u00a0min',
    reclaimedAria: 'Tiempo recuperado frente a una semana normal',
    reclaimedNote: 'frente a tu semana normal · para dos tardes de lectura',
  },
  legal: {
    updated: (date: string) => `Última actualización: ${date}`,
    translationNote: 'Esto es una traducción. Si hay diferencias, prevalece la versión en inglés.',
  },
  support: {
    title: 'Ayuda',
    description: 'Ayuda con ToughLove: permisos, límites, compras y tu cuenta.',
    body: (c: Ctx) => `
<p>Escribe a <a href="${c.mailto()}">${c.email}</a>. Una persona lee cada mensaje.</p>
<h2>Configurar los permisos</h2>
<ul>
  <li><strong>iPhone:</strong> ToughLove pide acceso a Tiempo de uso durante la configuración. Si lo rechazaste, ve a Ajustes → Tiempo de uso → Apps con acceso a Tiempo de uso y activa ToughLove.</li>
  <li><strong>Android:</strong> activa el acceso a datos de uso (Ajustes → Aplicaciones → Acceso especial de aplicaciones → Acceso a datos de uso) y el servicio de accesibilidad de ToughLove (Ajustes → Accesibilidad).</li>
</ul>
<h2>Límites</h2>
<ul>
  <li>Los límites se reinician a medianoche, hora local.</li>
  <li>Tienes ${c.maxResets} desbloqueo gratis al ${per[c.period]}, que desbloquea el resto del día.</li>
  <li>El tiempo extra se compra desde la pantalla de bloqueo. En iPhone, toca «Más tiempo» y luego la notificación que aparece.</li>
</ul>
<h2>Compras</h2>
<ul>
  <li>¿Móvil nuevo? Usa «Restaurar compras» en Ajustes o en la pantalla de planes.</li>
  <li>Para cancelar, ve a tus suscripciones de App Store o Google Play. Borrar la app o tu cuenta no detiene los cobros.</li>
</ul>
<h2 id="delete">Eliminar tu cuenta</h2>
<p><strong>En la app:</strong> Ajustes → Eliminar cuenta. Es inmediato.</p>
<p><strong>Sin la app:</strong> escribe a <a href="${c.mailto('Delete my ToughLove account')}">${c.email}</a> desde la dirección con la que inicias sesión, con el asunto «Delete my ToughLove account». Lo confirmamos y la eliminamos en un plazo de 30\u00a0días.</p>
<p>Se elimina: tu cuenta y tu correo, tus respuestas del test, objetivos, límites, minutos diarios, los registros de compra que tenemos y, si compartías estadísticas, tu perfil de estadísticas. Lo que guardamos: nada. Apple, Google y RevenueCat conservan sus propios registros de compra, como exige la ley. Eliminar tu cuenta no cancela una suscripción: hazlo en los ajustes de App Store o Google Play.</p>`,
  },
  terms: {
    title: 'Condiciones de uso',
    description: 'Las condiciones para usar ToughLove.',
    body: (c: Ctx) => `
<h2>Quién puede usar ToughLove</h2>
<p>Debes tener ${c.age}\u00a0años o más. Al crear una cuenta, lo confirmas.</p>
<h2>Qué hace ToughLove, y qué no</h2>
<p>ToughLove usa las funciones de tiempo de pantalla de tu móvil para limitar las apps que elijas. Añade fricción; no puede hacer imposible abrir una app. Siempre puedes quitarle los permisos en los ajustes del móvil. ToughLove no es un servicio médico ni terapéutico.</p>
<h2>Suscripciones y prueba</h2>
<ul>
  <li>Los nuevos suscriptores tienen ${c.trialDays}\u00a0días de prueba gratis. Se cobra al terminar, salvo que canceles al menos 24\u00a0horas antes.</li>
  <li>Las suscripciones se renuevan automáticamente. Gestiónalas o cancélalas en los ajustes de tu cuenta de App Store o Google Play.</li>
  <li>Los precios se muestran en la app antes de comprar, en tu moneda local.</li>
  <li>Los reembolsos los gestionan Apple o Google según sus políticas.</li>
</ul>
<h2>Tiempo extra</h2>
<p>Las compras de tiempo extra son puntuales y se usan al momento. Desbloquean la app elegida durante los minutos indicados el día de la compra.</p>
<h2>Tu cuenta</h2>
<p>Puedes eliminar tu cuenta en cualquier momento desde la app. La <a href="${c.privacyHref}">política de privacidad</a> explica qué se elimina.</p>
<h2>Contacto</h2>
<p><a href="${c.mailto()}">${c.email}</a></p>`,
  },
  privacy: {
    title: 'Política de privacidad',
    description: 'Exactamente qué recoge ToughLove, por qué y quién lo trata.',
    body: (c: Ctx) => `
<p>ToughLove está hecho para recoger lo mínimo posible. Esta página enumera cada dato que guarda la app, por qué lo necesitamos y quién lo trata por nosotros. No vendemos datos, no mostramos anuncios ni usamos identificadores de publicidad.</p>
<h2>Responsable</h2>
<p>El responsable del tratamiento es el editor de ToughLove. Para cualquier cosa sobre tus datos, escribe a <a href="${c.mailto()}">${c.email}</a>.</p>
<h2>Qué recogemos, por qué y con qué base legal</h2>
<div class="table-scroll">
<table>
<thead><tr><th>Dato</th><th>Para qué</th><th>Base legal (RGPD)</th></tr></thead>
<tbody>
<tr><td>Correo electrónico</td><td>Para crear tu cuenta e iniciar sesión (enlace por correo, inicio de sesión con Apple o Google)</td><td>Contrato</td></tr>
<tr><td>Confirmación de edad (${c.age}+)</td><td>Para que la app sea solo para adultos. Guardamos solo «confirmado», nunca tu fecha de nacimiento</td><td>Obligación legal, contrato</td></tr>
<tr><td>Respuestas del test</td><td>Para adaptar la configuración. Lo que <em>escribes</em> en el test se queda en tu móvil y nunca nos llega</td><td>Contrato</td></tr>
<tr><td>Categorías de objetivos (hasta tres)</td><td>Para mostrar el tiempo que podrías recuperar. Un objetivo que escribes tú se queda en tu móvil</td><td>Contrato</td></tr>
<tr><td>Tus límites y desbloqueos usados</td><td>Para aplicar los límites que pones</td><td>Contrato</td></tr>
<tr><td>Minutos diarios por app elegida</td><td>Para tus resúmenes diarios, semanales y mensuales, guardados con tu cuenta para que el historial sobreviva a un móvil nuevo. Solo totales como «Instagram, 34\u00a0min, 30\u00a0nov.»</td><td>Contrato</td></tr>
<tr><td>Compras (producto, fecha, referencia de la transacción en la tienda)</td><td>Para activar tu plan y el tiempo extra, y para la contabilidad</td><td>Contrato, obligación legal</td></tr>
<tr><td>Eventos de estadísticas de uso (p.\u00a0ej. «límite puesto», «planes vistos», «bloqueo nocturno activado»), <strong>solo si activas «Compartir estadísticas anónimas»</strong></td><td>Para mejorar el inicio y los precios. Ligados a un ID de cuenta aleatorio, nunca a tu correo. Sin ubicación (GeoIP desactivado). Desactivado por defecto; puedes desactivarlo cuando quieras en Ajustes</td><td>Consentimiento</td></tr>
<tr><td>Un correo de seguimiento, solo si lo pides</td><td>Ver «Contacto más adelante» abajo</td><td>Consentimiento</td></tr>
<tr><td>Correo e idioma de la lista de espera (web), solo si te apuntas</td><td>Para enviar un solo correo cuando ToughLove esté disponible. Se guardan con la fecha de tu consentimiento y se borran en los 30 días siguientes a ese correo. Si te enviamos un enlace de confirmación y no confirmas en 7 días, tu inscripción se borra. Para evitar abusos del formulario, guardamos un hash de tu dirección IP durante 24 horas</td><td>Consentimiento</td></tr>
</tbody>
</table>
</div>
<h2>Lo que nunca recogemos</h2>
<ul>
  <li>Lo que ves, publicas, lees o escribes en cualquier app</li>
  <li>Historial de navegación, mensajes, contactos, fotos o ubicación precisa</li>
  <li>Identificadores de publicidad (IDFA / ID de publicidad de Android). La app no tiene SDK publicitarios</li>
</ul>
<p>En iPhone, el marco de Tiempo de uso de Apple da a ToughLove tokens opacos para las apps que eliges. Esos tokens nunca salen de tu dispositivo.</p>
<h2>Quién trata datos por nosotros</h2>
<ul>
  <li><strong>Supabase</strong>: cuenta, base de datos y autenticación, alojados en la UE</li>
  <li><strong>Resend</strong>: envía los correos de confirmación y de lanzamiento de la lista de espera. Puede tratar datos en Estados Unidos, con el Marco de Privacidad de Datos UE-EE.\u00a0UU. o cláusulas contractuales tipo</li>
  <li><strong>PostHog</strong>: estadísticas de uso (solo con tu consentimiento), nube de la UE</li>
  <li><strong>RevenueCat</strong>, <strong>Apple</strong> y <strong>Google</strong>: compras y suscripciones</li>
  <li><strong>Apple</strong> / <strong>Google</strong>: inicio de sesión opcional</li>
</ul>
<p>RevenueCat, Apple y Google pueden tratar datos en Estados Unidos. Esas transferencias se basan en el Marco de Privacidad de Datos UE-EE.\u00a0UU. o en las cláusulas contractuales tipo de la Comisión Europea.</p>
<p>Las notificaciones (el aviso unos minutos antes del límite, el recordatorio dos días antes de que acabe una prueba gratis y los resúmenes opcionales de la mañana y de la semana) se programan en tu móvil. Su contenido no pasa por nuestros servidores.</p>
<h2>Contacto más adelante</h2>
<p>Si el test indica que ToughLove todavía no es para ti, podemos ofrecerte volver a contactarte en unas semanas. Solo te escribimos si marcas esa casilla, y puedes retirar tu consentimiento cuando quieras.</p>
<h2>Tus derechos</h2>
<p>Puedes eliminar tu cuenta en cualquier momento desde la app (Ajustes → Eliminar cuenta), o sin la app siguiendo los pasos de la <a href="${c.supportDeleteHref}">página de ayuda</a>. Se eliminan tu cuenta, todo lo anterior, los datos de ese móvil y, si compartías estadísticas, tu perfil de estadísticas. Eliminar tu cuenta no cancela una suscripción de la tienda; hazlo en los ajustes de App Store o Google Play.</p>
<p>Según el RGPD también puedes pedir una copia de tus datos, corregirlos, oponerte a su uso o limitarlo, y retirar tu consentimiento cuando quieras (para las estadísticas: Ajustes → Compartir estadísticas anónimas). Escribe a <a href="${c.mailto()}">${c.email}</a>. También tienes derecho a reclamar ante una autoridad de protección de datos: en Irlanda, la Data Protection Commission (dataprotection.ie), o la autoridad de tu país de la UE (en España, la AEPD).</p>
<h2>Conservación</h2>
<p>Guardamos tus datos mientras exista tu cuenta y los eliminamos cuando la eliminas. Los registros de compra que la ley exige para la contabilidad los conservan Apple, Google y RevenueCat según sus propias políticas.</p>
<h2>Edad</h2>
<p>ToughLove es solo para personas de ${c.age}\u00a0años o más. Si tienes menos de ${c.age}, no creamos una cuenta.</p>
<h2>Esta web</h2>
<p>Esta web no usa cookies, no carga scripts ni fuentes de terceros y no tiene estadísticas. Recuerda el idioma que eliges en el almacenamiento local de tu navegador, que nunca sale de tu dispositivo. El plan de la página de inicio se calcula en tu navegador: tus respuestas nunca se envían. Si te apuntas a la lista de espera, solo se guardan tu correo, su idioma y la fecha de tu consentimiento (en Supabase, en la UE). Para salir de la lista, escribe a <a href="${c.mailto()}">${c.email}</a>.</p>`,
  },
  notFound: {
    title: 'No encontrada',
    description: 'Esta página no existe.',
    h1: 'Aquí no hay nada que deslizar',
    lede: 'Esta página no existe. Quizá sea mejor así.',
    back: 'Volver al inicio',
  },
  callback: {
    title: 'Iniciando sesión',
    description: 'Volviendo a la app ToughLove.',
    opening: 'Abriendo ToughLove…',
    hint: 'Si no pasa nada, toca el botón de abajo. Abre este enlace en el móvil donde lo pediste.',
    open: 'Abrir ToughLove',
    nothingTitle: 'Nada que abrir',
    nothingBody: 'Esta página completa el inicio de sesión desde un enlace del correo. Pide un enlace nuevo en la app.',
    testAppTitle: 'Abre este enlace en la app de prueba',
    testAppBody: 'Este enlace de inicio de sesión es para Expo Go y esta web no está configurada para reenviar enlaces de la app de prueba. Vuelve a iniciar sesión cuando se active, o usa la app instalada.',
  },
  // "y" becomes "e" before an "i" sound ("Facebook e Instagram"), not before a diphthong ("y hielo").
  listAnd: (items: string[]) => {
    if (items.length < 2) return items[0] ?? '';
    const last = items[items.length - 1]!;
    const and = /^h?[iíIÍ](?![aeouáéóú])/.test(last) ? 'e' : 'y';
    return `${items.slice(0, -1).join(', ')} ${and} ${last}`;
  },
};
