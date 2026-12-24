const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s));
const app = id('app'),
  op = id('overture'),
  shutter = id('shutter'),
  player = id('player');
const hover = matchMedia('(hover:hover) and (pointer:fine)');
const INTRO_ARRIVE_AT = 4.15,
  INTRO_END_AT = 5.0,
  CHORUS_NIGHT_AT = 34.0;
let pointerIndex = 0,
  shown = '',
  currentArticle = 0,
  pending = false,
  latest = '',
  doneIntro,
  arriveTimer,
  introRAF = 0,
  chorusRAF = 0,
  introStarted = false,
  introFallbackStart = 0,
  introEpoch = 0,
  awaitingGesture = false,
  silentUnlockBound = false,
  chorusNightTriggered = false,
  hasArrived = false,
  toastClock;
const texts = (s, val) => $$(s).forEach((el) => (el.textContent = val));
texts('[data-brand],.act-label span:first-child', archiveData.brand);
texts('[data-title]', archiveData.title);
texts('[data-subtitle]', archiveData.subtitle);
const narrowTitle = Math.min(1, 4 / Array.from(archiveData.title).length);
document.documentElement.style.setProperty('--fit', narrowTitle);
function toast(msg) {
  const t = $('.toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastClock);
  toastClock = setTimeout(() => t.classList.remove('show'), 2100);
}
const urlFor = (key) => (key === 'home' ? '#home' : '#' + key);
const choose = (i) => {
  pointerIndex = (i + chapters.length) % chapters.length;
  const [key, en, zh, art, roman] = chapters[pointerIndex];
  $$('.choice').forEach((el, n) => el.classList.toggle('selected', n === pointerIndex));
  $$('.print').forEach((el, n) => el.classList.toggle('live', n === pointerIndex));
  hero.dataset.subject = key;
  $('.art-action').setAttribute('aria-label', '进入' + zh);
  $('.current').textContent = pad(pointerIndex + 1);
  $('.ruler i').style.transform = 'translateX(' + pointerIndex * 100 + '%)';
  $('.sig-head span:first-child').textContent = roman + '.';
  $('.sig-head span:nth-child(3)').textContent = art.toUpperCase();
};
for (const [i, [key, en, zh]] of chapters.entries()) {
  const el = document.createElement('a');
  el.href = urlFor(key);
  el.className = 'choice';
  el.style.setProperty('--order', i);
  el.innerHTML =
    '<span class="pin">' +
    icon('cross') +
    '</span><span class="idx">' +
    pad(i + 1) +
    '</span><span class="entry-name" lang="en">' +
    en +
    '</span><span class="cn">' +
    zh +
    '</span><svg class="turn-arrow" aria-hidden="true"><use href="#arrow"/></svg>';
  el.addEventListener('pointerenter', (ev) => {
    if (ev.pointerType === 'mouse' && hover.matches && !pending && op.hidden) choose(i);
  });
  el.onfocus = () => {
    if (!pending) choose(i);
  };
  el.onclick = () => choose(i);
  id('menu').append(el);
  const link = document.createElement('a');
  link.href = urlFor(key);
  link.textContent = zh;
  id('inner-nav').append(link);
}
choose(0);

// Theme & View Transition helpers (initialized before intro & audio)
function theme(night, persist = true) {
  document.documentElement.classList.toggle('night', night);
  id('theme').title = night ? '切换昼景' : '切换夜景';
  id('theme').setAttribute('aria-label', id('theme').title);
  id('theme').setAttribute('aria-pressed', String(night));
  $('#theme span').textContent = night ? '夜' : '昼';
  $('meta[name=theme-color]').content = night ? '#0a132c' : '#f4f6f7';
  if (persist) {
    try {
      localStorage.setItem('viator-ink', night ? 'night' : 'day');
    } catch {}
  }
}
try {
  theme(localStorage.getItem('viator-ink') === 'night');
} catch {}
let autoVT = null;
let manualInk = false;
let lastTrackTime = 0;
let introTimeout;
function swapInk(mode = false, forceNight = null) {
  const isAuto = mode === true;
  const isChorus = mode === 'chorus';
  const nextNight = forceNight === null ? !document.documentElement.classList.contains('night') : Boolean(forceNight);
  const swap = () => theme(nextNight, mode === false);
  if (!document.startViewTransition || reduce.matches) {
    swap();
    return;
  }
  if (isChorus && autoVT) {
    try {
      autoVT.skipTransition();
    } catch {}
    autoVT = null;
  }
  if (isAuto) document.documentElement.classList.add('auto-ink');
  if (isChorus) document.documentElement.classList.add('chorus-ink');
  const vt = document.startViewTransition(swap);
  vt.ready.catch(() => {});
  if (isAuto || isChorus) {
    if (isAuto) autoVT = vt;
    vt.finished
      .catch(() => {})
      .finally(() => {
        if (isAuto) document.documentElement.classList.remove('auto-ink');
        if (isChorus) document.documentElement.classList.remove('chorus-ink');
        if (autoVT === vt) autoVT = null;
      });
  } else {
    vt.finished.catch(() => {});
  }
}
id('theme').onclick = () => {
  manualInk = true;
  swapInk(false);
};

// Audio setup (initialized before intro so opening & soundtrack stay locked in sync)
const songs = [
  ['viator', '浮世行记', 'Viator'],
  ['dawn', '拂晓', 'First Light'],
  ['twilight', '暮祷', 'Twilight'],
];
const sound = id('soundtrack'),
  audio = id('audio');
sound.volume = 0.6;
id('volume').value = '0.6';
let song = 0;
function switchSong(step, play = true) {
  lastTrackTime = 0;
  song = (song + step + songs.length) % songs.length;
  const [name, zh, en] = songs[song];
  sound.pause();
  sound.src = window.songFiles?.[name] || 'assets/' + name + '.mp3';
  $('.track').innerHTML = zh + ' <em>' + en + '</em>';
  $('.track-heading').textContent = pad(song + 1) + '　' + zh + ' / ' + en;
  id('seek').value = 0;
  id('time').textContent = '0:00';
  if (song === 0) {
    chorusNightTriggered = false;
  } else {
    cancelAnimationFrame(chorusRAF);
    chorusRAF = 0;
  }
  if (play) runSong();
}
function updateAudio() {
  const on = !sound.paused;
  audio.setAttribute('aria-pressed', String(on));
  audio.title = on ? '暂停配乐' : '播放配乐';
  audio.setAttribute('aria-label', audio.title);
  $('.audio-ring').innerHTML = id('play-song').innerHTML = icon(on ? 'pause' : 'play');
}
async function runSong() {
  if (!sound.paused) {
    sound.pause();
    updateAudio();
    return;
  }
  try {
    await sound.play();
  } catch (e) {
    if (e.name !== 'AbortError') toast('无法播放当前曲目');
    updateAudio();
  }
}
function togglePlayer(open) {
  player.hidden = !open;
  id('player-toggle').setAttribute('aria-expanded', String(open));
  id('player-toggle').setAttribute('aria-label', open ? '收起播放器' : '打开音乐播放器');
}
switchSong(0, false);
for (let i = 0; i < 27; i++) {
  const bar = document.createElement('i');
  bar.style.height = 3 + 17 * (Math.sin(i * 0.32) ** 2 * 0.4 + Math.cos(i * 1.64) ** 2 * 0.6) + 'px';
  bar.style.animationDelay = -i * 0.162 + 's';
  $('.wave').append(bar);
}

// Native loop playback wraps without an ended event. Only restart the
// lighting sequence on the home screen, never while reading or seeking.
function checkDawn(t) {
  const wrapped = song === 0 && !sound.paused && t < 2 &&
    lastTrackTime > CHORUS_NIGHT_AT && lastTrackTime >= sound.duration - 2;
  lastTrackTime = t;
  if (!wrapped || !chorusNightTriggered || manualInk || reduce.matches ||
      shown !== 'home' || document.visibilityState !== 'visible' || !op.hidden ||
      pending || id('exposure').open || !player.hidden) return;
  if (document.documentElement.classList.contains('night')) swapInk(true, false);
  chorusNightTriggered = false;
  watchChorusDrop();
}
function triggerChorusNight() {
  if (chorusNightTriggered) return;
  chorusNightTriggered = true;
  cancelAnimationFrame(chorusRAF);
  chorusRAF = 0;
  const pulse = id('eclipse-pulse');
  if (pulse) {
    pulse.classList.remove('burst');
    void pulse.offsetWidth;
    pulse.classList.add('burst');
    setTimeout(() => pulse.classList.remove('burst'), 2100);
  }
  if (!document.documentElement.classList.contains('night')) {
    swapInk('chorus', true);
  } else {
    theme(true, false);
  }
}
function watchChorusDrop() {
  cancelAnimationFrame(chorusRAF);
  chorusRAF = 0;
  if (song !== 0 || chorusNightTriggered || sound.paused) return;
  const tick = () => {
    if (song !== 0 || chorusNightTriggered || sound.paused) {
      chorusRAF = 0;
      return;
    }
    if (sound.currentTime >= CHORUS_NIGHT_AT) {
      triggerChorusNight();
      return;
    }
    chorusRAF = requestAnimationFrame(tick);
  };
  chorusRAF = requestAnimationFrame(tick);
}

function routeInfo(target) {
  const [key, ref] = target.split('/');
  const n = chapters.findIndex((r) => r[0] === key);
  const count = key === 'works' ? archiveData.works.length : key === 'journal' ? archiveData.journal.length : 0;
  const index = Math.max(0, Math.min(count - 1, (parseInt(ref, 10) || 1) - 1));
  return { key: n < 0 ? 'home' : key, n, index };
}
function mount(target, initial = false) {
  const { key, n, index } = routeInfo(target);
  const page = id(key),
    changed = shown !== key;
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  if (n >= 0) choose(n);
  shown = key;
  currentArticle = index;
  app.dataset.screen = key;
  $$('main>section').forEach((el) => (el.hidden = el !== page));
  if (key === 'works') renderGallery(page, index);
  if (key === 'journal') renderJournal(page, index);
  if (key === 'profile') renderProfile(page);
  if (key === 'contact') renderContact(page);
  $$('#inner-nav a').forEach((el, i) => {
    if (n === i) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
  document.title = (n === -1 ? '' : chapters[n][2] + ' · ') + archiveData.title + ' · ' + archiveData.brand;
  if (changed) {
    if (!initial) {
      page.tabIndex = -1;
      page.focus({ preventScroll: true });
    }
    page.scrollTop = 0;
  }
}
function route() {
  const value = location.hash.slice(1) || 'home';
  const { key, n } = routeInfo(value);
  latest = value;
  togglePlayer(false);
  stopIntro(true);
  if (id('exposure').open) id('exposure').close();
  if (pending) return;
  if (!shown || key === shown || reduce.matches) {
    mount(value, !shown);
    return;
  }
  pending = true;
  if (n >= 0) choose(n);
  const toHome = n < 0;
  shutter.querySelector('.imprint small').textContent = toHome ? '00 / 序章' : pad(n + 1) + ' / ' + chapters[n][2];
  shutter.querySelector('.imprint span').textContent = toHome ? 'Prologue' : chapters[n][1];
  shutter.classList.toggle('rtl', toHome);
  shutter.classList.remove('sweeping');
  void shutter.offsetWidth;
  shutter.classList.add('sweeping');
  app.style.setProperty('--flow', toHome ? -1 : 1);
  window.releaseFlock?.(id('flock'), toHome ? -1 : 1);
  app.classList.add('exiting');
  setTimeout(() => {
    app.classList.remove('exiting');
    mount(latest);
    app.classList.add('entering');
    setTimeout(() => {
      pending = false;
      shutter.classList.remove('sweeping');
      app.classList.remove('entering');
      const now = routeInfo(latest);
      if (now.key !== shown || now.index !== currentArticle) route();
    }, 740);
  }, 560);
}
window.go = (path) => {
  if (location.hash !== urlFor(path)) location.hash = path;
  else route();
};
window.addEventListener('hashchange', route);
function triggerArrive() {
  if (hasArrived) return;
  hasArrived = true;
  app.classList.remove('pre-intro');
  app.classList.add('arriving');
  setTimeout(() => app.classList.remove('arriving'), 850);
}
function removeSilentUnlock() {
  if (!silentUnlockBound) return;
  silentUnlockBound = false;
  removeEventListener('pointerdown', silentUnlockHandler, true);
  removeEventListener('click', silentUnlockHandler, true);
  removeEventListener('touchstart', silentUnlockHandler, true);
  removeEventListener('keydown', silentUnlockHandler, true);
}
function silentUnlockHandler(e) {
  if (e && e.target && e.target.closest && e.target.closest('#audio, #play-song')) {
    removeSilentUnlock();
    return;
  }
  if (!sound.paused) {
    removeSilentUnlock();
    return;
  }
  if (song === 0 && introEpoch) {
    const elapsed = (performance.now() - introEpoch) / 1000;
    if (elapsed > 0 && elapsed < CHORUS_NIGHT_AT - 1) {
      const applySeek = () => {
        try {
          if (Number.isFinite(sound.duration) && elapsed < sound.duration) {
            sound.currentTime = elapsed;
          }
        } catch {}
      };
      if (sound.readyState >= 1) applySeek();
      else sound.addEventListener('loadedmetadata', applySeek, { once: true });
    }
  }
  let p;
  try {
    p = sound.play();
  } catch {
    return;
  }
  if (p && typeof p.then === 'function') {
    p.then(() => {
      removeSilentUnlock();
      if (song === 0 && !chorusNightTriggered) watchChorusDrop();
    }).catch(() => {});
  } else if (!sound.paused) {
    removeSilentUnlock();
  }
}
function installSilentUnlock() {
  if (silentUnlockBound) return;
  silentUnlockBound = true;
  addEventListener('pointerdown', silentUnlockHandler, { capture: true });
  addEventListener('click', silentUnlockHandler, { capture: true });
  addEventListener('touchstart', silentUnlockHandler, { capture: true });
  addEventListener('keydown', silentUnlockHandler, { capture: true });
}
function tryAutoPlay(syncIntro = false) {
  let playPromise;
  try {
    playPromise = sound.play();
  } catch {
    installSilentUnlock();
    return;
  }
  if (playPromise && typeof playPromise.then === 'function') {
    playPromise
      .then(() => {
        removeSilentUnlock();
        if (syncIntro && !op.hidden) {
          const elapsed = (performance.now() - introEpoch) / 1000;
          if (elapsed < 0.8) {
            introFallbackStart = 0;
            syncIntroLoop();
          }
        }
      })
      .catch(() => {
        installSilentUnlock();
      });
  } else if (!sound.paused) {
    removeSilentUnlock();
    if (syncIntro && !op.hidden) {
      introFallbackStart = 0;
      syncIntroLoop();
    }
  }
}
// Only guard a pending play request or a stalled stream. Never advance
// the soundtrack, time out the entry prompt, or replace its playback clock.
function guardIntro() {
  clearTimeout(introTimeout);
  introTimeout = setTimeout(() => {
    if (!op.hidden && !awaitingGesture) stopIntro(true);
  }, 8000);
}
function stopIntro(skipped = false) {
  if (op.hidden) return;
  clearTimeout(introTimeout);
  clearTimeout(doneIntro);
  clearTimeout(arriveTimer);
  cancelAnimationFrame(introRAF);
  introRAF = 0;
  introStarted = false;
  introFallbackStart = 0;
  awaitingGesture = false;
  op.classList.remove('holding', 'awaiting-gesture');
  op.hidden = true;
  app.inert = false;
  triggerArrive();
  if (skipped && song === 0 && !chorusNightTriggered && !sound.paused) {
    watchChorusDrop();
  }
}
function syncIntroLoop() {
  cancelAnimationFrame(introRAF);
  introRAF = 0;
  const tick = () => {
    if (op.hidden) {
      introRAF = 0;
      return;
    }
    const t = introFallbackStart ? (performance.now() - introFallbackStart) / 1000 : sound.currentTime;
    if (t >= INTRO_ARRIVE_AT) triggerArrive();
    if (t >= INTRO_END_AT) {
      stopIntro(false);
      return;
    }
    introRAF = requestAnimationFrame(tick);
  };
  introRAF = requestAnimationFrame(tick);
}
function beginIntroMotion(useFallback = false) {
  if (op.hidden || introStarted) return;
  awaitingGesture = false;
  clearTimeout(introTimeout);
  introStarted = true;
  introFallbackStart = useFallback ? performance.now() : 0;
  op.classList.remove('awaiting-gesture', 'holding');
  syncIntroLoop();
}
function launchIntroWithAudio(fromGesture = false) {
  guardIntro();
  let playPromise;
  try {
    playPromise = sound.play();
  } catch (e) {
    if (!fromGesture && e && e.name === 'NotAllowedError') {
      awaitingGesture = true;
      op.classList.add('holding', 'awaiting-gesture');
    } else {
      beginIntroMotion(true);
    }
    return;
  }
  if (playPromise && typeof playPromise.then === 'function') {
    playPromise
      .then(() => {
        removeSilentUnlock();
        if (op.hidden) return;
        beginIntroMotion(false);
      })
      .catch((e) => {
        if (op.hidden) return;
        if (e && e.name === 'AbortError') return;
        if (!fromGesture && e && e.name === 'NotAllowedError') {
          awaitingGesture = true;
          op.classList.add('holding', 'awaiting-gesture');
        } else {
          beginIntroMotion(true);
        }
      });
  } else if (!sound.paused) {
    removeSilentUnlock();
    beginIntroMotion(false);
  }
}
function startIntro() {
  togglePlayer(false);
  removeSilentUnlock();
  clearTimeout(introTimeout);
  clearTimeout(doneIntro);
  clearTimeout(arriveTimer);
  cancelAnimationFrame(introRAF);
  introRAF = 0;
  hasArrived = false;
  introStarted = false;
  introFallbackStart = 0;
  awaitingGesture = false;
  manualInk = false;
  lastTrackTime = 0;
  introEpoch = performance.now();
  chorusNightTriggered = false;
  theme(false, false);
  if (song !== 0) switchSong(-song, false);
  sound.pause();
  try {
    sound.currentTime = 0;
  } catch {}
  op.hidden = true;
  op.classList.remove('awaiting-gesture');
  op.classList.add('holding');
  void op.offsetWidth;
  app.classList.remove('arriving');
  app.classList.add('pre-intro');
  op.hidden = false;
  app.inert = true;
  id('skip-intro').focus({ preventScroll: true });
  if (reduce.matches) {
    op.classList.remove('holding');
    tryAutoPlay(false);
    arriveTimer = setTimeout(triggerArrive, 500);
    doneIntro = setTimeout(() => stopIntro(false), 1200);
    return;
  }
  launchIntroWithAudio(false);
}
op.onclick = (e) => {
  if (awaitingGesture) {
    if (e.target.closest('#skip-intro')) {
      awaitingGesture = false;
      op.classList.remove('awaiting-gesture');
      sound.play().catch(() => {});
      stopIntro(true);
      return;
    }
    awaitingGesture = false;
    op.classList.remove('awaiting-gesture');
    launchIntroWithAudio(true);
    return;
  }
  stopIntro(true);
};
id('replay').onclick = startIntro;
route();
if (shown === 'home' && !location.hash && !reduce.matches) startIntro();
else tryAutoPlay(false);
const action = $('.art-action');
let drag = null,
  swiped = false,
  wheelAt = 0;
action.onpointerdown = (e) => {
  drag = [e.clientX, e.clientY];
  swiped = false;
  action.setPointerCapture(e.pointerId);
};
action.onpointerup = (e) => {
  if (!drag) return;
  const dx = e.clientX - drag[0],
    dy = e.clientY - drag[1],
    max = Math.abs(dx) > Math.abs(dy) ? dx : dy;
  drag = null;
  if (Math.abs(max) > 32) {
    choose(pointerIndex - Math.sign(max));
    swiped = true;
  }
};
action.onpointercancel = () => (drag = null);
action.onclick = (e) => {
  if (!swiped || e.detail === 0) go(chapters[pointerIndex][0]);
  swiped = false;
};
id('home').addEventListener(
  'wheel',
  (e) => {
    if (e.ctrlKey || Math.abs(e.deltaY) < 15 || !op.hidden || pending || Date.now() - wheelAt < 550) return;
    wheelAt = Date.now();
    choose(pointerIndex + Math.sign(e.deltaY));
  },
  { passive: true },
);
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || id('exposure').open) return;
  if (!op.hidden) {
    if (awaitingGesture) {
      if (e.key === 'Escape') {
        e.preventDefault();
        awaitingGesture = false;
        op.classList.remove('awaiting-gesture');
        sound.play().catch(() => {});
        stopIntro(true);
      } else if (!['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab'].includes(e.key)) {
        e.preventDefault();
        awaitingGesture = false;
        op.classList.remove('awaiting-gesture');
        launchIntroWithAudio(true);
      }
      return;
    }
    if (['Escape', 'Enter', ' '].includes(e.key)) {
      e.preventDefault();
      stopIntro(true);
    }
    return;
  }
  if (e.key === 'Escape' && !player.hidden) {
    togglePlayer(false);
    id('player-toggle').focus();
    return;
  }
  if (e.key === 'Escape' && shown !== 'home') {
    go('home');
    return;
  }
  if (pending || !player.hidden || e.target.matches('input,textarea,select')) return;
  if (shown === 'home') {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      choose(pointerIndex + (['ArrowUp', 'ArrowLeft'].includes(e.key) ? -1 : 1));
      if (e.target.closest('a,button')) $$('.choice')[pointerIndex].focus({ preventScroll: true });
    }
    if (e.key === 'Enter' && !e.target.closest('button, a')) go(chapters[pointerIndex][0]);
  } else if (shown === 'journal' && ['ArrowRight', 'ArrowLeft'].includes(e.key)) {
    const length = archiveData.journal.length;
    e.preventDefault();
    go('journal/' + (((currentArticle + (e.key === 'ArrowRight' ? 1 : -1) + length) % length) + 1));
  }
});
const fs = id('full');
if (!document.fullscreenEnabled) fs.hidden = true;
fs.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    toast('当前浏览器不支持全屏');
  }
};
document.addEventListener('fullscreenchange', () => {
  const on = document.fullscreenElement;
  fs.title = on ? '退出全屏' : '全屏';
  fs.setAttribute('aria-label', fs.title);
  fs.innerHTML = icon(on ? 'shrink' : 'expand');
});
audio.onclick = id('play-song').onclick = runSong;
sound.onplay = () => {
  removeSilentUnlock();
  updateAudio();
  if (song === 0 && !chorusNightTriggered) watchChorusDrop();
};
sound.onplaying = () => {
  clearTimeout(introTimeout);
  updateAudio();
  if (!op.hidden && introStarted && !introFallbackStart) {
    op.classList.remove('holding');
  }
  if (song === 0 && !chorusNightTriggered) watchChorusDrop();
};
sound.onwaiting = () => {
  if (!op.hidden && introStarted && !introFallbackStart) {
    op.classList.add('holding');
    guardIntro();
  }
};
sound.onpause = () => {
  updateAudio();
  cancelAnimationFrame(chorusRAF);
  chorusRAF = 0;
};
sound.onerror = () => {
  if (op.hidden || awaitingGesture || introFallbackStart) return;
  if (introStarted) stopIntro(true);
  else beginIntroMotion(true);
};
id('volume').oninput = (e) => (sound.volume = Number(e.target.value));
id('prev-song').onclick = () => switchSong(-1);
id('next-song').onclick = () => switchSong(1);
id('player-toggle').onclick = () => togglePlayer(player.hidden);
id('dismiss').onclick = () => {
  togglePlayer(false);
  id('player-toggle').focus();
};
document.addEventListener('pointerdown', (e) => {
  if (!player.hidden && !e.target.closest('#music')) togglePlayer(false);
});
id('seek').oninput = (e) => {
  if (Number.isFinite(sound.duration)) {
    const nextTime = (Number(e.target.value) * sound.duration) / 100;
    lastTrackTime = nextTime;
    sound.currentTime = nextTime;
    if (song === 0 && nextTime < CHORUS_NIGHT_AT - 1) {
      chorusNightTriggered = false;
      if (!sound.paused) watchChorusDrop();
    }
  }
};
sound.ontimeupdate = () => {
  checkDawn(sound.currentTime);
  const t = Math.floor(sound.currentTime);
  id('time').textContent = Math.floor(t / 60) + ':' + pad(t % 60);
  if (Number.isFinite(sound.duration)) id('seek').value = (100 * sound.currentTime) / sound.duration;
  if (song === 0 && !sound.paused && !chorusNightTriggered && sound.currentTime >= CHORUS_NIGHT_AT) {
    triggerChorusNight();
  }
};
if (!reduce.matches) {
  const motes = id('motes');
  for (let i = 0; i < 22; i++) {
    const flake = document.createElement('b');
    flake.style.cssText =
      'left:' +
      ((i * 34.71) % 100) +
      '%;top:' +
      ((i * 43.53) % 100) +
      '%;animation-delay:-' +
      i * 3.18 +
      's;animation-duration:' +
      (8 + (i % 7)) +
      's';
    motes.append(flake);
  }
  document.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const ping = document.createElement('span');
    ping.className = 'ping';
    ping.style.left = e.clientX + 'px';
    ping.style.top = e.clientY + 'px';
    ping.innerHTML = icon('cross');
    motes.append(ping);
    setTimeout(() => ping.remove(), 740);
  });
  document.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse' || shown !== 'home' || !op.hidden) return;
      document.body.style.setProperty('--vx', (e.clientX / innerWidth - 0.5) * 19 + 'px');
      document.body.style.setProperty('--vy', (e.clientY / innerHeight - 0.5) * 13 + 'px');
    },
    { passive: true },
  );
}
// Registered layers share a single sliding ruler.
const compare = id('exposure'),
  split = id('split');
function scan() {
  compare.style.setProperty('--ratio', split.value + '%');
  id('ratio').textContent = split.value + '%';
}
function expose(inc) {
  choose(pointerIndex + inc);
  const [key, en, zh, name] = chapters[pointerIndex];
  $$('.exp-plate img').forEach((img) => (img.src = plateURL('scene-' + key)));
  $('.exp-tools span').textContent = 'Fig. ' + pad(pointerIndex + 1) + '　' + name;
}
id('reveal').onclick = () => {
  togglePlayer(false);
  split.value = 50;
  scan();
  expose(0);
  compare.showModal();
  split.focus({ preventScroll: true });
};
id('exp-close').onclick = () => compare.close();
id('exp-prev').onclick = () => expose(-1);
id('exp-next').onclick = () => expose(1);
split.oninput = scan;
