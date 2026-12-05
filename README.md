# Norfolk Wine & Spirits staging

The Norfolk storefront is a static, multi-page preview. All styling, catalog photographs and fonts are local. The preview runs without service credentials or a build step.

## Run locally

From this directory, start the loopback server.

```powershell
python scripts/serve-preview.py --port 8767
```

Open [the staging home](http://127.0.0.1:8767/). Confirm age in the browser. The local route handler supports the observed category, product and service aliases, plus HTTP 404 responses. The static HTML pages also open directly, with HTTP recommended for consistent storage and routing.

## Try the key paths

- Browse whisky, wine, beer and spirits. Find Speymalt from the homepage search, filter by category or an available attribute, and use browser Back to recover results.
- Add a bottle to your cart and choose the fixture payment approval or decline. Massachusetts and a second test destination exercise shipping policy. Cart content is local, and no order or payment is sent.
- Open Your account and select the provided fixture. Live login, password reset, registration and order history are separate integration work.
- Explore the real past events and use the preview contact, private tasting or newsletter forms. Validation does not send a request or subscribe an address.

The dated sample includes merchant products, prices and taxonomy. Live availability can change. For any purchase or service, use the official merchant website or contact details.

## Verify and continue

```powershell
python -m pip install playwright requests beautifulsoup4 pillow
python -m playwright install firefox webkit
python scripts/test-preview.py
python scripts/capture-preview.py final --all --url http://127.0.0.1:8767/
```

Chrome comes from the host installation. Use `--engine firefox` or `--engine webkit` for the additional engines. Pass `--axe <path-to-axe.min.js>` to record the WCAG-tagged axe sample. The catalog importer reads public endpoints and refreshes a bounded snapshot. Developer and test dependencies are outside the runtime.

- [Project plan](docs/PROJECT_PLAN.md)
- [Review log](docs/REVIEW_LOG.md)
- [QA evidence](docs/QA_REPORT.md)
- [Migration and rollback](docs/MIGRATION_AND_DEPLOYMENT.md)

- [Design reassessment and comparisons](docs/DESIGN_REASSESSMENT.md)
