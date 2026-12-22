# Delphine Roger — Website

## Tech Stack
- Static HTML: a home page and three service pages, no build step, no framework, no library
- One stylesheet (`css/style.css`) and vanilla JavaScript
- Self-hosted fonts in `fonts/`: Fraunces (display), Instrument Sans (body), IBM Plex Mono (labels)
- Nothing loads from another server before the visitor agrees: keep it so (`mentions-legales.html` promises it)

## Project Structure
```
├── index.html                  # Home + business JSON-LD
├── costumes-de-scene.html      # Service page: stage costumes, full gallery
├── couture-sur-mesure.html     # Service page: made to measure, alterations, upcycling
├── confection-interieur.html   # Service page: home furnishings, before/after slider
├── charte.html                 # Living style guide (noindex): the design language, in French
├── mentions-legales.html, 404.html
├── css/style.css               # Tokens, motifs, components, motion
├── js/main.js                  # Nav, reveals, défilé, photo viewer, slider, mailto form, map
├── js/webmcp.js                # WebMCP tools for AI agents: read the pages, fill the form, never submit
├── js/consent.js               # Consent request: Google Analytics loads only after a yes
├── llms.txt                    # Factual summary for AI assistants: keep aligned with the pages
├── images/                     # name.jpg + name.webp + name-640.webp (phones); partage*.jpg = link previews
├── me-contacter/, portfolio/, …  # Redirects for old Wix addresses: keep the exact accent encoding
```
Hosting, old addresses and domain settings: see `README.md`. The contact form only opens
the visitor's mail application; never imply that the site sent a message.
Navigation, contact section and footer are repeated in every page: change them together.

## Design language — « Du village à la scène »
`charte.html` is the reference; every page, link preview and social image follows it.
- Idea: the atelier by day is quiet, the costume by night takes the light. A section is day
  (calicot, écru) or night (`.nuit`), never in between; night is for the stage and the contact
- Components read role variables (`--fond`, `--texte`, `--discret`, `--accent`, `--couture`);
  `.nuit` swaps them. Never write a colour directly in a component
- One accent: rose #A82B4F by day, rose clair #E387A0 by night. The costumes bring the other colours
- Titles: Fraunces 300, with one group of words in italic accent. Mono only for piece labels
- Signatures: dashed tacking stitch for every line and border; « Pièce n°1 : … » labels on the home page
- Square corners for images and boxes, round for buttons. No shadows, no filters on photos
- Filled button only for the quote request; other actions use `.bouton-fil` or `.lien`
- Motion: one gesture per screen (spotlight opening, thread sewn on scroll, photo growing from its
  thumbnail), CSS scroll timelines and view transitions with a static fallback, reduced motion respected
- Copy: Delphine speaks in the first person, short French texts, no superlatives, no dashes as
  punctuation; one short paragraph per section. Never invent reviews, prices or facts

## Image Source
- Original photos harvested from the old Wix site (static.wixstatic.com, media IDs prefixed b85bfa_/5a34f6_)
- Wix page URLs use NFD-decomposed accents (e.g. `couture-sce%CC%80ne`) — NFC-encoded URLs 404
- Photo credits, as signed on the photos (kept in page): Nils Jöhnk, F. Beddok, Hervé Photograff, Ressan

## Business Info
- **Owner:** Delphine Roger
- **Business:** Delph Couture 34
- **Location:** 2 rue Bombe Cul, 34120 Castelnau-de-Guers, France
- **Phone:** 07.89.57.55.61
- **Email:** roger.delphe1@orange.fr
- **Services:** Costumes de scène, couture sur-mesure, retouches, upcycling, confection d'intérieur

## To Open Locally
Just open `index.html` in a browser. No server needed.

## Verification
- `python3 .github/scripts/check_links.py`, then look at the pages at 390 px and 1440 px
