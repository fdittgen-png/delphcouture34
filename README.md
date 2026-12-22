# Delph Couture 34

A French landing page for Delphine Roger's couture and costume atelier in
Castelnau-de-Guers, near Pézenas. Warm ivory, terracotta and sage, expressive
typography and photographs of her actual creations form the visual identity.

## Run and maintain

Open `index.html` in a browser, or serve the repository with any static HTTP
server. No build, package installation or Node.js runtime is required.

| File                        | Purpose                                                       |
| --------------------------- | ------------------------------------------------------------- |
| `index.html`                | Copy, portfolio, contact links, metadata and structured data  |
| `css/style.css`             | Design tokens, layout, responsive behavior and motion         |
| `js/main.js`                | Mobile menu, portfolio filters and native-dialog image viewer |
| `js/webmcp.js`              | WebMCP tools for AI agents, described below                   |
| `images/`                   | Original photographs, including WebP and JPG variants         |
| `fonts/`                    | Local Fraunces and Instrument Sans fonts, styles and licenses |
| `mentions-legales.html`     | Business, privacy and hosting information                     |
| `404.html`                  | Missing-page recovery                                         |
| `robots.txt`, `sitemap.xml` | Crawl policy and canonical page/image discovery               |
| `llms.txt`                  | Short factual summary for AI assistants                       |
| `me-contacter/`, `portfolio/`, … | Redirect pages for the old Wix addresses, listed below |

Essential content is present in HTML. Without JavaScript, visitors can view
the portfolio, open original images and contact the atelier by phone or email.
JavaScript adds filters for the six selected creations and a keyboard-operable
image viewer. Contact links open an email or telephone application; there is no
message-submission backend. Fonts are local; no analytics service or embedded
map loads with the page.

## Responsive experience

The layout adapts to the space available, with a bounded desktop composition
and a stacked hero, services, artist and contact sections through 800px.
The portfolio uses up to two columns through 1100px and three on larger screens;
small screens or enlarged text can reduce the cards to one column. Full-length
costume cards use a portrait ratio.

Body copy and controls use relative text sizes. Interactive controls have at
least 44px-high targets, and the menu button keeps a 44px square hit area.
The header can accommodate larger text; JavaScript measures its current height
to keep anchor destinations visible. On short landscape screens the header
scrolls normally, the menu keeps its close row visible, and the image viewer
places its controls beside the photograph. Safe-area padding supports device
cutouts, and the viewport does not disable user zoom.

When changing responsive rules, check the 800px navigation breakpoint against
`matchMedia("(min-width: 801px)")` in `js/main.js`. Verify the page at 320, 390,
768, 801, 1024, 1440 and 2560px, landscape at 667×375 and 844×390, and with the
browser's default text size doubled. Check the legal and 404 pages too. Browser
viewport checks do not replace testing on physical phones or other engines.

## Business-card contact section

The contact section follows Delphine's supplied printed card: its original
sewing-machine/bird emblem and scripted name, then the website and telephone,
with the address at the lower left and email at the lower right. Small screens
stack the lower details while retaining their left/right alignment.

`css/contact-card.css` owns this section. The original photograph is preserved
unchanged in `images/delphine-business-card-source.jpg`; an inline SVG viewport
presents the upright emblem and lettering, while a CSS filter normalizes the
photographed paper. Do not replace this artwork with a generic machine icon or
an invented script font. Website, phone, address and email remain live HTML
links, with readable text and touch targets. The printed website link points
to the custom domain; canonical metadata still follows the GitHub Pages host.

## Updating content

- Keep business details consistent across visible content, JSON-LD and the legal
  page. Confirm any new prices, opening hours or response-time promises.
- When replacing an image, update JPG/WebP paths, dimensions, alternative text,
  caption and category together. Preserve photo credits and font licenses.
- Retain `accueil`, `realisations`, `couture`, `confection`, `methode` and `contact`
  as fragment destinations for existing links.
- Keep service descriptions and FAQ answers readable in HTML. Structured data
  must describe visible content; do not add hidden text solely for crawlers.
- Update sitemap `lastmod` after substantive changes. Section fragments are not
  separate sitemap pages. Legal and 404 pages currently carry `noindex` and are
  excluded from the sitemap.
- Keep asset and local page links relative to support the GitHub project path.

## Search engines and AI assistants

These items came from the former Wix site, read on 22 December 2026: the Google
Search Console tag, the trade in the `h1`, the service details, image data for
the portfolio photographs, and a `robots.txt` that allows search and AI use. Keep
the `google-site-verification` tag, because removing it can end the owner's access
to Search Console.

- `robots.txt` lets every crawler in, including those of ChatGPT and Claude.
  `Content-Signal` repeats the choice published on the Wix site; `ai-train=yes`
  allows model training.
- `llms.txt` repeats facts that are visible on the site. Google does not use it.
  Update it together with the page.
- Crawlers read `robots.txt` only at the root of a host, and look for `llms.txt`
  there too, so both matter once the site is served from its own domain.

`js/webmcp.js` registers four [WebMCP](https://webmachinelearning.github.io/webmcp/)
tools: `get_business_info`, `get_services`, `show_creations` and
`prepare_project_email`. They read the page and its JSON-LD, so there is no second
copy of the facts. None of them sends anything. WebMCP is a draft that still
changes: the script supports `document.modelContext`, used by Chrome and ChatGPT,
and the newer `window.toolManager`. To test in Chrome, turn on
`chrome://flags/#enable-webmcp-testing`. Chrome offers WebMCP to ordinary visitors
only on sites with an origin trial token, which is tied to the domain.

## Hosting and custom-domain migration

GitHub Pages URL: <https://fdittgen-png.github.io/delphcouture34/>.

**The custom domain <https://www.delphcouture34.com/> still serves the previous
Wix site as checked on 22 December 2026.** This redesign does not change DNS.
Canonical metadata, social image URLs, JSON-LD identifiers, robots and sitemap
currently match the GitHub Pages release origin. The custom domain remains a
separate site until a future migration updates its hosting and DNS.

### Old Wix addresses

GitHub Pages has no server-side redirect rules, so each old address has a folder
with a small `index.html` that forwards at once (`meta refresh`, 0 seconds) and
shows a plain link as a fallback. Google treats an instant meta refresh as a
permanent redirect. The list below was compared with the Wix menu, footer and
sitemaps on 22 December 2026.

| Old Wix path                                            | New destination                          |
| ------------------------------------------------------- | ---------------------------------------- |
| `/me-contacter`                                         | `/#contact`                              |
| `/occasions-sp%C3%A9ciales`                             | `/#costumes`                             |
| `/couturi%C3%A8re-sur-mesure`                           | `/#couture`                              |
| `/divers`                                               | `/#confection`                           |
| `/portfolio`                                            | `/#realisations`                         |
| `/portfolio-collections/couture-sce%CC%80ne`            | `/#realisations`                         |
| `/portfolio-collections/couture-sce%CC%80ne/costumes`   | `/#realisations`                         |
| `/portfolio-collections/couture-sce%CC%80ne/the%CC%81atre` | `/#realisations`                      |
| `/portfolio-collections/couture-sce%CC%80ne/vide%CC%81os-artistes` | `/#realisations`              |
| `/portfolio-collections/divers`                         | `/#realisations`                         |
| `/portfolio-collections/divers/meubles`                 | `/#realisations`                         |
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
3. **Prepare the origin change** in a pull request, without merging it: replace
   `https://fdittgen-png.github.io/delphcouture34/` with
   `https://www.delphcouture34.com/` in `index.html`, `404.html`, `robots.txt`,
   `llms.txt` and `sitemap.xml`, and update the sitemap `lastmod`.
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
7. **Merge the origin change**, then check www and non-www, HTTPS, every old address
   above, images, contact links, robots and sitemap. Submit the sitemap in the
   search-console tools.
8. **Keep the Wix site** for a few weeks as a fallback. If the domain is registered
   at Wix, cancel only the website plan and never the domain itself.

To roll back, restore the saved A, AAAA and `www` records, remove the custom domain
in Settings → Pages so that the GitHub Pages address works by itself again, and
revert the origin change if it was merged.

GitHub documentation: [managing a custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site),
[verifying a domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
and [HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https).

The page supplies readable content and consistent business markup. Rankings,
indexing and inclusion in AI answers are external outcomes, not guaranteed
results of deployment.

## Checks after changes

Inspect desktop and mobile layouts, image loading, filters, menu and image-viewer
keyboard controls, focus restoration, reduced motion and the no-JavaScript
experience. Confirm telephone, email and map destinations; parse JSON-LD and
sitemap XML, and check local paths before publishing. These are maintenance
instructions, not a claim that every check has already passed for a revision.
