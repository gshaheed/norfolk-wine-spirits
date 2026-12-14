/* Staging catalog adapters. Source records are captured by scripts/import-catalog.py. */
(function () {
  "use strict";
  var snapshot = window.NORFOLK_SNAPSHOT || { products: [], categories: [] };
  var displayNames = {
    'gm-speymalt-19': 'Gordon & MacPhail Speymalt from Macallan, 19 Year',
    'new-riff-17918': 'New Riff Single Barrel Bourbon, No. 17918',
    'macallan-diamonds': 'The Macallan Diamonds Are Forever',
    '1595255': 'The Single Malts of Scotland Ledaig, 17 Year, Cask 50',
    '1595256': 'Single Cask Nation Caol Ila, 11 Year, Cask 314029',
    '1863476': 'Torabhaig Signature Reserve Single Cask, FF Madeira Cask',
    '1702297': 'Rare Character Kentucky Straight Malt, 13 Years 7 Months',
    '1698280': 'Westland Single Cask No. 6231, Madeira Cask Finish',
    '1575043': 'Barrell Gray Label 16 Years Old Seagrass Rye',
    '1514746': 'Method and Madness Single Grain Irish Whiskey',
    '1655859': 'Raising Glasses Yowie 16 Year Rum',
    '1562567': 'L’Encantada L’Espirit Bas Armagnac 1993, Cask #23',
    '1567134': 'Bhakta 2707 Armagnac Bonbonne: Kindred Spirits'
  };
  window.CATALOG = snapshot.products.map(function (item) {
    return Object.assign({}, item, { shortName: displayNames[item.id] });
  });
  window.CATALOG_DATE = snapshot.capturedAt ? snapshot.capturedAt.slice(0, 10) : '';
  window.CATALOG_PATHS = Object.fromEntries(snapshot.categories.map(function (category) {
    return [category.slug, category.permalink];
  }));
  window.shipEligible = function (item) {
    return item.category !== 'beer' && !item.categories.some(function (slug) {
      return /(?:cider|seltzer|malt-beverage|non-alcoholic)/.test(slug);
    });
  };

  /* ---- Drawers (shop navigation) ---- */
  var D = {
    all:       { label: 'All products', desc: 'Browse whisky, wine, beer and other spirits.', cat: null, match: function () { return true; } },
    whisky:    { label: 'Whisky', desc: 'Scotch, bourbon, rye, Irish, Japanese and world whisky.', cat: 'whisky', match: function (i) { return i.category === 'whisky'; } },
    scotch:    { label: 'Scotch', desc: 'Single malts and blends, with independent bottlings and Norfolk picks.', cat: 'whisky', match: function (i) { return i.drawer === 'scotch'; } },
    bourbon:   { label: 'Bourbon', desc: 'American bourbon, from everyday pours to single barrels.', cat: 'whisky', match: function (i) { return i.drawer === 'bourbon'; } },
    rye:       { label: 'Rye', desc: 'American and Canadian rye whiskey.', cat: 'whisky', match: function (i) { return i.drawer === 'rye' || i.drawer === 'canadian'; } },
    american:  { label: 'American', desc: 'Bourbon and rye from the United States.', cat: 'whisky', match: function (i) { return i.drawer === 'bourbon' || i.drawer === 'rye'; } },
    irish:     { label: 'Irish', desc: 'Irish whiskey, pot still and beyond.', cat: 'whisky', match: function (i) { return i.drawer === 'irish'; } },
    japanese:  { label: 'Japanese', desc: 'Whisky from Japan.', cat: 'whisky', match: function (i) { return i.drawer === 'japanese'; } },
    world:     { label: 'World Whisky', desc: 'Welsh, Taiwanese, Israeli, Canadian and other world whisky.', cat: 'whisky', match: function (i) { return ['welsh', 'taiwanese', 'israeli', 'canadian', 'lebanese', 'world'].indexOf(i.drawer) > -1; } },
    canadian:  { label: 'Canadian', desc: 'Whisky from Canada.', cat: 'whisky', match: function (i) { return i.drawer === 'canadian'; } },
    welsh:     { label: 'Welsh', desc: 'Whisky from Wales.', cat: 'whisky', match: function (i) { return i.drawer === 'welsh'; } },
    taiwanese: { label: 'Taiwanese', desc: 'Whisky from Taiwan.', cat: 'whisky', match: function (i) { return i.drawer === 'taiwanese'; } },
    israeli:   { label: 'Israeli', desc: 'Whisky from Israel.', cat: 'whisky', match: function (i) { return i.drawer === 'israeli'; } },
    lebanese:  { label: 'Lebanese', desc: 'Whisky from Lebanon.', cat: 'whisky', match: function (i) { return i.drawer === 'lebanese'; } },
    wine:      { label: 'Wine', desc: 'Red, white, rosé, sparkling, dessert and fortified wine.', cat: 'wine', match: function (i) { return i.category === 'wine'; } },
    'wine-red':   { label: 'Red', desc: 'Red wine.', cat: 'wine', match: function (i) { return i.drawer === 'wine-red'; } },
    'wine-white': { label: 'White', desc: 'White wine.', cat: 'wine', match: function (i) { return i.drawer === 'wine-white'; } },
    beer:      { label: 'Beer', desc: 'Craft beer, big beer, cider and seltzer.', cat: 'beer', match: function (i) { return i.category === 'beer'; } },
    'craft-beer': { label: 'Craft Beer', desc: 'Cans from local and regional breweries.', cat: 'beer', match: function (i) { return i.drawer === 'craft-beer'; } },
    spirits:   { label: 'Spirits', desc: 'Agave spirits, rum and cane, gin, brandy, vodka, liqueurs, arak, baijiu and ready to drink.', cat: 'spirits', match: function (i) { return i.category === 'spirits'; } },
    agave:     { label: 'Agave', desc: 'Tequila, mezcal, sotol, raicilla and bacanora.', cat: 'spirits', match: function (i) { return i.drawer === 'agave'; } },
    rum:       { label: 'Rum & Cane', desc: 'Rum, rhum agricole and cachaça.', cat: 'spirits', match: function (i) { return i.drawer === 'rum'; } },
    gin:       { label: 'Gin', desc: 'Gin.', cat: 'spirits', match: function (i) { return i.drawer === 'gin'; } },
    brandy:    { label: 'Brandy & Cognac', desc: 'Cognac, armagnac and brandy.', cat: 'spirits', match: function (i) { return i.drawer === 'brandy'; } },
    vodka:     { label: 'Vodka', desc: 'Vodka.', cat: 'spirits', match: function (i) { return i.drawer === 'vodka'; } },
    liqueurs:  { label: 'Liqueurs & Bitters', desc: 'Liqueurs and bitters.', cat: 'spirits', match: function (i) { return i.drawer === 'liqueurs'; } },
    'arak-baijiu': { label: 'Arak & Baijiu', desc: 'Arak and baijiu.', cat: 'spirits', match: function (i) { return i.drawer === 'arak-baijiu'; } },
    rtd:       { label: 'Ready to drink', desc: 'Ready-to-drink cocktails and spirits.', cat: 'spirits', match: function (i) { return i.drawer === 'rtd'; } }
  };
  window.DRAWERS = D;
  window.DRAWER_FAMILIES = {
    whisky:  ['whisky', 'scotch', 'bourbon', 'rye', 'irish', 'japanese', 'world'],
    wine:    ['wine', 'wine-red', 'wine-white'],
    beer:    ['beer', 'craft-beer'],
    spirits: ['spirits', 'agave', 'rum', 'gin', 'brandy', 'vodka', 'liqueurs', 'arak-baijiu', 'rtd']
  };


  var labels = { scotch:'scotch-whisky', american:'american-whiskey', irish:'irish-whiskey',
    japanese:'japanese-whisky', canadian:'canadian-whisky', welsh:'welsh-whisky',
    taiwanese:'taiwanese-whisky', israeli:'israeli-whisky', lebanese:'lebanese-whisky',
    'wine-red':'red-wine', 'wine-white':'white-wine', agave:'tequila-agave',
    rum:'rum-cane-sugar', liqueurs:'liqueurs-cordials-schnapps', rtd:'ready-to-drink' };
  Object.entries(labels).forEach(function (entry) {
    var key = entry[0], slug = entry[1], oldMatch = D[key].match;
    D[key].match = function (item) { return item.categories.includes(slug) || oldMatch(item); };
    D[key].source = window.CATALOG_PATHS[slug];
  });
  D.world.match = function (item) {
    return item.category === 'whisky' &&
      !['scotch-whisky','american-whiskey','irish-whiskey','japanese-whisky'].some(function (slug) {
        return item.categories.includes(slug);
      });
  };
  D.rye.match = function (item) {
    return item.category === 'whisky' && (item.drawer === 'rye' || /\brye\b/i.test(item.name));
  };
  D.bourbon.match = function (item) {
    return item.category === 'whisky' && (item.drawer === 'bourbon' || /\bbourbon\b/i.test(item.name));
  };
  var terms = Object.fromEntries(snapshot.categories.map(function (term) { return [term.id, term]; }));
  snapshot.categories.forEach(function (term) {
    if (!D[term.slug]) {
      var ancestors = [term.slug], parent = terms[term.parent];
      while (parent) { ancestors.push(parent.slug); parent = terms[parent.parent]; }
      var department = ['whisky','wine','beer','spirits'].find(function (name) { return ancestors.includes(name); });
      D[term.slug] = { label: term.name, desc: '', cat: department,
        parent: terms[term.parent] && terms[term.parent].slug, source: term.permalink,
        match: function (item) { return item.categories.includes(term.slug); } };
    }
    D[term.slug].source ||= term.permalink;
  });
  window.EVENTS = window.NORFOLK_SERVICES ? window.NORFOLK_SERVICES.events.past : [];
})();
