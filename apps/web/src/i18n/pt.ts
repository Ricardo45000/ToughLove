import type { Ctx, Strings } from './en';

// European Portuguese, third person ("o seu telemóvel"), as in the app.
const per = { day: 'dia', week: 'semana', month: 'mês' } as const;
const this_ = { day: 'hoje', week: 'esta semana', month: 'este mês' } as const;
const and = (items: string[]) => (items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`);
// Portuguese names apps with an article: "o Instagram e o TikTok".
const os = (names: string[]) => and(names.map((n) => `o ${n}`));
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const pt: Strings = {
  meta: {
    homeTitle: 'ToughLove · Limites firmes para o Instagram e o TikTok',
    homeDescription: (c: Ctx) => `O ToughLove bloqueia ${os(c.appNames)} quando chega ao limite diário. Mais tempo custa um pouco, de propósito.`,
    suffix: 'ToughLove',
  },
  nav: { skip: 'Saltar para o conteúdo', home: 'Início do ToughLove', main: 'Principal', how: 'Como funciona', pricing: 'Preços', privacy: 'Privacidade' },
  lang: { label: 'Idioma', current: 'Português' },
  footer: {
    adults: (c: Ctx) => `O ToughLove é para adultos (${c.age}+). Sem anúncios nem rastreio publicitário.`,
    legal: 'Informação legal',
    privacy: 'Privacidade',
    terms: 'Termos',
    support: 'Ajuda',
  },
  units: { min: 'min', perMonth: '/ mês', once: 'uma vez' },
  plans: {
    days90: '3 meses',
    annual: '1 ano',
    lifetime: 'Lifetime',
    billedEvery3: (price: string) => `${price} a cada 3\u00a0meses`,
    billedYear: (price: string) => `${price} por ano`,
    payOnce: 'Paga uma vez e fica para sempre',
    trial: (days: number) => `${days}\u00a0dias de teste grátis`,
    noSub: 'Sem subscrição',
    best: 'Melhor preço',
  },
  goals: { sleep: 'Sono', fitness: 'Exercício', family: 'Família', hobbies: 'Passatempos', reading: 'Leitura' },
  alternatives: [
    { title: 'Tons de cinzento', body: 'Ponha o ecrã a cinzento nas definições de acessibilidade. Os feeds perdem muito da atração.' },
    { title: 'Temporizadores do sistema', body: 'O Tempo de ecrã (iPhone) ou o Bem-estar digital (Android) podem definir limites diários suaves.' },
    { title: 'Mude as apps de sítio', body: 'Ponha-as numa pasta fora do ecrã principal para criar um momento de atrito.' },
  ],
  resetPer: (c: Ctx) => `${c.maxResets} desbloqueio grátis por ${per[c.period]}`,
  home: {
    eyebrow: 'Tempo de ecrã, sem escapatórias',
    h1: 'Menos scroll.<br />Limites mais firmes.',
    lede: (c: Ctx) => `O ToughLove bloqueia ${os(c.appNames)} quando chega ao limite diário. Quer mais tempo? Custa um pouco. É essa pausa que conta.`,
    notify: 'Avisem-me no lançamento',
    notifySubject: 'Avisem-me quando o ToughLove for lançado',
    seeApp: 'Ver a app',
    note: (c: Ctx) => `Em breve no iPhone e Android · ${c.trialDays}\u00a0dias de teste grátis · ${c.age}+`,
    tryIt: 'Experimente: toque no botão do ecrã de bloqueio.',
    appEyebrow: 'A app',
    appTitle: 'Calma por natureza',
    appLede: 'Sem sequências, sem medalhas, sem alertas vermelhos. Configure uma vez e siga com o seu dia.',
    carousel: 'Ecrãs da app, deslize para o lado',
    captions: {
      limit: 'Um limite diário partilhado, em passos de 5\u00a0minutos.',
      today: 'O seu dia num relance, e o tempo que recuperou.',
      shield: 'No limite, a app fica bloqueada. Não dá para fechar.',
      fit: 'Um teste rápido, porque não é para toda a gente.',
      goals: 'Até três objetivos para o tempo que recupera.',
      paywall: 'Planos simples. Aplicam-se os preços da loja.',
    },
    howEyebrow: 'Como funciona',
    howTitle: 'Três passos. Depois, em piloto automático.',
    step1: 'Escolha as apps',
    step1Body: (c: Ctx) => `Escolha ${os(c.appNames)}. O ToughLove só mede essas, com as ferramentas de Tempo de ecrã do seu telemóvel.`,
    step2: 'Defina um limite',
    step2Body: 'Com um seletor simples, sem escrever. Um limite partilhado ou um por app: decide você.',
    step3: 'Chegue lá, e pare',
    step3Body: (c: Ctx, reset: string) => `A app fica bloqueada até à meia-noite. Tempo extra custa a partir de ${c.extraFrom}. Tem ${reset} para emergências a sério.`,
    fitEyebrow: 'Um teste honesto',
    fitTitle: 'O ToughLove não é para toda a gente',
    fitLede: 'Se um bloqueio rigoroso lhe parece demasiado agora, não faz mal. Antes de pagar o que quer que seja, um teste rápido sugere opções gratuitas e mais suaves:',
    pricingEyebrow: 'Preços',
    pricingTitle: (c: Ctx) => `Comece com ${c.trialDays}\u00a0dias grátis`,
    pricingLede: 'Sem cobranças até o teste acabar. Cancele quando quiser nas definições da App Store ou do Google Play.',
    extra: (items: string) => `Tempo extra depois do limite: ${items}. Preços de lançamento; a sua loja mostra o preço local final.`,
    extraItem: (minutes: number, price: string) => `+${minutes}\u00a0min por ${price}`,
    privacyEyebrow: 'Privacidade',
    privacyTitle: 'Contamos minutos. Só isso.',
    privacyLede: 'O ToughLove nunca vê o que vê ou publica. Sem anúncios nem rastreio publicitário, e os seus dados ficam na UE.',
    privacyLink: 'Ler exatamente o que recolhemos',
    facts: [
      'Minutos diários das apps que escolheu',
      'O seu e-mail, para a sua conta',
      'Os seus limites e objetivos',
      'Nunca: conteúdos, mensagens, localização, contactos',
      'Nunca: SDK de publicidade nem identificadores publicitários',
    ],
    faqTitle: 'Perguntas',
    faqs: (c: Ctx) => [
      {
        q: 'Não posso simplesmente desligar?',
        a: 'No iPhone teria de retirar o acesso ao Tempo de ecrã nas Definições; no Android, desligar o serviço de acessibilidade. É atrito propositado, não uma jaula. O ToughLove funciona porque contorná-lo dá mais trabalho do que pousar o telemóvel.',
      },
      {
        q: 'Porquê pagar por tempo extra?',
        a: `Porque um botão gratuito de «ignorar limite» é exatamente o que fez falhar as ferramentas do sistema. Um pequeno valor (a partir de ${c.extraFrom}) chega para se perguntar se esses minutos valem a pena.`,
      },
      {
        q: 'Com que apps funciona?',
        a: `${cap(os(c.appNames))} no lançamento${c.optionalNames.length ? `, com ${os(c.optionalNames)} mais tarde como opção` : ''}. Escolhe quais quer limitar.`,
      },
      {
        q: 'O que veem do meu telemóvel?',
        a: 'Só o total de minutos diários das apps que escolheu. Nunca o que vê, publica ou lê, nem localização ou contactos. Sem anúncios nem rastreio publicitário.',
      },
      {
        q: 'Para quem é?',
        a: `Para adultos (${c.age}+) que já experimentaram ferramentas mais suaves e querem algo mais firme. Se ainda não é o seu caso, o teste indica-lhe opções gratuitas.`,
      },
    ],
    closingTitle: 'Recupere as suas noites',
    closingLede: 'Enviamos um único e-mail quando o ToughLove for lançado. Mais nada.',
    writeUs: (c: Ctx) => `Ou escreva-nos para ${c.email}`,
    resetTitle: 'Usar o desbloqueio grátis?',
    resetBody: (c: Ctx, reset: string) => `Tem ${reset}. Desbloqueia o ${c.firstApp} durante o resto do dia.`,
    useReset: 'Usar desbloqueio',
    keepLocked: 'Manter bloqueada',
    added: 'Adicionado',
    moreMinutes: (m: string) => `Mais ${m}\u00a0minutos`,
    moreBody: 'Aproveite-os bem. O bloqueio volta quando acabarem.',
    unlockedTitle: 'Desbloqueada por hoje',
    unlockedBody: 'Desbloqueio usado. O próximo fica disponível no mês que vem.',
  },
  plan: {
    eyebrow: 'Antes do lançamento',
    title: 'Experimente já o seu plano',
    lede: 'Três perguntas rápidas, cerca de um minuto. As suas respostas ficam neste navegador.',
    opens: (date: string) => `Disponível a ${date}`,
    opensIn: 'Disponível {when}',
    platforms: 'iPhone e Android',
    hourUnit: 'h',
    step: 'Passo {n} de 4',
    q1: 'Que apps lhe roubam tempo?',
    q1Hint: 'Escolha as que quiser.',
    q2: 'Quanto tempo por dia, no total?',
    q2Hint: 'Uma estimativa chega. O Tempo de ecrã (iPhone) ou o Bem-estar digital (Android) mostra-o.',
    q2Aria: 'Minutos por dia',
    q3: 'Para que é esse tempo?',
    q3Hint: 'Até três. O ecrã de bloqueio vai lembrá-lo.',
    next: 'Seguinte',
    back: 'Voltar',
    seePlan: 'Ver o meu plano',
    again: 'Alterar respostas',
    resultTitle: 'O seu plano',
    backEachWeek: 'que recupera por semana',
    forGoals: 'para {goals}',
    limitOn: 'Limite de {limit} por dia em {apps}',
    limitLabel: 'Limite diário',
    kept: 'Dentro do seu limite',
    timeBack: 'Tempo recuperado',
    weekAria: 'A sua semana: cerca de {before} por dia agora, {limit} com o ToughLove',
    joinTitle: 'Receba um só e-mail no lançamento',
    emailLabel: 'E-mail',
    emailPlaceholder: 'voce@exemplo.pt',
    consent: 'Quero receber um e-mail do ToughLove quando a app estiver disponível. Posso cancelar a qualquer momento.',
    privacy: 'Guardamos apenas o seu e-mail, o idioma e quando deu o seu consentimento, e apagamo-los até 30 dias depois do e-mail de lançamento.',
    privacyLink: 'Política de privacidade',
    join: 'Inscrever-me',
    joining: 'A inscrever…',
    badEmail: 'Esse e-mail não parece estar certo.',
    needConsent: 'Marque a caixa para lhe podermos escrever uma vez.',
    failed: 'Não foi possível concluir. Verifique a ligação e tente outra vez.',
    doneTitle: 'Veja o seu e-mail',
    doneBody: 'Enviámos-lhe uma ligação para confirmar. Até lhe tocar, não está na lista. Não chegou? Veja no spam ou escreva-nos.',
    listedTitle: 'Está na lista',
    listedBody: 'Vamos escrever-lhe uma vez, quando o ToughLove estiver disponível. Para sair da lista, escreva-nos.',
    noScript: 'Esta parte precisa de JavaScript. Para saber quando o ToughLove sai, escreva-nos:',
  },
  waitlist: {
    title: 'Lista de espera',
    description: 'Confirme ou retire o seu lugar na lista de espera do ToughLove.',
    confirmTitle: 'Confirme o seu lugar',
    confirmBody: 'Um só e-mail quando o ToughLove estiver disponível, a {date}. Mais nada.',
    confirm: 'Confirmar',
    confirming: 'A confirmar…',
    confirmedTitle: 'Está na lista',
    confirmedBody: 'Vamos escrever-lhe uma vez, a {date}. Para sair da lista, use a ligação do e-mail.',
    expiredTitle: 'Esta ligação expirou',
    expiredBody: 'Inscreva-se de novo no fim da página inicial e enviamos-lhe outra.',
    removeTitle: 'Retirar o seu e-mail?',
    removeBody: 'O seu endereço será apagado da lista de espera. Não lhe vamos escrever.',
    remove: 'Retirar-me',
    removing: 'A retirar…',
    removedTitle: 'Feito',
    removedBody: 'O seu e-mail já não está na lista.',
    removeGoneTitle: 'Nada para retirar',
    removeGoneBody: 'Este endereço já não está na lista.',
    failed: 'Não foi possível concluir. Verifique a ligação e tente outra vez.',
    missingTitle: 'Nada para confirmar',
    missingBody: 'Abra esta página a partir da ligação no seu e-mail.',
    home: 'Voltar ao início',
  },
  screens: {
    fitProgress: 'Pergunta 3 de 6',
    fitStep: 'Teste · 3 de 6',
    fitQuestion: 'Pagar por tempo extra fá-lo-ia parar para pensar?',
    fitHelper: 'O ToughLove cobra um pequeno valor para desbloquear mais tempo depois de chegar ao limite.',
    yes: 'Sim',
    no: 'Não',
    continue: 'Continuar',
    goalsTitle: 'O que vai fazer com ele?',
    goalsPick: 'Escolha até três.',
    goalsAbout: 'Com o novo limite, são cerca de',
    goalsWeek: '5\u00a0h por semana',
    goalsFor: 'para dormir, a família e a leitura.',
    limitTitle: 'Limite diário',
    limitShared: (c: Ctx) => `Um limite partilhado para ${os(c.appNames)}.`,
    limitStepper: (c: Ctx) => `Seletor em ${c.limitMinutes}\u00a0minutos`,
    limitSteps: (c: Ctx) => `Em passos de ${c.stepMinutes}\u00a0minutos. Sem escrever.`,
    limitBoth: 'As duas apps juntas',
    limitPerApp: 'Um limite por app',
    limitSave: 'Guardar limite',
    paywallTitle: (c: Ctx) => `Comece com ${c.trialDays}\u00a0dias grátis`,
    paywallCancel: 'Cancele quando quiser nas definições da loja.',
    startTrial: 'Começar o teste grátis',
    restore: 'Restaurar compras',
    resting: (app: string) => `O ${app} está a descansar`,
    used: 'Já usou os 30\u00a0minutos de hoje. Volta a abrir à meia-noite.',
    useReset: (c: Ctx) => `Desbloqueio grátis (resta ${c.maxResets} ${this_[c.period]})`,
    today: 'Hoje',
    dailyLimit: 'Limite diário',
    of30: 'de 30\u00a0min',
    usedAria: '22 de 30 minutos usados',
    reclaimed: 'Tempo recuperado esta semana',
    reclaimedValue: '3\u00a0h 40\u00a0min',
    reclaimedAria: 'Tempo recuperado face a uma semana normal',
    reclaimedNote: 'face à sua semana normal · dá para duas noites de leitura',
  },
  legal: {
    updated: (date: string) => `Última atualização: ${date}`,
    translationNote: 'Isto é uma tradução. Em caso de diferença, prevalece a versão em inglês.',
  },
  support: {
    title: 'Ajuda',
    description: 'Ajuda com o ToughLove: permissões, limites, compras e a sua conta.',
    body: (c: Ctx) => `
<p>Escreva para <a href="${c.mailto()}">${c.email}</a>. Uma pessoa lê cada mensagem.</p>
<h2>Configurar as permissões</h2>
<ul>
  <li><strong>iPhone:</strong> o ToughLove pede acesso ao Tempo de ecrã durante a configuração. Se recusou, vá a Definições → Tempo de ecrã → Apps com acesso ao Tempo de ecrã e ative o ToughLove.</li>
  <li><strong>Android:</strong> ative o acesso aos dados de utilização (Definições → Aplicações → Acesso especial de aplicações → Acesso a dados de utilização) e o serviço de acessibilidade do ToughLove (Definições → Acessibilidade).</li>
</ul>
<h2>Limites</h2>
<ul>
  <li>Os limites recomeçam à meia-noite, hora local.</li>
  <li>Tem ${c.maxResets} desbloqueio grátis por ${per[c.period]}, válido para o resto do dia.</li>
  <li>O tempo extra compra-se no ecrã de bloqueio. No iPhone, toque em «Mais tempo» e depois na notificação que aparece.</li>
</ul>
<h2>Compras</h2>
<ul>
  <li>Telemóvel novo? Use «Restaurar compras» nas Definições ou no ecrã dos planos.</li>
  <li>Para cancelar, vá às suas subscrições da App Store ou do Google Play. Apagar a app ou a conta não para as cobranças.</li>
</ul>
<h2 id="delete">Eliminar a sua conta</h2>
<p><strong>Na app:</strong> Definições → Eliminar conta. É imediato.</p>
<p><strong>Sem a app:</strong> escreva para <a href="${c.mailto('Delete my ToughLove account')}">${c.email}</a> a partir do endereço com que inicia sessão, com o assunto «Delete my ToughLove account». Confirmamos e eliminamos no prazo de 30\u00a0dias.</p>
<p>É eliminado: a sua conta e o seu e-mail, as respostas do teste, objetivos, limites, minutos diários, os registos de compra que temos e, se partilhava estatísticas, o seu perfil de estatísticas. Fica connosco: nada. A Apple, a Google e a RevenueCat guardam os seus próprios registos de compra, como a lei exige. Eliminar a conta não cancela uma subscrição: faça-o nas definições da App Store ou do Google Play.</p>`,
  },
  terms: {
    title: 'Termos de utilização',
    description: 'Os termos para utilizar o ToughLove.',
    body: (c: Ctx) => `
<h2>Quem pode usar o ToughLove</h2>
<p>Tem de ter ${c.age}\u00a0anos ou mais. Ao criar uma conta, confirma que tem.</p>
<h2>O que o ToughLove faz, e o que não faz</h2>
<p>O ToughLove usa as funções de tempo de ecrã do seu telemóvel para limitar as apps que escolher. Acrescenta atrito; não consegue tornar impossível abrir uma app. Pode sempre retirar as permissões nas definições do telemóvel. O ToughLove não é um serviço médico nem terapêutico.</p>
<h2>Subscrições e teste</h2>
<ul>
  <li>Os novos subscritores têm ${c.trialDays}\u00a0dias de teste grátis. A cobrança é feita no fim, a menos que cancele pelo menos 24\u00a0horas antes.</li>
  <li>As subscrições renovam-se automaticamente. Faça a gestão ou o cancelamento nas definições da sua conta da App Store ou do Google Play.</li>
  <li>Os preços aparecem na app antes da compra, na sua moeda local.</li>
  <li>Os reembolsos são tratados pela Apple ou pela Google, segundo as políticas delas.</li>
</ul>
<h2>Tempo extra</h2>
<p>As compras de tempo extra são pontuais e usadas de imediato. Desbloqueiam a app escolhida durante os minutos indicados, no dia da compra.</p>
<h2>A sua conta</h2>
<p>Pode eliminar a sua conta a qualquer momento na app. A <a href="${c.privacyHref}">política de privacidade</a> explica o que é eliminado.</p>
<h2>Contacto</h2>
<p><a href="${c.mailto()}">${c.email}</a></p>`,
  },
  privacy: {
    title: 'Política de privacidade',
    description: 'Exatamente o que o ToughLove recolhe, porquê, e quem o trata.',
    body: (c: Ctx) => `
<p>O ToughLove foi feito para recolher o mínimo possível. Esta página lista cada dado que a app guarda, porque precisamos dele e quem o trata por nós. Não vendemos dados, não mostramos anúncios nem usamos identificadores publicitários.</p>
<h2>Responsável</h2>
<p>O responsável pelo tratamento é o editor do ToughLove. Para qualquer questão sobre os seus dados, escreva para <a href="${c.mailto()}">${c.email}</a>.</p>
<h2>O que recolhemos, porquê e com que fundamento legal</h2>
<div class="table-scroll">
<table>
<thead><tr><th>Dado</th><th>Para quê</th><th>Fundamento legal (RGPD)</th></tr></thead>
<tbody>
<tr><td>Endereço de e-mail</td><td>Para criar a sua conta e iniciar sessão (link por e-mail, início de sessão com Apple ou Google)</td><td>Contrato</td></tr>
<tr><td>Confirmação de idade (${c.age}+)</td><td>Para que a app seja só para adultos. Guardamos apenas «confirmado», nunca a sua data de nascimento</td><td>Obrigação legal, contrato</td></tr>
<tr><td>Respostas do teste</td><td>Para adaptar a configuração. O que <em>escreve</em> no teste fica no seu telemóvel e nunca nos é enviado</td><td>Contrato</td></tr>
<tr><td>Categorias de objetivos (até três)</td><td>Para mostrar o tempo que pode recuperar. Um objetivo escrito por si fica no seu telemóvel</td><td>Contrato</td></tr>
<tr><td>Os seus limites e desbloqueios usados</td><td>Para aplicar os limites que define</td><td>Contrato</td></tr>
<tr><td>Minutos diários por app escolhida</td><td>Para os seus resumos diários, semanais e mensais, guardados com a sua conta para que o histórico sobreviva a um telemóvel novo. Só totais como «Instagram, 34\u00a0min, 30\u00a0nov.»</td><td>Contrato</td></tr>
<tr><td>Compras (produto, data, referência da transação na loja)</td><td>Para ativar o seu plano e o tempo extra, e para a contabilidade</td><td>Contrato, obrigação legal</td></tr>
<tr><td>Eventos de estatísticas de utilização (p.\u00a0ex. «limite definido», «planos vistos», «bloqueio noturno ligado»), <strong>só se ativar «Partilhar estatísticas anónimas»</strong></td><td>Para melhorar o início e os preços. Ligados a um ID de conta aleatório, nunca ao seu e-mail. Sem localização (GeoIP desativado). Desligado por predefinição; pode desligá-lo a qualquer momento nas Definições</td><td>Consentimento</td></tr>
<tr><td>Um e-mail de acompanhamento, só se o pedir</td><td>Ver «Contacto mais tarde» abaixo</td><td>Consentimento</td></tr>
<tr><td>E-mail e idioma da lista de espera (site), só se se inscrever</td><td>Para enviar um só e-mail quando o ToughLove estiver disponível. Guardados com a data do seu consentimento e apagados até 30 dias depois desse e-mail. Se lhe enviarmos uma ligação de confirmação e não confirmar em 7 dias, a sua inscrição é apagada. Para evitar abusos do formulário, guardamos um hash do seu endereço IP durante 24 horas</td><td>Consentimento</td></tr>
</tbody>
</table>
</div>
<h2>O que nunca recolhemos</h2>
<ul>
  <li>O que vê, publica, lê ou escreve em qualquer app</li>
  <li>Histórico de navegação, mensagens, contactos, fotos ou localização precisa</li>
  <li>Identificadores publicitários (IDFA / ID de publicidade do Android). A app não tem SDK de publicidade</li>
</ul>
<p>No iPhone, a estrutura de Tempo de ecrã da Apple dá ao ToughLove tokens opacos para as apps que escolhe. Esses tokens nunca saem do seu dispositivo.</p>
<h2>Quem trata dados por nós</h2>
<ul>
  <li><strong>Supabase</strong>: conta, base de dados e autenticação, alojados na UE</li>
  <li><strong>Resend</strong>: envia os e-mails de confirmação e de lançamento da lista de espera. Pode tratar dados nos Estados Unidos, ao abrigo do Quadro de Privacidade de Dados UE-EUA ou de cláusulas contratuais-tipo</li>
  <li><strong>PostHog</strong>: estatísticas de utilização (só com o seu consentimento), nuvem da UE</li>
  <li><strong>RevenueCat</strong>, <strong>Apple</strong> e <strong>Google</strong>: compras e subscrições</li>
  <li><strong>Apple</strong> / <strong>Google</strong>: início de sessão opcional</li>
</ul>
<p>A RevenueCat, a Apple e a Google podem tratar dados nos Estados Unidos. Essas transferências baseiam-se no Quadro de Privacidade de Dados UE-EUA ou nas cláusulas contratuais-tipo da Comissão Europeia.</p>
<p>As notificações (o aviso uns minutos antes do limite, o lembrete dois dias antes do fim de um teste grátis e os resumos opcionais da manhã e da semana) são agendadas no seu telemóvel. O conteúdo delas não passa pelos nossos servidores.</p>
<h2>Contacto mais tarde</h2>
<p>Se o teste indicar que o ToughLove ainda não é para si, podemos propor voltar a entrar em contacto consigo dentro de algumas semanas. Só lhe escrevemos se marcar essa opção, e pode retirar o consentimento a qualquer momento.</p>
<h2>Os seus direitos</h2>
<p>Pode eliminar a sua conta a qualquer momento na app (Definições → Eliminar conta), ou sem a app seguindo os passos da <a href="${c.supportDeleteHref}">página de ajuda</a>. A eliminação apaga a sua conta, tudo o que está acima, os dados desse telemóvel e, se partilhava estatísticas, o seu perfil de estatísticas. Eliminar a conta não cancela uma subscrição da loja; faça-o nas definições da App Store ou do Google Play.</p>
<p>Ao abrigo do RGPD pode também pedir uma cópia dos seus dados, pedir a retificação, opor-se ao tratamento ou limitá-lo, e retirar o consentimento a qualquer momento (para as estatísticas: Definições → Partilhar estatísticas anónimas). Escreva para <a href="${c.mailto()}">${c.email}</a>. Tem também o direito de apresentar queixa a uma autoridade de proteção de dados: na Irlanda, a Data Protection Commission (dataprotection.ie), ou a autoridade do seu país da UE (em Portugal, a CNPD).</p>
<h2>Conservação</h2>
<p>Guardamos os seus dados enquanto a conta existir e eliminamo-los quando elimina a conta. Os registos de compra que a lei exige para a contabilidade são guardados pela Apple, pela Google e pela RevenueCat segundo as políticas delas.</p>
<h2>Idade</h2>
<p>O ToughLove é só para pessoas com ${c.age}\u00a0anos ou mais. Se tem menos de ${c.age}, não criamos conta.</p>
<h2>Este site</h2>
<p>Este site não usa cookies, não carrega scripts nem tipos de letra de terceiros e não tem estatísticas. Lembra o idioma que escolhe no armazenamento local do seu navegador, que nunca sai do seu dispositivo. O plano da página inicial é calculado no seu navegador: as suas respostas nunca são enviadas. Se se inscrever na lista de espera, só guardamos o seu e-mail, o idioma e a data do seu consentimento (na Supabase, na UE). Para sair da lista, escreva para <a href="${c.mailto()}">${c.email}</a>.</p>`,
  },
  notFound: {
    title: 'Página não encontrada',
    description: 'Esta página não existe.',
    h1: 'Nada para fazer scroll aqui',
    lede: 'Esta página não existe. Talvez seja melhor assim.',
    back: 'Voltar ao início',
  },
  callback: {
    title: 'A iniciar sessão',
    description: 'A voltar à app ToughLove.',
    opening: 'A abrir o ToughLove…',
    hint: 'Se nada acontecer, toque no botão abaixo. Abra este link no telemóvel onde o pediu.',
    open: 'Abrir o ToughLove',
    nothingTitle: 'Nada para abrir',
    nothingBody: 'Esta página conclui o início de sessão a partir de um link por e-mail. Peça um novo link na app.',
    testAppTitle: 'Abra este link na app de teste',
    testAppBody: 'Este link de início de sessão é para o Expo Go e este site não está configurado para reencaminhar links da app de teste. Inicie sessão de novo quando isso estiver ativo, ou use a app instalada.',
  },
  listAnd: and,
};
