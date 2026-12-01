
(function () {
  var page = document.body.dataset.page;
  if (!page) return;

  var TRACKS = [
    { name: 'Lofi Beat #1', image: 'images/lofi1.png' },
    { name: 'Lofi Beat #2', image: 'images/lofi2.jpg' },
    { name: 'Lofi Beat #3', image: 'images/lofi3.jpg' },
    { name: 'Raining',      image: 'images/raining.jpg' },
    { name: 'White Noise',  image: 'images/whitenoise.jpg' },
    { name: 'Brown Noise',  image: 'images/brownnoise.jpg' }
  ];

  var THEMES = { 'default': 'Default', 'dark-default': 'Dark Default', 'aurora': 'Aurora', 'dark-aurora': 'Dark Aurora' };
  var DEF_TITLE = 'What good is writing anyway?';
  var DEF_BODY = 'Several surveys conducted in 2024 and 2025 revealed that a significant majority of students are using AI in their studies. A global survey by the Digital Education Council found that 86% of students use AI in their studies, with 54% using it weekly and nearly one in four using it daily. This rapid increase in student AI adoption in a short period highlights the growing importance of AI in the student learning experience.\nStudents are using a variety of AI tools to support their studies, with ChatGPT emerging as the most popular, followed by Grammarly and Microsoft Copilot. These tools are being used for a wide range of tasks, including:';
  var DEF_LIST_TITLE = '2026 BUCKET LIST';
  var DEF_LIST_ITEMS = ['Watch the sunrise', 'Watch the sunset at the beach', 'Try a new restaurant', "Try a food I've never had"];
  var WIDGET_LIST_ITEMS = 4;
  var TRACK_SECONDS = 180;       
  var TOAST_MS = 2000;
  var WIDGET_PREVIEW_CHARS = 130;

  var $ = function (s) { return document.querySelector(s); };
  var save = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var load = function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } };
  var n = TRACKS.length;
  var len = function (i) { return TRACKS[i].seconds || TRACK_SECONDS; };
  var fmt = function (s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
  var cls = function (i) { return 'cover-' + ((i % 6) + 1); };
  var img = function (i) { return '<img src="' + TRACKS[i].image + '" alt="" onerror="this.remove()">'; };

  function loadList() {
    try { var o = JSON.parse(load('jn-list', '')); if (o && Array.isArray(o.items)) return o; } catch (e) {}
    return { title: DEF_LIST_TITLE, items: DEF_LIST_ITEMS.map(function (t) { return { t: t, d: false }; }) };
  }
  var saveList = function (o) { save('jn-list', JSON.stringify(o)); };

  var albums = TRACKS.map(function (t, i) {
    return '<button type="button" class="album" data-i="' + i + '"><div class="cover ' + cls(i) + '">' + img(i) + '</div><small>' + t.name + '</small></button>';
  }).join('');
  var thumbs = Object.keys(THEMES).map(function (k) {
    return '<div class="col-6"><button type="button" class="jn-theme" data-theme="' + k + '"><div class="thumb bg-' + k + '"><span>JamNook</span></div>' + THEMES[k] + '</button></div>';
  }).join('');

  document.body.insertAdjacentHTML('beforeend',
    '<nav class="jn-rail" aria-label="Main">' +
      '<a href="home.html" class="jn-logo" title="Home" aria-label="Home"></a>' +
      '<a href="widgets.html" class="jn-iconbtn' + (page === 'widgets' ? ' active' : '') + '" title="My notes" aria-label="My notes"><i class="bi bi-sticky-fill"></i></a>' +
      '<button type="button" class="jn-iconbtn" data-bs-toggle="offcanvas" data-bs-target="#musicPanel" title="Music" aria-label="Open music bar"><i class="bi bi-music-note-beamed"></i></button>' +
    '</nav>' +
    '<button type="button" class="jn-iconbtn jn-brush" data-bs-toggle="modal" data-bs-target="#appearModal" title="Appearance" aria-label="Change appearance"><i class="bi bi-brush-fill"></i></button>' +
    '<button type="button" class="jn-vinyl" id="vinyl" hidden data-bs-toggle="offcanvas" data-bs-target="#musicPanel" aria-label="Open music bar"><span class="jn-vcover" id="vcover"></span></button>' +
    '<div class="offcanvas offcanvas-start jn-music" data-bs-scroll="true" data-bs-backdrop="false" tabindex="-1" id="musicPanel" aria-label="Music bar">' +
      '<div class="offcanvas-header"><a href="home.html" class="jn-logo" aria-label="Home"></a>' +
      '<button type="button" class="jn-close" data-bs-dismiss="offcanvas" aria-label="Close music bar"><i class="bi bi-caret-left-fill"></i></button></div>' +
      '<div class="offcanvas-body">' +
        '<a href="notes.html" class="jn-pill"><i class="bi bi-sticky-fill"></i>Create a Note</a>' +
        '<button type="button" class="jn-pill" id="playMusic"><i class="bi bi-music-note-beamed"></i>Play Music</button>' +
        '<div class="btn-group jn-controls" role="group" aria-label="Player controls">' +
          '<button type="button" class="btn" id="prev" aria-label="Previous"><i class="bi bi-skip-start-fill"></i></button>' +
          '<button type="button" class="btn" id="pp" aria-label="Play or pause"><i class="bi bi-pause-fill" id="ppIcon"></i></button>' +
          '<button type="button" class="btn" id="next" aria-label="Next"><i class="bi bi-skip-end-fill"></i></button></div>' +
        '<div class="progress jn-progress" role="progressbar" aria-label="Song progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="progress-bar" id="pBar" style="width:0%"></div></div>' +
        '<div class="jn-time"><span id="tNow">0:00</span><span id="tAll">0:00</span></div>' +
        '<div class="jn-albums">' + albums + '</div>' +
      '</div></div>' +
    '<div class="modal fade" id="appearModal" tabindex="-1" aria-labelledby="appearTitle" aria-hidden="true"><div class="modal-dialog modal-dialog-centered modal-lg"><div class="modal-content">' +
      '<div class="modal-header"><h2 class="modal-title h5" id="appearTitle">Appearance</h2><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>' +
      '<div class="modal-body"><div class="row g-4">' + thumbs + '</div></div></div></div></div>' +
    '<div class="toast-container position-fixed bottom-0 start-50 translate-middle-x p-3" style="z-index:1100"><div id="toast" class="toast text-bg-dark border-0" role="status" aria-live="polite" aria-atomic="true"><div class="toast-body" id="toastText"></div></div></div>');

  document.querySelectorAll('.jn-rail [title], .jn-brush').forEach(function (el) { new bootstrap.Tooltip(el, { placement: el.classList.contains('jn-brush') ? 'left' : 'right' }); });
  var toast = new bootstrap.Toast($('#toast'), { delay: TOAST_MS });
  var say = function (m) { $('#toastText').textContent = m; toast.show(); };

  function setTheme(t, announce) {
    document.body.dataset.theme = t; save('jn-theme', t);
    document.querySelectorAll('.jn-theme').forEach(function (b) { b.classList.toggle('active', b.dataset.theme === t); });
    if (announce) say('Appearance: ' + THEMES[t]);
  }
  setTheme(load('jn-theme', 'default'));
  document.querySelectorAll('.jn-theme').forEach(function (b) {
    b.addEventListener('click', function () { setTheme(b.dataset.theme, true); bootstrap.Modal.getInstance($('#appearModal')).hide(); });
  });

  var track = Math.min(+load('jn-track', 0), n - 1), started = load('jn-started', '0') === '1', playing = load('jn-playing', '0') === '1';
  var elapsed = Math.min(+load('jn-elapsed', 0) || 0, len(track));
  function drawBar() {
    var pct = Math.min(100, elapsed / len(track) * 100);
    $('#pBar').style.width = pct + '%'; $('.jn-progress').setAttribute('aria-valuenow', Math.round(pct));
    $('#tNow').textContent = fmt(elapsed); $('#tAll').textContent = fmt(len(track));
  }
  function render() {
    $('#vinyl').hidden = !(started && playing); $('#vinyl').className = 'jn-vinyl' + (playing ? '' : ' paused');
    $('#vcover').className = 'jn-vcover ' + cls(track); $('#vcover').innerHTML = img(track);
    $('#ppIcon').className = 'bi ' + (playing ? 'bi-pause-fill' : 'bi-play-fill');
    document.querySelectorAll('.album').forEach(function (a, i) { a.classList.toggle('active', started && i === track); });
    save('jn-track', track); save('jn-started', started ? '1' : '0'); save('jn-playing', playing ? '1' : '0'); save('jn-elapsed', elapsed); drawBar();
  }
  function play(i) {
    var ni = (i + n) % n;
    if (ni !== track || !started) elapsed = 0;
    track = ni; started = playing = true; render(); say('Now playing: ' + TRACKS[track].name);
  }
  document.querySelectorAll('.album').forEach(function (a) { a.addEventListener('click', function () { play(+a.dataset.i); }); });
  $('#playMusic').addEventListener('click', function () { play(track); });
  $('#prev').addEventListener('click', function () { play(track - 1); });
  $('#next').addEventListener('click', function () { play(track + 1); });
  $('#pp').addEventListener('click', function () { if (!started) { play(track); } else { playing = !playing; render(); } });
  render();
  setInterval(function () {
    if (!(started && playing)) return;
    elapsed++;
    if (elapsed >= len(track)) { play(track + 1); return; }
    save('jn-elapsed', elapsed); drawBar();
  }, 1000);

  if (page === 'notes') {
    var t = $('#noteTitle'), b = $('#noteBody');
    t.value = load('jn-note-title', DEF_TITLE); b.value = load('jn-note-body', DEF_BODY);
    t.addEventListener('input', function () { save('jn-note-title', t.value); });
    b.addEventListener('input', function () { save('jn-note-body', b.value); });
    var setFont = function (f) {
      t.style.fontFamily = b.style.fontFamily = f; save('jn-font', f);
      document.querySelectorAll('#fontList button').forEach(function (x) { x.classList.toggle('active', x.dataset.font === f); });
    };
    setFont(load('jn-font', 'Halant, serif'));
    document.querySelectorAll('#fontList button').forEach(function (x) { x.addEventListener('click', function () { setFont(x.dataset.font); }); });
  }

  if (page === 'widgets') {
    $('#wTitle').textContent = load('jn-note-title', DEF_TITLE);
    $('#wBody').textContent = load('jn-note-body', DEF_BODY).slice(0, WIDGET_PREVIEW_CHARS) + '..........';
    var L = loadList(), lbox = $('#lItems');
    $('#lTitle').textContent = L.title;
    L.items.slice(0, WIDGET_LIST_ITEMS).forEach(function (it, i) {
      var d = document.createElement('div'), c = document.createElement('input'), l = document.createElement('label');
      d.className = 'form-check'; c.type = 'checkbox'; c.className = 'form-check-input'; c.id = 'w' + i; c.checked = it.d;
      l.className = 'form-check-label'; l.htmlFor = c.id; l.textContent = it.t || '(empty)';
      c.addEventListener('change', function () { it.d = c.checked; saveList(L); });
      d.appendChild(c); d.appendChild(l); lbox.appendChild(d);
    });
    if (L.items.length > WIDGET_LIST_ITEMS) lbox.insertAdjacentHTML('beforeend', '<p class="mb-0 mt-1">..........</p>');
  }

  if (page === 'list') {
    var data = loadList(), wrap = $('#listWrap'), lt = $('#listTitle'), ul = $('#listItems');
    lt.value = data.title;
    lt.addEventListener('input', function () { data.title = lt.value; saveList(data); });
    var draw = function () {
      ul.innerHTML = '';
      data.items.forEach(function (it, i) {
        var li = document.createElement('li'), c = document.createElement('input'), t = document.createElement('input'), x = document.createElement('button');
        li.className = 'list-group-item d-flex align-items-center gap-2';
        c.type = 'checkbox'; c.className = 'form-check-input mt-0'; c.checked = it.d; c.setAttribute('aria-label', 'Done');
        t.type = 'text'; t.className = 'form-control jn-item' + (it.d ? ' done' : ''); t.value = it.t; t.setAttribute('aria-label', 'Item');
        x.type = 'button'; x.className = 'btn btn-sm jn-del'; x.setAttribute('aria-label', 'Remove item'); x.innerHTML = '<i class="bi bi-x-lg"></i>';
        c.addEventListener('change', function () { it.d = c.checked; t.classList.toggle('done', it.d); saveList(data); });
        t.addEventListener('input', function () { it.t = t.value; saveList(data); });
        x.addEventListener('click', function () { data.items.splice(i, 1); saveList(data); draw(); });
        li.appendChild(c); li.appendChild(t); li.appendChild(x); ul.appendChild(li);
      });
    };
    draw();
    $('#addItem').addEventListener('click', function () {
      data.items.push({ t: '', d: false }); saveList(data); draw();
      var all = ul.querySelectorAll('.jn-item'); all[all.length - 1].focus();
    });
    var setListFont = function (f) {
      wrap.style.setProperty('--list-font', f); save('jn-list-font', f);
      document.querySelectorAll('#fontList button').forEach(function (x) { x.classList.toggle('active', x.dataset.font === f); });
    };
    setListFont(load('jn-list-font', 'Inter, sans-serif'));
    document.querySelectorAll('#fontList button').forEach(function (x) { x.addEventListener('click', function () { setListFont(x.dataset.font); }); });
  }
})();
