// Shared behaviour: footer year, scroll reveal, custom cursor.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Footer year
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  if (reduce) return; // no animations or cursor

  // Scroll reveal
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('[data-reveal]').forEach(function (el) {
      el.classList.add('reveal');
      io.observe(el);
    });
  }

  // Custom cursor (mouse / trackpad only)
  if (window.matchMedia('(pointer: fine)').matches) {
    var dot = document.createElement('div');
    dot.className = 'cursor';
    dot.setAttribute('aria-hidden', 'true');
    // Bent pole planted at the pointer, with a tiny vaulter on top
    dot.innerHTML = '<svg viewBox="0 0 64 64"><path d="M8 60 Q 14 24 50 14" fill="none" stroke="#ff6b4a" stroke-width="3.5" stroke-linecap="round"/>' +
      '<circle cx="8" cy="60" r="3" fill="#ff6b4a"/><circle cx="52" cy="8" r="5" fill="#ff6b4a"/>' +
      '<path d="M50 14 L44 22 M50 14 L58 18" stroke="#ff6b4a" stroke-width="2.5" stroke-linecap="round"/></svg>';
    document.body.appendChild(dot);
    document.documentElement.classList.add('has-cursor');
    document.addEventListener('mousemove', function (e) {
      dot.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
      dot.classList.add('on');
      dot.classList.toggle('big', !!e.target.closest('a, button, .card'));
    });
    document.addEventListener('mousedown', function () { dot.classList.add('down'); });
    document.addEventListener('mouseup', function () { dot.classList.remove('down'); });
    document.addEventListener('mouseleave', function () { dot.classList.remove('on'); });
  }
})();
