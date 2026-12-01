// ===================================================================
//  CONFIG - the easy things to change are all in this box
// ===================================================================
const CONFIG = {
    name: "Aquira Rose Murillo",   // shown on the About page
    shortName: "Aquira Rose",      // shown at the top right and on the page banners

    loadSeconds: 2.5,              // how long the "NOW LOADING" bar takes (seconds)
    waitForClick: true,            // true = wait for Enter / click after loading (needed so the music can play)
    musicVolume: 0.6,              // 0 (silent) to 1 (full)

    // the words that type out on the About page
    typingWords: [
        "2nd Year IT Student",
        "Make-up Artist",
        "Cosplayer",
        "Music Enthusiast",
        "Future Millionaire"
    ]
};
// ===================================================================

// put the names from CONFIG into the page
document.querySelectorAll('[data-name]').forEach(el => el.textContent = CONFIG.name);
document.querySelectorAll('[data-short-name]').forEach(el => el.textContent = CONFIG.shortName);

// ===================================================================
//  VIDEO BACKGROUNDS
//  The home screen plays bg.mp4. Each page plays its own video when it
//  opens (change data-src on that page's <video> in index.html).
//  If a video file is missing, the page keeps its colored background.
// ===================================================================
const homeVideo = document.getElementById('homeVideo');
const stage = document.getElementById('stage');
let homeVideoSettled = false;   // true when the video loaded OR failed

function wireVideo(video, holder, onSettle) {
    const ok = () => { holder.classList.add('has-video'); if (onSettle) onSettle(); };
    const bad = () => { holder.classList.remove('has-video'); if (onSettle) onSettle(); };
    video.addEventListener('loadeddata', ok);
    video.addEventListener('error', bad);
    if (video.readyState >= 2) ok();
}

wireVideo(homeVideo, stage, () => { homeVideoSettled = true; });

document.querySelectorAll('.view').forEach(view => {
    const v = view.querySelector('.bgvid');
    if (v) wireVideo(v, view);
});

function startViewVideo(view) {
    const v = view.querySelector('.bgvid');
    if (!v) return;
    if (!v.getAttribute('src')) v.src = v.dataset.src;
    v.play().catch(() => {});
}

function stopViewVideo(view) {
    const v = view.querySelector('.bgvid');
    if (v) v.pause();
}

// ===================================================================
//  SOUND
//  Your bgmusic.mp3 plays after you press Enter / click on the loading
//  screen (browsers don't allow sound before that). Press M to mute.
//  The small menu "blips" are made by code, so no sound files needed.
// ===================================================================
const bgm = document.getElementById('bgm');
const soundLabel = document.getElementById('soundLabel');
bgm.volume = CONFIG.musicVolume;

let soundOn = true;
let started = false;
let audioCtx = null;

function applySound() {
    bgm.muted = !soundOn;
    soundLabel.textContent = soundOn ? 'Sound On' : 'Sound Off';
    if (started && soundOn && bgm.paused) bgm.play().catch(() => {});
}

function toggleSound() {
    soundOn = !soundOn;
    applySound();
}

function unlockAudio() {
    if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
    }
    if (started) applySound();
}

['click', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, unlockAudio));

function blip(from, to, length) {
    if (!soundOn || !audioCtx) return;
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.linearRampToValueAtTime(to, t + length);
    gain.gain.setValueAtTime(0.04, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + length);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + length);
}

document.getElementById('btnSound').addEventListener('click', toggleSound);

// ===================================================================
//  LOADING SCREEN
// ===================================================================
const loader = document.getElementById('loader');
const loadFill = document.getElementById('loadFill');
const loadPct = document.getElementById('loadPct');
const loadHint = document.getElementById('loadHint');
const flash = document.getElementById('flash');

let loadProgress = 0;
const loadStart = performance.now();
const MAX_WAIT = 8;   // seconds: stop waiting for the video after this long

function loadTick() {
    const elapsed = (performance.now() - loadStart) / 1000;
    let target = Math.min(100, (elapsed / CONFIG.loadSeconds) * 100);

    // don't hit 100% until the background video is ready (or we've waited long enough)
    const ready = homeVideoSettled || elapsed > MAX_WAIT;
    if (!ready) target = Math.min(target, 92);

    loadProgress += (target - loadProgress) * 0.15;
    if (target >= 100 && loadProgress > 99.5) loadProgress = 100;

    loadFill.style.width = loadProgress + '%';
    loadPct.textContent = Math.round(loadProgress) + '%';

    if (loadProgress >= 100) {
        loadFinished();
    } else {
        requestAnimationFrame(loadTick);
    }
}

function loadFinished() {
    if (CONFIG.waitForClick) {
        loadHint.classList.add('show');
        const go = (e) => {
            if (e.type === 'keydown' && !['Enter', ' '].includes(e.key)) return;
            document.removeEventListener('keydown', go);
            document.removeEventListener('click', go);
            startSite();
        };
        document.addEventListener('keydown', go);
        document.addEventListener('click', go);
    } else {
        setTimeout(startSite, 300);
    }
}

function startSite() {
    started = true;
    flash.classList.add('go');
    loader.classList.add('done');
    document.body.classList.add('started');
    applySound();
    bgm.play().catch(() => {});
    blip(500, 1100, 0.12);
}

requestAnimationFrame(loadTick);

// ===================================================================
//  MENU: arrow keys / mouse to select, Enter or click to open, Esc to close
// ===================================================================
const items = [...document.querySelectorAll('.menu button')];
let selected = 0;
let openView = null;

function select(index) {
    const next = (index + items.length) % items.length;
    if (next !== selected) blip(700, 950, 0.05);
    selected = next;
    items.forEach((btn, i) => btn.classList.toggle('sel', i === selected));
}

// highlight a row in the Project list or the Contact list
function selectRow(view, index, quiet) {
    const rows = [...view.querySelectorAll('.row, .mrow')];
    if (!rows.length) return;
    const i = (index + rows.length) % rows.length;
    if (!quiet && String(i) !== view.dataset.row) blip(700, 950, 0.05);
    rows.forEach((r, k) => r.classList.toggle('sel', k === i));
    view.dataset.row = i;
}

document.querySelectorAll('.view').forEach(view => {
    [...view.querySelectorAll('.row, .mrow')].forEach((row, i) => {
        row.addEventListener('mouseenter', () => selectRow(view, i));
    });
});

function openSelected() {
    if (openView || !started) return;
    openView = document.getElementById('view-' + items[selected].dataset.view);
    openView.classList.add('open');
    startViewVideo(openView);
    selectRow(openView, 0, true);
    document.body.classList.add('in-view');
    blip(500, 1100, 0.12);
}

function closeView() {
    if (!openView) return;
    openView.classList.remove('open');
    stopViewVideo(openView);
    openView = null;
    document.body.classList.remove('in-view');
    blip(900, 500, 0.1);
}

function changeTab(step) {
    if (!openView) return;
    const tabs = [...openView.querySelectorAll('.tab')];
    if (!tabs.length) return;
    const now = tabs.findIndex(t => t.classList.contains('active'));
    tabs[(now + step + tabs.length) % tabs.length].click();
}

items.forEach((btn, i) => {
    btn.addEventListener('mouseenter', () => { if (!openView && started) select(i); });
    btn.addEventListener('click', () => { if (!started) return; select(i); openSelected(); });
});

// the clickable hints at the bottom right (also work on phones)
document.querySelectorAll('[data-act]').forEach(btn => {
    btn.addEventListener('click', () => {
        const act = btn.dataset.act;
        if (act === 'confirm') {
            if (!openView) openSelected();
            else {
                const rows = [...openView.querySelectorAll('.row, .mrow')];
                const cur = rows[Number(openView.dataset.row || 0)];
                if (cur) cur.click();
            }
        }
        if (act === 'close') closeView();
        if (act === 'prev') changeTab(-1);
        if (act === 'next') changeTab(1);
    });
});

document.addEventListener('keydown', (e) => {
    if (!started) return;
    if (e.key === 'm' || e.key === 'M') { toggleSound(); return; }

    if (!openView) {
        // on the home screen
        if (e.key === 'ArrowDown') { select(selected + 1); e.preventDefault(); }
        if (e.key === 'ArrowUp') { select(selected - 1); e.preventDefault(); }
        if (e.key === 'Enter') openSelected();
        return;
    }

    // inside a page
    if (e.key === 'Escape' || e.key === 'Backspace') { closeView(); return; }

    const cur = Number(openView.dataset.row || 0);
    if (e.key === 'ArrowDown') { selectRow(openView, cur + 1); e.preventDefault(); }
    if (e.key === 'ArrowUp') { selectRow(openView, cur - 1); e.preventDefault(); }
    if (e.key === 'Enter') {
        const rows = [...openView.querySelectorAll('.row, .mrow')];
        if (rows[cur]) rows[cur].click();
    }
    if (e.key === 'ArrowLeft') changeTab(-1);
    if (e.key === 'ArrowRight') changeTab(1);
});

// ===================================================================
//  SKILL TABS
// ===================================================================
const tabs = document.querySelectorAll('.tab');
const skillPanels = document.querySelectorAll('.skill-panel');

tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.toggle('active', t === tab));
        skillPanels.forEach(p => p.classList.toggle('active', p.id === 'tab-' + tab.dataset.tab));
        blip(700, 950, 0.05);
    });
});

// ===================================================================
//  TYPING EFFECT (About page) - the words are in CONFIG at the top
// ===================================================================
const words = CONFIG.typingWords;
const typed = document.getElementById('typed');
let wordIndex = 0;
let charIndex = 0;
let deleting = false;

function type() {
    const word = words[wordIndex];
    typed.textContent = word.substring(0, charIndex);

    if (!deleting && charIndex < word.length) {
        charIndex++;
        setTimeout(type, 100);
    } else if (!deleting) {
        deleting = true;
        setTimeout(type, 1500);
    } else if (charIndex > 0) {
        charIndex--;
        setTimeout(type, 50);
    } else {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        setTimeout(type, 300);
    }
}

type();
