(function () {
  function init() {
    var box = document.getElementById('pub-tools');
    if (!box) return;
    var col = box.parentNode;
    var cards = Array.prototype.slice.call(col.querySelectorAll('.pubcard'));
    if (!cards.length) return;
    var after = [];
    for (var n = box.nextElementSibling; n; n = n.nextElementSibling) after.push(n);

    var years = {};
    cards.forEach(function (c, i) { c._i = i; var y = c.getAttribute('data-year'); if (y) years[y] = 1; });
    var yearOpts = Object.keys(years).sort().reverse().map(function (y) { return '<option value="' + y + '">' + y + '</option>'; }).join('');

    var sel = 'padding:6px 8px;border:1px solid #c9d6e6;border-radius:6px;background:#fff;font-size:13px;color:#1f2937;min-width:0;max-width:100%';
    var lab = 'display:flex;flex-direction:column;gap:3px;font-size:11px;font-weight:600;letter-spacing:.5px;color:#0b3d6e;text-transform:uppercase;flex:1 1 130px';
    box.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end">' +
      '<label style="' + lab + '">Type<select id="pf-type" style="' + sel + '"><option value="">All types</option><option value="article">Research article</option><option value="review">Review article</option><option value="chapter">Book chapter</option><option value="thesis">Thesis / monograph</option><option value="popular">Popular article</option></select></label>' +
      '<label style="' + lab + '">Author role<select id="pf-role" style="' + sel + '"><option value="">All roles</option><option value="first">First author (incl. joint first)</option><option value="joint">Joint first author only</option><option value="corr">Corresponding author</option><option value="firstcorr">First or corresponding</option><option value="co">Co-author</option></select></label>' +
      '<label style="' + lab + '">Quartile<select id="pf-q" style="' + sel + '"><option value="">All</option><option>Q1</option><option>Q2</option><option>Q3</option><option>Q4</option></select></label>' +
      '<label style="' + lab + '">Year<select id="pf-year" style="' + sel + '"><option value="">All years</option>' + yearOpts + '</select></label>' +
      '<label style="' + lab + '">Sort by<select id="pf-sort" style="' + sel + '"><option value="">Year (newest first)</option><option value="year-asc">Year (oldest first)</option><option value="if-desc">Impact factor (high to low)</option><option value="if-asc">Impact factor (low to high)</option><option value="title">Title (A to Z)</option></select></label>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:10px">' +
      '<input id="pf-search" type="search" placeholder="Search title, journal or co-author" style="' + sel + ';flex:1 1 240px">' +
      '<button id="pf-reset" type="button" style="padding:6px 14px;border:0;border-radius:6px;background:#0b3d6e;color:#fff;font-size:13px;cursor:pointer">Reset</button>' +
      '<span id="pf-count" style="font-size:13px;color:#374151"></span>' +
      '</div>';

    var flat = document.createElement('div');
    flat.id = 'pf-flat';
    flat.style.display = 'none';
    box.parentNode.insertBefore(flat, box.nextSibling);

    function $(id) { return document.getElementById(id); }
    function match(c, f) {
      var role = ' ' + (c.getAttribute('data-role') || '') + ' ';
      if (f.type && c.getAttribute('data-type') !== f.type) return false;
      if (f.q && c.getAttribute('data-q') !== f.q) return false;
      if (f.year && c.getAttribute('data-year') !== f.year) return false;
      if (f.role === 'first' && role.indexOf(' first ') < 0) return false;
      if (f.role === 'joint' && role.indexOf(' joint ') < 0) return false;
      if (f.role === 'corr' && role.indexOf(' corr ') < 0) return false;
      if (f.role === 'firstcorr' && role.indexOf(' first ') < 0 && role.indexOf(' corr ') < 0) return false;
      if (f.role === 'co' && (role.indexOf(' first ') >= 0 || role.indexOf(' corr ') >= 0)) return false;
      if (f.text && c.textContent.toLowerCase().indexOf(f.text) < 0) return false;
      return true;
    }
    function ifv(c) { var v = parseFloat(c.getAttribute('data-if')); return isNaN(v) ? null : v; }

    function apply() {
      var f = { type: $('pf-type').value, role: $('pf-role').value, q: $('pf-q').value, year: $('pf-year').value, text: $('pf-search').value.trim().toLowerCase() };
      var sort = $('pf-sort').value;
      var shown = cards.filter(function (c) { return match(c, f); });
      $('pf-count').textContent = 'Showing ' + shown.length + ' of ' + cards.length;
      if (!sort) {
        flat.style.display = 'none'; flat.innerHTML = '';
        after.forEach(function (e) { e.style.display = ''; });
        cards.forEach(function (c) { c.style.display = shown.indexOf(c) >= 0 ? '' : 'none'; });
        var filtering = f.type || f.role || f.q || f.year || f.text;
        // hide headings and banners whose section has no visible card
        var heads = after.filter(function (e) { return e.tagName === 'H2'; });
        heads.forEach(function (h) {
          var any = false;
          for (var s = h.nextElementSibling; s && s.tagName !== 'H2'; s = s.nextElementSibling) {
            if (s.classList && s.classList.contains('pubcard') && s.style.display !== 'none') { any = true; break; }
          }
          h.style.display = (!filtering || any) ? '' : 'none';
          var sp = h.querySelector('span');
          if (sp) { if (sp.getAttribute('data-orig') === null) sp.setAttribute('data-orig', sp.textContent); var cnt = 0; for (var s2 = h.nextElementSibling; s2 && s2.tagName !== 'H2'; s2 = s2.nextElementSibling) { if (s2.classList && s2.classList.contains('pubcard') && s2.style.display !== 'none') cnt++; } sp.textContent = filtering ? '(' + cnt + ')' : sp.getAttribute('data-orig'); }
        });
        after.forEach(function (e) {
          if (e.tagName !== 'H2' && !(e.classList && e.classList.contains('pubcard'))) e.style.display = filtering ? 'none' : '';
        });
        return;
      }
      shown.sort(function (a, b) {
        if (sort === 'year-asc') { var ya = +a.getAttribute('data-year') || 9999, yb = +b.getAttribute('data-year') || 9999; return ya - yb || b._i - a._i; }
        if (sort === 'title') return a.children[1].textContent.localeCompare(b.children[1].textContent);
        var x = ifv(a), y = ifv(b);
        if (x === null && y === null) return a._i - b._i;
        if (x === null) return 1;
        if (y === null) return -1;
        return sort === 'if-desc' ? y - x || a._i - b._i : x - y || a._i - b._i;
      });
      after.forEach(function (e) { e.style.display = 'none'; });
      flat.innerHTML = '';
      shown.forEach(function (c) { var k = c.cloneNode(true); k.style.display = ''; flat.appendChild(k); });
      flat.style.display = '';
    }

    ['pf-type', 'pf-role', 'pf-q', 'pf-year', 'pf-sort'].forEach(function (id) { $(id).addEventListener('change', apply); });
    $('pf-search').addEventListener('input', apply);
    $('pf-reset').addEventListener('click', function () {
      ['pf-type', 'pf-role', 'pf-q', 'pf-year', 'pf-sort', 'pf-search'].forEach(function (id) { $(id).value = ''; });
      apply();
    });
    apply();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
