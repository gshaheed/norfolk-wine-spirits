/* Interactive 4-Step "Find Your Bottle" Guided Matcher (Whisky, Wine, Craft Beer & Spirits). */
(function () {
  'use strict';
  var state = { step: 0, dept: 'whisky', flavor: 'any', intensity: 'any', budget: 'any' };

  function ensureModal() {
    var dlg = document.getElementById('finder-modal');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'finder-modal'; dlg.className = 'enc-modal';
      dlg.setAttribute('aria-labelledby', 'finder-h');
      document.body.appendChild(dlg);
      dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-close-finder]')) dlg.close(); });
    }
    return dlg;
  }

  function withinBudget(price) {
    return state.budget === 'any' ||
      (state.budget === 'u40' && price < 40) ||
      (state.budget === '40-80' && price >= 40 && price < 80) ||
      (state.budget === '80-150' && price >= 80 && price < 150) ||
      (state.budget === '150p' && price >= 150);
  }

  function scoreMatches() {
    var N = window.NWS, cat = (window.CATALOG || []).filter(function (i) { return i.stock !== 'out' && i.price != null && i.category === state.dept && withinBudget(i.price); });
    return cat.map(function (it) {
      var p = N.profileOf(it), sc = 0, reasons = [];
      if (state.flavor === 'any') { sc += 2; }
      else if (p.family === state.flavor) { sc += 10; reasons.push(p.family + ' primary profile'); }
      else if (p.secondary === state.flavor) { sc += 6; reasons.push(p.secondary + ' secondary notes'); }

      if (state.intensity !== 'any') {
        var want = +state.intensity;
        if ((p.intensity || 2) === want) { sc += 5; reasons.push(want === 3 ? 'Bold, full intensity' : want === 1 ? 'Subtle, approachable' : 'Balanced depth'); }
        else if (Math.abs((p.intensity || 2) - want) === 1) sc += 2;
      }
      var abv = parseFloat(N.abvOf(it) || p.abv || '0');
      if (state.intensity === '3' && abv >= 50) { sc += 3; reasons.push(abv + '% high strength'); }

      if (state.budget !== 'any') reasons.push('Within budget');
      if (it.pick) { sc += 2; reasons.push('Norfolk Pick'); }
      if (!reasons.length) reasons.push((p.family || it.category) + ' selection');
      return { it: it, sc: sc, why: reasons.slice(0, 3).join(' · ') };
    }).sort(function (a, b) { return b.sc - a.sc || (b.it.pick - a.it.pick); }).slice(0, 4);
  }

  function render() {
    var N = window.NWS, dlg = ensureModal(), body = '';
    var progress = '<div class="finder-steps" aria-hidden="true">' + [0, 1, 2, 3].map(function (i) { return '<span' + (i <= state.step ? ' class="is-on"' : '') + '></span>'; }).join('') + '</div>';
    if (state.step === 0) {
      var depts = [
        ['whisky', 'Whisky', 'Single malts, single-barrel bourbons, ryes & 26 countries'],
        ['wine', 'Fine Wine', 'Barolo crus, Bordeaux blancs, Napa & sparkling bottles'],
        ['beer', 'Craft Beer & Cider', 'Fresh New England IPAs, crisp lagers & orchard ciders'],
        ['spirits', 'Other Spirits', 'Vintage Armagnac, cask-strength rum, Scottish gin & agave']
      ];
      body = progress + '<p class="kicker" style="text-transform:uppercase;letter-spacing:.12em">Step 1 of 4</p><h3 style="font-size:30px;margin-top:6px">What are we pouring tonight?</h3>' +
        '<div class="finder-opts">' + depts.map(function (d) {
          return '<button type="button" class="finder-opt" data-f-dept="' + d[0] + '" aria-pressed="' + (state.dept === d[0]) + '"><strong>' + d[1] + '</strong><span>' + d[2] + '</span></button>';
        }).join('') + '</div>';
    } else if (state.step === 1) {
      var fps = (N.KN.flavorProfiles || []).filter(function (f) { return f.dept === state.dept; });
      body = progress + '<p class="kicker" style="text-transform:uppercase;letter-spacing:.12em">Step 2 of 4</p><h3 style="font-size:30px;margin-top:6px">Which flavor profile draws you in?</h3>' +
        '<div class="finder-opts">' + fps.map(function (f) {
          return '<button type="button" class="finder-opt" data-f-flavor="' + N.esc(f.name) + '" aria-pressed="' + (state.flavor === f.name) + '" style="border-top:4px solid ' + f.color + '"><strong>' + N.esc(f.name) + '</strong><span>' + N.esc(f.tagline) + '</span></button>';
        }).join('') + '<button type="button" class="finder-opt" data-f-flavor="any" aria-pressed="' + (state.flavor === 'any') + '"><strong>Surprise me</strong><span>Show standout bottles across every flavor family</span></button></div>' +
        '<button type="button" class="btn btn-sm btn-ghost" data-f-back>← Back</button>';
    } else if (state.step === 2) {
      var ints = [
        ['1', 'Subtle & Approachable', 'Gentle aromatics, softer texture, easy sipping'],
        ['2', 'Balanced & Layered', 'Clear defining character with multi-layered complexity'],
        ['3', 'Bold & Full Strength', 'Commanding flavor, cask strength or deep cellar structure'],
        ['any', 'No preference', 'Show the best across all intensity levels']
      ];
      body = progress + '<p class="kicker" style="text-transform:uppercase;letter-spacing:.12em">Step 3 of 4</p><h3 style="font-size:30px;margin-top:6px">How bold do you like it?</h3>' +
        '<div class="finder-opts">' + ints.map(function (x) {
          return '<button type="button" class="finder-opt" data-f-int="' + x[0] + '" aria-pressed="' + (state.intensity === x[0]) + '"><strong>' + x[1] + '</strong><span>' + x[2] + '</span></button>';
        }).join('') + '</div><button type="button" class="btn btn-sm btn-ghost" data-f-back>← Back</button>';
    } else if (state.step === 3) {
      var buds = [
        ['u40', 'Under $40', 'Everyday favourites & great value'],
        ['40-80', '$40 – $80', 'Artisan bottles, store picks & dinner wines'],
        ['80-150', '$80 – $150', 'Single casks, aged malts & special gifts'],
        ['150p', '$150+', 'Rare releases, collector picks & prestige bottles'],
        ['any', 'Any budget', 'Show the strongest flavor matches regardless of price']
      ];
      body = progress + '<p class="kicker" style="text-transform:uppercase;letter-spacing:.12em">Step 4 of 4</p><h3 style="font-size:30px;margin-top:6px">What budget range fits?</h3>' +
        '<div class="finder-opts">' + buds.map(function (b) {
          return '<button type="button" class="finder-opt" data-f-bud="' + b[0] + '" aria-pressed="' + (state.budget === b[0]) + '"><strong>' + b[1] + '</strong><span>' + b[2] + '</span></button>';
        }).join('') + '</div><button type="button" class="btn btn-sm btn-ghost" data-f-back>← Back</button>';
    } else {
      var matches = scoreMatches();
      var shopHref = 'shop.html?drawer=' + encodeURIComponent(state.dept) + (state.flavor !== 'any' ? '&flavor[]=' + encodeURIComponent(state.flavor) : '') + (state.budget !== 'any' ? '&price[]=' + encodeURIComponent(state.budget) : '');
      body = '<div style="display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:18px">' +
        '<div><p class="kicker" style="text-transform:uppercase;letter-spacing:.12em">Your Norfolk Recommendations</p><h3 style="font-size:30px;margin-top:4px">Bottles matched to your palate</h3></div>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn btn-sm btn-ghost" data-f-reset>Start over</button><a class="btn btn-sm btn-copper" href="' + shopHref + '">Open in Shop →</a></div></div>' +
        '<div class="finder-res-grid">' + matches.map(function (m) {
          return '<div><p class="finder-why">' + N.esc(m.why) + '</p>' + N.card(m.it, { eager: 4 }) + '</div>';
        }).join('') + '</div>';
    }
    dlg.innerHTML = '<div class="enc-modal__head"><h2 id="finder-h">Find Your Bottle</h2><button type="button" class="enc-modal__close" data-close-finder aria-label="Close bottle finder">' + N.icon('x') + '</button></div>' +
      '<div class="enc-modal__body">' + body + '</div>';
    if (window.NWSCompare) window.NWSCompare.paint();
  }

  function open(dept) {
    state = { step: dept ? 1 : 0, dept: dept || 'whisky', flavor: 'any', intensity: 'any', budget: 'any' };
    var dlg = ensureModal();
    render();
    if (!dlg.open) dlg.showModal();
  }

  document.addEventListener('click', function (e) {
    var trig = e.target.closest('[data-open-finder]');
    if (trig) { open(trig.getAttribute('data-open-finder') || ''); return; }
    var d = e.target.closest('[data-f-dept]');
    if (d) { state.dept = d.getAttribute('data-f-dept'); state.flavor = 'any'; state.step = 1; render(); return; }
    var f = e.target.closest('[data-f-flavor]');
    if (f) { state.flavor = f.getAttribute('data-f-flavor'); state.step = 2; render(); return; }
    var i = e.target.closest('[data-f-int]');
    if (i) { state.intensity = i.getAttribute('data-f-int'); state.step = 3; render(); return; }
    var b = e.target.closest('[data-f-bud]');
    if (b) { state.budget = b.getAttribute('data-f-bud'); state.step = 4; render(); return; }
    if (e.target.closest('[data-f-back]')) { state.step = Math.max(0, state.step - 1); render(); return; }
    if (e.target.closest('[data-f-reset]')) { state.step = 0; render(); return; }
  });

  window.NWSFinder = { open: open };
})();
