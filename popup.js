const $ = (id) => document.getElementById(id);

const fmt = (t) => {
  if (t == null) return '—';
  const m = Math.floor(t / 60);
  const s = (t % 60).toFixed(1).padStart(4, '0');
  return `${m}:${s}`;
};

const activeTab = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
};

const send = async (type) => {
  const tab = await activeTab();
  if (!tab?.id || !/^https:\/\/www\.youtube\.com\//.test(tab.url || '')) return null;
  return new Promise((resolve) => {
    try {
      chrome.tabs.sendMessage(tab.id, { type }, (r) => {
        if (chrome.runtime.lastError) resolve(null);
        else resolve(r);
      });
    } catch {
      resolve(null);
    }
  });
};

const render = (state) => {
  const noVideo = $('no-video');
  const controls = $('controls');
  const dot = $('status-dot');

  if (!state || !state.hasVideo) {
    noVideo.classList.remove('hidden');
    controls.classList.add('hidden');
    dot.className = 'dot';
    return;
  }

  noVideo.classList.add('hidden');
  controls.classList.remove('hidden');

  $('start-display').textContent = fmt(state.start);
  $('end-display').textContent = fmt(state.end);

  const canEnable =
    state.start != null && state.end != null && state.end > state.start;

  const toggle = $('toggle');
  toggle.disabled = !canEnable;
  toggle.textContent = state.enabled ? 'Disable Loop' : 'Enable Loop';
  toggle.classList.toggle('active', state.enabled);

  dot.className = 'dot ' + (state.enabled ? 'on' : 'ready');
};

const refresh = async () => render(await send('GET_STATE'));

$('set-start').addEventListener('click', async () => {
  await send('SET_START');
  refresh();
});
$('set-end').addEventListener('click', async () => {
  await send('SET_END');
  refresh();
});
$('toggle').addEventListener('click', async () => {
  await send('TOGGLE');
  refresh();
});
$('clear').addEventListener('click', async () => {
  await send('CLEAR');
  refresh();
});

refresh();
