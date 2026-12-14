/* Global Side-by-Side Bottle Comparison Tray & Modal (up to 3 bottles with overlaid sensory radar). */
(function () {
  'use strict';
  var KEY = 'nws.compare', COLORS = ['#c5863d', '#1b3f32', '#7a2232'];
  function read() {
    try {
      var v = JSON.parse(sessionStorage.getItem(KEY) || '[]');
      return Array.isArray(v) ? v.filter(function (id) { return window.NWS && window.NWS.find(id); }).slice(0, 3) : [];
    } catch (e) { return []; }
  }
  function save(list) {
    try { sessionStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
    paint();
  }
  function has(id) { return read().indexOf(id) > -1; }
  function toggle(id) {
    var N = window.NWS, list = read(), i = list.indexOf(id);
    if (i > -1) { list.splice(i, 1); save(list); N && N.toast('Removed from comparison.'); return false; }
    if (list.length >= 3) { N && N.toast('Compare up to 3 bottles at a time. Remove one to add another.'); return false; }
    list.push(id); save(list);
    var it = N && N.find(id);
    N && N.toast('Pinned to compare · ' + (it ? N.cardName(it) : id) + ' (' + list.length + '/3)');
    return true;
  }
  function clear() { save([]); }

  function pourCost(it) {
    if (it.price == null) return '—';
    var sz = (window.NWS.sizeOf(it) || it.name || '');
    var m = /(\d+(?:\.\d+)?)\s*(ml|cl|l)\b/i.exec(sz);
    var ml = m ? +m[1] * (m[2].toLowerCase() === 'l' ? 1000 : m[2].toLowerCase() === 'cl' ? 10 : 1) : (it.category === 'whisky' || it.category === 'wine' ? 750 : null);
    if (!ml) return '—';
    var unit = it.category === 'wine' ? 148 : 44.36;
    var label = it.category === 'wine' ? ' / 5 oz glass' : ' / 1.5 oz pour';
    return window.NWS.money(it.price / (ml / unit)) + label;
  }

  function ensureTray() {
    var tray = document.getElementById('cmp-tray');
    if (!tray) {
      tray = document.createElement('aside');
      tray.id = 'cmp-tray'; tray.className = 'cmp-tray'; tray.hidden = true;
      tray.setAttribute('aria-label', 'Bottle comparison tray');
      document.body.appendChild(tray);
    }
    return tray;
  }
  function ensureModal() {
    var dlg = document.getElementById('compare-modal');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'compare-modal'; dlg.className = 'enc-modal';
      dlg.setAttribute('aria-labelledby', 'cmp-modal-h');
      document.body.appendChild(dlg);
      dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-close-cmp]')) dlg.close(); });
    }
    return dlg;
  }

  function paint() {
    var N = window.NWS; if (!N) return;
    var list = read();
    N.$$('[data-compare]').forEach(function (btn) {
      var on = list.indexOf(btn.getAttribute('data-compare')) > -1;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (btn.classList.contains('icard-cmp')) {
        var lbl = btn.querySelector('.icard-cmp__lbl');
        if (lbl) lbl.textContent = on ? 'Pinned' : 'Compare';
        else btn.textContent = on ? 'Pinned ✓' : 'Compare';
      } else if (btn.classList.contains('pdp-tool')) {
        var sp = btn.querySelector('span:last-child');
        if (sp) sp.textContent = on ? 'Pinned to compare' : 'Compare bottle';
      }
    });
    var tray = ensureTray();
    if (!list.length) { tray.hidden = true; tray.innerHTML = ''; return; }
    tray.hidden = false;
    tray.innerHTML = '<span style="font-weight:600;font-size:13px">Compare (' + list.length + '/3)</span>' +
      '<div class="cmp-tray__items">' + list.map(function (id) {
        var it = N.find(id);
        return '<span class="cmp-pill"><span>' + N.esc(it ? N.cardName(it).slice(0, 26) : id) + '</span><button type="button" data-cmp-rm="' + N.esc(id) + '" aria-label="Remove ' + N.esc(it ? N.cardName(it) : id) + '">×</button></span>';
      }).join('') + '</div>' +
      '<button type="button" class="btn btn-sm btn-copper" data-open-cmp' + (list.length < 2 ? ' disabled' : '') + '>' + (list.length < 2 ? 'Pick 1 more to compare' : 'Compare Side by Side') + '</button>' +
      '<button type="button" class="util-link" data-cmp-clear style="color:var(--on-night-2)">Clear</button>';
  }

  function openModal() {
    var N = window.NWS, list = read().map(N.find).filter(Boolean);
    if (list.length < 2) { N.toast('Pin at least 2 bottles to compare side by side.'); return; }
    var dlg = ensureModal();
    var profs = list.map(N.profileOf);
    var sameAxes = profs.every(function (p) { return (p.radarAxes || []).join('|') === (profs[0].radarAxes || []).join('|'); });
    var radarHtml = sameAxes ? '<div class="cmp-radar-wrap">' +
      N.radarSvg(profs[0].radarAxes, list.map(function (it, idx) { return { values: profs[idx].radar, color: COLORS[idx] }; }), 290) +
      '<div class="cmp-legend"><p class="kicker" style="text-transform:uppercase;letter-spacing:.12em">Sensory Overlap</p>' +
      list.map(function (it, idx) { return '<span><i style="--lc:' + COLORS[idx] + '"></i>' + N.esc(N.cardName(it)) + '</span>'; }).join('') +
      '</div></div>' : '';

    var rows = [
      ['Flavor Profile', function (it, p) { return N.flavorPill(p, true) + (p.secondary ? '<div style="margin-top:6px;font-size:12.5px;color:var(--muted)">Secondary: ' + N.esc(p.secondary) + '</div>' : ''); }],
      ['Price', function (it) { return '<strong>' + (it.price == null ? '—' : N.money(it.price)) + '</strong>' + (it.wasPrice ? ' <s style="color:var(--muted)">' + N.money(it.wasPrice) + '</s>' : ''); }],
      ['Cost per Pour', function (it) { return N.esc(pourCost(it)); }],
      ['Strength / Proof', function (it, p) { var a = N.abvOf(it) || p.abv; if (!a) return '—'; var v = parseFloat(a); return N.esc(a + ' ABV') + (it.category === 'whisky' || it.category === 'spirits' ? ' (' + Math.round(v * 20) / 10 + ' proof)' : ''); }],
      ['Age', function (it) { var a = N.ageOf(it); return a ? N.esc(a + ' years') : 'No age stated'; }],
      ['Region / Origin', function (it, p) { return N.esc(N.regionOf(it) || p.region || it.origin || '—'); }],
      ['Cask & Style', function (it, p) { return N.esc([p.caskFamily && p.caskFamily + ' cask', p.peated ? 'Peated' : '', p.ncf ? 'Non-chill filtered' : '', p.naturalColor ? 'Natural colour' : ''].filter(Boolean).join(' · ') || (it.style || []).join(', ') || '—'); }],
      ['Top Tasting Notes', function (it, p) { return (p.topNotes && p.topNotes.length) ? p.topNotes.map(function (w) { return '<span style="display:inline-block;margin:2px 4px 2px 0;padding:2px 8px;border-radius:999px;background:var(--paper);border:1px solid var(--line);font-size:12px">' + N.esc(w) + '</span>'; }).join('') : 'See full dossier'; }],
      ['Serving Craft', function (it, p) { return p.serving ? N.esc(p.serving.glass + ' · ' + p.serving.temp) : '—'; }],
      ['Action', function (it) { return '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-sm" data-add="' + N.esc(it.id) + '">Add to cart</button><a class="btn btn-sm btn-ghost" href="product.html?id=' + encodeURIComponent(it.id) + '">Full Dossier</a></div>'; }]
    ];

    dlg.innerHTML = '<div class="enc-modal__head"><h2 id="cmp-modal-h">Side-by-Side Bottle Comparison</h2><button type="button" class="enc-modal__close" data-close-cmp aria-label="Close comparison">' + N.icon('x') + '</button></div>' +
      '<div class="enc-modal__body">' + radarHtml +
      '<div style="overflow-x:auto"><table class="cmp-table"><thead><tr><th>Attribute</th>' +
      list.map(function (it, idx) {
        var b = N.bottle(it);
        return '<th><div class="cmp-bottle-hd">' + (b.kind !== 'none' ? '<img src="' + N.esc(b.src) + '" alt="">' : '') +
          '<a href="product.html?id=' + encodeURIComponent(it.id) + '" style="font-family:var(--serif);font-size:18px;text-decoration:none;color:var(--ink)">' + N.esc(N.cardName(it)) + '</a>' +
          '<button type="button" class="text-button" data-cmp-rm-modal="' + N.esc(it.id) + '" style="min-height:24px;font-size:12px">Remove</button></div></th>';
      }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><th scope="row">' + r[0] + '</th>' + list.map(function (it, idx) { return '<td>' + r[1](it, profs[idx]) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div></div>';
    if (!dlg.open) dlg.showModal();
  }

  document.addEventListener('click', function (e) {
    var cmp = e.target.closest('[data-compare]');
    if (cmp) { toggle(cmp.getAttribute('data-compare')); return; }
    var rm = e.target.closest('[data-cmp-rm]');
    if (rm) { toggle(rm.getAttribute('data-cmp-rm')); return; }
    var rmM = e.target.closest('[data-cmp-rm-modal]');
    if (rmM) {
      toggle(rmM.getAttribute('data-cmp-rm-modal'));
      if (read().length >= 2) openModal(); else { var d = document.getElementById('compare-modal'); if (d && d.open) d.close(); }
      return;
    }
    if (e.target.closest('[data-cmp-clear]')) { clear(); return; }
    if (e.target.closest('[data-open-cmp]')) { openModal(); }
  });

  window.NWSCompare = { has: has, toggle: toggle, clear: clear, open: openModal, paint: paint, list: read };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
})();
