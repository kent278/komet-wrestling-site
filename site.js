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
