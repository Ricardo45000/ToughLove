// /waitlist: confirm or remove a waitlist sign-up from the emailed link.
// Acts only on a tap, so link scanners in mail apps can't confirm anyone.
type Copy = Record<string, string>;
const root = document.querySelector<HTMLElement>('[data-waitlist]');
if (root) init(root, JSON.parse(root.dataset.waitlist ?? '{}') as { copy: Copy; url: string; key: string });

function init(root: HTMLElement, d: { copy: Copy; url: string; key: string }) {
  const c = d.copy;
  const params = new URLSearchParams(location.search);
  const token = params.get('token') ?? '';
  const removing = params.get('remove') === '1';
  history.replaceState(null, '', location.pathname); // keep the token out of history
  if (!/^[A-Za-z0-9_-]{43}$/.test(token) || !d.url) return;

  const title = root.querySelector('[data-title]')!;
  const body = root.querySelector('[data-body]')!;
  const error = root.querySelector<HTMLElement>('[data-error]')!;
  const button = root.querySelector<HTMLButtonElement>('[data-action]')!;
  const set = (t: string, b: string) => {
    title.textContent = t;
    body.textContent = b;
  };

  set(removing ? c.removeTitle! : c.confirmTitle!, removing ? c.removeBody! : c.confirmBody!);
  button.textContent = removing ? c.remove! : c.confirm!;
  button.hidden = false;

  button.addEventListener('click', async () => {
    button.disabled = true;
    button.textContent = removing ? c.removing! : c.confirming!;
    error.hidden = true;
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json', apikey: d.key };
      if (!d.key.startsWith('sb_')) headers.Authorization = `Bearer ${d.key}`;
      const res = await fetch(`${d.url}/functions/v1/waitlist`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ action: removing ? 'remove' : 'confirm', token }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const { ok } = (await res.json()) as { ok: boolean };
      button.hidden = true;
      if (removing) set(ok ? c.removedTitle! : c.removeGoneTitle!, ok ? c.removedBody! : c.removeGoneBody!);
      else if (ok) set(c.confirmedTitle!, c.confirmedBody!);
      else set(c.expiredTitle!, c.expiredBody!);
    } catch {
      error.textContent = c.failed!;
      error.hidden = false;
      button.disabled = false;
      button.textContent = removing ? c.remove! : c.confirm!;
    }
  });
}

export {};
