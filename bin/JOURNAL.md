# Maintaining the Journal pages

This repository is the source of the public website. The desktop design uses Newsreader headings, DM Sans body text, a warm background and dark green accents. Keep the compact mobile navigation and the narrower reading column for articles. Research, Publications and Blog share a navigation bar and footer. Articles have a sticky section menu and a link back to Blog.

## Structure

| Route            | Jekyll source            | Main content and interactions                                                                                                              |
| ---------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| /                | `_pages/about.md`        | `assets/journal/site.js` contains the introduction, themes, project links and selected papers. `figures.js` draws the twelve SVG examples. |
| /publications/   | `_pages/publications.md` | `_bibliography/papers.bib`, `_data/journal.yml` and `assets/journal/publications.js`                                                       |
| /blog/           | `_pages/blog.md`         | The ordered posts list in `_data/journal.yml` and the cover and card layout in `assets/journal/blog.js`                                    |
| /blog/pokeshift/ | `_pages/pokeshift.md`    | `_data/pokeshift.json`, `assets/journal/pokeshift.js` and `_includes/journal-reader.css`                                                   |

`_layouts/journal.liquid` owns the HTML shell, canonical URLs, social metadata, script loading and a text fallback for visitors without JavaScript. Shared typography, spacing and navigation live in `assets/journal/style.css`. Publications and Blog have additional stylesheets there. Each article mounts a shadow root and uses the shared reader CSS. The font licenses are in `assets/journal/fonts/`. The CV, BlueLens, Repos and existing project pages have separate sources. Preserve their routes.

## Research

Keep the introduction in two paragraphs. The first covers current interests and the second covers the PhD and industry experience. Use Tanvirul Alam in navigation. Preserve the published author names in citations.

The four themes each have three entries. Align each entry with its illustration in the same position in `demos` in `figures.js`. The loop shows each example for ten seconds, finishes motion by eight seconds, and fades between themes over one second. Test hover, keyboard selection, touch, pause and reduced motion. The schematics illustrate ideas. Use the papers for quantitative claims.

## Publications

1. Add a stable BibTeX key and an original short summary in `abstract`. Include the venue abbreviation in `abbr`, the year, full authors in Last, First format, links and a `selected` flag. Keep earlier versions attached to the same record where appropriate.
2. Add the key under `areas` in `_data/journal.yml`. Combine the letters in its legend for papers that span topics. For featured papers, keep `selected`, the ordered YAML list, the homepage’s short display list and the cover art in sync. Minerva is listed first as a TMLR article.
3. For a shareable local PDF, place the version in `assets/pdf/papers/`, map its filename under `pdfs` and update the [paper index](../assets/pdf/papers/README.md) with the source and version. Retain publisher, preprint, project and dataset links. If there is no local copy, the PDF button uses the recorded URL or arXiv.
4. `_plugins/journal.rb` builds publication records and checks area membership, selection, summaries and file paths. Check the displayed author order, summary, citation copy and PDF. Search for a title and try the topic and year filters.

## Articles

For a new post, add a Markdown page with `layout: journal`, `view: article`, an `article` slug and a matching permalink under `/blog/`. Add the slug, display label and category to `_data/journal.yml`, newest first. The data file `_data/<slug>.json` has a `posts` array whose first entry provides the title, deck, reading time in minutes and body. The layout loads a renderer at `assets/journal/<slug>.js`. Reuse the reader styles, add the new cover to the blog and homepage and confirm deep links work after a reload.

The PokeShift body uses paragraphs, `##` subheads, quote keys beginning with `>` and figure keys beginning with `@`. Keep its heading IDs aligned with the headings. Keep recorded prompts verbatim. The banner shows an earlier Original Emerald pilot separately from randomized Runs 1–5. Keep the pilot out of the randomized mean and preserve the run numbers used by the quote keys. Use the published data and original schematics only. Never add private logs, screenshots, credentials, save states, sprites or ROM files.

## Preview and publish

Use Ruby 3.3 and the existing Jekyll dependencies. With Docker installed, run `docker compose up --build` from the root and visit http://localhost:8080. Alternatively run `bundle install` and `JEKYLL_ENV=production bundle exec jekyll build` with the dependencies in [INSTALL.md](../INSTALL.md), then serve `_site` with a local HTTP server. Use `npm ci` and `npx prettier . --check` for formatting.

Open each URL directly at desktop and mobile widths. Check the browser console, article jumps, prompts, publication filters and links to the CV and projects. The generated files in `_site` and on `gh-pages` are disposable. Do not edit them by hand.

After an authorized push to `main`, check [Deploy site](https://github.com/maveryn/maveryn.github.io/actions/workflows/deploy.yml) and then test the public URLs. The workflow filters changed paths. If an edit only touches JSON, a Ruby plugin or an include ending in CSS, use the workflow’s manual run button on `main`. GitHub Pages serves the root of `gh-pages`. A rollback should revert the source commit and run the same workflow.
