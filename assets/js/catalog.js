/* Catalogue data. Items with synthetic:true are sample bottles that do not
   come from the store's inventory; they exist so drawers have depth.
   Prices and stock for every item are sample data. */
(function () {
  var C = [];
  function add(o) {
    o.style = o.style || [];
    o.size = o.size === undefined ? '750 ml' : o.size;
    o.wasPrice = o.wasPrice || null;
    o.pick = !!o.pick;
    o.exclusive = !!o.exclusive;
    o.stock = o.stock || 'in';
    o.img = o.img || null;
    o.synthetic = !!o.synthetic;
    C.push(o);
  }

  /* ---- Real products from the store's own homepage (synthetic:false) ---- */
  add({ id: 'gm-speymalt-19', shortName: "G&M Speymalt from Macallan, 19 Year", name: 'Gordon & MacPhail Speymalt from Macallan 19 Year, Sherry Cask', category: 'whisky', drawer: 'scotch', origin: 'Scotland', region: 'Speyside', style: ['Sherry cask'], age: '19', size: '750 ml', price: 399.99, pick: true, exclusive: true, img: 'assets/img/products/gm-speymalt-19.jpg', callNo: 'WSK·SCO·SPY·0419', maker: 'Macallan', bottler: 'Gordon & MacPhail', cask: 'Sherry', independent: true });
  add({ id: 'new-riff-17918', shortName: "New Riff Single Barrel, #17918", name: 'New Riff Single Barrel Bourbon, Barrel #17918', category: 'whisky', drawer: 'bourbon', origin: 'Kentucky, USA', region: 'Kentucky', style: ['Single barrel'], age: 'NAS', size: null, price: 59.99, wasPrice: 64.99, pick: true, img: 'assets/img/products/new-riff-17918.jpg', callNo: 'WSK·BRB·KTY·17918', maker: 'New Riff', selectedBy: 'Norfolk Whisky Group' });
  add({ id: 'macallan-diamonds', shortName: "The Macallan Diamonds Are Forever", name: 'The Macallan Diamonds Are Forever 55th Anniversary Release', category: 'whisky', drawer: 'scotch', origin: 'Scotland', region: 'Speyside', style: ['Single malt'], age: 'NAS', size: null, price: 749.99, img: 'assets/img/products/macallan-diamonds.jpg', callNo: 'WSK·SCO·SPY·0055', maker: 'The Macallan' });
  add({ id: 'staglin-salus', shortName: "Staglin 'Salus' Chardonnay 2017", name: "Staglin Family Vineyards 'Salus' Estate Chardonnay 2017", category: 'wine', drawer: 'wine-white', origin: 'California, USA', region: 'Napa Valley', style: ['White'], grape: 'Chardonnay', vintage: '2017', age: null, size: null, price: 43.99, wasPrice: 69.99, img: 'assets/img/products/staglin-salus.png', callNo: 'WIN·WHT·CAL·2017', maker: 'Staglin Family Vineyards' });
  add({ id: 'borgogno-no-name', name: "Borgogno 'No Name' Langhe Nebbiolo", category: 'wine', drawer: 'wine-red', origin: 'Italy', region: 'Piedmont', style: ['Red'], grape: 'Nebbiolo', age: null, size: null, price: 44.99, img: 'assets/img/products/borgogno-no-name.jpg', callNo: 'WIN·RED·PIE·0044', maker: 'Borgogno' });
  add({ id: 'clauzots-graves-blanc', name: 'Château Les Clauzots Graves Blanc 2019', category: 'wine', drawer: 'wine-white', origin: 'France', region: 'Bordeaux', style: ['White'], grape: 'White Bordeaux blend', vintage: '2019', age: null, size: null, price: 19.99, img: 'assets/img/products/clauzots.png', callNo: 'WIN·WHT·BDX·2019', maker: 'Château Les Clauzots' });
  add({ id: 'kados-grillo', name: "Duca di Salaparuta 'Kados' Grillo 2018", category: 'wine', drawer: 'wine-white', origin: 'Italy', region: 'Sicily', style: ['White'], grape: 'Grillo', vintage: '2018', age: null, size: null, price: 15.99, wasPrice: 17.99, img: 'assets/img/products/kados.png', callNo: 'WIN·WHT·SIC·2018', maker: 'Duca di Salaparuta' });
  add({ id: 'medusa-archaism', name: 'Medusa Brewing Archaism, 4-pack cans', category: 'beer', drawer: 'craft-beer', origin: 'Massachusetts, USA', region: null, age: null, size: '4-pack, cans', pack: '4 \u00d7 16 oz cans', price: 14.99, img: 'assets/img/products/medusa-archaism.jpg', callNo: 'BER·CRF·MA·0001', maker: 'Medusa Brewing Company' });
  add({ id: 'stoneface-frostwork', name: 'Stoneface Frostwork, 4-pack cans', category: 'beer', drawer: 'craft-beer', origin: 'New Hampshire, USA', region: null, age: null, size: '4-pack, cans', pack: '4 \u00d7 16 oz cans', price: 14.99, img: 'assets/img/products/stoneface-frostwork.jpg', callNo: 'BER·CRF·NH·0002', maker: 'Stoneface Brewing Co.' });
  add({ id: 'zero-gravity-evergreen', name: 'Zero Gravity Evergreen, 4-pack cans', category: 'beer', drawer: 'craft-beer', origin: 'Vermont, USA', region: null, age: null, size: '4-pack, cans', pack: '4 \u00d7 16 oz cans', price: 14.99, img: 'assets/img/products/zero-gravity-evergreen.jpg', callNo: 'BER·CRF·VT·0003', maker: 'Zero Gravity' });
  add({ id: 'lawsons-mad-river-maple', shortName: "Lawson's Mad River Maple, 4-pack", name: "Lawson's Finest Liquids Mad River Maple, 4-pack cans", category: 'beer', drawer: 'craft-beer', origin: 'Vermont, USA', region: null, age: null, size: '4-pack, cans', pack: '4 \u00d7 16 oz cans', price: 18.99, img: 'assets/img/products/lawsons-mad-river-maple.jpg', callNo: 'BER·CRF·VT·0004', maker: "Lawson's Finest Liquids" });

  /* ---- Sample bottles (synthetic:true, no photo) ---- */
  function s(o) { o.synthetic = true; o.category = o.category || 'whisky'; add(o); }
  // Scotch
  s({ id: 'lagavulin-16', name: 'Lagavulin 16 Year', drawer: 'scotch', origin: 'Scotland', region: 'Islay', style: ['Peated'], age: '16', price: 109.99, callNo: 'WSK·SCO·ISL·0116', maker: 'Lagavulin' });
  s({ id: 'ardbeg-10', name: 'Ardbeg 10 Year', drawer: 'scotch', origin: 'Scotland', region: 'Islay', style: ['Peated'], age: '10', price: 64.99, callNo: 'WSK·SCO·ISL·0210', maker: 'Ardbeg' });
  s({ id: 'laphroaig-10-cs', name: 'Laphroaig 10 Year Cask Strength', drawer: 'scotch', origin: 'Scotland', region: 'Islay', style: ['Peated', 'Cask strength'], age: '10', price: 89.99, callNo: 'WSK·SCO·ISL·0310', maker: 'Laphroaig' });
  s({ id: 'springbank-10', name: 'Springbank 10 Year', drawer: 'scotch', origin: 'Scotland', region: 'Campbeltown', age: '10', price: 99.99, stock: 'low', callNo: 'WSK·SCO·CMP·0110', maker: 'Springbank' });
  s({ id: 'glenfarclas-15', name: 'Glenfarclas 15 Year', drawer: 'scotch', origin: 'Scotland', region: 'Speyside', style: ['Sherry cask'], age: '15', price: 94.99, callNo: 'WSK·SCO·SPY·0515', maker: 'Glenfarclas' });
  s({ id: 'glendronach-12', name: 'GlenDronach 12 Year', drawer: 'scotch', origin: 'Scotland', region: 'Highland', style: ['Sherry cask'], age: '12', price: 79.99, callNo: 'WSK·SCO·HLD·0612', maker: 'GlenDronach' });
  s({ id: 'balvenie-14-cc', name: 'The Balvenie Caribbean Cask 14 Year', drawer: 'scotch', origin: 'Scotland', region: 'Speyside', age: '14', price: 89.99, callNo: 'WSK·SCO·SPY·0714', maker: 'The Balvenie' });
  s({ id: 'oban-14', name: 'Oban 14 Year', drawer: 'scotch', origin: 'Scotland', region: 'Highland', age: '14', price: 99.99, callNo: 'WSK·SCO·HLD·0814', maker: 'Oban' });
  s({ id: 'signatory-ucf', shortName: "Signatory Un-Chillfiltered Single Malt", name: 'Signatory Vintage Un-Chillfiltered Collection Single Malt', drawer: 'scotch', origin: 'Scotland', region: null, age: null, size: '750 ml', price: 84.99, callNo: 'WSK·SCO·IND·0901', bottler: 'Signatory Vintage', independent: true });
  s({ id: 'cadenhead-small-batch', name: 'Cadenhead Small Batch Single Malt', drawer: 'scotch', origin: 'Scotland', region: null, age: null, price: 79.99, callNo: 'WSK·SCO·IND·0902', bottler: "Cadenhead's", independent: true });
  // Bourbon + rye
  s({ id: 'blantons-original', name: "Blanton's Original Single Barrel Bourbon", drawer: 'bourbon', origin: 'Kentucky, USA', region: 'Kentucky', style: ['Single barrel'], age: null, price: 94.99, stock: 'low', callNo: 'WSK·BRB·KTY·0201', maker: "Blanton's" });
  s({ id: 'eagle-rare-10', name: 'Eagle Rare 10 Year Bourbon', drawer: 'bourbon', origin: 'Kentucky, USA', region: 'Kentucky', age: '10', price: 54.99, stock: 'out', callNo: 'WSK·BRB·KTY·0210', maker: 'Eagle Rare' });
  s({ id: 'wild-turkey-rare-breed', name: 'Wild Turkey Rare Breed Bourbon', drawer: 'bourbon', origin: 'Kentucky, USA', region: 'Kentucky', style: ['Cask strength'], age: null, price: 54.99, callNo: 'WSK·BRB·KTY·0301', maker: 'Wild Turkey' });
  s({ id: 'four-roses-single-barrel', name: 'Four Roses Single Barrel Bourbon', drawer: 'bourbon', origin: 'Kentucky, USA', region: 'Kentucky', style: ['Single barrel'], age: null, price: 52.99, callNo: 'WSK·BRB·KTY·0401', maker: 'Four Roses' });
  s({ id: 'rittenhouse-bib-rye', name: 'Rittenhouse Rye Bottled-in-Bond', drawer: 'rye', origin: 'Kentucky, USA', region: 'Kentucky', age: null, price: 29.99, callNo: 'WSK·RYE·KTY·0101', maker: 'Rittenhouse' });
  s({ id: 'pikesville-rye', name: 'Pikesville Straight Rye', drawer: 'rye', origin: 'Kentucky, USA', region: 'Kentucky', age: null, price: 59.99, callNo: 'WSK·RYE·KTY·0201', maker: 'Pikesville' });
  // Irish
  s({ id: 'redbreast-12', name: 'Redbreast 12 Year Single Pot Still', drawer: 'irish', origin: 'Ireland', region: null, age: '12', price: 79.99, callNo: 'WSK·IRL·POT·0112', maker: 'Redbreast' });
  s({ id: 'green-spot', name: 'Green Spot Single Pot Still', drawer: 'irish', origin: 'Ireland', region: null, age: null, price: 69.99, callNo: 'WSK·IRL·POT·0201', maker: 'Green Spot' });
  // Japanese
  s({ id: 'hibiki-harmony', name: 'Hibiki Japanese Harmony', drawer: 'japanese', origin: 'Japan', region: null, age: null, price: 109.99, stock: 'low', callNo: 'WSK·JPN·BLD·0101', maker: 'Suntory' });
  s({ id: 'nikka-from-the-barrel', name: 'Nikka From the Barrel', drawer: 'japanese', origin: 'Japan', region: null, age: null, size: '500 ml', price: 74.99, callNo: 'WSK·JPN·BLD·0201', maker: 'Nikka' });
  // World
  s({ id: 'kavalan-classic', name: 'Kavalan Classic Single Malt', drawer: 'taiwanese', origin: 'Taiwan', region: null, age: null, size: '700 ml', price: 89.99, callNo: 'WSK·TWN·SML·0101', maker: 'Kavalan' });
  s({ id: 'penderyn-madeira', name: 'Penderyn Madeira Finish', drawer: 'welsh', origin: 'Wales', region: null, age: null, size: '700 ml', price: 74.99, callNo: 'WSK·WLS·SML·0101', maker: 'Penderyn' });
  s({ id: 'milk-honey-classic', name: 'Milk & Honey Classic Single Malt', drawer: 'israeli', origin: 'Israel', region: null, age: null, price: 64.99, callNo: 'WSK·ISR·SML·0101', maker: 'Milk & Honey' });
  s({ id: 'lot-40-rye', name: 'Lot 40 Canadian Rye', drawer: 'canadian', origin: 'Canada', region: null, age: null, price: 44.99, callNo: 'WSK·CAN·RYE·0101', maker: 'Lot 40' });
  // Other spirits
  s({ id: 'fortaleza-blanco', name: 'Fortaleza Blanco Tequila', category: 'spirits', drawer: 'agave', origin: 'Mexico', region: 'Jalisco', style: ['Blanco'], age: null, price: 59.99, callNo: 'SPR·AGV·TEQ·0101', maker: 'Fortaleza' });
  s({ id: 'del-maguey-vida', name: 'Del Maguey Vida Mezcal', category: 'spirits', drawer: 'agave', origin: 'Mexico', region: 'Oaxaca', style: ['Mezcal'], age: null, price: 44.99, callNo: 'SPR·AGV·MZC·0201', maker: 'Del Maguey' });
  s({ id: 'plymouth-gin', name: 'Plymouth Gin', category: 'spirits', drawer: 'gin', origin: 'England', region: null, style: ['Gin'], age: null, price: 31.99, callNo: 'SPR·GIN·ENG·0101', maker: 'Plymouth' });
  s({ id: 'appleton-estate-12', name: 'Appleton Estate 12 Year Rum', category: 'spirits', drawer: 'rum', origin: 'Jamaica', region: null, style: ['Rum'], age: '12', price: 44.99, callNo: 'SPR·RUM·JAM·0112', maker: 'Appleton Estate' });
  s({ id: 'pierre-ferrand-ambre', name: 'Pierre Ferrand Ambre Cognac', category: 'spirits', drawer: 'brandy', origin: 'France', region: 'Cognac', style: ['Cognac'], age: null, price: 54.99, callNo: 'SPR·BRD·COG·0101', maker: 'Pierre Ferrand' });

  window.CATALOG = C;

  /* ---- Drawers (shop navigation) ---- */
  var D = {
    all:       { label: 'All drawers', desc: 'Every card in the cabinet.', cat: null, match: function () { return true; } },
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

  /* ---- Events: the three real past tastings (Sat Nov 28, 2026) ---- */
  window.EVENTS = [
    { id: 'ev-stroll', date: '2026-11-28', title: 'A Stroll Through Independent Distilleries', host: 'Robert “Bob” Couto', start: '10:00 AM', end: '11:30 AM' },
    { id: 'ev-irish', date: '2026-11-28', title: 'Irish-American Whiskey Tasting', host: 'distiller and director Sean McKay and Bikram Singh', start: '11:30 AM', end: '1:00 PM' },
    { id: 'ev-beers', date: '2026-11-28', title: 'Beers & Ciders', host: 'Elias Aoude', start: '1:00 PM', end: '3:30 PM' }
  ];
})();
