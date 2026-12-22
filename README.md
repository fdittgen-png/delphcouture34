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
old Wix addresses lead to them. Keep local links relative, because the site also
runs under `/delphcouture34/` on GitHub Pages.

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

## Hosting and custom-domain migration

GitHub Pages URL: <https://fdittgen-png.github.io/delphcouture34/>.

**The custom domain <https://www.delphcouture34.com/> still serves the previous
Wix site as checked on 22 December 2026.** This redesign does not change DNS.
Canonical metadata, social image URLs, JSON-LD identifiers, robots and sitemap
already use `https://www.delphcouture34.com/`, so they need no change at the move.
Until then, those addresses lead to the Wix site.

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

### Moving the custom domain

The order matters. This site is published from a branch, so saving a custom domain
in the GitHub settings commits a `CNAME` file, and the GitHub Pages address then
forwards to the custom domain. Do not add a `CNAME` file by hand or save the domain
early: until DNS points to GitHub, visitors of the new site would land on Wix.

1. **Record the current DNS.** On 22 December 2026 the zone was hosted by Wix
   (`ns8.wixdns.net`, `ns9.wixdns.net`), so records are edited in the Wix account
   that holds the domain, under Domains → Manage DNS Records. Public values that day:

   | Host  | Type  | Current value                                      |
   | ----- | ----- | -------------------------------------------------- |
   | `@`   | A     | `185.230.63.107`, `185.230.63.171`, `185.230.63.186` |
   | `www` | CNAME | `cdn3.wixdns.net`                                  |

   There were no MX, root TXT, AAAA or CAA records, so the domain did not receive
   email. Export the zone again just before the move; it is the rollback plan.
2. **Verify the domain** in the GitHub account under Settings → Pages → Add a domain.
   Add the TXT record that GitHub shows (`_github-pages-challenge-fdittgen-png`) and
   keep it permanently. This does not affect the live site.
3. **Check the addresses.** `index.html`, `robots.txt` and `sitemap.xml` already use
   `https://www.delphcouture34.com/`. Update the sitemap `lastmod` if the page changed.
4. **Save the custom domain** `www.delphcouture34.com` in the repository under
   Settings → Pages, then go straight on to step 5.
5. **Change only the website records** at the DNS host. Do not change name servers,
   MX, or mail-related TXT and CNAME records.

   | Host  | Type  | Value                                                                                      |
   | ----- | ----- | ------------------------------------------------------------------------------------------ |
   | `www` | CNAME | `fdittgen-png.github.io` (no repository name)                                              |
   | `@`   | A     | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`                  |
   | `@`   | AAAA  | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`  |

   Remove the old Wix A, AAAA and `www` records, because leftovers can block the
   HTTPS certificate. The AAAA records are optional if the host does not support
   them. If the zone has CAA records, one must allow `letsencrypt.org`. Never add a
   wildcard (`*`) record.
6. **Turn on Enforce HTTPS** in Settings → Pages once GitHub offers it. DNS and the
   certificate can each take up to 24 hours.
7. **Check the result**: www and non-www, HTTPS, every old address
   above, images, contact links, robots and sitemap. Submit the sitemap in the
   search-console tools.
8. **Keep the Wix site** for a few weeks as a fallback. If the domain is registered
   at Wix, cancel only the website plan and never the domain itself.

To roll back, restore the saved A, AAAA and `www` records, remove the custom domain
in Settings → Pages so that the GitHub Pages address works by itself again.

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
