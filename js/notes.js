// Loads posts.json and renders an expandable list of notes.
(function () {
  var list = document.getElementById('posts');
  if (!list) return;

  function el(tag, text, cls) {
    var n = document.createElement(tag);
    if (text) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }

  fetch('posts.json')
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (posts) {
      posts.sort(function (a, b) { return b.date.localeCompare(a.date); });
      list.textContent = '';
      posts.forEach(function (p, i) {
        var art = el('article', '', 'post');
        var time = el('time', p.date);
        time.setAttribute('datetime', p.date);
        var btn = el('button', p.title);
        btn.type = 'button';
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-controls', 'post-' + i);
        var body = el('div', '', 'body');
        body.id = 'post-' + i;
        body.hidden = true;
        (p.body || []).forEach(function (t) { body.appendChild(el('p', t)); });
        btn.addEventListener('click', function () {
          var open = btn.getAttribute('aria-expanded') === 'true';
          btn.setAttribute('aria-expanded', String(!open));
          body.hidden = open;
        });
        art.append(time, btn, el('p', p.summary, 'summary'), body);
        list.appendChild(art);
      });
    })
    .catch(function () {
      list.textContent = '';
      list.appendChild(el('p', 'Sorry, the notes could not be loaded right now. Please try again later.'));
    });
})();
