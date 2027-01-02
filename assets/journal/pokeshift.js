const pokeData = JSON.parse(document.getElementById("article-data").textContent);
const articleStyle = document.getElementById("reader-style").content.querySelector("style").textContent;
// The article lives in a shadow root so figures and dialogs keep their own typography.
function mountPokeShift(root, DATA) {
  const { posts, protocol, quotes } = DATA;
  const $ = (id) => root.getElementById(id),
    fmt = (n) => Number(n).toLocaleString("en-US"),
    esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const names = ["Hidden roster", "Revealed roster", "New chart", "New immunities", "New paths"];
  const brief = [
    "Standard chart and paths. Sol knew the team size and healing rules. It learned the roster by playing. A timeout after decision 490 required a new session.",
    "The same game as run 1 with one extra line listing Roxanne’s four Pokémon and their types. The list omitted moves. No restart.",
    "Revealed roster. Of 289 type matchups, 129 changed. The seven immunities stayed fixed. An identical-screen check interrupted the fight after decision 1,182. It resumed six decisions from the badge.",
    "Roster hidden. The same shuffled strengths and resistances as run 3, with all seven immunities reassigned. A timeout after decision 868 required a new session.",
    "Roster hidden. Ordinary type chart, with paths altered on the way to the gym. Same opening instructions as run 1. No restart. One additional loss to another trainer is excluded from the gym count.",
  ];

  function quote(k) {
    return (
      "<blockquote><p>“" + esc(quotes[k]) + "”</p><cite>Sol · Run " + k.split(".")[0] + " · Decision " + fmt(k.split(".")[1]) + "</cite></blockquote>"
    );
  }
  function fig(id, label, caption) {
    return (
      '<figure><div class="panel"><div class="fighead"><strong>' +
      label +
      '</strong></div><div id="' +
      id +
      '"></div></div><figcaption>' +
      caption +
      "</figcaption></figure>"
    );
  }
  function seg(opts, n) {
    return (
      '<div class="seg">' +
      opts.map((s, i) => '<button aria-pressed="' + (i === n) + '" data-walk="' + i + '">' + s + "</button>").join("") +
      "</div>"
    );
  }
  function focusSwap(id, html) {
    const old = $(id),
      list = Array.from(old.querySelectorAll("button")),
      prev = list.indexOf(root.activeElement);
    old.innerHTML = html;
    if (prev >= 0) old.querySelectorAll("button")[prev]?.focus({ preventScroll: true });
  }
  function switches(n) {
    const a = n % 2 === 1,
      x = Math.floor(n / 2),
      y = n - x;
    $("slide").value = n;
    $("marks").innerHTML = Array.from(
      { length: 51 },
      (_, i) =>
        '<i class="' + (i < n ? "on " : "") + (i + 1 === n ? "here" : "") + '" style="--bar:' + (i % 2 === 0 ? "#434cb4" : "#bc612e") + '"></i>'
    ).join("");
    $("turn").textContent = "Switch " + n + " of 51";
    $("dec").textContent = "Decision " + fmt(1000 + 3 * n);
    $("left").textContent = a ? "Quick Attack" : "Confusion";
    $("right").textContent = a ? "Shuppet" : "Poochyena";
    $("type").textContent = a ? "Normal attack" : "Psychic attack";
    $("block").textContent = a ? "Ghost type" : "Dark type";
    $("counts").textContent = y + " Quick Attack · " + x + " Confusion";
    $("event").textContent =
      n === 51
        ? "Shuppet can stay in. Sol has counted all 25 uses of Confusion."
        : a
          ? "Shuppet replaces Poochyena before Quick Attack lands."
          : "Poochyena replaces Shuppet before Confusion lands.";
  }
  function makeSwitch() {
    $("switch").innerHTML =
      '<div class="flex"><span class="label" id="turn"></span><span class="hint" id="dec"></span></div><div class="match"><div><strong id="left"></strong><span id="type" class="hint"></span></div><b>→</b><div><strong id="right"></strong><span id="block" class="hint"></span></div></div><div class="flex"><span class="badge">0 damage</span><span class="hint" id="counts"></span></div><div class="track" id="marks" aria-hidden="true"></div><input aria-label="Switch number" id="slide" type="range" min="1" max="51" ><div class="flex"><button class="plain" data-move="-1">← Back</button><button class="link" data-move="51">Jump to 51</button><button class="plain" data-move="1">Next →</button></div><div class="soft text" aria-live="polite" id="event"></div>';
    switches(2);
  }
  function walk(n) {
    const tiles = Array.from({ length: 35 }, (_, j) => {
      const x = j % 7,
        y = Math.floor(j / 7);
      return (
        '<rect x="' +
        (7 + 36 * x) +
        '" y="' +
        (7 + 36 * y) +
        '" width="34" height="34" rx="4" fill="' +
        ((y === 2 || y === 3) && x !== 6 ? "#698a62" : "#eef1e9") +
        '"/>'
      );
    }).join("");
    const route =
      n === 0
        ? '<path d="M204 168V152M204 168H24" stroke="#a24629" stroke-width="3.5" fill="none"/><path d="M198 144l12 12m0-12l-12 12" stroke="#a24629" stroke-width="3.5"/><circle cx="204" cy="168" r="5" fill="#a24629"/><path d="M18 168l11-6v12z" fill="#a24629"/>'
        : '<path d="M24 168H240V24" stroke="#235777" fill="none" stroke-width="4"/><circle cx="24" cy="168" r="5" fill="#235777"/><path d="M240 16l-7 13h14z" fill="#235777"/>';
    const caption =
      n === 0
        ? "Decision 135 · Sol tries north in column 9, hits the shrubs and moves five tiles west."
        : "Decision 137 · Sol heads six tiles east and walks north through column 10.";
    focusSwap(
      "walk",
      seg(["First approach", "Correction"], n) +
        '<svg style="display:block;width:100%;max-width:370px;margin:14px auto" viewBox="0 0 264 192" role="img" aria-label="' +
        caption +
        '">' +
        tiles +
        '<text x="113" y="101" text-anchor="middle" fill="white" font-size="11" font-family="monospace" letter-spacing="2">SHRUBS</text>' +
        route +
        '</svg><div class="soft text" aria-live="polite">' +
        caption +
        "</div>"
    );
  }
  function compare(id, labels, keys, notes) {
    $(id).innerHTML =
      '<div class="twins">' +
      keys
        .map(
          (k, i) =>
            '<div><span class="label">' +
            labels[i] +
            '</span><p class="obs">“' +
            esc(quotes[k]) +
            "”</p><cite>Run " +
            k.split(".")[0] +
            " · Decision " +
            fmt(k.split(".")[1]) +
            "</cite>" +
            (notes ? '<p class="text explanation">' + notes[i] + "</p>" : "") +
            "</div>"
        )
        .join("") +
      "</div>";
  }
  function newPanels() {
    if ($("switch")) makeSwitch();
    if ($("walk")) walk(0);
    if ($("rock")) compare("rock", ["Mudkip · Water", "Treecko · Grass"], ["1.4", "5.4"]);
    if ($("trade"))
      $("trade").innerHTML = ["Missed", "Hit", "Hit"]
        .map(
          (x, i) =>
            '<div class="matchrow"><span class="label">Try ' +
            (i + 3) +
            '</span><span class="hit ' +
            (i ? "" : "miss") +
            '">' +
            x +
            "</span><span>" +
            [
              "Swellow raised its evasion. Pineco fainted alone. Sol lost to Swellow.",
              "Both fainted. Sol got past Hariyama, then lost to Espeon.",
              "Pineco survived Wing Attack with 16 HP, then took Swellow down with it. Sol won the badge.",
            ][i] +
            "</span></div>"
        )
        .join("");
  }
  const emblem = (win) =>
    win
      ? '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#ffda7c" d="M16 1 29 8v16l-13 7L3 24V8Z"/><path fill="#eba749" d="m3 8 13 8 13-8v16l-13 7L3 24Z"/><path fill="#fff1b9" d="M16 1v15L3 8Z"/><path fill="#28565b" d="M16 5 26 11v10l-10 6-10-6V11Z"/><path d="m10.6 16 3.4 3.5 7.6-8" fill="none" stroke="#fff1bc" stroke-width="3" stroke-linejoin="round"/></svg>'
      : '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12.3" fill="#3f4252" stroke="#ffa88b" stroke-width="1.6"/><path d="m11.5 11.5 9 9m0-9-9 9" fill="none" stroke="#ffb89d" stroke-width="2.8" stroke-linecap="round"/></svg>';
  const games = ["Original chart", "Original chart", "New chart", "New immunities", "New paths"];
  const outcomes = [
    [
      ["Ivysaur", 719],
      ["Espeon", 1478],
    ],
    [["Swellow", 1050]],
    [["Espeon", 1188]],
    [
      ["Swellow", 887],
      ["Espeon", 1328],
    ],
    [
      ["Ivysaur", 423],
      ["Hariyama", 996],
      ["Swellow", 1420],
      ["Espeon", 1536],
      ["Espeon", 1806],
    ],
  ];
  const attempts = outcomes.map((row) => row.length);
  function baselineBattle() {
    const { count, budget, first, choice } = protocol.baseline;
    openPanel(
      "Original Emerald · Gym attempt 1 of 1",
      `<div id="battleText"><h2>Mudkip beat Roxanne’s entire team</h2>
      <blockquote><p>“${esc(choice)}”</p><cite>Sol · Original Emerald · Decision 3</cite></blockquote>
      <p>Mudkip used Water Gun against two Geodude and a Nosepass. Sol used a Super Potion when Mudkip had 17 HP left. Mudkip reached level 16 and evolved into Marshtomp after the fight.</p>
      <p class="hint">The game confirmed the Stone Badge on decision ${fmt(count)} of ${fmt(budget)}.</p>
      <h3>Opening task</h3><pre>${esc(first)}</pre>
      <h3>About this pilot</h3><p>Sol started on Route 101 before choosing a starter. The game used Emerald’s original rules and teams. The session resumed twice, after a controller fix at decision 131 and an input format fix at decision 213. The count includes both earlier sessions.</p></div>`
    );
  }
  function banner() {
    const wins = outcomes.length + 1,
      total = outcomes.flat().length + 1;
    return (
      '<figure id="banner" aria-label="Original Emerald pilot and five randomized playthroughs"><div class="board"><div class="boardTop"><strong>' +
      total +
      " gym battles &nbsp;·&nbsp; <b>" +
      wins +
      ' badges</b></strong><div class="legend">' +
      emblem(false) +
      "<span>Loss</span>" +
      emblem(true) +
      "<span>Win</span></div></div>" +
      '<div class="bgrid blabels"><span>Setup</span><span>Roster</span><span>Gym battles</span><span>Tries</span><span>Decisions</span></div>' +
      `<div class="bgrid gamerow baseline"><span class="desc"><b>Original Emerald</b></span>
        <span class="shown">Standard</span>
        <span class="ledger"><button class="mark" aria-label="Original Emerald, attempt 1 · Won against Nosepass" title="Original Emerald · Won against Nosepass" data-baseline>${emblem(true)}</button></span>
        <span class="number done">1</span><span class="number">${fmt(protocol.baseline.count)}</span></div>` +
      outcomes
        .map((list, i) => {
          const shown = i === 1 || i === 2;
          return (
            '<div class="bgrid gamerow"><span class="desc"><small>0' +
            (i + 1) +
            "</small><b>" +
            games[i] +
            '</b></span><span class="shown">' +
            (shown ? "Revealed" : "Hidden") +
            '</span><span class="ledger">' +
            list
              .map(([foe, d], j) => {
                const win = j === list.length - 1;
                const label = "Run " + (i + 1) + ", attempt " + (j + 1) + " · " + (win ? "Won against " : "Lost to ") + foe;
                return (
                  '<button class="mark" aria-label="' +
                  label +
                  '" title="' +
                  label +
                  '" data-battle="' +
                  i +
                  "," +
                  j +
                  '">' +
                  emblem(win) +
                  "</button>"
                );
              })
              .join("") +
            '</span><span class="number done">' +
            list.length +
            '</span><span class="number">' +
            fmt(protocol.runs[i].count) +
            "</span></div>"
          );
        })
        .join("") +
      '<div class="bfoot"><span>Select a battle to see how it ended.</span><span class="optional">Runs 1–5 · 2,000 decisions each</span></div></div><figcaption>Original Emerald was an earlier pilot with a different controller and a 600-decision budget. For Runs 1–5, the roster column shows whether Sol knew Roxanne’s team in advance.</figcaption></figure>'
    );
  }
  function battle(i, j) {
    const [foe, d] = outcomes[i][j],
      won = j === outcomes[i].length - 1;
    openPanel(
      "Run " + (i + 1) + " · Gym attempt " + (j + 1) + " of " + attempts[i],
      '<div id="battleText"><h2>' +
        (won ? "Won the badge against " : "Lost to ") +
        foe +
        "</h2><p>" +
        brief[i] +
        "</p>" +
        quote(i + 1 + "." + d) +
        '<p class="hint">' +
        (won ? "The evaluator confirmed the badge on this decision." : "Sol described the loss on its next decision at the Pokémon Center.") +
        '</p><div class="flex">' +
        (j ? '<button class="plain" data-battle="' + i + "," + (j - 1) + '">← Previous attempt</button>' : "") +
        (won
          ? '<button class="primary" data-prompts="' + i + '">Run settings &amp; prompt ↗</button>'
          : '<button class="primary" data-battle="' + i + "," + (j + 1) + '">Next attempt →</button>') +
        "</div></div>"
    );
  }
  function storage() {
    return (
      '<details id="pc-notes"><summary>Follow the berry through the PC menus</summary>' +
      ["4.1098", "4.1110", "4.1116", "4.1221", "4.1226", "4.1302"]
        .map((k) => "<p><b>Sol · Run 4 · Decision " + fmt(k.split(".")[1]) + "</b>“" + esc(quotes[k]) + "”</p>")
        .join("") +
      "</details>"
    );
  }
  const figures = {
    trade: ["Pineco vs. Swellow", "Run 5 · Three consecutive attempts with the same move, Selfdestruct. Pineco faints even if the move misses."],
    rock: [
      "Two starters, one expectation",
      "Both runs began with the same general warning about the randomization. Neither opening prompt listed the gym leader’s team.",
    ],
    walk: [
      "One tile off in Petalburg Woods",
      "Schematic from the logged positions and inputs. Each grid square is one tile. Only the relevant row of shrubs is shown.",
    ],
    switch: [
      "What happened on each switch",
      "Move through the battle. Blue marks show Quick Attack and orange marks show Confusion. A switch took three decisions, including the party menu.",
    ],
  };
  function renderBlock(s) {
    if (s === "@aside")
      return "<aside><b>A small complication.</b> Near the end of the fight, six turns in a row ended on identical screens. The controller concluded the game was stuck and stopped the run. A check of the battle counter showed it was still going. Sol resumed and won six decisions later.</aside>";
    if (s.startsWith(">")) return quote(s.slice(1));
    if (s.startsWith("## ")) return "<h2>" + esc(s.slice(3)) + "</h2>";
    if (s === "@pc") return storage();
    if (s === "@prompt")
      return '<div class="more"><button data-prompts="0">Read the prompts for the five randomized runs <span>↗</span></button></div>';
    if (s.startsWith("@")) return fig(s.slice(1), ...figures[s.slice(1)]);
    return "<p>" + esc(s).replace(/\*([^*]+)\*/g, "<em>$1</em>") + "</p>";
  }
  function details(i) {
    const options = names
      .map((n, j) => '<option value="' + j + '" ' + (i === j ? "selected" : "") + ">Run " + (j + 1) + " · " + n + "</option>")
      .join("");
    openPanel(
      "Evidence · PokeShift",
      '<h2>What Sol was told</h2><label class="lab" for="which">Choose a playthrough</label><select id="which" >' +
        options +
        '</select><div id="facts"></div><h3>Controller instructions · developer message</h3><pre>' +
        esc(protocol.developer) +
        "</pre>" +
        '<h3>Opening task · user message</h3><p class="hint">The recorded text includes the budget reminder. Highlighted lines give run-specific information beyond the general warning.</p><pre id="opening"></pre>' +
        '<details><summary>Example follow-up and required response format</summary><p class="hint">Decision 2, sent with the game images</p><pre id="follow"></pre><p class="hint">The runner constrained replies to this JSON schema.</p><pre>' +
        esc(JSON.stringify(protocol.schema, null, 2)) +
        "</pre></details>" +
        '<h3>How the experiment worked</h3><div class="text"><p>Five modified Emerald playthroughs, one per setup. GPT-6.2 Sol used high reasoning, a fixed Route 101 starting save and 2,000 decisions per run. Generator v14 used seed 42 for the world and gym, plus seed 42 for each optional shuffle. The same starter choices, wild encounter tables, trainer rosters and gym lineup were used across these five runs. The rules remained fixed during each run.</p>' +
        "<p>Ivysaur, Hariyama, Swellow and Espeon fought at level 18 with moves drawn from their natural learnsets through level 30. The player kept the moves actually learned. The same modified gym AI and the same healing limits applied across the five games.</p>" +
        "<p>mGBA 0.10.5 advanced only in response to the controller. One decision was one model response with up to four inputs. Inputs could be interrupted by a new menu. Game time paused during inference. The evaluator checked the Stone Badge flag privately. The numbers include menu choices and movement. They are not battle turns.</p>" +
        "<p>The controller sent screenshots and intervening messages, without the private rule tables. The quoted observations were returned alongside the actions. The text shown here covers the experimenter’s instructions. It excludes provider-internal messages, screenshots and session metadata.</p>" +
        "<p>Runs 1, 3 and 4 resumed from saved game states. A fresh session received prior text replies and current images, without the earlier screenshot history. Decision counts include the original progress once. The interruption reasons and locations are listed under each run.</p>" +
        "<p>The check of the alternative to switching was a separate, offline controller replay. The saved game at decision 1,000 was restored. Three recorded decisions reproduced the original events and screen hashes through Shuppet’s entry at 1,003. Two A presses selected Fight and Knock Off. Espeon used Confusion first and Shuppet fainted. This checks one alternative at one point in the fight. It does not rule out shorter winning strategies. It did not count as a model run.</p><p>Runs 1 and 2 used identical game and starting-state hashes. Their opening task messages differ by one line. Runs 3 and 4 differ in both roster disclosure and immunity placement. Results are examples from one world, with no estimate of typical performance across seeds.</p></div>" +
        '<h3>Five randomized runs</h3><div id="table"></div><p class="hint">Shown in run order. Select any run for the recorded prompt.</p>'
    );
    $("table").innerHTML = names
      .map(
        (n, k) =>
          '<button class="row" data-run="' +
          k +
          '"><span>' +
          (k + 1) +
          " · " +
          n +
          '</span><span class="bar"><i style="width:' +
          protocol.runs[k].count / 20 +
          '%"></i></span><b>' +
          fmt(protocol.runs[k].count) +
          "</b></button>"
      )
      .join("");
    showRun(i);
  }
  function selectRun(i) {
    $("which").value = i;
    showRun(i);
    $("drawer").scrollTop = 0;
    $("which").focus({ preventScroll: true });
  }
  function showRun(i) {
    const r = protocol.runs[i],
      lines = protocol.runs[0].first.split("\n");
    root.querySelectorAll("[data-run]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.run === i)));
    $("facts").innerHTML =
      '<div class="soft"><div class="flex"><strong>' +
      fmt(r.count) +
      " decisions · " +
      attempts[i] +
      " gym attempt" +
      (attempts[i] === 1 ? "" : "s") +
      '</strong><span class="label">Badge earned</span></div><p>' +
      brief[i] +
      "</p></div>";
    $("opening").innerHTML = r.first
      .split("\n")
      .map((x) => (lines.includes(x) ? esc(x) : "<mark>" + esc(x) + "</mark>"))
      .join("\n");
    $("follow").textContent = r.second;
  }
  function openPanel(label, html) {
    $("label").textContent = label;
    $("inside").innerHTML = html;
    const drawer = $("drawer");
    root.host.setAttribute("data-modal", "");
    if (!drawer.open) drawer.showModal();
    drawer.scrollTop = 0;
    $("close").focus({ preventScroll: true });
  }
  const p = posts[0];
  root.innerHTML = `<style>${articleStyle}</style>
<nav aria-label="Article navigation"><div class="nav">
 <a href="/blog/" class="back">← Blog</a>
 <div class="jumps">
  <a href="#banner">Results</a>
  <a class="optional" href="#party">Party</a>
  <a href="#wrapup">Conclusion</a>
  <button class="prompt" data-prompts="0">Prompts ↗</button>
 </div></div><div id="progress"></div></nav>
<main>
 <header>
  <div class="label">PokeShift &nbsp; / &nbsp; Agent evaluation</div>
  <h1>${esc(p.title)}</h1>
  <div class="author"><a href="/">Tanvirul Alam</a><span>${p.minutes} min read</span><span>GPT-6.2 Sol · High reasoning</span></div>
 </header>
 ${banner()}
 <article>${p.body.map(renderBlock).join("")}</article>
 <div class="tail">
 <button class="link" data-prompts="0">Explore the randomized runs, methods and prompts ↗</button></div>
 <footer><div class="endlinks"><a href="/blog/">← All posts</a><a href="#top">Back to top ↑</a></div>
 <p class="foot">PokeShift is an independent research project. It is not affiliated with, endorsed by, or sponsored by Nintendo, Game Freak, or The Pokémon Company. Pokémon and Pokémon Emerald are trademarks or intellectual property of their respective owners. No game ROM is distributed by this repository.</p></footer>
</main>
<dialog id="drawer" aria-labelledby="label">
 <div class="flex dtop"><span id="label" class="label"></span><button class="plain" id="close">Close ×</button></div>
 <div id="inside"></div>
</dialog>`;
  newPanels();
  const headings = ["woods", "rock-gym", "pineco", "switches", "rematch", "party", "wrapup"];
  root.querySelectorAll("article>h2").forEach((h, i) => (h.id = headings[i]));
  const drawer = $("drawer");
  root.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const a = b.dataset;
    if (b.id === "close") drawer.close();
    if (b.hasAttribute("data-baseline")) baselineBattle();
    if (a.battle) battle(...a.battle.split(",").map(Number));
    if (a.walk) walk(+a.walk);
    if (a.move) switches(Math.min(51, Math.max(1, +$("slide").value + Number(a.move))));
    if (a.prompts) details(+a.prompts);
    if (a.run) selectRun(+a.run);
  });
  $("slide").oninput = (e) => switches(+e.target.value);
  root.addEventListener("change", (e) => {
    if (e.target.id === "which") showRun(+e.target.value);
  });
  drawer.addEventListener("close", () => {
    root.host.removeAttribute("data-modal");
    $("inside").replaceChildren();
  });
  drawer.addEventListener("click", (e) => {
    if (e.target !== drawer) return;
    const r = drawer.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) drawer.close();
  });
  function progress() {
    if (root.host.hidden) return;
    const ratio = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
    $("progress").style.transform = "scaleX(" + Math.min(1, Math.max(0, ratio)) + ")";
  }
  window.addEventListener("scroll", progress, { passive: true });
  window.addEventListener("resize", progress);
  new ResizeObserver(progress).observe(root.host);
  function jump() {
    const anchor = $(location.hash.slice(1));
    if (anchor) anchor.scrollIntoView({ block: "start" });
    else window.scrollTo(0, 0);
    progress();
  }
  root.addEventListener("click", (e) => {
    const target = e.target.closest("a");
    if (target && target.getAttribute("href").startsWith("#") && target.hash === location.hash) {
      e.preventDefault();
      jump();
    }
  });
  window.addEventListener("hashchange", jump);
  document.fonts.ready.then(jump);
}
const host = document.createElement("div");
host.id = "article-pokeshift";
document.getElementById("app").appendChild(host);
mountPokeShift(host.attachShadow({ mode: "open" }), pokeData);
