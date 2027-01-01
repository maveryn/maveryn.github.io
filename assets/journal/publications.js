const library = JSON.parse(document.getElementById("publications-data").textContent);
// These illustrations are visual identifiers, not plots of research results.
function coverArt(id) {
  const dark = "#113d36",
    green = "#126354",
    leaf = "#87c8a5",
    cream = "#fff7df",
    amber = "#ffb66e";
  let art = "";
  if (id === "alam2026minerva") {
    // Several candidate responses converge on a verified response. A second path returns to the model.
    art += repeat(11, (i) => faint(line(10, 12 + i * 13, 230, 12 + i * 13, leaf, 0.5), 0.18));
    art += repeat(7, (i) => {
      const y = 26 + i * 17;
      return (
        path(`M37 77 C62 77 60 ${y} 97 ${y} S152 77 181 77`, i === 2 ? amber : leaf, i === 2 ? 2.7 : 1.4) +
        dot(97, y, 4, i === 2 ? amber : dark, i === 2 ? amber : leaf, 1.5)
      );
    });
    art +=
      path("M197 91V119Q197 138 177 138H53Q31 138 31 117V94", amber, 1.8, "none", dash) +
      path("M27 100L31 93L35 100", amber, 1.7) +
      dot(31, 77, 12, dark, cream, 2) +
      dot(31, 77, 5, cream) +
      path("M197 58L216 77L197 96L178 77Z", amber, 1.4, amber) +
      path("M189 77l6 6 11 -13", dark, 3);
  } else if (id === "alam2024ctibench") {
    art += repeat(5, (i) =>
      path(`M82 ${52 + i * 13}H103C127 ${52 + i * 13} 115 ${30 + i * 24} 147 ${30 + i * 24}H177`, i === 2 ? "#ae502e" : green, 1.6)
    );
    art +=
      path("M28 22H75L94 41V132H28Z", dark, 1.7, cream) +
      path("M75 22V41H94", dark, 1.6) +
      rect(39, 39, 19, 6, dark) +
      repeat(7, (i) => rect(39, 57 + i * 9, 43 - ((i * 7) % 17), 3, i === 2 ? "#d0743b" : green)) +
      repeat(5, (i) => rect(156, 23 + 24 * i, [34, 45, 57, 38, 26][i], 14, i === 2 ? "#c76635" : leaf, green, 2, 1)) +
      path("M175 77l4 4 7 -8", cream, 2);
  } else if (id === "alam2026sphinx") {
    const colors = [green, cream, "#de8446", dark, "#a9cbb8"];
    art += group(
      repeat(25, (i) => {
        const x = i % 5,
          y = Math.floor(i / 5),
          v = [0, 0, 1, 1, 1, 0, 0, 1, 3, 1, 4, 0, 2, 3, 3, 4, 2, 2, 2, 3, 4, 4, 2, 3, 3][i];
        const cell = rect(0, 0, 25, 25, colors[v], "none", 1);
        return group(
          cell + path("M0 0L25 25H0Z", "none", 0, [dark, "#e7cf9d", "#f3a959", green, "#c4e0ce"][v]),
          `translate(${x * 26} ${y * 26}) rotate(${((x + y) % 4) * 90} 12.5 12.5)`
        );
      }),
      "translate(55 12)"
    );
    art += path("M18 43V24H37M203 130H222V111", green, 1.4);
  } else {
    const pts = [
      [23, 72],
      [48, 28],
      [66, 121],
      [92, 60],
      [124, 91],
      [152, 25],
      [176, 119],
      [214, 64],
      [119, 138],
      [186, 64],
    ];
    const edges = [
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 3],
      [1, 5],
      [2, 3],
      [2, 4],
      [2, 8],
      [3, 4],
      [3, 5],
      [4, 6],
      [4, 8],
      [4, 9],
      [5, 9],
      [6, 7],
      [6, 8],
      [7, 9],
    ];
    art +=
      edges.map(([i, j]) => line(...pts[i], ...pts[j], green, 1.5)).join("") +
      line(...pts[3], ...pts[9], "#b45220", 2, dash) +
      pts.map(([x, y], i) => dot(x, y, [3, 4, 9].includes(i) ? 11 : 7, [3, 9].includes(i) ? "#f3a764" : i === 4 ? dark : cream, green, 1.8)).join("");
  }
  return `<div class="plate art-${id}" aria-hidden="true">${svg(art, "0 0 240 154")}</div>`;
}

function initPublications() {
  const subject = {
    all: "All",
    A: "Agents & environments",
    B: "Benchmarking",
    P: "Post-training",
    C: "Cybersecurity",
    L: "Vision, language & speech",
  };
  const years = [...new Set(library.map((p) => p.year))].sort().reverse();
  const escape = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const normalize = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[-‐–]/g, " ");
  const names = (p) =>
    p.author
      .split(" and ")
      .map((a) => {
        const [last, first] = a.split(", ");
        return last === "Alam" && first.endsWith("Tanvirul")
          ? "<strong>Tanvirul Alam</strong>"
          : escape(first + " " + last).replace(/ Worth Jr$/, " Worth&nbsp;Jr");
      })
      .join(", ");
  const venue = (p) => escape(p.abbr) + (p.badge_note ? " · " + p.badge_note : "") + " · " + p.year;
  const articleURL = (p) => p.url || (p.doi ? "https://doi.org/" + p.doi : p.arxiv ? "https://arxiv.org/abs/" + p.arxiv : p.pdf || p.code);
  const extLink = (url, name) => (url ? `<a href="${escape(url)}" target="_blank" rel="noopener">${name}${icon("arrow", 14)}</a>` : "");
  const toggle = (key, title, id) =>
    `<button type="button" data-expand="${key}" aria-expanded="false" aria-controls="${id}-${key}">${title}<span aria-hidden="true">+</span></button>`;
  const artFor = (p) => (p.rank ? coverArt(p.id) : "");
  const publisher = { 10.1145: "ACM", 10.1007: "Springer", 10.1109: "IEEE", 10.14722: "NDSS" };
  function resourceLinks(p) {
    const version = p.preprint || (p.pdf && p.arxiv && !p.url ? p.arxiv : null);
    return (
      extLink(p.local_pdf || p.pdf || (p.arxiv && "https://arxiv.org/pdf/" + p.arxiv), p.note === "Poster abstract" ? "Poster PDF" : "PDF") +
      extLink(version && "https://arxiv.org/abs/" + version, "Preprint") +
      extLink(p.url, p.link_label || "OpenReview") +
      extLink(p.doi && "https://doi.org/" + p.doi, publisher[p.doi?.split("/")[0]] || "DOI") +
      extLink(p.code, "Code") +
      extLink(p.dataset, "Data") +
      extLink(p.website, "Project")
    );
  }
  function actions(p, summary = true) {
    return `<div class="resources">${resourceLinks(p)}${summary ? toggle("summary", "Summary", p.id) : ""}${toggle("bib", "BibTeX", p.id)}</div>
   ${summary ? `<div hidden class="pub-extra" id="${p.id}-summary">${escape(p.abstract)}</div>` : ""}
   <div hidden class="pub-extra cite" id="${p.id}-bib"><button class="clip">Copy citation</button><pre>${escape(p.bib)}</pre></div>`;
  }
  const title = (p) => `<h3><a href="${escape(articleURL(p))}" target="_blank" rel="noopener">${escape(p.title)}</a></h3>`;
  const authors = (p) => `<p class="authors">${names(p)}</p>`;
  const info = (p) => `<div class="imprint">${venue(p)}</div>`;
  const mag = svg(dot(10, 10, 6.6, "none", "currentColor", 1.8) + path("M15 15L21 21", "currentColor", 1.9), "0 0 24 24", 'width="20" height="20"');
  const select = (id, label, options) =>
    `<label class="pick"><select aria-label="${label}" id="${id}">${Object.entries(options)
      .map(([k, v]) => `<option value="${k}">${v}</option>`)
      .join("")}</select>${svg(path("M2 4L7 9L12 4", "currentColor", 1.7), "0 0 14 14", 'width="13" height="13"')}</label>`;
  const root = document.createElement("div");
  root.id = "library";
  root.className = "wrap directory";
  root.innerHTML = `
 ${pageNav("publications")}
 <main><div class="lib-title"><h1>Publications</h1><div>${ext("Scholar", "Google Scholar")}</div></div>
 <div class="catalog">
 <div class="subjects" role="group" aria-label="Research areas">${Object.entries(subject)
   .map(([k, v]) => `<button data-area="${k}">${v}<small>${library.filter((p) => k === "all" || p.areas.includes(k)).length}</small></button>`)
   .join("")}</div>
 <div class="finder"><label class="lookup">${mag}<input type="search" autocomplete="off" spellcheck="false" id="q" placeholder="Search papers, authors, venues…" aria-label="Search papers, authors and venues"></label>
 <div class="settings">${select("by-year", "Filter year", Object.fromEntries([["all", "All years"], ...years.map((y) => ["y" + y, y])]))}
 ${select("order", "Sort publications", { featured: "Selected first", recent: "Newest first", early: "Oldest first", name: "Title A–Z" })}</div></div>
 <div class="matches"><span id="result-count" role="status"></span><button id="reset">Reset filters ×</button></div>
 <div id="entries"></div></div></main>
 ${siteFooter()}`;
  $("#app").appendChild(root);
  const search = $("#q"),
    year = $("#by-year"),
    sort = $("#order"),
    entries = $("#entries");
  let area = "all",
    matches = [];
  const heading = (label, n) => `<h2>${label}<small>${String(n).padStart(2, "0")}</small></h2>`;
  function record(p) {
    return `<article class="record${p.rank ? " featured" : ""}">${sort.value === "featured" ? artFor(p) : ""}
   <div class="details">${info(p)}${title(p)}${authors(p)}${actions(p)}</div></article>`;
  }
  function sections() {
    const selected = matches.filter((p) => p.rank && sort.value === "featured");
    const rest = matches.filter((p) => !selected.includes(p));
    const groups = selected.length ? [["Selected publications", selected]] : [];
    if (sort.value === "name") groups.push(["All publications", rest]);
    else for (const y of new Set(rest.map((p) => p.year))) groups.push([y, rest.filter((p) => p.year === y)]);
    return groups
      .map(([name, papers], i) => {
        const featured = i === 0 && selected.length;

        return `<section class="pub-group ${featured ? "picks" : ""}">${heading(name, papers.length)}
    <div class="listing">${papers.map(record).join("")}</div></section>`;
      })
      .join("");
  }
  function refresh() {
    const words = normalize(search.value).split(/\s+/).filter(Boolean);
    root.dataset.design = "a";
    root.querySelectorAll("[data-area]").forEach((b) => b.setAttribute("aria-pressed", String(area === b.dataset.area)));
    matches = library.filter((p) => {
      const searchable = normalize(
        [p.title, p.author, p.abstract, p.abbr, p.journal, p.booktitle, p.badge_note, p.year, p.doi, p.arxiv, p.preprint, p.keywords, p.school].join(
          " "
        )
      );
      return (
        (area === "all" || p.areas.includes(area)) &&
        (year.value === "all" || year.value === "y" + p.year) &&
        words.every((w) => searchable.includes(w))
      );
    });
    matches.sort((a, b) => {
      if (sort.value === "featured" && (a.rank || b.rank)) return (a.rank || 99) - (b.rank || 99);
      if (sort.value === "name") return a.title.localeCompare(b.title);
      return (sort.value === "early" ? 1 : -1) * (a.year - b.year);
    });
    $("#result-count").textContent = matches.length + " of " + library.length + " publications";
    const filtered = !!words.length || year.value !== "all" || area !== "all";
    $("#reset").hidden = !filtered;
    root.classList.toggle("filtered", filtered);
    entries.innerHTML = !matches.length
      ? '<div class="nothing"><h2>No matching papers</h2><button data-reset>Show all publications ↗</button></div>'
      : sections();
  }
  function reset() {
    search.value = "";
    year.value = "all";
    area = "all";
    refresh();
  }
  search.oninput = year.onchange = sort.onchange = refresh;
  $("#reset").onclick = reset;
  root.addEventListener("click", async (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-reset")) {
      reset();
      search.focus();
    }
    if (b.dataset.area) {
      area = b.dataset.area;
      refresh();
      if (root.querySelector(".finder").getBoundingClientRect().top < 0) root.querySelector(".lib-title").scrollIntoView({ block: "start" });
    }
    if (b.dataset.expand) {
      const panel = document.getElementById(b.getAttribute("aria-controls"));
      panel.hidden = !panel.hidden;
      b.setAttribute("aria-expanded", String(!panel.hidden));
      b.lastElementChild.textContent = panel.hidden ? "+" : "−";
    }
    if (b.classList.contains("clip")) {
      const pre = b.nextElementSibling;
      try {
        await navigator.clipboard.writeText(pre.textContent);
        b.textContent = "Copied";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(pre);
        const sel = getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        b.textContent = document.execCommand("copy") ? "Copied" : "Selected · copy manually";
      }
      setTimeout(() => (b.textContent = "Copy citation"), 2200);
    }
  });
  refresh();
}
initPublications();
