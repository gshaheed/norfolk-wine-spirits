/* Tastings: events list + private tasting request form (client-side only). */
(function () {
  'use strict';
  var N = window.NWS, $ = N.$, $$ = N.$$, esc = N.esc;
  N.renderEvents($('#events-up'), $('#events-past'));

  var form = $('#tform');
  function todayISO() {
    var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    return p;
  }
  $('#pt-date').min = todayISO();

  var rules = {
    name: function (f) { return f.name.value.trim() ? '' : 'Enter your name so we know who to ask for.'; },
    email: function (f) { return N.EMAIL_RE.test(f.email.value.trim()) ? '' : 'Enter an email we can reply to, like name@example.com.'; },
    phone: function (f) { var v = f.phone.value.trim(); return !v || v.replace(/\D/g, '').length >= 10 ? '' : 'Enter a phone number with area code, or leave it blank.'; },
    tasting: function (f) { return f.querySelector('input[name="tasting"]:checked') ? '' : 'Choose wine, whisky, rum or tequila.'; },
    format: function (f) { return f.querySelector('input[name="format"]:checked') ? '' : 'Choose in person or virtual.'; },
    size: function (f) { var n = parseInt(f.size.value, 10); return n >= 1 && n <= 500 ? '' : 'Enter how many guests, from 1 to 500.'; },
    date: function (f) { var v = f.date.value; return !v || v >= todayISO() ? '' : 'Choose a date that hasn’t passed, or leave it blank.'; }
  };
  function show(key, msg) {
    var e = $('#e-' + key); if (!e) return;
    e.textContent = msg; e.classList.toggle('show', !!msg);
    var inputs = key === 'tasting' || key === 'format' ? $$('input[name="' + key + '"]', form) : [form.elements[key]];
    inputs.forEach(function (i) { if (!i) return; if (msg) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); });
  }
  function check(key) { var m = rules[key](form); show(key, m); return !m; }

  ['name', 'email', 'phone', 'size', 'date'].forEach(function (k) {
    form.elements[k].addEventListener('blur', function () { check(k); });
    form.elements[k].addEventListener('input', function () { if (form.elements[k].getAttribute('aria-invalid')) check(k); });
  });
  ['tasting', 'format'].forEach(function (k) {
    $$('input[name="' + k + '"]', form).forEach(function (i) { i.addEventListener('change', function () { check(k); }); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(rules).forEach(function (k) {
      if (!check(k) && !firstBad) firstBad = k;
    });
    if (firstBad) {
      var t = firstBad === 'tasting' || firstBad === 'format' ? form.querySelector('input[name="' + firstBad + '"]') : form.elements[firstBad];
      t.focus(); return;
    }
    var v = function (n) { var c = form.querySelector('input[name="' + n + '"]:checked'); return c ? c.value : ''; };
    var rows = [
      ['Name', form.name.value.trim()], ['Email', form.email.value.trim()],
      ['Phone', form.phone.value.trim()], ['Tasting', v('tasting')], ['Format', v('format')],
      ['Group size', form.size.value], ['Preferred date', form.date.value], ['Occasion', v('occasion')],
      ['Notes', form.notes.value.trim()]
    ].filter(function (r) { return r[1]; });
    var card = $('#tform-card');
    card.className = 'sheet tform received';
    card.setAttribute('tabindex', '-1');
    card.innerHTML = '<h3 id="rcv">Request received.</h3><p style="font:700 1.1rem/var(--ln) var(--font-type);margin:0 0 var(--ln);max-width:none">We’ll be in touch to confirm the details.</p>' +
      '<dl>' + rows.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>';
    card.focus();
    card.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  /* Test-only capture hooks (documented in README): ?formerrors, ?formsuccess */
  if (N.params.has('formerrors')) form.requestSubmit();
  if (N.params.has('formsuccess')) {
    form.name.value = 'Sam Rivera'; form.email.value = 'sam@example.com'; form.phone.value = '(508) 555-0142';
    form.querySelector('input[name="tasting"][value="Whisky"]').checked = true;
    form.querySelector('input[name="format"][value="In person"]').checked = true;
    form.size.value = '12'; form.querySelector('input[name="occasion"][value="Corporate"]').checked = true;
    form.notes.value = 'Interested in a Scotch flight.';
    form.requestSubmit();
  }
})();
