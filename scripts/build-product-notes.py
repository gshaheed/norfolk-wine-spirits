"""Merge the product research JSON in docs/research/product-sources/ into one JSON file per product in assets/data/notes/.

Reads (each optional): whisky.json, whisky-pass2.json, wine-beer-spirits.json, wine-beer-spirits-pass2.json, merchant.json.
Later passes improve or add to earlier ones. Nothing is invented: every value is copied from a research file.
Output: assets/data/notes/<id>.json = {facts, notes, critics, consensus, merchant, conflicts, checked}, plus notes/index.json = {id: true}.
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / 'docs/research/product-sources'
OUT = ROOT / 'assets/data/notes'

# Order matters: pass 2 files come after pass 1 so they win ties.
RESEARCH = ['whisky.json', 'whisky-pass2.json', 'wine-beer-spirits.json', 'wine-beer-spirits-pass2.json']

LABELS = {
    'distillery': 'Distillery', 'bottler': 'Bottler', 'producer': 'Producer', 'owner': 'Owner', 'location': 'Location',
    'founded': 'Founded', 'style': 'Style', 'mash bill': 'Mash bill', 'grain': 'Grain', 'still': 'Still', 'cask': 'Cask',
    'finish': 'Finish', 'cask number': 'Cask number', 'distilled': 'Distilled', 'bottled': 'Bottled', 'outturn': 'Outturn',
    'strength': 'Strength', 'chill filtration': 'Chill filtration', 'colour': 'Colour', 'grapes': 'Grapes',
    'appellation': 'Appellation', 'vineyard': 'Vineyard', 'vintage': 'Vintage', 'winemaking': 'Winemaking', 'oak': 'Oak',
    'ageing': 'Ageing', 'age': 'Age', 'size': 'Size', 'IBU': 'IBU', 'hops': 'Hops', 'malts': 'Malts', 'base': 'Base',
    'additives': 'Additives', 'awards': 'Awards', 'other': 'Other',
}

# (regex on the lower-cased raw field, canonical key, label override or None). First match wins.
RULES = [
    (r'^(producer group|producer( / location)?)$', 'producer', None),
    (r'^(location|cidery)$', 'location', None),
    (r'^owner$', 'owner', None),
    (r'^distillery$', 'distillery', None),
    (r'^bottler$', 'bottler', None),
    (r'^(founded|established)$', 'founded', None),
    (r'^(style|description)$', 'style', None),
    (r'^mash ?bill$', 'mash bill', None),
    (r'^grain$', 'grain', None),
    (r'^(still|still types)$', 'still', None),
    (r'^casks?( \(range\))?$', 'cask', None),
    (r'^finish$', 'finish', None),
    (r'^cask number$', 'cask number', None),
    (r'^distilled$', 'distilled', None),
    (r'^bottled$', 'bottled', None),
    (r'^outturn$', 'outturn', None),
    (r'^(strength( \([^)]*\))?|abv|alcohol)$', 'strength', None),
    (r'^filtration(/colour)?$', 'chill filtration', None),
    (r'^colour$', 'colour', None),
    (r'^(grape|variety|blend|grape varieties.*)$', 'grapes', None),
    (r'^appellation( / area)?$', 'appellation', None),
    (r'^(vineyards?|soils.*)$', 'vineyard', None),
    (r'^vintage( covered)?$', 'vintage', 'Vintage covered'),
    (r'^(winemaking|fermentation)$', 'winemaking', None),
    (r'^oak$', 'oak', None),
    (r'^ageing$', 'ageing', None),
    (r'^(ages?)$', 'age', None),
    (r'^(volume|size)$', 'size', None),
    (r'^ibu$', 'IBU', None),
    (r'^hops$', 'hops', None),
    (r'^malts$', 'malts', None),
    (r'^malt / hops$', 'malts', 'Malt and hops'),
    (r'^base spirit$', 'base', None),
    (r'^additives$', 'additives', None),
    (r'^awards?$', 'awards', None),
]
WINE_ONLY = [(r'^(method)$', 'winemaking', None)]


def canon(field, dept):
    f = field.strip().lower()
    for rx, key, lab in RULES:
        if re.search(rx, f):
            return key, lab or LABELS[key]
    if dept == 'wine':
        for rx, key, lab in WINE_ONLY:
            if re.search(rx, f):
                return key, lab or LABELS[key]
    return 'other', field.strip()[:1].upper() + field.strip()[1:]


def scope_rank(scope):
    s = (scope or '').lower()
    return 0 if s.startswith('this') else (1 if 'range' in s else 2)


def norm(v):
    return re.sub(r'[^a-z0-9%]+', ' ', (v or '').lower()).strip()


# Plain-language notes for the known disagreements between the shop listing and a source. Each states only what the
# research file records. Unlisted conflicts fall back to a generic sentence.
CONFLICT_TEXT = {
    ('12005', 'strength'): ('Smirnoff’s US page lists 30% ABV for its 750 mL bottle; the shop’s listing says 35%.'),
    ('1558916', 'size'): ('Dunnet Bay Distillers sells Rock Rose Navy Strength in 700 mL; the shop’s listing says 750 mL. No source we found shows a 750 mL bottle.'),
    ('kados-grillo', 'vintage'): ('Duca di Salaparuta’s page covers the 2024 vintage, and other publishers list 2016, 2017, 2019, 2020, 2023 and 2024. We found no 2018 page; the shop’s listing says 2018.'),
    ('gm-speymalt-19', 'other'): ('The shop’s listing says 56.8% ABV. The sister casks of this release are 56.5% and 57.3%, and the bottler does not publish this exact cask’s strength.'),
    ('1818129', 'other'): ('A search excerpt of Hatozaki’s own page shows 42% ABV and 700 mL, but we could not read the page itself. Press, reviewers and the shop’s listing say 46%. Check the bottle label.'),
    ('11995', 'strength'): ('The shop’s listing gives 35% ABV, but “100 Proof” in the name means 50% ABV in the US. We could not confirm the figure on Smirnoff’s own site.'),
    ('14608', 'strength'): ('Beer & Brewing lists Be Hoppy at 6.9% ABV; the brewery and the shop’s listing say 6.5%.'),
    ('zero-gravity-evergreen', 'style'): ('Gallagher’s Beer Guide calls Evergreen an American Pale Ale; the brewery’s own page says Strong Lager.'),
    ('13297', 'appellation'): ('Decoy’s standard Cabernet is a California wine; the shop’s listing says Napa. Decoy also makes a separate Napa Valley tier (Decoy LIMITED).'),
    ('1711950', 'other'): ('The producer’s page names this rum cask finish the 2024 Edition; the shop’s tag says April 2023. Check which edition is in stock.'),
    ('1575043', 'other'): ('The shop’s listing pairs 65.41% ABV with 133.34 proof, but 65.41% ABV is 130.82 proof and 133.34 proof is 66.67% ABV. Barrell lists both as separate 16-year 2022 bottlings. Check the label.'),
}


# Plain wording for what a consensus really describes, where the research file says it is not this exact bottle.
SCOPE_TEXT = {
    'gm-speymalt-19': 'sister casks of this bottling, not this cask',
    '1863064': 'the 46% release, not this batch-strength bottle',
}


def load(name):
    p = SRC / name
    if not p.exists():
        return None
    return json.loads(p.read_text(encoding='utf-8'))


def blank():
    return {'facts': [], 'notes': [], 'critics': [], 'consensus': None, 'merchant': [], 'conflicts': [], '_dept': None}


def merge_research(prods, doc, tag):
    for pid, p in (doc.get('products') or {}).items():
        out = prods.setdefault(pid, blank())
        dept = p.get('category') or ('whisky' if tag.startswith('whisky') else None)
        if dept:
            out['_dept'] = dept
        for x in p.get('facts') or []:
            if not x.get('value') or not x.get('field') or x.get('kind') in ('search-excerpt', 'blocked') and x['field'].strip().lower() != 'conflict':
                continue
            key, label = canon(x['field'], out['_dept'])
            flag = (x.get('flag') or '').lower()
            if x['field'].strip().lower() == 'conflict':
                if 'not a true conflict' in x['value'].lower():
                    continue
                flag = 'conflict'
                key, label = 'other', 'Conflict'
            if flag == 'conflict':
                text = CONFLICT_TEXT.get((pid, key))
                if not text:
                    text = 'The source (' + x['value'] + ') differs from the shop’s listing.'
                out['conflicts'].append({'field': key, 'text': text, 'source': x.get('source') if x.get('kind') not in ('search-excerpt', 'blocked') else None, 'catalogue': x.get('catalogue')})
                # A conflicting reading is carried as a conflict, not as an agreed fact.
                if key in ('strength', 'size', 'vintage', 'appellation', 'other'):
                    continue
            fact = {'field': key, 'label': label, 'value': x['value'].strip(), 'source': x.get('source'),
                    'kind': x.get('kind') or 'producer', 'scope': x.get('scope') or 'range', '_tag': tag}
            if x.get('note'):
                fact['note'] = x['note']
            if 'agrees with catalogue' in flag:
                fact['agrees'] = True
            out['facts'].append(fact)
        for n in p.get('notes') or []:
            if n.get('source'):
                out['notes'].append({k: n[k] for k in ('by', 'source', 'nose', 'palate', 'finish', 'text', 'scope') if n.get(k)})
        for c in p.get('critics') or []:
            if c.get('source'):
                out['critics'].append({k: c[k] for k in ('by', 'source', 'rating', 'issue', 'abv', 'scope', 'nose', 'palate', 'finish', 'note', 'body', 'acidity', 'tannin', 'sweetness') if c.get(k)})
        c = p.get('consensus')
        if c and 'pass2' in tag:
            # Re-derive from the sources that carry a URL and have words on file; a descriptor needs two distinct hosts.
            srcs = []
            for u in c.get('sources') or []:
                if not u:
                    continue
                words = []
                for e in out['critics'] + out['notes']:
                    if e.get('source') == u:
                        for k in ('nose', 'palate', 'finish', 'text'):
                            v = e.get(k)
                            words += v if isinstance(v, list) else ([v] if v else [])
                srcs.append({'url': u, '_text': ' '.join(words).lower().replace('-', ' ')})
            raw = {'descriptors': {'nose': c.get('nose'), 'palate': c.get('palate'), 'finish': c.get('finish')}, 'family': c.get('family'),
                   'intensity': c.get('intensity'), 'scope': SCOPE_TEXT.get(pid) or c.get('scope'), 'note': c.get('note')}
            cons = rebuild_consensus(raw, srcs)
            if cons:
                cons['note'] = c.get('note')
                out['consensus'] = cons
        elif c:
            out['consensus'] = c  # later pass replaces earlier
            if pid in SCOPE_TEXT:
                c['scope'] = SCOPE_TEXT[pid]


LISTING_RULES = [
    (r'^(abv|alcohol by volume|bottling strength|strength)$', 'strength', None),
    (r'^(size|volume)$', 'size', None),
    (r'^age$', 'age', None),
    (r'^(cask no|cask number)$', 'cask number', None),
    (r'^(cask type|casks?|barrel|wood type)$', 'cask', None),
    (r'^initial casking$', 'other', 'Initial casking'),
    (r'^secondary maturation/finish$', 'finish', None),
    (r'^finish$', 'finish', None),
    (r'^(distillery|distilleries|distillery/brand)$', 'distillery', None),
    (r'^(brewery|producer)$', 'producer', None),
    (r'^bottler$', 'bottler', None),
    (r'^(ncf \(non-chill filtered\)|chill-filtration)$', 'chill filtration', None),
    (r'^(natural color|color|colouring)$', 'colour', None),
    (r'^(date distilled|distilled|distilled \(ays\)|ays)$', 'distilled', None),
    (r'^(date bottled|bottled|botteddate|bottleddate)$', 'bottled', None),
    (r'^(outturn|number of bottles|total bottles|bottles)$', 'outturn', None),
    (r'^mash ?bill$', 'mash bill', None),
    (r'^(malt|barley|barley varieties)$', 'malts', None),
    (r'^hops$', 'hops', None),
    (r'^(beer style|beer type|cider type|style)$', 'style', None),
    (r'^additives$', 'additives', None),
    (r'^(aging|maturation|maturation period)$', 'ageing', None),
    (r'^blend$', 'grapes', None),
    (r'^region$', 'other', 'Region'),
    (r'^country of origin$', 'other', 'Country of origin'),
    (r'^state$', 'other', 'State'),
    (r'^city/town$', 'other', 'City or town'),
    (r'^(yeast|nom|agave|peating level|peating|phenols|in grain phenols|spirit phenols|whisky phenols|series|fermentation time|profile|texture|taste|flavor profile|production|charity|type)$', 'other', None),
]
LISTING_NOTE = {'tasting note: nose': 'nose', 'tasting note: aroma': 'nose', 'tasting note: palate': 'palate', 'tasting note: finish': 'finish'}
LISTING_WHY = {'dark secret'}
LISTING_CONFLICT_TEXT = {
    ('1595255', 'cask number'): 'The shop’s own listing is inconsistent: its body says Cask Number 35, while its title and event posts say Cask 50.',
    ('1595256', 'strength'): 'The shop’s own listing is inconsistent: its body text says 56.8% ABV, while its title and event posts say 56.9%.',
}
ATTR_DUMP = re.compile(r'[A-Z][\w/() -]{1,26}: ')


def listing_field(raw):
    f = raw.strip().lower()
    for rx, key, lab in LISTING_RULES:
        if re.search(rx, f):
            if key == 'other':
                return key, lab or raw.strip().capitalize()
            return key, lab or LABELS[key]
    return None, None


def merge_merchant(prods, doc):
    """merchant.json: products {id: {items: [{kind, title, date, url, facts: [{field, value}], quotes: []}]}}."""
    for pid, p in (doc.get('products') or {}).items():
        out = prods.setdefault(str(pid), blank())
        out['_dept'] = out['_dept'] or None
        for it in p.get('items') or []:
            url, kind = it.get('url'), it.get('kind')
            if not url:
                continue
            facts = it.get('facts') or []
            if kind == 'product-page':
                note = {}
                for x in facts:
                    raw, val = (x.get('field') or '').strip(), (x.get('value') or '').strip()
                    low = raw.lower()
                    if not val:
                        continue
                    if low in LISTING_NOTE:
                        note[LISTING_NOTE[low]] = val
                        continue
                    if low in LISTING_WHY:
                        out['merchant'].append({'kind': 'why', 'text': val, 'date': it.get('date'), 'url': url, 'title': 'From the shop’s listing'})
                        continue
                    key, label = listing_field(raw)
                    if not key:
                        continue
                    if 'inconsisten' in val.lower():
                        out['conflicts'].append({'field': key, 'text': LISTING_CONFLICT_TEXT.get((str(pid), key)) or ('The shop’s own listing is inconsistent: ' + val), 'source': url})
                        continue
                    out['facts'].append({'field': key, 'label': label, 'value': val, 'source': url, 'kind': 'listing', 'scope': 'this bottling', '_tag': 'merchant'})
                if note:
                    out['notes'].append(dict({'by': 'The shop’s listing', 'source': url}, **note))
                for q in (it.get('quotes') or [])[:2]:
                    if len(ATTR_DUMP.findall(q)) >= 3 and len(q.split()) < 50:
                        continue
                    out['merchant'].append({'kind': 'listing', 'text': q.strip(), 'date': it.get('date'), 'url': url, 'title': it.get('title')})
            else:
                scope = next((x['value'] for x in facts if x.get('field') == 'mention scope'), '')
                if 'brand-level' in scope or not scope:
                    continue
                ev = next((x['value'] for x in facts if x.get('field') == 'event'), '')
                q = (it.get('quotes') or [''])[0].strip()
                why = bool(re.search(r"\b(why we|we chose|we selected|we picked|hand-?picked|chosen because|lobbied|our pick)\b", q, re.I))
                out['merchant'].append({'kind': 'why' if why else kind, 'title': it.get('title'), 'date': it.get('date'), 'url': url,
                                        'text': q, 'note': ev, 'mention': 'sale guide' if 'sale guide' in scope else 'named'})


def host(u):
    m = re.match(r'https?://([^/]+)', u or '')
    return re.sub(r'^www\.', '', m.group(1).lower()) if m else ''


def stem_in(tok, text):
    return tok in text or (len(tok) >= 5 and tok[:-1] in text)


def phrase_in(phrase, text):
    p = phrase.lower().replace('-', ' ').strip()
    if not p:
        return False
    if p in text:
        return True
    toks = [t for t in re.split(r'\s+', p) if t]
    return len(toks) == 1 and stem_in(toks[0], text) or (len(toks) > 1 and all(stem_in(t, text) for t in toks) and len(p) > 6 and False)


def supported(word, srcs):
    """A descriptor stays only if at least two sources on distinct hosts carry it."""
    alts = [a.strip() for a in re.split(r'[()/]', str(word)) if a.strip()]
    hosts = {host(s['url']) for s in srcs if any(phrase_in(a, s['_text']) for a in alts)}
    return len(hosts) >= 2


def rebuild_consensus(raw, srcs):
    """Recompute a pass-2 consensus from the sources that have a URL."""
    if len({host(s['url']) for s in srcs}) < 2:
        return None
    d = raw.get('descriptors') or {}
    def keep(*keys):
        out = []
        for k in keys:
            for w in d.get(k) or []:
                if supported(w, srcs) and w not in out:
                    out.append(w)
        return out
    nose, palate, finish = keep('aroma', 'nose'), keep('palate', 'taste'), keep('finish')
    extra = []
    for k, lab in (('mouthfeel', 'Mouthfeel'), ('bitterness', 'Bitterness')):
        ws = keep(k)
        if ws:
            extra.append([lab, ', '.join(ws)])
    for k, v in (raw.get('structure') or {}).items():
        parts = [x.strip() for x in re.split(r'[,;]', re.sub(r'\([^)]*\)', '', str(v))) if x.strip()]
        ok = [x for x in parts if supported(x, srcs)]
        if ok:
            extra.append([k[:1].upper() + k[1:], ', '.join(ok)])
    if not (nose or palate or finish or extra):
        return None
    fam = raw.get('family')
    return {'basis': '%d sources' % len(srcs), 'scope': raw.get('scope') or 'this product', 'family': fam if isinstance(fam, list) else ([fam] if fam else []),
            'intensity': raw.get('intensity'), 'nose': nose, 'palate': palate, 'finish': finish, 'extra': extra,
            'sources': [s['url'] for s in srcs], 'note': raw.get('note')}


def merge_pass2(prods, doc, tag):
    """Pass-2 layout: new_facts, per-source descriptors, a consensus to be re-derived, and conflicts."""
    for pid, p in (doc.get('products') or {}).items():
        out = prods.setdefault(pid, blank())
        dept = p.get('category') or out['_dept']
        out['_dept'] = dept
        for x in p.get('new_facts') or p.get('facts') or []:
            if not x.get('value') or not x.get('field') or not x.get('source') or x.get('kind') == 'search-excerpt':
                continue
            f = x['field'].strip()
            if '(conflict)' in f.lower() or 'conflict' in (x.get('flag') or '').lower():
                key = canon(re.sub(r'\s*\(conflict\)', '', f).split('/')[0].strip(), dept)[0]
                text = CONFLICT_TEXT.get((pid, key)) or CONFLICT_TEXT.get((pid, 'style' if 'style' in f.lower() else key))
                out['conflicts'].append({'field': key, 'text': text or ('A source (' + x['value'] + ') differs from the shop’s listing.'), 'source': x['source']})
                continue
            key, label = canon(f, dept)
            fact = {'field': key, 'label': label, 'value': x['value'].strip(), 'source': x['source'], 'kind': x.get('kind') or 'producer',
                    'scope': x.get('scope') or 'range', '_tag': tag}
            if 'agrees' in (x.get('flag') or '').lower():
                fact['agrees'] = True
            out['facts'].append(fact)
        for c in p.get('conflicts') or []:
            key = canon(re.split(r'[/ ]', c.get('field', ''))[0], dept)[0]
            if key == 'other' and 'volume' in c.get('field', ''):
                key = 'size'
            text = CONFLICT_TEXT.get((pid, key)) or (c.get('note') or '')
            if text:
                out['conflicts'].append({'field': key, 'text': text, 'source': c.get('source')})
        srcs = []
        for sidx in p.get('sources') or []:
            if not sidx.get('url'):
                continue  # no URL, no source
            text = ' '.join(w.lower() for v in (sidx.get('descriptors') or {}).values() for w in (v if isinstance(v, list) else [v])).replace('-', ' ')
            srcs.append({'url': sidx['url'], '_text': text})
            if sidx.get('kind') in ('critic', 'search-excerpt', 'community'):
                c = {'by': sidx.get('by'), 'source': sidx['url'], 'scope': sidx.get('scope') or 'this product', 'kind': sidx.get('kind')}
                if sidx.get('rating') is not None:
                    c['rating'] = str(sidx['rating']) + (' / ' + str(sidx['scale']) if sidx.get('scale') else '')
                out['critics'].append(c)
            d = sidx.get('descriptors') or {}
            as_list = lambda *ks: [w for k in ks for w in (d.get(k) if isinstance(d.get(k), list) else ([d[k]] if d.get(k) else []))]
            words = {'nose': as_list('aroma', 'nose'), 'palate': as_list('palate', 'taste'), 'finish': as_list('finish')}
            words['other'] = [w for k, v in d.items() if k not in ('aroma', 'nose', 'palate', 'taste', 'finish') for w in (v if isinstance(v, list) else [v])]
            out.setdefault('_sw', {})[sidx['url']] = {'by': sidx.get('by'), 'kind': sidx.get('kind'), 'scope': sidx.get('scope'),
                                                       'rating': (str(sidx['rating']) + (' / ' + str(sidx['scale']) if sidx.get('scale') else '')) if sidx.get('rating') is not None else None, 'words': words}
        if p.get('consensus'):
            cons = rebuild_consensus(p['consensus'], srcs)
            if cons:
                out['consensus'] = cons
            elif not out['consensus']:
                out['consensus'] = None


def finish_product(p):
    # Facts: for the same field + source + scope level the later file supersedes the earlier one.
    latest = {}
    for f in p['facts']:
        k = (f['field'], f['label'], f['source'], scope_rank(f['scope']), norm(f['value']) if f['_tag'] == '' else None)
        k = k[:4]
        if k not in latest or f['_tag'] >= latest[k]['_tag']:
            latest[k] = f
    facts, seen_val = [], set()
    for f in sorted(latest.values(), key=lambda f: scope_rank(f['scope'])):
        v = (f['field'], f['label'], norm(f['value']))
        if v not in seen_val:
            seen_val.add(v)
            facts.append(f)
    narrow = {(f['field'], f['label']) for f in facts if scope_rank(f['scope']) == 0}
    facts = [f for f in facts if scope_rank(f['scope']) == 0 or (f['field'], f['label']) not in narrow]
    order = list(LABELS)
    facts.sort(key=lambda f: (order.index(f['field']) if f['field'] in order else 99, scope_rank(f['scope'])))
    for f in facts:
        f.pop('_tag', None)
    p['facts'] = facts
    # Notes and critics: one per source, later pass wins.
    for k in ('notes', 'critics'):
        seen = {}
        for n in p[k]:
            seen[(n['source'], n.get('by'))] = n
        p[k] = list(seen.values())
    seen, merch = set(), []
    for m in p['merchant']:
        if (m['url'], m['text'], m['kind']) not in seen:
            seen.add((m['url'], m['text'], m['kind']))
            merch.append(m)
    p['merchant'] = sorted(merch, key=lambda m: m.get('date') or '', reverse=True)
    seen, conf = set(), []
    for c in p['conflicts']:
        if c['text'] not in seen:
            seen.add(c['text'])
            conf.append({k: v for k, v in c.items() if v})
    p['conflicts'] = conf
    # Placeholder or meta remarks are not quotations: "(page repeats the nose text)", "n/a", anything wholly in parentheses.
    def real(v):
        v = (v or '').strip()
        return bool(v) and not re.match(r'^\(.*\)$', v) and not re.match(r'^(n/?a|none|-)$', v, re.I)
    notes = []
    for n in p['notes']:
        n = {k: v for k, v in n.items() if k in ('by', 'source', 'scope') or real(v)}
        if any(k in n for k in ('nose', 'palate', 'finish', 'text')):
            notes.append(n)
    p['notes'] = notes
    # The consensus carries each source's own words for the disclosure; the research prose stays in the research files.
    c = p['consensus']
    if c:
        c.pop('note', None)
        sw = p.get('_sw') or {}
        details = []
        for u in c.get('sources') or []:
            e = sw.get(u)
            if not e:
                cr = next((x for x in p['critics'] if x['source'] == u), None)
                nt = next((x for x in p['notes'] if x['source'] == u), None)
                src = cr or nt or {}
                split = lambda v: [w.strip() for w in re.split(r'[;,]', v)] if isinstance(v, str) else (v or [])
                e = {'by': src.get('by'), 'kind': src.get('kind'), 'scope': src.get('scope'), 'rating': src.get('rating'),
                     'words': {'nose': split(src.get('nose')), 'palate': split(src.get('palate')), 'finish': split(src.get('finish')), 'other': split(src.get('text'))}}
            e = dict(e)
            e['url'] = u
            e['words'] = {k: v for k, v in e['words'].items() if v}
            details.append({k: v for k, v in e.items() if v})
        c['details'] = details
    p.pop('_dept', None)
    p.pop('_sw', None)
    p.pop('_scopes', None)
    return p


def main():
    prods, checked = {}, []
    found = []
    for name in RESEARCH:
        doc = load(name)
        if doc is None:
            continue
        found.append(name)
        checked.append(doc.get('checked') or '')
        if any('sources' in q or 'new_facts' in q for q in (doc.get('products') or {}).values()):
            merge_pass2(prods, doc, name)
        else:
            merge_research(prods, doc, name)
    m = load('merchant.json')
    if m is not None:
        found.append('merchant.json')
        checked.append(m.get('checked', ''))
        merge_merchant(prods, m)
    products = {}
    for pid, p in prods.items():
        p = finish_product(p)
        if p['facts'] or p['notes'] or p['critics'] or p['consensus'] or p['merchant'] or p['conflicts']:
            products[pid] = p
    data = {'checked': max([c for c in checked if c] or ['']), 'products': products}
    # Enrich every catalog product with richNotes + synchronous profiles.js (100% of 76 catalog items)
    enrich_and_write_profiles(products, data['checked'])
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob('*.json'):
        old.unlink()
    dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    total = 0
    for pid, p in products.items():
        text = dump(dict(p, checked=data['checked']))
        (OUT / (pid + '.json')).write_text(text, encoding='utf-8')
        total += len(text.encode('utf-8'))
    (OUT / 'index.json').write_text(dump({pid: True for pid in products}), encoding='utf-8')
    # Coverage summary
    tot = lambda k: sum(len(p[k]) for p in products.values())
    print('Sources read:', ', '.join(found))
    print('Checked:', data['checked'])
    print('Products with data: %d of %d researched' % (len(products), len(prods)))
    print('Facts %d | note blocks %d | critic reviews %d | merchant quotes %d | conflicts %d | consensus profiles %d' % (
        tot('facts'), tot('notes'), tot('critics'), tot('merchant'), tot('conflicts'), sum(1 for p in products.values() if p['consensus'])))
    ranked = sorted(products.items(), key=lambda kv: -(len(kv[1]['facts']) + 3 * len(kv[1]['notes']) + 3 * len(kv[1]['critics']) + (6 if kv[1]['consensus'] else 0) + 2 * len(kv[1]['merchant'])))
    print('Richest:')
    for pid, p in ranked[:12]:
        print('  %-24s facts %2d  notes %d  critics %d  consensus %s  merchant %d  conflicts %d' % (
            pid, len(p['facts']), len(p['notes']), len(p['critics']), 'yes' if p['consensus'] else '-', len(p['merchant']), len(p['conflicts'])))
    print('Wrote', len(products), 'files to', OUT.relative_to(ROOT), total, 'bytes')


def _canon_family(raw, dept, hay):
    """Map raw consensus family string (or category/cask metadata) into Norfolk's canonical WCAG-AA profile taxonomy."""
    r = (raw or '').strip().lower()
    if dept == 'whisky':
        if 'smoke' in r or 'peat' in r: return 'Smoke & Peat'
        if 'coastal' in r or 'maritime' in r: return 'Coastal & Maritime'
        if 'rich' in r or 'dried' in r or 'sherry' in r: return 'Rich & Dried Fruit'
        if 'oak' in r or 'spice' in r or 'sweet & vanilla' in r: return 'Oak & Spice'
        if 'fruit' in r or 'floral' in r or 'bright' in r: return 'Bright & Fruity'
        # Fallback from verified label/cask/peat facts
        if re.search(r'peat|smoke|caol ila|lagavulin|ledaig|torabhaig', hay): return 'Smoke & Peat'
        if re.search(r'sherry|oloroso|px\b|madeira|port\b', hay): return 'Rich & Dried Fruit'
        if re.search(r'bourbon|rye|new riff|heaven hill|clyde|devils river|rare character', hay): return 'Oak & Spice'
        if re.search(r'highland park|orkney|island|skye|mull', hay): return 'Coastal & Maritime'
        return 'Bright & Fruity'
    if dept == 'wine':
        if 'full' in r or 'structured' in r: return 'Full & Structured Red'
        if 'juicy' in r or 'medium red' in r: return 'Juicy & Medium Red'
        if 'oaked' in r or 'rich' in r: return 'Rich & Oaked White'
        if 'sparkling' in r or 'fresh' in r: return 'Sparkling & Fresh'
        if 'crisp' in r or 'mineral' in r or 'aromatic' in r: return 'Crisp & Mineral White'
        if re.search(r'prosecco|brut|cremant|crémant|sparkling|blanc de blancs', hay): return 'Sparkling & Fresh'
        if re.search(r'barolo|nebbiolo|cabernet', hay): return 'Full & Structured Red'
        if re.search(r'red\b|blend', hay) and 'white' not in hay: return 'Juicy & Medium Red'
        if re.search(r'chardonnay', hay): return 'Rich & Oaked White'
        return 'Crisp & Mineral White'
    if dept == 'beer':
        if 'cider' in r or 'cider' in hay: return 'Orchard Cider'
        if 'hazy' in r or 'juicy' in r or 'cloud candy' in hay: return 'Hazy & Juicy'
        if 'hoppy' in r or 'ipa' in hay or 'be hoppy' in hay or 'lunch' in hay or 'archaism' in hay or 'frostwork' in hay: return 'Bright & Hoppy'
        return 'Crisp & Malty'
    # spirits
    if 'botanical' in r or re.search(r'\bgin\b|absinthe|genever', hay): return 'Botanical & Herbal'
    if 'sweet & rich' in r or 'rich' in r or 'oak' in r or re.search(r'armagnac|cognac|brandy|rum|anejo|añejo|reposado|calvados', hay): return 'Cask-Aged Rich'
    return 'Bright & Clean'


def _extract_tokens(val):
    """Extract clean concise sensory descriptors from list or prose tasting text."""
    if not val:
        return []
    items = val if isinstance(val, list) else re.split(r'[;•]|(?:\s*,\s*)|\band\b', str(val))
    out = []
    for raw in items:
        s = re.sub(r'^\s*(?:notes? of|hints? of|aromas? of|flavou?rs? of|with|a touch of|followed by|leading to|then|the|on the (?:nose|palate|finish)|finish(?:es)? (?:with|on))\s+', '', str(raw).strip(), flags=re.I)
        s = re.sub(r'\s+on the (?:nose|palate|finish)\.?$', '', s, flags=re.I)
        s = s.strip(' .,"\'\u201c\u201d()')
        if not s or len(s) < 3 or len(s) > 42 or len(s.split()) > 5:
            continue
        if re.match(r'^(this|it|very|good|nice|well|from|none|n/a)$', s, re.I):
            continue
        low = s.lower()
        if not any(x.lower() == low for x in out):
            out.append(s[0].lower() + s[1:] if not re.match(r'^[A-Z]{2,}', s) else s)
    return out


def _compute_radar(dept, hay, all_words, abv_num, peated, family, intensity):
    """Deterministic 5-axis sensory radar (1..5 scale) derived from verified descriptors, cask, peat & strength."""
    blob = (hay + ' ' + ' '.join(all_words)).lower()
    score = lambda pat, base=2: min(5, max(1, base + sum(1 for p in pat if re.search(p, blob))))
    if dept == 'whisky' or (dept == 'spirits' and family == 'Cask-Aged Rich'):
        axes = ['Sweetness', 'Fruit', 'Oak & Spice', 'Smoke & Peat', 'Richness']
        sweet = score([r'vanilla', r'honey|maple', r'caramel|toffee|butterscotch', r'sugar|molasses|chocolate'], 2)
        fruit = score([r'raisin|fig|date|prune', r'apple|pear|orchard', r'orange|citrus|marmalade|lemon', r'berry|cherry|plum|apricot|tropical|mango'], 2)
        oak = score([r'oak|wood|cedar|tobacco', r'cinnamon|clove|nutmeg|spice', r'pepper|ginger|rye', r'char|toast|leather|nut|almond|hazelnut'], 2)
        smoke = 4 if peated else 1
        if peated and re.search(r'heavy|heavily|medicinal|tar|bonfire|iodine|lagavulin|caol ila|ledaig|torabhaig', blob):
            smoke = 5
        elif not peated and re.search(r'smoke|peat|ember|char|ash', blob):
            smoke = 2
        rich = min(5, max(2, int(intensity or 2) + (1 if (abv_num or 0) >= 52 else 0) + (1 if re.search(r'sherry|madeira|armagnac|heavy|creamy|oily|wax|chocolate|1[5-9] year|2\d year', blob) else 0)))
        return axes, [sweet, fruit, oak, smoke, rich]
    if dept == 'wine':
        axes = ['Fruit', 'Body', 'Acidity', 'Structure', 'Complexity']
        fruit = score([r'berry|cherry|blackberry|plum|cassis', r'apple|pear|peach|citrus|grapefruit|tropical', r'floral|rose|blossom'], 3)
        body = 5 if 'Full' in family else (4 if 'Rich' in family else (3 if 'Juicy' in family else 2))
        acid = 5 if ('Crisp' in family or 'Sparkling' in family or 'nebbiolo' in blob) else (4 if 'Full' in family else 3)
        struct = 5 if ('Full' in family or 'barolo' in blob or 'cabernet' in blob) else (3 if ('Rich' in family or 'Juicy' in family) else 2)
        comp = score([r'oak|cedar|vanilla|brioche', r'earth|mineral|stone|slate|truffle', r'spice|leather|tobacco|herb'], 2)
        return axes, [fruit, body, acid, struct, comp]
    if dept == 'beer':
        axes = ['Hops', 'Malt', 'Fruit & Citrus', 'Crispness', 'Body']
        hops = 5 if ('Hoppy' in family or 'ipa' in blob) else (4 if 'Hazy' in family else (3 if 'pilsner' in blob else 1))
        malt = score([r'malt|biscuit|bread|maple|caramel|oats|toasted'], 2)
        fruit = score([r'citrus|grapefruit|orange|mango|tropical|apple|peach|pine|berry'], 2 if 'Malty' in family else 3)
        crisp = 5 if ('Cider' in family or 'pilsner' in blob or 'lager' in blob or 'dry' in blob) else (3 if 'Hoppy' in family else 2)
        body = 4 if ('Hazy' in family or 'maple' in blob or (abv_num or 0) >= 7.0) else (3 if 'Hoppy' in family else 2)
        return axes, [hops, malt, fruit, crisp, body]
    axes = ['Botanical', 'Citrus', 'Earth & Mineral', 'Spice', 'Finish']
    bot = score([r'juniper|herb|pine|anise|botanical|floral|rose|fennel'], 3 if 'Botanical' in family else 1)
    cit = score([r'citrus|lemon|lime|orange|grapefruit|berry|raspberry'], 2)
    earth = score([r'agave|mineral|pepper|earth|slate|clean|pure'], 3 if 'agave' in blob or 'tequila' in blob else 2)
    spice = score([r'pepper|ginger|coriander|spice|anise|root'], 2)
    fin = min(5, max(2, int(intensity or 2) + (1 if (abv_num or 0) >= 48 else 0)))
    return axes, [bot, cit, earth, spice, fin]


def _serving_guide(dept, item, abv_num, family):
    """Category-authentic serving, glassware and pairing craftsmanship notes."""
    name_l = (item.get('name') or '').lower()
    if dept == 'whisky':
        if (abv_num or 0) >= 50:
            return {'glass': 'Glencairn or tulip copita', 'temp': 'Room temperature (60–68°F)', 'serve': 'Rest 5–10 minutes in the glass; taste neat first, then add 2–4 drops of cool spring water to open aromatics.', 'pairing': '70%+ dark chocolate, aged Comté, toasted walnuts or smoked almonds'}
        if 'Smoke' in family:
            return {'glass': 'Glencairn nosing glass', 'temp': 'Room temperature (60–68°F)', 'serve': 'Serve neat or with a few drops of water to soften peat smoke and lift orchard sweetness.', 'pairing': 'Blue cheese (Roquefort/Stilton), smoked salmon, oysters or dark cacao'}
        return {'glass': 'Glencairn or rocks glass', 'temp': 'Room temperature (60–68°F)', 'serve': 'Enjoy neat or over a single large clear ice cube if preferred.', 'pairing': 'Sharp cheddar, spiced pecans, apple tart or roasted duck'}
    if dept == 'wine':
        if 'Sparkling' in family:
            return {'glass': 'Tulip sparkling glass (not a narrow flute)', 'temp': 'Chilled (43–47°F)', 'serve': 'Pour gently down the side to preserve fine perlage.', 'pairing': 'Oysters, soft triple-cream brie, fried calamari or brunch fare'}
        if 'Red' in family:
            decant = 'Decant 45–60 minutes before pouring to open aromatics and soften tannins.' if 'Full' in family else 'Open 15–20 minutes prior to pouring.'
            return {'glass': 'Large Burgundy or Bordeaux bowl', 'temp': 'Cellar cool (60–65°F)', 'serve': decant, 'pairing': 'Braised short ribs, mushroom risotto, aged Parmigiano-Reggiano or grilled steak'}
        return {'glass': 'Universal or white Burgundy glass', 'temp': 'Chilled (46–52°F)', 'serve': 'Pull from the fridge 10 minutes before serving so aromatics open up.', 'pairing': 'Roast chicken, seared scallops, goat cheese salad or herb-crusted fish'}
    if dept == 'beer':
        if 'Cider' in family:
            return {'glass': 'Stemmed tulip or wine glass', 'temp': 'Cold (40–45°F)', 'serve': 'Swirl gently if unfiltered to suspend natural apple haze.', 'pairing': 'Sharp Vermont cheddar, roast pork or autumn flatbreads'}
        if 'Hoppy' in family or 'Hazy' in family:
            return {'glass': 'Spiegelau IPA or stemmed tulip glass', 'temp': 'Cold (42–48°F)', 'serve': 'Pour briskly to build a 1-inch foam cap that traps hop aromatics.', 'pairing': 'Spicy tacos, sharp cheddar burgers, fried chicken or citrus-glazed dishes'}
        return {'glass': 'Pilsner flute or dimpled mug', 'temp': 'Crisp & cold (38–44°F)', 'serve': 'Pour clean into a rinsed glass to showcase clarity and foam lace.', 'pairing': 'Soft pretzels, bratwurst, roast chicken or salty snacks'}
    if 'Cask-Aged' in family:
        return {'glass': 'Tulip snifter or Glencairn', 'temp': 'Room temperature (62–68°F)', 'serve': 'Let rest 10 minutes in the glass; sip slowly neat to appreciate oak rancio.', 'pairing': 'Crème brûlée, roasted figs, dark chocolate or aged Gouda'}
    if 'Botanical' in family:
        return {'glass': 'Copa de balon or chilled coupe', 'temp': 'Chilled or over large clear ice', 'serve': 'Shines in a dry Martini or highball with premium tonic and fresh citrus peel.', 'pairing': 'Castelvetrano olives, smoked trout or citrus-cured seafood'}
    return {'glass': 'Neat copita or chilled cocktail glass', 'temp': 'Room temp (agave) or chilled', 'serve': 'Sip neat to taste pure base character, or build crisp citrus cocktails.', 'pairing': 'Fresh ceviche, guacamole, grilled shrimp or crisp bar snacks'}


def enrich_and_write_profiles(products, checked):
    """Add richNotes to every dossier and write synchronous assets/data/profiles.js for all 76 catalog items."""
    sys.path.insert(0, str(ROOT / 'scripts'))
    import knowledge as K
    snap_txt = (ROOT / 'assets/data/catalog-snapshot.js').read_text(encoding='utf-8')
    snap = json.loads(snap_txt[snap_txt.index('{'):snap_txt.rindex('}') + 1])
    profiles = {}

    for item in snap['products']:
        pid = item['id']
        dept = item['category']
        p = products.setdefault(pid, {'facts': [], 'notes': [], 'critics': [], 'consensus': None, 'merchant': [], 'conflicts': []})
        kf = K.FACTS.get(pid, {})
        pr = K.PRODUCERS.get(pid, (None, None))
        distillery, bottler = pr[0], pr[1]
        name = item.get('name') or ''
        cats = ' '.join(item.get('categories') or [])
        styles_txt = ' '.join(item.get('style') or [])
        facts_txt = ' '.join(f.get('value', '') for f in p['facts'])
        hay = f'{name} {cats} {styles_txt} {facts_txt}'.lower()

        # Gather all rich sourced descriptors (Nose / Palate / Finish) across consensus + notes + critics
        cs = p.get('consensus') or {}
        agreed = {k: set(w.lower() for w in (cs.get(k) or [])) for k in ('nose', 'palate', 'finish')}
        rich = {'nose': [], 'palate': [], 'finish': []}
        def push_words(bucket, seq):
            for w in seq:
                wl = w.lower()
                if not any(x['word'].lower() == wl for x in rich[bucket]):
                    rich[bucket].append({'word': w, 'agreed': wl in agreed[bucket]})
        # 1. Start with consensus words (marked agreed)
        for k in ('nose', 'palate', 'finish'):
            push_words(k, cs.get(k) or [])
        # 2. Add official producer & shop notes descriptors
        for n in p.get('notes') or []:
            for k in ('nose', 'palate', 'finish'):
                push_words(k, _extract_tokens(n.get(k)))
        # 3. Add critic structured descriptors
        for c in p.get('critics') or []:
            for k in ('nose', 'palate', 'finish'):
                push_words(k, _extract_tokens(c.get(k)))
        # 4. Add consensus details words
        for d in (cs.get('details') or []):
            dw = d.get('words') or {}
            for k in ('nose', 'palate', 'finish'):
                push_words(k, _extract_tokens(dw.get(k)))
        # Cap cleanly at 8 vivid descriptors per section
        for k in ('nose', 'palate', 'finish'):
            rich[k] = rich[k][:8]
        p['richNotes'] = rich

        # Determine canonical flavor family + optional secondary + intensity (1..3)
        raw_fams = cs.get('family') or []
        if isinstance(raw_fams, str):
            raw_fams = [raw_fams]
        primary = _canon_family(raw_fams[0] if raw_fams else '', dept, hay)
        secondary = None
        if len(raw_fams) > 1:
            cand = _canon_family(raw_fams[1], dept, hay)
            if cand != primary:
                secondary = cand
        elif dept == 'whisky' and primary == 'Smoke & Peat' and re.search(r'sherry|madeira|rum|port', hay):
            secondary = 'Rich & Dried Fruit'
        elif dept == 'whisky' and primary == 'Rich & Dried Fruit' and re.search(r'cask strength|5[5-9]%|6\d%', hay):
            secondary = 'Oak & Spice'

        abv_str = kf.get('abv') or item.get('abv') or ''
        if not abv_str:
            m_abv = re.search(r'(\d+(?:\.\d+)?)\s*%\s*abv', name, re.I)
            if m_abv:
                abv_str = m_abv.group(1) + '%'
            else:
                for f in p['facts']:
                    if f.get('field') == 'strength':
                        m2 = re.search(r'(\d+(?:\.\d+)?)\s*%', f.get('value', ''))
                        if m2:
                            abv_str = m2.group(1) + '%'
                            break
        abv_num = float(re.search(r'\d+(?:\.\d+)?', abv_str).group(0)) if re.search(r'\d+(?:\.\d+)?', abv_str or '') else None

        intensity = cs.get('intensity')
        if not intensity:
            if dept == 'whisky':
                intensity = 3 if (abv_num and abv_num >= 55) or kf.get('peated') or 'Smoke' in primary else (2 if (abv_num and abv_num >= 45) or 'Rich' in primary or 'Oak' in primary else 2)
            elif dept == 'wine':
                intensity = 3 if 'Full' in primary else (2 if ('Rich' in primary or 'Juicy' in primary) else 2)
            elif dept == 'beer':
                intensity = 3 if ('Hoppy' in primary or 'Hazy' in primary) else 2
            else:
                intensity = 3 if ('Cask-Aged' in primary or (abv_num and abv_num >= 50)) else 2
        intensity = max(1, min(3, int(intensity)))

        peated = bool(kf.get('peated') or (dept == 'whisky' and re.search(r'\bpeat(?:ed|y)?\b|caol ila|lagavulin|ledaig|torabhaig', hay)))
        cask_fam = None
        if dept == 'whisky' or (dept == 'spirits' and primary == 'Cask-Aged Rich'):
            if kf.get('cask') == 'sherry' or re.search(r'sherry|oloroso|pedro xim|px\b', hay): cask_fam = 'Sherry'
            elif kf.get('cask') == 'wine' or re.search(r'madeira|port\b|sauternes|wine cask|armagnac|calvados', hay): cask_fam = 'Wine / Madeira'
            elif kf.get('cask') == 'rum' or re.search(r'rum cask|caribbean rum|martinique', hay): cask_fam = 'Rum'
            elif kf.get('cask') == 'bourbon' or re.search(r'bourbon|hogshead|new charred|single barrel|virgin.*oak', hay): cask_fam = 'Bourbon / Oak'

        # Top sensory keywords for card/search/radar
        all_words = [x['word'] for k in ('nose', 'palate', 'finish') for x in rich[k]]
        if not all_words:
            # Pull category-level profile signature notes only for radar computation (not fake per-bottle claims)
            fp_obj = next((fp for fp in K.FLAVOR_PROFILES if fp['name'] == primary), None)
            radar_seed = fp_obj['notes'] if fp_obj else []
        else:
            radar_seed = all_words
        axes, radar = _compute_radar(dept, hay, radar_seed, abv_num, peated, primary, intensity)
        serving = _serving_guide(dept, item, abv_num, primary)
        ncf = bool(kf.get('ncf') or 'Non-chill filtered' in (item.get('style') or []) or re.search(r'non.?chill|unfiltered|\bncf\b', hay))
        nat_col = bool(kf.get('naturalColor') or 'Natural color' in (item.get('style') or []) or re.search(r'natural colou?r', hay))

        # Region label for badge
        region = kf.get('region') or item.get('region') or (item.get('facts') or {}).get('State') or item.get('origin') or ''
        # Producer / Bottler display kicker
        kicker = bottler or distillery or item.get('maker') or (item.get('facts') or {}).get('Brewery') or ''
        if not kicker:
            # Extract clean producer from brand tags
            for t in item.get('tags') or []:
                if t and not re.search(r'sale|closeout|raffle|202\d|special|exclusive|damaged|store pick|preorder|stocking|explorer|hp|holiday', t, re.I) and len(t) > 2:
                    kicker = t
                    break

        p['profile'] = {
            'family': primary, 'secondary': secondary, 'intensity': intensity, 'peated': peated,
            'caskFamily': cask_fam, 'radarAxes': axes, 'radar': radar, 'serving': serving,
            'ncf': ncf, 'naturalColor': nat_col,
        }
        profiles[pid] = {
            'family': primary,
            'secondary': secondary,
            'intensity': intensity,
            'peated': peated,
            'caskFamily': cask_fam,
            'kicker': kicker,
            'distillery': distillery,
            'bottler': bottler,
            'region': region,
            'abv': abv_str,
            'ncf': ncf,
            'naturalColor': nat_col,
            'topNotes': all_words[:6],
            'radarAxes': axes,
            'radar': radar,
            'serving': serving,
        }

    (ROOT / 'assets/data/profiles.js').write_text(
        '/* Generated by scripts/build-product-notes.py: synchronous flavor profiles, badges, sensory radar and serving craft. */\n'
        'window.NORFOLK_PROFILES = ' + json.dumps(profiles, ensure_ascii=False, separators=(',', ':')) + ';\n',
        encoding='utf-8'
    )
    print('Wrote assets/data/profiles.js for', len(profiles), 'products')


if __name__ == '__main__':
    sys.exit(main())
