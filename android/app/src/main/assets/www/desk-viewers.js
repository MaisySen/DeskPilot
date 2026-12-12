export function mountDeskViewers(base, panelHeaders) {
  const get = (id) => document.getElementById(id);
  const root = get('deskViewer'), open = get('viewerOpen'), form = get('viewerForm');
  const scope = get('viewerScope'), code = get('viewerCode'), status = get('viewerStatus');
  const image = get('viewerImage'), accounts = get('viewerAccounts');
  let current, timer, imageUrl;

  function clearData() {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    imageUrl = null;
    image.removeAttribute('src');
    image.hidden = true;
    accounts.replaceChildren();
    accounts.hidden = true;
  }

  function stop() {
    clearTimeout(timer);
    current?.controller.abort();
    current = null;
    code.value = '';
    clearData();
  }

  function request(session, action, proof) {
    return fetch(`${base}/viewers/${session.scope}/${action}`, {
      method: action === 'claim' ? 'POST' : 'GET', cache: 'no-store', signal: session.controller.signal,
      headers: { ...panelHeaders, 'X-DeskPilot-Viewer': proof },
    });
  }

  const element = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
  function showGitHub(items) {
    accounts.replaceChildren(...items.map((account) => {
      const card = document.createElement('article');
      card.append(element('h3', account.user || 'GitHub'), element('p', account.error || `${account.notifications} notifications`));
      for (const [title, requests] of [['Review requests', account.reviewRequests], ['Open pull requests', account.myPrs]]) {
        if (!requests?.length) continue;
        const list = document.createElement('ul');
        for (const item of requests) {
          const detail = item.ci ? ` · ${item.ci.toLowerCase()}` : '';
          list.append(element('li', `${item.repo} #${item.number} · ${item.title}${detail}`));
        }
        card.append(element('h4', title), list);
      }
      return card;
    }));
    accounts.hidden = items.length === 0;
    status.textContent = items.length ? '' : 'No GitHub accounts have been configured on the computer.';
  }

  async function refresh(session) {
    if (current !== session) return;
    if (Date.now() >= session.until) {
      stop();
      status.textContent = 'Viewer access expired. Create a new code on the computer.';
      return;
    }
    try {
      const response = await request(session, 'data', session.token);
      if (current !== session) return;
      if (response.status === 401 || response.status === 403) {
        stop();
        status.textContent = 'Viewer access ended. Create a new code on the computer.';
        return;
      }
      if (!response.ok) throw new Error();
      if (session.scope === 'github') {
        const items = await response.json();
        if (current === session) showGitHub(items);
      } else {
        const frame = await response.blob();
        if (current !== session) return;
        if (imageUrl) URL.revokeObjectURL(imageUrl);
        imageUrl = URL.createObjectURL(frame);
        image.src = imageUrl;
        image.hidden = false;
        status.textContent = '';
      }
    } catch (_) {
      if (current !== session) return;
      clearData();
      status.textContent = session.scope === 'vscode' ? 'Open a VS Code window on the computer.' : 'The viewer is unavailable.';
    }
    if (current === session) {
      const delay = session.scope === 'github' ? 15000 : 500;
      timer = setTimeout(() => refresh(session), Math.min(delay, Math.max(0, session.until - Date.now())));
    }
  }

  function close() {
    stop();
    root.hidden = true;
    open.focus();
  }

  open.hidden = false;
  open.addEventListener('click', () => { status.textContent = ''; root.hidden = false; scope.focus(); });
  get('viewerClose').addEventListener('click', close);
  root.addEventListener('keydown', (event) => { if (event.key === 'Escape') close(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && !root.hidden) close(); });
  scope.addEventListener('change', () => { stop(); status.textContent = ''; });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const entered = code.value;
    stop();
    const session = { scope: scope.value, controller: new AbortController() };
    current = session;
    status.textContent = 'Checking code…';
    try {
      const response = await request(session, 'claim', entered);
      if (!response.ok) throw new Error();
      const grant = await response.json();
      if (current !== session) return;
      session.token = grant.token;
      session.until = Date.parse(grant.expires);
      if (!session.token || !Number.isFinite(session.until)) throw new Error();
      status.textContent = 'Opening viewer…';
      await refresh(session);
    } catch (_) {
      if (current !== session) return;
      stop();
      status.textContent = 'The code was refused or the computer is unavailable.';
    }
  });
}
