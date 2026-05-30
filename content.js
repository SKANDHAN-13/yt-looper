// YT Loop — content script
// Runs inside any youtube.com page. Finds the <video> element, listens for
// start/end markers from the popup, and seeks back to start whenever the
// playhead crosses end. State is intentionally in-memory only: it vanishes
// the moment you navigate to a different video, and the popup must
// re-enable it on the next page.

(() => {
  const state = {
    start: null,
    end: null,
    enabled: false,
  };

  let video = null;
  let onTimeUpdate = null;

  const findVideo = () =>
    document.querySelector('video.html5-main-video') ||
    document.querySelector('video');

  const detach = () => {
    if (video && onTimeUpdate) {
      video.removeEventListener('timeupdate', onTimeUpdate);
    }
    video = null;
    onTimeUpdate = null;
  };

  const attach = () => {
    const v = findVideo();
    if (!v || v === video) return !!v;

    detach();
    video = v;

    onTimeUpdate = () => {
      if (!state.enabled) return;
      if (state.start == null || state.end == null) return;
      if (state.end <= state.start) return;
      if (video.currentTime >= state.end) {
        video.currentTime = state.start;
      }
    };

    video.addEventListener('timeupdate', onTimeUpdate);
    return true;
  };

  const reset = () => {
    state.start = null;
    state.end = null;
    state.enabled = false;
  };

  // YouTube is an SPA — it fires this event after navigating to a new video.
  // We wipe loop state so it doesn't leak across videos, and re-bind to the
  // freshly-mounted <video> element.
  document.addEventListener('yt-navigate-finish', () => {
    reset();
    // Player may take a moment to mount the new media element.
    setTimeout(attach, 300);
  });

  // First-load attach: the script runs at document_idle but the player
  // can still be mounting. Poll briefly until the video appears.
  const tryAttach = setInterval(() => {
    if (attach()) clearInterval(tryAttach);
  }, 250);
  setTimeout(() => clearInterval(tryAttach), 15000);

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    // Only accept messages from this extension's own pages (popup, background).
    if (sender.id !== chrome.runtime.id) return false;

    if (!video) attach();

    switch (msg?.type) {
      case 'GET_STATE':
        sendResponse({
          hasVideo: !!video,
          currentTime: video ? video.currentTime : null,
          start: state.start,
          end: state.end,
          enabled: state.enabled,
        });
        break;

      case 'SET_START':
        if (video) state.start = video.currentTime;
        sendResponse({ start: state.start });
        break;

      case 'SET_END':
        if (video) state.end = video.currentTime;
        sendResponse({ end: state.end });
        break;

      case 'TOGGLE': {
        const canEnable =
          state.start != null && state.end != null && state.end > state.start;
        state.enabled = canEnable ? !state.enabled : false;
        if (state.enabled && video && video.currentTime < state.start) {
          video.currentTime = state.start;
        }
        sendResponse({ enabled: state.enabled, canEnable });
        break;
      }

      case 'CLEAR':
        reset();
        sendResponse({ ok: true });
        break;

      default:
        sendResponse({ error: 'unknown' });
    }
    return true;
  });
})();
