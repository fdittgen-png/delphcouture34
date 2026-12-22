# Delph Couture 34

French site for Delphine Roger, couturière and costumière in Castelnau-de-Guers,
near Pézenas: a home page and one page per service. The design language, « Du village
à la scène », is shown in `charte.html` and summarised in `CLAUDE.md`.

## Run and maintain

Open `index.html` in a browser. There is no build step and no library. Only the Google
map and Google Analytics load from the internet, each after the visitor agrees.

| File | Purpose |
| --- | --- |
| `index.html` | Home page, with the business structured data |
| `costumes-de-scene.html`, `couture-sur-mesure.html`, `confection-interieur.html` | One page per service, each with its own structured data |
| `charte.html` | Living style guide, not indexed |
| `css/style.css` | The whole design system |
| `js/main.js` | Menu, défilé, photo viewer, costume switch, before/after slider, form, map |
| `js/webmcp.js` | WebMCP tools for AI agents, described below |
| `js/consent.js` | Consent request; loads Google Analytics after a yes |
| `fonts/` | Self-hosted fonts (SIL Open Font License) |
| `images/` | Photographs as JPG and WebP, plus a 640 px WebP for phones; `partage*.jpg` are the link previews |
| `mentions-legales.html` | Business, privacy and hosting information |
| `404.html` | Missing-page recovery |
| `robots.txt`, `sitemap.xml` | Crawl policy and page discovery |
| `llms.txt` | Short factual summary for AI assistants |
| `me-contacter/`, `portfolio/`, … | Redirect pages for the old Wix addresses, listed below |

The navigation, contact section and footer are repeated in each page: change them
everywhere at once. After replacing a photograph, also replace its `-640.webp`.

Google Analytics starts only after a visitor accepts. Do not add its tag to a page
directly: `js/consent.js` loads it. The answer is kept for 6 months, and the « Cookies »
link in the footer changes it. Refusing must stay as easy as accepting.

The contact form has no server. Submitting it opens the visitor's mail application
with a prepared message, which the visitor sends.

Keep the ids `accueil`, `realisations`, `costumes`, `couture`, `confection`,
`methode`, `questions` and `contact` in the home page, `creations`, `mariee`,
`retouches` and `upcycling` in the service pages, and `confidentialite` and `cookies` in the legal page: the
old Wix addresses lead to them. Keep local links relative, because without the
custom domain the site runs under `/delphcouture34/` on GitHub Pages.

## Search engines and AI assistants

- The `google-site-verification` tag comes from the former Wix site. Removing it can
  end the owner's access to Search Console.
- `robots.txt` lets every crawler in, including those of ChatGPT and Claude.
  `Content-Signal` repeats the choice published on the Wix site; `ai-train=yes`
  allows model training. Crawlers read this file only at the root of a host, so it
  takes effect once the site is served from its own domain.
- `sitemap.xml` lists the home page and the three service pages with their photographs.
  Update `lastmod` when a page really changes.
- Structured data must describe what visitors can see. The business is described once,
  in `index.html`; the service pages refer to it by `@id`. The questions have no
  `FAQPage` block, because Google no longer shows those results.
- The coordinates are those of the village centre, not of the door.
- `llms.txt` repeats facts from the site. Google does not use it. Update it together
  with the page.

`js/webmcp.js` registers four [WebMCP](https://webmachinelearning.github.io/webmcp/)
tools: `get_business_info`, `get_services`, `show_creations` and
`prepare_project_request`. They work on the home page and the service pages, and read the
facts from the pages themselves, so there is no second copy. The last one fills in the contact form and never submits it. WebMCP
is a draft that still changes: the script supports `document.modelContext`, used by
Chrome and ChatGPT, and the newer `window.toolManager`. To test in Chrome, turn on
`chrome://flags/#enable-webmcp-testing`. Chrome offers WebMCP to ordinary visitors
only on sites with an origin trial token, which is tied to the domain.

## Hosting and custom domain

The site is served by GitHub Pages at <https://www.delphcouture34.com/>. The domain
moved there from Wix on 22 December 2026. <https://delphcouture34.com/> and the GitHub
Pages URL <https://fdittgen-png.github.io/delphcouture34/> forward to it.

### Old Wix addresses

GitHub Pages has no server-side redirect rules, so each old address has a folder
with a small `index.html` that forwards at once (`meta refresh`, 0 seconds) and
shows a plain link as a fallback. Google treats an instant meta refresh as a
permanent redirect. The list below was compared with the Wix menu, footer and
sitemaps on 22 December 2026.

| Old Wix path                                            | New destination                          |
| ------------------------------------------------------- | ---------------------------------------- |
| `/me-contacter`                                         | `/#contact`                              |
| `/occasions-sp%C3%A9ciales`                             | `/costumes-de-scene.html`                |
| `/couturi%C3%A8re-sur-mesure`                           | `/couture-sur-mesure.html`               |
| `/divers`                                               | `/confection-interieur.html`             |
| `/portfolio`                                            | `/#realisations`                         |
| `/portfolio-collections/couture-sce%CC%80ne`            | `/costumes-de-scene.html`                |
| `/portfolio-collections/couture-sce%CC%80ne/costumes`   | `/costumes-de-scene.html`                |
| `/portfolio-collections/couture-sce%CC%80ne/the%CC%81atre` | `/costumes-de-scene.html`                |
| `/portfolio-collections/couture-sce%CC%80ne/vide%CC%81os-artistes` | `/costumes-de-scene.html`                |
| `/portfolio-collections/divers`                         | `/confection-interieur.html`             |
| `/portfolio-collections/divers/meubles`                 | `/confection-interieur.html`             |
| `/mentions-l%C3%A9gales`                                | `/mentions-legales.html`                 |
| `/conditions-d-utilisation`                             | `/mentions-legales.html`                 |
| `/politique-de-confidentialit%C3%A9`                    | `/mentions-legales.html#confidentialite` |
| `/politique-en-mati%C3%A8re-de-cookies`                 | `/mentions-legales.html#cookies`         |

The accents matter. Top-level Wix pages use composed characters (`%C3%A9`), while
everything under `portfolio-collections/` uses decomposed ones (`e%CC%81`). The two
look identical but are different addresses, and Wix answers 404 to the wrong form
under `portfolio-collections/`. Do not rename or retype these folders. macOS can
silently change the encoding, so check `git status` before committing from a Mac.

### Domain settings

The domain is set in the repository under Settings → Pages, with Enforce HTTPS on.
The site is published by a workflow, so a `CNAME` file has no effect. Do not remove
the custom domain there: while it is missing, visitors get a "Site not found" page.

The domain is registered at Wix and its DNS is still edited there, under Domains →
Manage DNS Records (name servers `ns8.wixdns.net` and `ns9.wixdns.net`). **Cancel only
the Wix website plan, never the domain itself.** Wix warns that the domain points away
from Wix. That is intended, so do not reconnect it.

| Host                                  | Type  | Value                                                                      |
| ------------------------------------- | ----- | -------------------------------------------------------------------------- |
| `@`                                   | A     | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |
| `www`                                 | CNAME | `fdittgen-png.github.io` (no repository name)                              |
| `_github-pages-challenge-fdittgen-png` | TXT   | Proves to GitHub who owns the domain. Keep it permanently.                 |

There are no MX records, so the domain does not receive email. If CAA records are
ever added, one must allow `letsencrypt.org`, or the HTTPS certificate cannot renew.
Never add a wildcard (`*`) record.

DNS records are cached for one hour. After a change to the A or `www` records, GitHub
may report the domain as "improperly configured" and hold back the certificate until
that hour has passed. If no certificate follows once the DNS check succeeds, remove
the custom domain and save it again.

To go back to Wix, set the A records to `185.230.63.107`, `185.230.63.171` and
`185.230.63.186`, set `www` to `cdn3.wixdns.net`, and remove the custom domain in
Settings → Pages. This only works while the Wix website plan is active.

GitHub documentation: [managing a custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site),
[verifying a domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
and [HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https).

The page supplies readable content and consistent business markup. Rankings,
indexing and inclusion in AI answers are external outcomes, not guaranteed
results of deployment.

## Checks after changes

The `Check and publish` workflow runs on pull requests and on pushes to `main`.
It validates the HTML and checks that local links, images, fonts and `#section`
targets exist. Links to other websites are not checked. On `main`, the site is
published to GitHub Pages only when the checks pass; this needs **Settings →
Pages → Source** set to **GitHub Actions**. To run the link check locally:
`python3 .github/scripts/check_links.py`.

Look at the pages on a computer and a phone. Check the menu, défilé, photo viewer, costume
switch, before/after slider, contact form, telephone and email links, and that the
JSON-LD and sitemap still parse.
