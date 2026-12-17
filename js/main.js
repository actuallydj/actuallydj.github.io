// Shared behaviour: footer year, scroll reveal, random fact button.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Random fact: reuse the text of the fact cards on facts.html
  var btn = document.getElementById('new-fact');
  var out = document.getElementById('fact-out');
  if (btn && out) {
    var facts = Array.prototype.map.call(document.querySelectorAll('.fact-card p'), function (p) { return p.textContent; });
    var last = -1;
    btn.addEventListener('click', function () {
      if (!facts.length) return;
      var i;
      do { i = Math.floor(Math.random() * facts.length); } while (facts.length > 1 && i === last);
      last = i;
      out.textContent = facts[i];
    });
  }

  if (reduce || !('IntersectionObserver' in window)) return;

  // Scroll reveal
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('[data-reveal]').forEach(function (el) {
    el.classList.add('reveal');
    io.observe(el);
  });
})();
