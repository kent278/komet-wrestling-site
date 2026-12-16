// Shared site script: phone menu toggle for the top navigation.
(function () {
  document.querySelectorAll('.nav-toggle').forEach(function (btn) {
    var head = btn.closest('.masthead');
    btn.addEventListener('click', function () {
      var open = head.classList.toggle('nav-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    head.querySelectorAll('nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        head.classList.remove('nav-open');
        btn.setAttribute('aria-expanded', 'false');
      });
    });
  });
})();

// Click counter: each tap on a link, button, score, bracket or the name search
// sends one anonymous line (what was tapped and on which page) to the private
// visitor page. Runs first so the viewer and search handlers can't hide taps.
(function () {
  var URL_C = 'https://stats.kometwrestling.com/c';
  var page = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') || '/';
  function send(k, l) {
    if (!l) return;
    var body = JSON.stringify({ k: k, l: l, p: page });
    try { if (navigator.sendBeacon && navigator.sendBeacon(URL_C, body)) return; } catch (e) {}
    try { fetch(URL_C, { method: 'POST', body: body, keepalive: true, mode: 'no-cors' }); } catch (e) {}
  }
  function text(el) {
    var t = el.innerText || el.getAttribute('aria-label') || el.title || (el.querySelector('img') || {}).alt || '';
    return t.replace(/\s+/g, ' ').trim().slice(0, 60);
  }
  function who(el) {
    var row = el.closest('li, tr');
    var n = row && row.querySelector('.c-name, .l-name, .opp, .r-opp');
    return n ? n.textContent.replace(/State champ/, '').replace(/\s+/g, ' ').trim() : '';
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('a[href], button, .find-results li');
    if (!el || el.closest('[role=dialog]')) return;
    if (el.matches('.find-results li')) {
      lookedUp((el.querySelector('b') || {}).textContent);
      return send('Name search', "Opened a wrestler's stats");
    }
    var t = text(el), href = el.getAttribute('href') || '';
    if (el.tagName === 'A' && el.origin === location.origin && /\.(jpe?g|png|gif|webp|pdf)$/i.test(el.pathname)) {
      var kind = /\/brackets\//.test(el.pathname) ? 'Bracket' : /\/results\//.test(el.pathname) ? 'Score sheet' : 'Photo';
      var w = who(el);
      return send(kind, w && w.indexOf(t) < 0 ? w + ' ' + t : (t || el.pathname.split('/').pop()));
    }
    if (el.tagName === 'A' && el.origin !== location.origin) return send('Outside link', t + ' (' + el.hostname.replace(/^www\./, '') + ')');
    if (el.classList.contains('tier')) return send('Donate', t);
    if (el.tagName === 'A' && /^#/.test(href)) return send('Jump on page', t);
    send(el.tagName === 'BUTTON' ? 'Button' : 'Link', t);
  }, true);
  // Names: once typing settles, a search that narrows to one or two wrestlers
  // (or a tap on a result) counts as looking that wrestler up; a search with no
  // match keeps what was typed, so missing alumni show up too. Once per page.
  var find = document.getElementById('find-name'), timer = null, sent = false, seen = {};
  function lookedUp(name) {
    name = (name || '').replace(/\s+/g, ' ').trim();
    if (!name || seen['L' + name]) return;
    seen['L' + name] = 1;
    send('Looked up', name);
  }
  if (find) find.addEventListener('input', function () {
    clearTimeout(timer);
    var q = find.value.replace(/\s+/g, ' ').trim();
    if (q.length < 3) return;
    timer = setTimeout(function () {
      if (!sent) { sent = true; send('Name search', 'Searched for a name'); }
      var names = Array.prototype.map.call(document.querySelectorAll('.find-results li b'), function (b) { return b.textContent; });
      if (names.length && names.length <= 2) names.forEach(lookedUp);
      else if (!names.length && !seen['N' + q.toLowerCase()]) { seen['N' + q.toLowerCase()] = 1; send('No match', q.slice(0, 40)); }
    }, 1500);
  });
  document.addEventListener('submit', function (e) {
    send('Form', e.target.id === 'alumni-form' ? 'Sign-up form sent' : (e.target.id || 'Form') + ' sent');
  }, true);
})();

// Score sheets, brackets and clippings open in a viewer over the page instead
// of a new tab or window. Runs before the per-page bracket popup handler and
// stops it. A bracket PDF shows its picture copy (same name, .png); the big
// multi-page bracket books have none, so the viewer offers the PDF instead.
// Cmd/ctrl-click still opens a new tab; outside sites are untouched.
(function () {
  var box, img, pdf;
  function close() {
    box.style.display = 'none';
    pdf.style.display = 'none';
    img.removeAttribute('src');
    document.body.style.overflow = '';
  }
  function build() {
    box = document.createElement('div');
    box.setAttribute('role', 'dialog');
    box.style.cssText = 'display:none;position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.85);align-items:center;justify-content:center;padding:56px 16px 16px;cursor:zoom-out;';
    img = document.createElement('img');
    img.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain;border-radius:6px;box-shadow:0 10px 40px rgba(0,0,0,.6);background:#fff;';
    pdf = document.createElement('a');
    pdf.target = '_blank';
    pdf.textContent = 'Open the full bracket book (PDF)';
    pdf.style.cssText = 'display:none;padding:14px 22px;border-radius:6px;background:#fff;color:#1a2a6c;font:600 16px system-ui,sans-serif;text-decoration:none;';
    pdf.addEventListener('click', function (e) { e.stopPropagation(); setTimeout(close, 0); });
    img.addEventListener('error', function () {
      if (!img.getAttribute('src')) return;
      img.style.display = 'none';
      pdf.style.display = '';
    });
    var x = document.createElement('button');
    x.type = 'button';
    x.setAttribute('aria-label', 'Close');
    x.textContent = '\u00d7';
    x.style.cssText = 'position:fixed;top:8px;right:12px;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.15);color:#fff;font-size:30px;line-height:44px;cursor:pointer;';
    box.appendChild(img);
    box.appendChild(pdf);
    box.appendChild(x);
    box.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.style.display !== 'none') close(); });
    document.body.appendChild(box);
  }
  document.addEventListener('click', function (e) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.origin !== location.origin || !/\.(jpe?g|png|gif|webp|pdf)$/i.test(a.pathname)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!box) build();
    pdf.href = a.href;
    img.style.display = '';
    img.src = a.href.replace(/\.pdf$/i, '.png');
    img.alt = a.textContent.trim();
    box.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }, true);
})();

// Name search on the home page: each result shows that wrestler's stats from
// the season rosters (weight, grade, record, state finish per year) plus a
// career line. Details open on their own for one or two matches, or on a tap.
(function () {
  var results = document.querySelector('.find-results');
  if (!results) return;
  var roster = null, leaders = {};
  fetch('data/roster-lookup.json').then(function (r) { return r.json(); }).then(function (d) { roster = d; draw(); });
  fetch('data/career-leaders.json').then(function (r) { return r.json(); }).then(function (d) {
    d.forEach(function (w) { leaders[w.name.toLowerCase()] = w; });
    draw();
  });

  var css = document.createElement('style');
  css.textContent =
    '.find-results li{flex-direction:column;align-items:stretch;gap:6px}' +
    '.find-results .fr-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:10px}' +
    '.fr-sum{color:#c9cee0;font-size:15px}' +
    '.fr-sum strong{color:#fff}' +
    '.fr-rows{display:none;margin:6px 0 2px;border-top:1px solid rgba(255,255,255,.12)}' +
    '.fr-open .fr-rows{display:block}' +
    '.fr-row{display:grid;grid-template-columns:56px 1fr 1fr 1fr 1.6fr;gap:8px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.07);font-size:14px;color:#dfe2ee}' +
    '.fr-row.fr-th{color:#8fa3e8;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase}' +
    '.fr-row .fr-gold{color:#f2c94c;font-weight:700}' +
    '.fr-more{color:#8fa3e8;font-size:13px}' +
    '@media (max-width:520px){.fr-row{grid-template-columns:44px .8fr .8fr 1fr 1.4fr;font-size:13px}}';
  document.head.appendChild(css);

  function rec(s) {
    var m = /^(\d+)-(\d+)(?:-(\d+))?/.exec(s || '');
    return m ? [+m[1], +m[2], +(m[3] || 0)] : null;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pct(w, l, t) {
    var n = w + l + t;
    return n ? ' (<strong>' + (100 * w / n).toFixed(1).replace(/\.0$/, '') + '%</strong> wins)' : '';
  }
  function lbs(w) { return w ? w.replace('#', '') + ' lbs' : ''; }

  function summary(name, seasons) {
    var lead = leaders[name.toLowerCase()];
    var w = 0, l = 0, t = 0, have = 0;
    seasons.forEach(function (s) { var r = rec(s.record); if (r) { w += r[0]; l += r[1]; t += r[2]; have++; } });
    var bits = [];
    if (lead) bits.push('Career <strong>' + lead.wins + '-' + lead.losses + '</strong>' + pct(lead.wins, lead.losses, 0));
    else if (have) bits.push('<strong>' + w + '-' + l + (t ? '-' + t : '') + '</strong>' + pct(w, l, t) + ' in ' + have + (have === 1 ? ' season' : ' seasons') + ' on file');
    var weights = seasons.map(function (s) { return parseInt(s.weight, 10); }).filter(function (n) { return n; });
    if (weights.length) {
      var lo = Math.min.apply(null, weights), hi = Math.max.apply(null, weights);
      bits.push(lo === hi ? lo + ' lbs' : lo + ' to ' + hi + ' lbs');
    }
    var titles = seasons.filter(function (s) { return /^1st/.test(s.state); }).length;
    var placed = seasons.filter(function (s) { return /state/i.test(s.state); }).length;
    if (titles) bits.push('<strong>' + (titles > 1 ? titles + 'x ' : '') + 'state champion</strong>');
    else if (placed) bits.push(placed + 'x at state');
    return bits.join(' &middot; ');
  }

  function rows(seasons) {
    return '<div class="fr-row fr-th"><span>Year</span><span>Weight</span><span>Grade</span><span>Record</span><span>State</span></div>' +
      seasons.map(function (s) {
        return '<div class="fr-row"><span>' + s.year + '</span><span>' + esc(lbs(s.weight)) + '</span><span>' + esc(s.grade) + '</span><span>' + esc(s.record) +
          '</span><span' + (/^1st/.test(s.state) ? ' class="fr-gold"' : '') + '>' + esc(s.state) + '</span></div>';
      }).join('');
  }

  function draw() {
    if (!roster) return;
    var items = results.querySelectorAll('li');
    items.forEach(function (li) {
      if (li.querySelector('.fr-sum')) return;
      var b = li.querySelector('b');
      if (!b) return;
      var seasons = (roster[b.textContent.trim().toLowerCase()] || []).slice().sort(function (a, c) { return a.year - c.year; });
      var head = document.createElement('div');
      head.className = 'fr-head';
      while (li.firstChild) head.appendChild(li.firstChild);
      li.appendChild(head);
      var sum = document.createElement('div');
      sum.className = 'fr-sum';
      var line = seasons.length ? summary(b.textContent.trim(), seasons) : '';
      sum.innerHTML = line || '<span class="fr-more">No season stats on file yet.</span>';
      if (seasons.length) sum.innerHTML += ' <span class="fr-more">&middot; season by season</span>';
      li.appendChild(sum);
      if (seasons.length) {
        var box = document.createElement('div');
        box.className = 'fr-rows';
        box.innerHTML = rows(seasons);
        li.appendChild(box);
      }
    });
    if (items.length && items.length <= 2) items.forEach(function (li) { if (li.querySelector('.fr-rows')) li.classList.add('fr-open'); });
  }
  new MutationObserver(draw).observe(results, { childList: true });

  // Tapping a result opens its season-by-season stats instead of scrolling
  // away to the year grid; the matching years still light up.
  document.addEventListener('click', function (e) {
    var li = e.target.closest && e.target.closest('.find-results li');
    if (!li || e.target.closest('a') || !li.querySelector('.fr-rows')) return;
    e.stopImmediatePropagation();
    li.classList.toggle('fr-open');
    li.dispatchEvent(new MouseEvent('mouseenter'));
  }, true);
})();
