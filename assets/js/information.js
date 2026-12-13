/* Read-only service and event pages from the verified public content snapshot. */
(function () {
  'use strict';
  var N = window.NWS, esc = N.esc, outlet = N.$('#surface');
  var data = window.NORFOLK_SERVICES;
  var mode = document.body.dataset.surface;
  function source(path) { return esc(new URL(path, data.sourceOrigin).href); }
  function directory(label, href) {
    return '<a href="' + href + '">' + esc(label) + '</a>';
  }
  function localLink(path) {
    if (path === '/contact-us/') return 'visit.html#contact';
    if (path === '/events/') return 'tastings.html';
    if (path.startsWith('tel:') || path.startsWith('mailto:') || path.startsWith('https://')) return esc(path);
    return 'info.html?page=' + encodeURIComponent(path.replace(/^\/|\/$/g, ''));
  }
  function dateLabel(date) {
    return new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(date + 'T12:00:00Z'));
  }
  function dirHref(path) {
    return path === '/events/' ? 'tastings.html' : 'info.html?page=' + encodeURIComponent(path.replace(/^\/|\/$/g, ''));
  }
  function pageDirectory(current) {
    return '<nav class="directory" aria-label="Information pages"><p class="directory-title">Information</p><ul>' +
      Object.keys(data.pages).filter(function (key) { return key.charAt(1) !== '#'; }).map(function (key) {
        return '<li><a href="' + dirHref(key) + '"' + (key === current ? ' aria-current="page"' : '') + '>' + esc(data.pages[key].title) + '</a></li>';
      }).join('') + '</ul></nav>';
  }
  function show(title, parent, intro, body, opts) {
    opts = opts || {};
    document.title = title + ' — Norfolk Wine & Spirits';
    var eyebrow = opts.eyebrow || (mode === 'event' ? 'Tastings & Events Archive' : mode === '404' ? 'Norfolk Wine & Spirits' : 'Store Information & Policies');
    var hero = '<header class="page-hero"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><ol><li>' + directory('Home','index.html') +
      '</li>' + parent + '<li aria-current="page">' + esc(opts.crumb || title) + '</li></ol></nav>' +
      '<p class="band-eyebrow">' + esc(eyebrow) + '</p>' +
      '<h1 class="svc-title">' + esc(title) + '</h1>' + (intro ? '<p class="lede">' + esc(intro) + '</p>' : '') + '</div></header>';
    outlet.innerHTML = hero + '<div class="wrap document-page">' +
      (opts.aside ? '<div class="event-layout"><div class="event-main"><div class="svc-body">' + body + '</div></div>' + opts.aside + '</div>' :
      opts.directory ? '<div class="info-layout">' + pageDirectory(opts.directory) + '<div class="info-main"><div class="svc-body">' + body + '</div></div></div>' :
        '<div class="svc-body">' + body + '</div>') + '</div>';
  }
  function unavailable() {
    show('We couldn’t find that page', '', 'Find the shop, the tasting calendar or directions to Norfolk.',
      '<form class="nf-search" role="search" action="shop.html" method="get"><div class="field"><label for="nf-q">Search the shop</label><div class="nf-row"><input type="search" id="nf-q" name="q" autocomplete="off"><button class="btn btn-ink" type="submit">Search</button></div></div></form>' +
      '<ul class="directory directory--list"><li>' + directory('Browse the shop','shop.html') + '</li><li>' +
      directory('Find a tasting','tastings.html') + '</li><li>' + directory('Visit the shop','visit.html') + '</li></ul>',
      { crumb: 'Page not found' });
  }
  function timeLabel(time) {
    return new Intl.DateTimeFormat('en-US', { hour:'numeric', minute:'2-digit', timeZone:'UTC' })
      .format(new Date('2000-01-01T' + time + ':00Z'));
  }
  if (mode === 'event') {
    var id = N.params.get('id');
    var events = data.events.past.concat(data.events.upcoming);
    var event = events.find(function (entry) { return entry.path === id; });
    if (!event && id && /^\d+$/.test(id)) event = events[Number(id)];
    if (!event) { unavailable(); return; }
    var state = { past: 'Past event', upcoming: 'Upcoming event', canceled: 'Canceled event' }[event.status];
    var timing = event.startTime ? timeLabel(event.startTime) + (event.endTime ? ' – ' + timeLabel(event.endTime) : '') + ' Eastern time' : '';
    show(event.title, '<li>' + directory('Events','tastings.html') + '</li>', event.summary,
      '<dl class="svc-dl"><div><dt>Status</dt><dd>' + esc(state) + '</dd></div><div><dt>Date</dt><dd><time datetime="' +
      esc(event.date) + '">' + esc(dateLabel(event.date)) + '</time></dd></div>' +
      (timing ? '<div><dt>Time</dt><dd>' + esc(timing) + '</dd></div>' : '') +
      '<div><dt>Location</dt><dd>' + esc(event.location) + '</dd></div></dl>' +
      '<p class="svc-action"><a class="btn btn-ink" href="' + source(event.path) + '">Original event listing</a></p>', { crumb: event.title,
        aside: '<aside class="event-aside" aria-label="Tastings at the shop"><figure><img src="assets/img/editorial/tasting-glasses.webp" width="620" height="333" decoding="async" alt="Four tasting glasses in a row on a dark wooden bar, holding whisky from pale gold to deep red-brown."></figure>' +
          '<h2>Want a tasting of your own?</h2><p><a class="btn btn-ghost" href="tastings.html#private">Ask about a private tasting</a></p></aside>' });
    return;
  }
  if (mode === '404') { unavailable(); return; }
  var path = '/' + (N.params.get('page') || 'about-us') + '/';
  if (!Object.hasOwn(data.pages, path)) { unavailable(); return; }
  var info = data.pages[path];
  var sections = info.sections.map(function (section) {
    return '<section><h2>' + esc(section.heading) + '</h2><p>' + esc(section.body) + '</p></section>';
  }).join('');
  sections = sections ? '<div class="prose">' + sections + '</div>' : '';
  if (path === '/blog/') {
    sections += '<div class="articles">' + data.articles.map(function (article) {
      return '<article><p class="typed"><time datetime="' + esc(article.date) + '">' + esc(dateLabel(article.date)) +
        '</time></p><h2><a href="' + source(article.path) + '">' + esc(article.title) + '</a></h2><p>' +
        esc(article.summary) + '</p></article>';
    }).join('') + '</div>';
  }
  if (path === '/contact-us/') {
    sections += '<section class="contact-preview"><h2>Contact form preview</h2><p>Use test details. This form does not send a message.</p>' +
      '<form class="preview-form" id="message-preview">' +
      '<div class="field"><label for="contact-name">Name</label><input id="contact-name" name="name" required maxlength="80"></div>' +
      '<div class="field"><label for="contact-email">Email</label><input id="contact-email" name="email" type="email" required maxlength="120"></div>' +
      '<div class="field"><label for="contact-phone">Phone</label><input id="contact-phone" name="phone" type="tel" required maxlength="24"></div>' +
      '<div class="field"><label for="contact-subject">Subject</label><input id="contact-subject" name="subject" required maxlength="120"></div>' +
      '<div class="field"><label for="contact-message">Message</label><textarea id="contact-message" name="message" required maxlength="1500" rows="4"></textarea></div>' +
      '<div><button type="submit" class="btn btn-ink">Validate preview message</button></div>' +
      '<p role="status" id="contact-result"></p></form></section>';
  }
  if (info.link) sections += '<p class="svc-action"><a class="btn btn-ink" href="' + localLink(info.link.href) + '">' +
    esc(info.link.label) + '</a></p>';
  sections += '<p class="snapshot-source"><a href="' + source(path) + '">Read the current page on Norfolk’s website</a></p>';
  show(info.title, '', info.intro, sections, { directory: path });
  var message = N.$('#message-preview');
  if (message) message.addEventListener('submit', function (event) {
    event.preventDefault();
    message.reset();
    N.$('#contact-result').textContent = 'Preview validated. No message was sent.';
  });
})();
