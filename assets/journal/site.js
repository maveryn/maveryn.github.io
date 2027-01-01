const $ = (s) => document.querySelector(s);
const themes = [
  {
    title: "AI agents & environments",
    bullets: [
      [
        "Long-horizon evaluation",
        "Built a benchmark and evaluation harness to study how agents investigate 50 security incidents, gather evidence and take corrective actions.",
        ["BlueLens"],
      ],
      [
        "Procedural environments",
        "Developed a procedural environment with 1,000 visual reasoning tasks across 11 domains for post-training vision-language models with verifiable rewards.",
        ["Trace"],
      ],
      [
        "Agent adaptation",
        "Investigated how agents adapt when familiar routes, opponents and game mechanics change in Pokémon Emerald.",
        ["PokeShift"],
      ],
    ],
  },
  {
    title: "Benchmarking",
    bullets: [
      [
        "Cyber threat intelligence benchmarks",
        "Developed benchmarks to evaluate language models on vulnerability assessment, threat attribution, risk mitigation and industrial control system security.",
        ["CTIBench", "AthenaBench", "SECURE"],
      ],
      [
        "Visual perception and reasoning",
        "Developed a synthetic benchmark spanning 25 task types, including spatial reasoning, geometric transformations, symmetry detection and chart interpretation.",
        ["SPHINX"],
      ],
      [
        "Semantic fixation",
        "Investigated why vision-language models persist with familiar interpretations when explicitly instructed to apply different rules to identical visual inputs.",
        ["VLM-Fix"],
      ],
    ],
  },
  {
    title: "Post-training",
    bullets: [
      [
        "Reinforcement learning and self-distillation",
        "Developed MinervaRL, which combines GRPO with self-distillation and learned response filtering to improve reasoning and response quality on cyber threat intelligence tasks.",
        ["Minerva"],
      ],
      [
        "Self-play and self-training",
        "Analyzed how self-play influences problem difficulty, exploration and reasoning performance as language models generate and solve their own tasks.",
        ["Self-play"],
      ],
      [
        "Algorithmic generalization",
        "Investigated whether reinforcement learning with verifiable rewards helps models learn the intended algorithms or reinforces heuristics that improve answer accuracy.",
        ["RLVR generalization"],
      ],
    ],
  },
  {
    title: "Cybersecurity & CTI",
    bullets: [
      [
        "Predictive threat intelligence",
        "Extracted entities and attack patterns from threat reports, mapped them to MITRE ATT&CK and built knowledge graphs to predict emerging threats.",
        ["LADDER", "CyNER"],
      ],
      [
        "Concept drift",
        "Developed a model-agnostic pseudo-labeling method to adapt malware detectors to evolving threats across Android, Windows and PDF datasets.",
        ["ADAPT"],
      ],
      [
        "Reproducibility in malware detection",
        "Showed how duplicate samples and inadequate tuning can distort model rankings, with simpler models outperforming neural networks under controlled evaluation.",
        ["R+R"],
      ],
    ],
  },
];
const urls = {
  AthenaBench: "https://arxiv.org/abs/2511.01144",
  SECURE: "https://arxiv.org/abs/2405.20441",
  "Self-play": "https://arxiv.org/abs/2510.27072",
  "RLVR generalization": "https://arxiv.org/abs/2510.27044",
  "R+R": "https://arxiv.org/abs/2409.07397",
  CyNER: "https://arxiv.org/abs/2204.05754",
  BlueLens: "https://maveryn.github.io/bluelens/",
  "VLM-Fix": "https://maveryn.github.io/vlm-fix/",
  CTIBench: "https://arxiv.org/abs/2406.07599",
  Minerva: "https://openreview.net/forum?id=w1IMu9exKC",
  Trace: "https://maveryn.github.io/trace/",
  LADDER: "https://arxiv.org/abs/2211.01753",
  ADAPT: "https://arxiv.org/abs/2507.08597",
  SPHINX: "https://arxiv.org/abs/2511.20814",
  GitHub: "https://github.com/maveryn",
  Scholar: "https://scholar.google.com/citations?user=EjbYMI0AAAAJ&hl=en",
  LinkedIn: "https://www.linkedin.com/in/maveryn/",
  Email: "mailto:tanvirul.alam.research@gmail.com",
  CV: "https://maveryn.github.io/cv/",
  Publications: "https://maveryn.github.io/publications/",
};
const papers = [
  ["Minerva", "Reinforcement learning with verifiable rewards for cyber threat intelligence LLMs", "TMLR", "2026"],
  ["CTIBench", "A benchmark for evaluating LLMs in cyber threat intelligence", "NeurIPS · Spotlight", "2024"],
  ["SPHINX", "A synthetic environment for visual perception and reasoning", "CVPR · Findings", "2026"],
  ["LADDER", "Automatically extracting attack patterns from external cyber threat intelligence", "RAID", "2023"],
];
const icons = {
  arrow: "M5 17L17 5M6 5h11v11",
  next: "M4 12h16m-7 -7 7 7 -7 7",
  prev: "M20 12H4m7 -7 -7 7 7 7",
  pause: "M9 5v14M15 5v14",
  play: "M6 4l13 8 -13 8Z",
  hide: "M5 5l14 14M19 5L5 19",
  home: "M12 3L3 11v10h6v-7h6v7h6V11Z",
  0: "M2 6h7v5H2zM15 13h7v5h-7zM5 11v6h6m8 -4V7h-6m-2 0 2 -2m-2 2 2 2M11 17l-2 -2m2 2 -2 2",
  1: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 17l3 3 5 -7",
  2: "M2 21h20M3 17l5 -6 4 3 8 -10M14 4h6v6",
  3: "M12 2l9 4v6c0 4-4 8-9 10-5-2-9-6-9-10V6zm-4 10 3 3 5-6",
};
const icon = (name, size = 17) => svg(path(icons[name], "currentColor", name === "pause" ? 3 : 1.8), "0 0 24 24", `width="${size}" height="${size}"`);
const ext = (key, label = key) =>
  `<a href="${urls[key]}" ${key === "Email" ? "" : 'target="_blank" rel="noopener"'}>${label}${icon("arrow", 15)}</a>`;
const links = () =>
  `<div class="connect">${["Scholar", "GitHub", "LinkedIn"].map((k) => ext(k, k === "Scholar" ? "Google Scholar" : k)).join("")}</div>`;
const num = (n) => "0" + (n + 1);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const topics = () =>
  `<div class="topics" role="group" aria-label="Research topics">${themes.map((t, i) => `<button data-topic="${i}" aria-controls="panel-${i}" aria-pressed="false"><span class="glyph">${icon(i, 20)}</span><span>${t.title}</span></button>`).join("")}</div>`;
function articles() {
  return `<div class="more">
 <section id="papers"><div class="section-head"><h2>Selected publications</h2><a href="/publications/">All papers ${icon("next", 16)}</a></div>
 ${papers.map(([name, desc, venue, year]) => `<a class="pub" href="${urls[name]}" target="_blank" rel="noopener"><span class="pub-name">${name}</span><span class="pub-desc">${desc}</span><span class="venue" ${name === "Minerva" ? 'title="Transactions on Machine Learning Research"' : ""}>${venue} · ${year}</span>${icon("arrow", 19)}</a>`).join("")}</section>
 <section id="latest"><div class="section-head"><h2>Blog</h2><a href="/blog/">All posts ${icon("next", 16)}</a></div>
 <a href="/blog/${posts[0].slug}/" class="bloglink"><span><small>${posts[0].label}</small><strong>${postHeading(posts[0])}</strong><span class="read">Read article ${icon("next", 18)}</span></span>${routeCover()}</a>
 </section></div>
 ${siteFooter()}`;
}
function intro() {
  return `<header id="profile"><div class="namebar"><h1>Tanvirul <em>Alam</em></h1>${links()}</div>
 <div class="about">
 <p>My research focuses on AI agents, multimodal reasoning and post-training for language and vision-language models. I’m interested in how models acquire new skills, generalize to unfamiliar tasks and adapt when new evidence conflicts with their prior knowledge. I build environments and benchmarks to study these capabilities and develop training methods that improve them.</p>
 <p>I completed my PhD in Computing and Information Sciences at Rochester Institute of Technology. Before my PhD, I spent over four years in industry developing machine learning systems across computer vision, audio processing and natural language processing. My work ranged from building a deep learning inference engine for edge devices to developing real-time multimodal systems for video conferencing.</p>
 </div></header>`;
}
function siteFooter() {
  return `<footer class="site-footer"><a href="/">Tanvirul Alam</a>${ext("Email", "Contact")}<button type="button" data-scroll-top>Back to top ↑</button></footer>`;
}
function pageNav(current) {
  const links = [
    ["research", "Research"],
    ["publications", "Publications"],
    ["blog", "Blog"],
  ];
  return `<nav class="nav" aria-label="Site">
 ${current === "research" ? "" : '<a class="byline" href="/">Tanvirul <em>Alam</em></a>'}
 <div class="navlinks">${links.map(([slug, label]) => `<a href="${slug === "research" ? "/" : "/" + slug + "/"}" ${current === slug ? 'aria-current="page"' : ""}>${label}</a>`).join("")}</div>
 <div class="contact">${ext("Email")}${ext("CV")}</div></nav>`;
}
function projectLink(k) {
  return k === "PokeShift"
    ? `<a href="/blog/pokeshift/">PokeShift${icon("next", 14)}</a>`
    : `<a href="${urls[k]}" target="_blank" rel="noopener" ${k === "Minerva" ? 'aria-label="Minerva · TMLR 2026 on OpenReview"' : ""}>${k}${icon("arrow", 13)}</a>`;
}
const works = (refs) => refs.map(projectLink).join(" ");
function research() {
  const panels = themes
    .map((theme, i) => {
      const list = theme.bullets
        .map(
          ([title, summary, refs], j) =>
            `<li data-item="${j}"><span class="point" aria-hidden="true">${num(j)}</span>
    <div class="entry"><h3><button aria-controls="demo-${i}" data-preview="${j}">${title}</button></h3>
    <p>${summary}</p><div class="refs">${works(refs)}</div></div></li>`
        )
        .join("");
      return `<section id="panel-${i}" class="panel" aria-label="${theme.title}" inert>
   <ol class="directions">${list}</ol>
   <figure id="demo-${i}" class="image" role="img"><div class="art"></div><figcaption></figcaption></figure></section>`;
    })
    .join("");
  return `<section id="research"><div class="r-head"><h2>Research</h2>
 <div class="motion"><span class="counter"></span><button data-play></button></div></div>
 <div class="layout">${topics()}<div id="feature">${panels}</div></div></section>`;
}
function startResearch() {
  $("#app").innerHTML = `<div class="wrap" id="top">${pageNav("research")}<main>${intro()}${research()}${articles()}</main></div>`;
  const tabs = [...document.querySelectorAll("[data-topic]")],
    panels = [...document.querySelectorAll(".panel")];
  const topicDuration = slotSeconds * 3,
    fadeDuration = 1;
  let topic = 0,
    elapsed = 0,
    transition = null,
    playing = !reduceMotion.matches;
  let inView = false,
    raf = 0,
    previousTime = null,
    hoverRow = null,
    reading = false;
  const scenes = panels.map((panel) => ({
    rows: [...panel.querySelectorAll("li")],
    figure: panel.querySelector("figure"),
    holder: panel.querySelector(".art"),
    caption: panel.querySelector("figcaption"),
    item: -1,
  }));
  function display(i, j, time) {
    const scene = scenes[i];
    if (scene.item !== j) {
      scene.item = j;
      scene.rows.forEach((row, k) => {
        row.classList.toggle("current", j === k);
        row.querySelector("[data-preview]").setAttribute("aria-pressed", String(j === k));
      });
      const [name, desc, make] = demos[i * 3 + j];
      scene.caption.textContent = name;
      scene.figure.setAttribute("aria-label", name + ". " + desc);
      scene.draw = mountDiagram(scene.holder, make);
    }
    scene.draw(time);
  }
  function activeTab(i) {
    tabs.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    $(".counter").textContent = num(i) + " / 04";
  }
  function statePanel(i, opacity, enabled) {
    const p = panels[i];
    p.inert = !enabled;
    p.style.visibility = opacity || enabled ? "visible" : "hidden";
    p.style.opacity = opacity;
  }
  function paint() {
    const j = Math.min(2, Math.floor(elapsed / slotSeconds));
    display(topic, j, elapsed - j * slotSeconds);
    tabs[topic].style.setProperty("--progress", elapsed / topicDuration);
  }
  function selectTopic(i) {
    transition = null;
    topic = i;
    elapsed = 0;
    hoverRow = null;
    reading = false;
    panels.forEach((p, k) => statePanel(k, Number(k === topic), k === topic));
    activeTab(topic);
    paint();
    if (!playing) display(topic, 0, motionSeconds);
    schedule();
  }
  function updatePlay() {
    const b = $("[data-play]");
    b.innerHTML = icon(playing ? "pause" : "play", 16);
    b.title = playing ? "Pause animations and rotation" : "Play animations and rotation";
    b.setAttribute("aria-label", b.title);
  }
  function chooseRow(row, restart = false) {
    if (!row || row.closest(".panel") !== panels[topic] || transition) return;
    const j = Number(row.dataset.item);
    if (scenes[topic].item !== j || restart) {
      elapsed = slotSeconds * j;
      paint();
      if (!playing) display(topic, j, motionSeconds);
    }
  }
  const feature = $("#feature");
  feature.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || transition) return;
    reading = true;
    const row = e.target.closest("li");
    if (row !== hoverRow) {
      hoverRow = row;
      chooseRow(row);
    }
  });
  feature.addEventListener("pointerleave", () => {
    reading = false;
    hoverRow = null;
  });
  feature.addEventListener("focusin", (e) => {
    if (e.target.matches(":focus-visible")) chooseRow(e.target.closest("li"));
  });
  feature.addEventListener("click", (e) => {
    if (e.target.closest("a")) return;
    chooseRow(e.target.closest("li"), true);
  });
  function tick(dt) {
    // Keep the outgoing last frame and the incoming first frame still during the dissolve.
    if (transition) {
      const next = transition.to;
      transition.time += dt;
      const f = ease(transition.time / fadeDuration);
      statePanel(topic, 1 - f, false);
      statePanel(next, f, false);
      if (f >= 0.5 && !transition.swapped) {
        activeTab(next);
        transition.swapped = true;
      }
      if (f === 1) {
        const remainder = transition.time - fadeDuration;
        selectTopic(next);
        elapsed = remainder;
        paint();
      }
      return;
    }
    const focused = panels[topic].querySelector(":focus-visible")?.closest("li");
    const pin = focused || hoverRow;
    const boundary = slotSeconds * (scenes[topic].item + 1);
    elapsed += dt;
    if (pin && elapsed >= boundary) {
      elapsed = boundary - 0.001;
    } else if (elapsed >= topicDuration) {
      if (reading || panels[topic].contains(document.activeElement)) {
        elapsed = topicDuration - 0.001;
      } else {
        const next = (topic + 1) % panels.length;
        const extra = elapsed - topicDuration;
        elapsed = topicDuration;
        paint();
        transition = { to: next, time: 0, swapped: false };
        tabs[next].style.setProperty("--progress", 0);
        display(next, 0, 0);
        tick(extra);
        return;
      }
    }
    paint();
  }
  function running() {
    return playing && inView && !document.hidden && !document.querySelector("dialog[open]");
  }
  function loop(stamp) {
    raf = 0;
    if (!running()) return;
    const dt = previousTime === null ? 0 : Math.max(0, (stamp - previousTime) / 1000);
    previousTime = stamp;
    tick(dt);
    if (!raf) raf = requestAnimationFrame(loop);
  }
  function schedule() {
    cancelAnimationFrame(raf);
    raf = 0;
    previousTime = null;
    if (running()) raf = requestAnimationFrame(loop);
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;

    if (b.hasAttribute("data-play")) {
      playing = !playing;
      if (transition && !playing) {
        if (transition.swapped) selectTopic(transition.to);
        else {
          statePanel(transition.to, 0, false);
          statePanel(topic, 1, true);
          transition = null;
        }
      }
      updatePlay();
      schedule();
    }
    if (b.hasAttribute("data-topic")) selectTopic(Number(b.dataset.topic));
  });
  reduceMotion.addEventListener("change", () => {
    if (reduceMotion.matches) {
      playing = false;
      const j = scenes[topic].item;
      selectTopic(topic);
      chooseRow(scenes[topic].rows[j]);
      updatePlay();
    }
  });
  document.addEventListener("visibilitychange", schedule);
  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    schedule();
  }).observe(feature);
  updatePlay();
  selectTopic(0);
}
document.addEventListener("click", (event) => {
  if (event.target.closest("[data-scroll-top]")) window.scrollTo(0, 0);
});
