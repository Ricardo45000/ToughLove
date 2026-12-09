// Pre-launch plan + waitlist (components/Plan.astro). Everything the visitor
// answers stays in this page; only the waitlist email is sent, and only after
// they tick the consent box.

type Copy = Record<string, string>;
type Data = {
  lang: string;
  copy: Copy;
  units: { h: string; min: string };
  limit: number;
  step: number;
  launch: { date: string; storeDateSet: boolean };
  supabase: { url: string; key: string } | null;
};

const root = document.querySelector<HTMLElement>('[data-plan]');
if (root) init(root, JSON.parse(root.dataset.plan ?? '{}') as Data);

function init(root: HTMLElement, d: Data) {
  const c = d.copy;
  const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? '');
  const list = (items: string[]) => new Intl.ListFormat(d.lang, { type: 'conjunction' }).format(items);
  const nb = ' ';
  const dur = (m: number, html = false) => {
    const h = Math.floor(m / 60);
    const r = Math.round(m % 60);
    const part = (n: number, u: string) => (html ? `${n}<small>${u}</small>` : `${n}${nb}${u}`);
    if (!h) return part(r, d.units.min);
    return r ? `${part(h, d.units.h)}${html ? '' : ' '}${part(r, d.units.min)}` : part(h, d.units.h);
  };

  launchLine(root, d);

  // ---- the plan ------------------------------------------------------------
  const quiz = root.querySelector<HTMLElement>('[data-quiz]')!;
  quiz.hidden = false;
  const steps = [...quiz.querySelectorAll<HTMLElement>('[data-step]')];
  const bars = [...quiz.querySelectorAll('.quiz__bar i')];
  const label = quiz.querySelector('[data-step-label]')!;
  const back = quiz.querySelector<HTMLButtonElement>('[data-back]')!;
  const next = quiz.querySelector<HTMLButtonElement>('[data-next]')!;
  const minutes = quiz.querySelector<HTMLInputElement>('[data-minutes]')!;
  const minutesOut = quiz.querySelector('[data-minutes-out]')!;
  const limit = quiz.querySelector<HTMLInputElement>('[data-limit]')!;
  let step = 1;

  const pressed = (attr: string) =>
    [...quiz.querySelectorAll<HTMLElement>(`[${attr}][aria-pressed="true"]`)].map((b) => b.getAttribute(attr)!);

  quiz.addEventListener('click', (e) => {
    const opt = (e.target as HTMLElement).closest<HTMLButtonElement>('.opt');
    if (!opt) return;
    const on = opt.getAttribute('aria-pressed') === 'true';
    if (!on && opt.hasAttribute('data-goal') && pressed('data-goal').length >= 3) return;
    opt.setAttribute('aria-pressed', on ? 'false' : 'true');
    show();
  });
  minutes.addEventListener('input', () => {
    minutesOut.textContent = dur(+minutes.value);
  });
  limit.addEventListener('input', result);
  next.addEventListener('click', () => {
    if (step === 3) {
      // Suggest half of today's use, within 15–45 min, in the app's steps.
      const per = +minutes.value;
      limit.max = String(Math.max(30, per));
      limit.value = String(Math.min(d.limit, Math.max(15, Math.round(per / 2 / d.step) * d.step)));
    }
    step = step === 4 ? 1 : step + 1;
    show(true);
  });
  back.addEventListener('click', () => {
    step = Math.max(1, step - 1);
    show(true);
  });

  function show(moved = false) {
    steps.forEach((s) => (s.hidden = s.dataset.step !== String(step)));
    bars.forEach((b, i) => b.classList.toggle('on', i < step));
    label.textContent = fill(c.step, { n: String(step) });
    back.hidden = step === 1 || step === 4;
    next.textContent = step === 3 ? c.seePlan : step === 4 ? c.again : c.next;
    next.disabled = (step === 1 && !pressed('data-app').length) || (step === 3 && !pressed('data-goal').length);
    if (step === 2) minutesOut.textContent = dur(+minutes.value);
    if (step === 4) result();
    if (moved) steps[step - 1]?.querySelector('h3')?.focus({ preventScroll: true });
  }

  function result() {
    const per = +minutes.value;
    const lim = Math.min(+limit.value, per);
    const apps = pressed('data-app');
    const goals = pressed('data-goal').map((g) => (d.lang === 'de' ? g : g.toLocaleLowerCase(d.lang)));
    quiz.querySelector<HTMLElement>('[data-saved]')!.innerHTML = dur((per - lim) * 7, true);
    quiz.querySelector('[data-goals]')!.textContent = fill(c.forGoals, { goals: list(goals) });
    quiz.querySelector('[data-limit-text]')!.textContent = fill(c.limitOn, { limit: dur(lim), apps: list(apps) });
    const week = quiz.querySelector<HTMLElement>('[data-week]')!;
    week.setAttribute('aria-label', fill(c.weekAria, { before: dur(per), limit: dur(lim) }));
    // A typical week: lighter midweek, heavier at the weekend.
    const shape = [1, 0.9, 1.05, 0.95, 1.15, 1.35, 1.25];
    const top = Math.max(...shape) * per;
    const day = new Intl.DateTimeFormat(d.lang, { weekday: 'narrow', timeZone: 'UTC' });
    week.innerHTML = shape
      .map((k, i) => {
        const use = per * k;
        const kept = Math.min(use, lim);
        const name = day.format(new Date(Date.UTC(2024, 0, 1 + i))); // 1 Jan 2024 was a Monday
        return `<div class="day"><div class="col" style="height:${(use / top) * 100}%"><i style="height:${(kept / use) * 100}%"></i></div>${name}</div>`;
      })
      .join('');
  }

  show();

  // ---- the waitlist --------------------------------------------------------
  const form = root.querySelector<HTMLFormElement>('[data-join]');
  if (!form || !d.supabase) return;
  const sb = d.supabase;
  const error = form.querySelector<HTMLElement>('[data-error]')!;
  const submit = form.querySelector<HTMLButtonElement>('[data-submit]')!;
  const submitLabel = submit.querySelector('span')!;
  const done = root.querySelector<HTMLElement>('[data-done]')!;
  const say = (msg: string | null) => {
    error.hidden = !msg;
    error.textContent = msg ?? '';
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = (form.elements.namedItem('email') as HTMLInputElement).value.trim();
    const consent = (form.elements.namedItem('consent') as HTMLInputElement).checked;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return say(c.badEmail);
    if (!consent) return say(c.needConsent);
    say(null);
    submit.disabled = true;
    submitLabel.textContent = c.joining;
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json', apikey: sb.key };
      // Legacy anon keys are JWTs and also go in Authorization; publishable keys must not.
      if (!sb.key.startsWith('sb_')) headers.Authorization = `Bearer ${sb.key}`;
      const res = await fetch(`${sb.url}/functions/v1/waitlist`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ action: 'join', email, lang: d.lang, consent: true }),
      });
      if (!res.ok) throw new Error(String(res.status));
      // Without a sending domain the server adds the address without a
      // confirmation email, so there's nothing to check in the inbox.
      const { confirm } = (await res.json()) as { confirm?: boolean };
      if (confirm === false) {
        done.querySelector('[data-done-title]')!.textContent = c.listedTitle!;
        done.querySelector('[data-done-body]')!.textContent = c.listedBody!;
      }
      form.hidden = true;
      done.hidden = false;
    } catch {
      say(c.failed);
    } finally {
      submit.disabled = false;
      submitLabel.textContent = c.join;
    }
  });
}

/** "Opens 15 February 2027"; once both stores have the date, "Opens in 12 days". */
function launchLine(root: HTMLElement, d: Data) {
  if (!d.launch.storeDateSet) return;
  const [y, m, day] = d.launch.date.split('-').map(Number) as [number, number, number];
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((Date.UTC(y, m - 1, day) - today) / 86_400_000);
  if (days < 0) return;
  const when = new Intl.RelativeTimeFormat(d.lang, { numeric: 'auto' }).format(days, 'day');
  const el = root.querySelector('[data-launch]');
  if (el) el.textContent = d.copy.opensIn!.replace('{when}', when);
}

export {};
