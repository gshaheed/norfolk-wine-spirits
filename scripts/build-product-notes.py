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


if __name__ == '__main__':
    sys.exit(main())
