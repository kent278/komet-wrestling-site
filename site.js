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
