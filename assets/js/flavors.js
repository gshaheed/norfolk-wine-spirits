/* Flavors & Tasting Profiles Atlas + Interactive Sensory Note Explorer. */
(function () {
  'use strict';
  var N = window.NWS, $ = N.$, $$ = N.$$, esc = N.esc, KN = N.KN;
  var dept = N.params.get('dept') || 'whisky';
  var activeNote = (N.params.get('note') || '').toLowerCase();

  function renderProfiles() {
    var list = (KN.flavorProfiles || []).filter(function (f) { return f.dept === dept; });
    var grid = $('#flavor-cards');
    grid.style.gridTemplateColumns = list.length >= 5 ? '' : 'repeat(' + Math.max(2, list.length) + ', minmax(0, 1fr))';
    grid.innerHTML = list.map(function (fp) {
      var matches = (window.CATALOG || []).filter(function (i) { return N.profileOf(i).family === fp.name; });
      return '<a class="fcard" href="shop.html?drawer=' + encodeURIComponent(dept) + '&amp;flavor%5B%5D=' + encodeURIComponent(fp.name) + '">' +
        '<div class="fcard__head" style="--fc:' + fp.color + '"><span class="fcard__k">Tasting Profile</span><h3>' + esc(fp.name) + '</h3><p>' + esc(fp.tagline) + '</p></div>' +
        '<div class="fcard__body"><p>' + esc(fp.summary) + '</p>' +
        '<p style="font-size:12.5px;color:var(--muted)"><b>Typical casks / style:</b> ' + esc(fp.casks) + '</p>' +
        '<div class="fcard__notes">' + (fp.notes || []).slice(0, 5).map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('') + '</div>' +
        '<div class="fcard__foot"><span>' + matches.length + ' bottles in preview</span><span>Shop profile →</span></div></div></a>';
    }).join('');
    $$('[data-fdept]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-fdept') === dept ? 'true' : 'false'); });
  }

  /* Interactive Note Explorer across all 76 products */
  var CURATED_NOTES = ['smoke', 'peat', 'vanilla', 'oak', 'caramel', 'citrus', 'orange', 'apple', 'honey', 'raisin', 'chocolate', 'cinnamon', 'pepper', 'sherry', 'cherry', 'pine', 'grapefruit', 'salt', 'toffee', 'floral'];
  function matchingByNote(note) {
    var cat = (window.CATALOG || []).filter(function (i) { return i.stock !== 'out'; });
    if (!note) return cat.filter(function (i) { return i.pick || i.category === dept; }).slice(0, 8);
    return cat.filter(function (i) {
      var p = N.profileOf(i);
      var hay = [p.family, p.secondary, p.caskFamily, p.peated ? 'peat smoke' : ''].concat(p.topNotes || []).join(' ').toLowerCase();
      return hay.indexOf(note) > -1;
    });
  }
  function renderNotes() {
    var cloud = $('#note-cloud'), status = $('#note-status'), res = $('#note-results');
    cloud.innerHTML = '<button type="button" class="note-chip" data-note="" aria-pressed="' + (!activeNote) + '">Featured picks</button>' +
      CURATED_NOTES.map(function (w) {
        return '<button type="button" class="note-chip" data-note="' + esc(w) + '" aria-pressed="' + (activeNote === w) + '">' + esc(w.charAt(0).toUpperCase() + w.slice(1)) + '</button>';
      }).join('');
    var hits = matchingByNote(activeNote);
    status.textContent = activeNote ? hits.length + ' bottle' + (hits.length === 1 ? '' : 's') + ' featuring “' + activeNote + '” notes:' : 'Select a tasting note above, or browse featured selections below:';
    res.innerHTML = hits.length ? hits.slice(0, 8).map(function (i) { return N.card(i); }).join('') :
      '<p style="grid-column:1/-1;color:var(--muted)">No bottles in the preview snapshot carry that exact note—try another descriptor or search the full shop.</p>';
    if (window.NWSCompare) window.NWSCompare.paint();
  }

  $('#flavor-dept-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-fdept]'); if (!b) return;
    dept = b.getAttribute('data-fdept'); renderProfiles(); renderNotes();
  });
  $('#note-cloud').addEventListener('click', function (e) {
    var b = e.target.closest('[data-note]'); if (!b) return;
    activeNote = b.getAttribute('data-note'); renderNotes();
  });

  renderProfiles();
  renderNotes();
})();
