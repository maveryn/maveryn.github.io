// All diagrams, including the standalone previews, have a shared clock.
const slotSeconds = 10,
  motionSeconds = 8;
const svg = (body, box = "0 0 600 350", extra = "") =>
  `<svg aria-hidden="true" viewBox="${box}" fill="none" stroke-linejoin="round" stroke-linecap="round" ${extra}>${body}</svg>`;
const ink = "var(--fi)",
  base = "var(--fbg)",
  deep = "var(--fd)",
  mint = "var(--fm)",
  accent = "var(--fa)",
  paper = "var(--fp)",
  soft = "var(--fs)";
const path = (d, stroke = ink, w = 1.5, fill = "none", attr = "") => `<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="${fill}" ${attr}/>`;
const line = (x, y, x1, y1, c = ink, w = 1.3, attr = "") => path(`M${x} ${y}L${x1} ${y1}`, c, w, "none", attr);
const dot = (x, y, r, c = ink, stroke = "none", w = 1.5, attr = "") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${w}" ${attr}/>`;
const rect = (x, y, w, h, c, stroke = "none", r = 0, sw = 1.5) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}" stroke-width="${sw}"/>`;
const text = (x, y, str, c = ink, sz = 13, align = "start") =>
  `<text x="${x}" y="${y}" fill="${c}" font-family="DM, sans-serif" font-size="${sz}" font-weight="650" text-anchor="${align}">${str}</text>`;
const group = (s, t = "", a = "") => `<g transform="${t}" ${a}>${s}</g>`;
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const dash = 'stroke-dasharray="4 5"',
  red = "var(--error)";
const label = (x, y, s, c = ink, z = 16) => text(x, y, s, c, z, "middle");
const arrow = (x, y, a = 0, c = mint) => group(path("M-8 -4L0 0L-8 4", c, 2), `translate(${x} ${y}) rotate(${a})`);
const faint = (s, a = 0.45) => group(s, "", 'opacity="' + a + '"');
const clamp = (x) => Math.min(1, Math.max(0, x));
function ease(x) {
  x = clamp(x);
  return x * x * (3 - 2 * x);
}
// Bind dynamic attributes once per illustration. All motion uses the same playhead as the text.
let bindings;
function bind(key, fn) {
  const i = bindings.length;
  bindings.push({ key, fn });
  return 'data-motion="' + i + '"';
}
function mountDiagram(el, build) {
  bindings = [];
  const marks = repeat(4, (i) =>
    group(path("M-4 0h8M0 -4v8", mint, 1.2), "translate(" + (i % 2 ? 413 : 7) + " " + (i < 2 ? 7 : 277) + ")", 'opacity=".5"')
  );
  el.innerHTML = svg(marks + build(), "0 0 420 284", 'class="diagram"');
  const attrs = bindings;
  for (const node of el.querySelectorAll("[data-motion]")) attrs[+node.dataset.motion].node = node;
  let lastTime;
  return (seconds) => {
    const t = Math.min(seconds, motionSeconds);
    if (t === lastTime) return;
    lastTime = t;
    for (const a of attrs) {
      const value = a.fn(t);
      if (a.last !== value) {
        a.node.setAttribute(a.key, value);
        a.last = value;
      }
    }
  };
}
const fade = (s, start, length = 0.55, out = 10) =>
  group(
    s,
    "",
    bind("opacity", (t) => ease((t - start) / length) * (1 - ease((t - out) / 0.38)))
  );
const slide = (s, x, y, start, length, dx = 0, dy = 0) =>
  group(
    s,
    "",
    bind("transform", (t) => {
      const f = ease((t - start) / length);
      return "translate(" + (x + dx * f) + " " + (y + dy * f) + ")";
    })
  );
const draw = (d, start, len, c = accent, w = 2.4) =>
  path(d, c, w, "none", 'pathLength="1" stroke-dasharray="1" ' + bind("stroke-dashoffset", (t) => 1 - ease((t - start) / len)));
const check = (x, y, start, ok = true) =>
  draw(ok ? `M${x - 7} ${y}l5 5 10 -11` : `M${x - 5} ${y - 5}l10 10m0 -10 -10 10`, start, 0.48, ok ? mint : red, 2.8);
const halo = (x, y, start, r = 13) =>
  fade(
    dot(
      x,
      y,
      r,
      "none",
      accent,
      1.6,
      bind("r", (t) => r + 9 * ease((t - start) / 1.2))
    ),
    start,
    0.25,
    start + 0.88
  );
// BlueLens I30. An illustration of the evidence and containment checks, not a tool replay.
function investigation() {
  const fig = (x, y, s) => group(s, `translate(${x} ${y})`);
  const shield = path("M0 -12L11 -8V-1Q11 9 0 14Q-11 9 -11 -1V-8Z", accent, 1.9, soft) + line(0, -5, 0, 2, accent, 2.4) + dot(0, 7, 1.4, accent);
  let s = fig(64, 22, shield) + text(87, 29, "Unauthorized report access", ink, 20);
  const rack = repeat(
    3,
    (i) =>
      rect(27, 96 + 21 * i, 63, 17, soft, mint, 3, 1.5) + dot(38, 104.5 + 21 * i, 2.8, mint) + line(59, 104.5 + 21 * i, 80, 104.5 + 21 * i, mint, 2)
  );
  const laptop = rect(320, 55, 58, 39, soft, mint, 4, 1.8) + path("M314 95H384L378 101H320Z", mint, 1.3, mint);
  const monitor = rect(320, 148, 58, 38, soft, mint, 4, 1.8) + line(349, 187, 349, 194, mint, 2) + line(335, 194, 363, 194, mint, 2);
  s += rack + label(58, 178, "Server", ink, 17) + laptop + label(349, 123, "Maintenance", ink, 16) + monitor + label(349, 216, "Monitor", ink, 16);
  const upper = "M90 125H110Q123 125 123 112V92Q123 79 136 79H320";
  const lower = "M90 125H110Q123 125 123 138V154Q123 167 136 167H320";
  s += path(upper, soft, 2.5) + path(lower, soft, 2.5);
  s += draw(lower, 0.15, 0.95, mint) + fade(arrow(316, 167, 0, mint), 0.9, 0.24);
  s += fade(label(219, 148, "Health check", mint, 16), 0.05, 0.45);
  // The monitor stays active even as the separate maintenance connection is restricted.
  for (const start of [0.42, 2.49, 4.6, 6.52]) {
    s += fade(slide(dot(0, 0, 4.6, mint, deep, 1.6), 310, 167, start, 0.92, -173, 0), start, 0.13, start + 0.83);
    s += fade(draw("M326 168h9l5 -8 6 16 7 -19 5 11h13", start + 0.38, 0.73, mint, 2), start + 0.31, 0.25, start + 1.84);
  }
  const file = path("M-8 -11H2L8 -5V11H-8Z", accent, 1.6, deep) + path("M2 -10V-5H7M-4 0H4M-4 5H2", accent, 1.6);
  s += draw(upper, 0.23, 1.15, accent) + fade(arrow(316, 79, 0, accent), 1.2, 0.25, 5.05);
  s += fade(label(219, 64, "Report", accent, 16), 0.28, 0.33, 2.12);
  s += fade(fig(349, 75, shield), 0.52, 0.4, 2.09) + halo(349, 75, 0.65, 16);
  s += fade(slide(file, 140, 79, 2.25, 1.35, 209, 0), 2.12, 0.23, 5.08);
  // Paired bar patterns denote the matching server and client digests.
  const fingerprint =
    rect(-26, -10, 52, 20, deep, accent, 3, 1.4) + [2, 4, 1, 2, 4, 2, 1, 3].map((w, i) => line(-18 + i * 5, -5, -18 + i * 5, 5, accent, w)).join("");
  s += fade(fig(166, 79, fingerprint), 2.85, 0.35, 5.02) + fade(fig(274, 79, fingerprint), 3.58, 0.31, 5.02);
  s += fade(label(220, 61, "Matching hashes", accent, 16), 3.61, 0.35, 5.01) + fade(dot(220, 79, 10, deep) + check(220, 79, 3.96), 3.74, 0.21, 5.01);
  // Break only the upper connection. A subsequent health check verifies the lower one.
  s += fade(line(194, 79, 316, 79, deep, 7) + line(222, 79, 316, 79, soft, 2.2, dash), 5.24, 0.24);
  const blocked = dot(0, 0, 15, deep, red, 2.5) + line(-7, -7, 7, 7, red, 2.8) + line(-7, 7, 7, -7, red, 2.8);
  s += fade(fig(206, 79, blocked) + label(267, 66, "Blocked", red, 16), 5.45, 0.36);
  s += fade(path("M342 73v-4a7 7 0 0 1 14 0v4", red, 2) + rect(339, 73, 20, 14, deep, red, 3, 1.8) + dot(349, 80, 2, red), 5.6, 0.37);
  s += fade(dot(206, 167, 12, base, mint, 1.7), 6.1, 0.32) + check(206, 167, 6.37, true);
  s += line(25, 226, 395, 226, soft, 1.4);
  const step = (n, title, detail, start, end) =>
    fade(text(26, 250, n, accent, 16) + text(61, 250, title, ink, 18) + text(61, 273, detail, mint, 16), start, 0.28, end);
  return (
    s +
    step("01", "Check permissions", "No report access for maintenance.", -0.3, 1.96) +
    step("02", "Confirm delivery", "Server and client logs match.", 2.32, 4.72) +
    step("03", "Block the maintenance client", "Monitoring stays online.", 5.09, 10)
  );
}
function transit() {
  const pts = [
    [42, 156],
    [109, 89],
    [196, 89],
    [278, 171],
    [378, 171],
    [109, 210],
    [201, 210],
    [245, 89],
    [318, 89],
    [161, 156],
  ];
  const routes = [
    [0, 1, 2, 3, 4],
    [0, 5, 6, 3],
    [2, 7, 8, 4],
    [1, 9, 6],
  ];
  const poly = (idx) => "M" + idx.map((i) => pts[i].join(" ")).join("L");
  let s = label(210, 33, "Shortest route from A to B", ink, 18);
  routes.forEach((r, i) => (s += draw(poly(r), i * 0.19, 1.2, i % 2 ? soft : mint, 5)));
  pts.forEach(([x, y], i) => (s += fade(dot(x, y, 7, base, mint, 2), 0.25 + i * 0.11)));
  s += label(42, 128, "A", accent, 18) + label(378, 143, "B", accent, 18);
  const route = routes[0];
  for (let i = 0; i < 4; i++) {
    const time = 2 + i * 0.85;
    s += draw(poly(route.slice(i, i + 2)), time, 0.85, accent, 5) + fade(dot(...pts[i], 7, accent, deep, 1.6), time, 0.2);
  }
  return s + fade(dot(378, 171, 7, accent, deep, 1.6), 5.3, 0.25) + halo(378, 171, 5.3) + fade(label(210, 259, "4 segments", accent, 19), 5.65);
}
function detour() {
  const floorHeight = 8,
    wallHeight = 16;
  const pos = (i, j) => [211 + (i - j) * 28, 48 + (i + j) * 16];
  const tile = (i, j, h = floorHeight, top = soft, left = base, right = deep) => {
    const [x, y] = pos(i, j);
    return group(
      path(`M-28 0l28 16v${h}l-28 -16Z`, base, 1, left) +
        path(`M28 0l-28 16v${h}l28 -16Z`, base, 1, right) +
        path("M0 -16l28 16 -28 16 -28 -16Z", base, 1, top),
      `translate(${x} ${y - h + floorHeight})`
    );
  };
  const obstacle = (i, j) => tile(i, j, wallHeight, mint, "#477f67", "#6ca987");
  let s = "";
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 7; i++) {
      const wall = ["0,1", "1,1", "2,1", "4,1", "5,1", "1,3", "2,3", "4,3", "5,3", "6,3", "5,4", "0,5", "3,5", "4,5"].includes(i + "," + j);
      s += wall ? obstacle(i, j) : tile(i, j);
      // Reveal the new wall in map order so its front faces stay behind nearer tiles.
      if (i === 3 && j === 3) {
        const [x, y] = pos(i, j);
        s += fade(obstacle(i, j), 1.8, 0.5);
        s += fade(group(path("M-6 -6l12 12m0 -12 -12 12", deep, 3), `translate(${x} ${y - wallHeight + floorHeight})`), 2.1);
      }
    }
  const points = [
    [1, 6],
    [1, 4],
    [3, 4],
    [3, 2],
    [3, 0],
    [6, 0],
  ];
  const route = (ps) => "M" + ps.map((p) => pos(...p).join(" ")).join("L");
  s += fade(faint(path(route(points), paper, 2.4, "none", dash), 0.78), -1, 0.4, 1.86);
  const first = points.slice(0, 3);
  const redirected = [
    [3, 4],
    [0, 4],
    [0, 2],
    [3, 2],
    [3, 0],
    [6, 0],
  ];
  s += draw(route(first), 0.3, 1.7, accent, 4);
  const flag = pos(6, 0);
  s += dot(...flag, 7, accent, deep, 2) + halo(...flag, 6.7);
  const walk = [...first, ...redirected];
  const times = [0.3, 1.15, 2, 3, 4, 4.8, 5.6, 6.3, 7.1];
  for (let i = 3; i < walk.length - 1; i++) s += draw(route(walk.slice(i, i + 2)), times[i], times[i + 1] - times[i], accent, 4);
  const pawn = dot(0, 0, 8, paper, deep, 2) + dot(0, 0, 3, deep);
  s += group(
    pawn,
    "",
    bind("transform", (t) => {
      let i = 0;
      while (i < times.length - 2 && t >= times[i + 1]) i++;
      const f = ease((t - times[i]) / (times[i + 1] - times[i]));
      const a = pos(...walk[i]),
        b = pos(...walk[i + 1]);
      return `translate(${a[0] + (b[0] - a[0]) * f} ${a[1] + (b[1] - a[1]) * f})`;
    })
  );
  return (
    s +
    fade(label(210, 276, "Planned route"), -0.5, 0.5, 1.9) +
    fade(label(210, 276, "Path blocked", accent), 2.15, 0.35, 3.3) +
    fade(label(210, 276, "Alternate route", accent), 3.6)
  );
}
// CVE-2024-0807 appears in both CTIBench splits. Both tasks start from the same description.
const ctiVector = "CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:U/C:H/I:H/A:H";
const ctiScore = 8.8;
function weakness() {
  const task = (y, code, title, start) =>
    fade(rect(24, y - 17, 54, 24, soft, "none", 4) + label(51, y, code, mint, 15) + text(88, y, title, ink, 17), start, 0.4);
  const windowIcon =
    rect(22, 28, 48, 46, deep, mint, 5, 1.6) +
    line(22, 41, 70, 41, mint, 1.6) +
    repeat(3, (i) => dot(29 + i * 6, 34.5, 1.6, mint)) +
    repeat(7, (i) => {
      const h = [3, 7, 5, 11, 6, 8, 3][i];
      return draw(`M${31 + i * 5} ${57 + h}v${-2 * h}`, 0.09 * i, 0.42, mint, 2.35);
    });
  let s =
    windowIcon +
    text(83, 27, "CVE-2024-0807", mint, 16) +
    text(83, 52, "Opening a page could make Chrome’s", ink, 17) +
    text(83, 75, "audio engine use freed memory.", ink, 17);
  s += draw("M225 81H340", 0.6, 0.78, accent, 2.2) + line(24, 96, 396, 96, soft);
  s += task(122, "RCM", "Root cause mapping", 1.02);
  s += fade(text(24, 161, "CWE-416", accent, 20), 1.7, 0.44) + fade(text(132, 161, "Use after free", ink, 19), 2.01, 0.48);
  // A released memory slot loses its fill, then the invalid access is marked.
  for (let i = 0; i < 4; i++) {
    const x = 277 + 30 * i;
    if (i !== 2) s += fade(rect(x, 141, 25, 26, soft, mint, 3, 1.4), 1.19 + 0.1 * i, 0.28);
    else
      s +=
        fade(rect(x, 141, 25, 26, soft, mint, 3, 1.4), 1.39, 0.28, 1.93) +
        fade(path(`M${x} 141h25v26h-25Z`, accent, 1.6, "none", 'stroke-dasharray="3 3"'), 2.08, 0.31) +
        check(x + 12.5, 154, 2.42, false);
  }
  s += line(24, 181, 396, 181, soft) + task(205, "VSP", "Vulnerability severity prediction", 2.9);
  s += draw("M84 58H210", 3.13, 0.53, mint, 2.2);
  // Preserve every delimiter while wrapping the vector onto two lines.
  const metrics = ctiVector.split("/");
  let pos = 0;
  metrics.forEach((metric, i) => {
    if (i === 4) pos = 0;
    const part = metric + (i === metrics.length - 1 ? "" : "/");
    const x = 24 + pos * 10.2,
      y = i < 4 ? 237 : 261;
    const span = `<text x="${x}" y="${y}" fill="${metric === "UI:R" ? mint : ink}" font-family="monospace" font-size="17" font-weight="500" textLength="${part.length * 10.2}" lengthAdjust="spacingAndGlyphs">${part}</text>`;
    s += fade(span, 3.36 + i * 0.17, 0.33);
    pos += part.length;
  });
  const arc = "M319 249A33 33 0 0 1 385 249";
  s += fade(path(arc, soft, 5), 4.78, 0.34);
  s += path(
    arc,
    red,
    5,
    "none",
    'pathLength="1" stroke-dasharray="1 1" ' + bind("stroke-dashoffset", (t) => 1 - (ctiScore / 10) * ease((t - 4.96) / 0.95))
  );
  return s + fade(label(352, 248, ctiScore, ink, 22) + label(352, 270, "High", red, 17), 5.5, 0.42);
}
// Original Missing Tiles illustration. Every option contains five connected squares.
const choices = [
  ["###", ".#.", ".#."],
  ["#..", "##.", ".##"],
  [".##", "##.", ".#."],
  ["#..", "#..", "###"],
];
function tiles() {
  const u = 29,
    boardY = 106,
    boardX = 121,
    turnX = 304,
    turnY = 106;
  const cardX = [63, 161, 259, 357],
    cardY = 227,
    pick = 2,
    cardScale = 0.68;
  const square = (x, y, c, b = deep) => rect(x * u, y * u, u, u, c, b, 3, 2.25);
  const piece = (pattern, c) => pattern.map((row, y) => [...row].map((k, x) => (k === "#" ? square(x - 1.5, y - 1.5, c) : "")).join("")).join("");
  const gap = [".#.", "###", "..#"];
  const grid = repeat(5, (y) =>
    repeat(5, (x) => {
      const empty = gap[y - 1]?.[x - 1] === "#";
      return square(x - 2.5, y - 2.5, empty ? deep : mint, empty ? soft : deep);
    })
  );
  const edge = "M-.5 -1.5H.5V-.5H1.5V1.5H.5V.5H-1.5V-.5H-.5Z";
  const rim = group(path(edge, ink, 1.5 / u, "none", 'stroke-dasharray=".135 .13"'), `scale(${u})`);
  let s =
    label(210, 21, "Which piece fits after rotation?", ink, 19) + slide(grid + fade(rim, -0.6, 0.4, 5.74), 210, boardY, 2.15, 0.9, boardX - 210);
  choices.forEach((pattern, i) => {
    const x = cardX[i];
    s +=
      rect(x - 44, 190, 88, 74, "none", soft, 7, 1.5) +
      group(piece(pattern, mint), `translate(${x} ${cardY}) scale(${cardScale})`) +
      label(x, 281, "ABCD"[i], ink, 15);
  });
  const startX = cardX[pick];
  s += fade(rect(startX - 44, 190, 88, 74, "none", accent, 7, 2) + label(startX, 281, "C", accent, 15), 1.88, 0.35);
  const r = 58;
  s += fade(
    draw(`M${turnX} ${turnY - r}a${r} ${r} 0 0 1 ${r} ${r}`, 3.16, 1.28, accent, 2.3) + fade(arrow(turnX + r, turnY, 90, accent), 4.19, 0.28),
    3,
    0.2,
    5
  );
  s += fade(label(turnX, 172, "Rotate 90°", accent, 17), 2.94, 0.36, 5.08);
  s += fade(
    group(
      piece(choices[pick], accent),
      "",
      bind("transform", (t) => {
        const lift = ease((t - 2.2) / 0.9),
          turn = ease((t - 3.16) / 1.28),
          place = ease((t - 4.95) / 1.2);
        const x = startX + lift * (turnX - startX) + place * (boardX - turnX);
        const y = cardY + lift * (turnY - cardY) + place * (boardY - turnY) - 11 * Math.sin(Math.PI * place);
        const scale = cardScale + (0.84 - cardScale) * lift + 0.16 * place;
        return `translate(${x} ${y}) rotate(${90 * turn}) scale(${scale})`;
      })
    ),
    2,
    0.2
  );
  return s + fade(label(turnX, 99, "C fits after", ink, 18) + label(turnX, 124, "a 90° turn", accent, 20), 6.12, 0.4) + check(turnX, 67, 6.22);
}
// VLM-Fix connect4__state_001. The paired prompts share a terminal position.
const connectFour = ["YRR.", "RRY.", "YYYY", "YRRR"];
function inversion() {
  const colors = { Y: "#ffe062", R: "#ff6067" };
  const disc = (x, y, key, r) => dot(x, y, r, colors[key], "#0a2b29", 1.25);
  let s = label(210, 29, "Who wins at Connect Four?", ink, 20);
  s += rect(13, 56, 196, 196, "#20524b", mint, 12, 1.5);
  connectFour.forEach((row, r) =>
    [...row].forEach((key, c) => {
      const x = 42 + c * 46,
        y = 85 + r * 46;
      s += key === "." ? dot(x, y, 17, "#102e2c", "#547b72", 1.1) : disc(x, y, key, 17);
    })
  );
  // Outline the same four discs under both rules. No pieces move.
  const outline = "M42 156H180a21 21 0 0 1 0 42H42a21 21 0 0 1 0 -42";
  s += draw(outline, 0.48, 1.22, "#fff9d9", 2.35);
  const rule = (y, name, verb, player, winner, start) => {
    const title = text(230, y, name, mint, 16) + text(230, y + 25, "Four in a row " + verb, ink, 17);
    const result = disc(241, y + 55, player, 10.5) + text(261, y + 62, winner + " wins", ink, 20);
    return fade(title, start, 0.48) + fade(slide(result, 0, 5, start + 1.5, 0.5, 0, -5), start + 1.5, 0.52);
  };
  s += rule(75, "Standard rule", "wins", "Y", "Yellow", 0.38);
  s += draw("M230 154H399", 3.4, 0.54, mint, 1.25);
  s += rule(183, "Inverse rule", "loses", "R", "Red", 3.92);
  return s;
}
// GRPO continues during training. Show one hard prompt and three illustrative
// candidate rationales from the same model's exponential moving average.
function minerva() {
  let s = rect(21, 36, 106, 48, soft, mint, 7, 1.8) + label(74, 66, "Model", ink, 20);
  s += path("M296 41V29Q296 17 284 17H256M164 17H86Q74 17 74 29V35", mint, 1.8) + arrow(74, 35, 90) + label(210, 23, "GRPO", mint, 18);
  s += draw("M127 59H174", 0, 0.55, mint, 2) + fade(arrow(174, 59), 0.36, 0.2);
  for (let i = 0; i < 8; i++) {
    const x = 193 + i * 28;
    s += dot(x, 50, 10, soft) + check(x, 50, 0.47 + i * 0.125, false);
  }
  s += fade(label(291, 82, "Sample eight answers", ink, 17), -0.5, 0.4, 1.4) + fade(label(291, 82, "No correct answer", red, 17), 1.79, 0.28);
  // Only the second generation pass sees the privileged information.
  s += draw("M291 88V101", 2.08, 0.3) + fade(arrow(291, 101, 90, accent), 2.22, 0.2);
  s +=
    fade(rect(65, 105, 337, 57, soft, "none", 7) + label(234, 128, "Same model generates explanations", ink, 17), 2.3, 0.45) +
    fade(label(234, 150, "with the correct answer supplied", accent, 17), 2.82, 0.45);
  s += fade(label(234, 186, "Verify answers and filter for quality", mint, 16), 3.6, 0.48);
  for (const [i, grade] of ["Incorrect", "Low quality", "Selected"].entries()) {
    const x = 65 + 115 * i,
      start = 3.4 + 0.18 * i;
    const candidate =
      rect(x, 197, 106, 42, soft, "none", 5) + repeat(3, (j) => line(x + 12, 210 + j * 8, x + 56 - ((i + j) % 3) * 9, 210 + j * 8, mint, 2.3));
    s += fade(slide(candidate, 0, -9, start, 0.5, 0, 9), start, 0.45, 4.45 + 0.42 * i);
    s += fade(
      rect(x, 197, 106, 42, soft, i === 2 ? accent : "none", 5, 1.7) + label(x + 53, 223, grade, i === 2 ? accent : red, 15),
      4.79 + 0.42 * i,
      0.38
    );
  }
  s += draw("M348 240V243Q348 249 341 249H55Q39 249 39 233V86", 5.99, 1.31, accent, 2.3) + fade(arrow(39, 86, -90, accent), 7.07, 0.25);
  s += fade(label(210, 272, "Self-distill on the original prompt", accent, 17), 6.4, 0.54);
  return s + fade(rect(21, 36, 106, 48, "none", accent, 7, 2.2), 7.25, 0.44);
}
function selfPlay() {
  let s = label(210, 27, "Propose", mint, 18) + rect(22, 40, 376, 96, soft, mint, 8);
  s += fade(
    label(210, 67, "A shop receives 6 boxes of 8 apples.", ink, 18) +
      label(210, 94, "It sells 13 apples.", ink, 18) +
      label(210, 121, "How many apples remain?", paper, 18),
    0,
    0.44
  );
  s +=
    rect(22, 176, 124, 52, soft, mint, 7) +
    label(84, 251, "Solve", mint, 17) +
    rect(274, 176, 124, 52, soft, mint, 7) +
    label(336, 251, "Reward", mint, 17);
  s += draw("M84 137V170", 1.58, 0.68) + fade(arrow(84, 170, 90, accent), 2.04, 0.22);
  s +=
    fade(slide(label(84, 210, "35", paper, 25), 0, 6, 2.38, 0.55, 0, -6), 2.38, 0.55) +
    draw("M147 202H268", 3.11, 0.88) +
    fade(arrow(268, 202, 0, accent), 3.8, 0.26);
  s += check(297, 202, 4.12) + fade(text(314, 208, "Correct", mint, 18), 4.43, 0.46);
  s += draw("M336 175V142", 5.16, 0.79) + fade(arrow(336, 142, -90, accent), 5.74, 0.22);
  return s + fade(rect(22, 40, 376, 96, "none", accent, 8, 2.2) + label(254, 161, "Feedback", accent, 15), 6.03, 0.56);
}
function scheduling() {
  // B is listed before C despite finishing later. A, C and D still form a maximum schedule.
  const activities = [
    ["A", 1, 3],
    ["B", 2, 8],
    ["C", 4, 6],
    ["D", 7, 9],
  ];
  const x = (t) => 39 + (t - 1) * 43;
  let s = label(210, 24, "Schedule non-overlapping activities", ink, 18);
  for (let t = 1; t <= 9; t++) {
    s += label(x(t), 49, t, mint, 14) + faint(line(x(t), 55, x(t), 162, mint, 1, dash), 0.32);
  }
  for (const [i, [id, start, end]] of activities.entries()) {
    const y = 58 + 26 * i,
      left = x(start),
      width = x(end) - left;
    const bar = (fill, color) => rect(left, y, width, 21, fill, "none", 4) + label(left + width / 2, y + 16, id, color, 15);
    s += fade(bar(soft, ink), 0.08 + i * 0.22, 0.4);
    if (id !== "B") s += fade(bar(mint, deep), 4.8 + 0.38 * i, 0.44);
  }
  s += line(25, 174, 395, 174, soft, 1.4);
  s += fade(text(25, 206, "Finish-time order", ink, 16), 1.35, 0.36);
  for (const [i, [id]] of activities.entries()) {
    const left = 179 + 37 * i;
    s += fade(rect(left, 185, 30, 30, soft, "none", 5) + label(left + 15, 206, id, ink, 17), 1.62 + 0.27 * i, 0.32);
    if (id === "B" || id === "C") {
      s += fade(rect(left, 185, 30, 30, "none", red, 5, 1.7) + label(left + 15, 206, id, red, 17), 3.05, 0.45);
    }
  }
  s +=
    check(363, 200, 3.52, false) +
    fade(label(210, 249, "B ends at 8, after C ends at 6", red, 16), 3.4, 0.38, 4.98) +
    fade(text(25, 252, "Best schedule", ink, 16), 5.46, 0.4);
  for (const [i, id] of ["A", "C", "D"].entries()) {
    const left = 179 + 37 * i;
    s += fade(rect(left, 231, 30, 30, mint, "none", 5) + label(left + 15, 252, id, deep, 17), 5.7 + 0.32 * i, 0.35);
  }
  return s + check(363, 246, 6.94);
}
function extraction() {
  // Paraphrase of LADDER Fig. 2. The last edge is an illustrative prediction.
  const entity = (term, start, color = mint) => `<tspan ${bind("fill", (t) => (t >= start ? color : ink))}>${term}</tspan>`;
  let s =
    rect(17, 14, 386, 73, soft, "none", 7) +
    label(210, 43, entity("Cerberus", 0.55, accent) + " targeted " + entity("Android", 1.15) + " users in " + entity("Spain", 1.72), ink, 17) +
    label(210, 68, "to steal " + entity("banking credentials", 2.29) + ".", ink, 17);
  s += fade(rect(18, 158, 105, 48, soft, accent, 7) + label(70.5, 188, "Cerberus", accent, 18), 2.78, 0.45);
  const edges = [
    ["targets", "Android"],
    ["targets", "Spain"],
    ["uses", "Credential theft"],
    ["may use", "Other technique?"],
  ];
  for (const [i, [verb, target]] of edges.entries()) {
    const y = 117 + 44 * i,
      start = 3.15 + i * 0.89 + (i === 3 ? 0.51 : 0);
    const route = `M123 182H139Q148 182 148 ${i < 2 ? 173 : 191}V${y + (i < 2 ? 8 : -8)}Q148 ${y} 157 ${y}H251`;
    const predicted = i === 3,
      c = predicted ? accent : mint;
    s += predicted ? fade(path(route, c, 1.6, "none", dash), start, 0.51) : draw(route, start, 0.57, c, 1.7);
    s += fade(arrow(251, y, 0, c) + label(201, y - 6, verb, c, 14), start + 0.4, 0.27);
    s += fade(
      slide(
        rect(256, y - 17, 149, 34, predicted ? "none" : soft, predicted ? c : "none", 6) + label(330.5, y + 5, target, predicted ? c : ink, 15),
        -7,
        0,
        start + 0.52,
        0.4,
        7
      ),
      start + 0.52,
      0.38
    );
  }
  return s;
}
function drift() {
  let s = label(210, 30, "Changing data distribution", ink, 18) + line(43, 49, 43, 222, mint) + line(43, 222, 389, 222, mint);
  for (let i = 1; i < 5; i++) s += faint(line(43, 49 + i * 34, 389, 49 + i * 34, soft, 1, dash));
  const pts = [
    [90, 79],
    [152, 132],
    [108, 146],
    [65, 190],
    [93, 117],
    [148, 67],
    [137, 166],
    [116, 185],
    [125, 116],
    [163, 88],
    [185, 145],
    [170, 185],
    [87, 159],
  ];
  for (let [i, [x, y]] of pts.entries()) {
    s += slide(dot(0, 0, 5, mint), x, y, 0.85 + i * 0.04, 2.26, 68, 6);
    s += slide(dot(0, 0, 5, base, accent, 2), x + 150, 267 - y, 0.85 + i * 0.04, 2.26, 35, -3);
  }
  s += line(210, 49, 210, 222, ink, 1.3, dash) + slide(line(0, 49, 0, 222, paper, 2.3), 210, 0, 4.15, 2.1, 53, 0);
  return (
    s +
    fade(label(210, 258, "Original decision boundary", paper), -0.5, 0.5, 1.3) +
    fade(label(210, 258, "New samples cross the boundary", accent), 1.7, 0.46, 4.21) +
    fade(label(210, 258, "Updated decision boundary", mint), 4.7)
  );
}
function duplicate() {
  // Illustrative seed variation and the ranking reversal on Drebin (R+R, Table 2).
  const models = [
    ["SCC", mint, [243, 233, 245, 238, 242, 174, 170, 173]],
    ["MLP", mint, [213, 229, 167, 220, 216, 157, 149, 154]],
    ["XGBoost", accent, [201, 185, 211, 189, 204, 188, 185, 187]],
  ];
  const times = [0, 0.94, 1.72, 2.53, 3.35, 4.79, 5.47, 6.14];
  function width(values, t) {
    let w = values[0];
    for (let i = 1; i < times.length; i++) w += (values[i] - values[i - 1]) * ease((t - times[i] + 0.48) / 0.48);
    return w;
  }
  let s =
    label(210, 28, "Android malware detection", ink, 18) +
    fade(label(210, 56, "Drebin with duplicates", mint, 16), -0.5, 0.4, 3.61) +
    fade(label(210, 56, "Drebin after deduplication", mint, 16), 4.01, 0.4);
  s += line(130, 77, 130, 217, mint, 1.4) + line(130, 217, 389, 217, mint, 1.4) + arrow(389, 217) + text(388, 237, "Higher F1", mint, 14, "end");
  for (const [i, [name, color, values]] of models.entries()) {
    const bar = rect(0, 0, 1, 23, color, "none", 0);
    const row =
      text(114, 18, name, color, 17, "end") +
      group(
        bar,
        "",
        bind("transform", (t) => "translate(131 0) scale(" + width(values, t) + " 1)")
      );
    const y = 88 + 44 * i,
      dest = 88 + 44 * ((i + 1) % 3);
    // Fade during the rank change so labels never pass through one another.
    s += slide(
      group(
        row,
        "",
        bind("opacity", (t) => 1 - ease((t - 6.2) / 0.3) + ease((t - 6.68) / 0.37))
      ),
      0,
      y,
      6.31,
      0.58,
      0,
      dest - y
    );
  }
  return (
    s +
    fade(label(210, 265, "Scores vary across random seeds", ink, 16), 0.46, 0.4, 3.66) +
    fade(label(210, 265, "Scores stabilize across seeds", ink, 16), 4.16, 0.4, 6.11) +
    fade(label(210, 265, "XGBoost overtakes both neural models", accent, 17), 6.65, 0.5)
  );
}
const demos = [
  [
    "BlueLens · I30",
    "Matching server and client records confirm that a maintenance client received a restricted report. The agent blocks that client and verifies that monitoring still works.",
    investigation,
  ],
  ["Trace", "Four segments connect stops A and B on the shortest route.", transit],
  ["PokeShift", "A blocked tile prompts the agent to find a different route.", detour],
  [
    "CTIBench",
    "CVE-2024-0807 describes Chrome’s audio engine using memory after it was released. Root cause mapping identifies CWE-416, use after free. Vulnerability severity prediction yields " +
      ctiVector +
      " with a CVSS base score of " +
      ctiScore +
      ", High.",
    weakness,
  ],
  [
    "SPHINX",
    "Missing Tiles. Four choices sit below a five by five grid. Piece C turns 90 degrees clockwise to fill the five missing squares.",
    tiles,
  ],
  [
    "VLM-Fix",
    "Connect Four. Yellow has four discs in a row. Yellow wins under the standard rule. Under the inverse rule, completing a line loses, so Red wins on the same board.",
    inversion,
  ],
  [
    "Minerva",
    "When all eight answers fail, the same model generates explanations with the correct answer supplied. Correctness checks and a learned quality filter select an explanation for self-distillation on the original prompt. GRPO continues throughout training.",
    minerva,
  ],
  [
    "Self-play",
    "In this illustrative problem, six boxes of eight apples minus thirteen sold leaves thirty-five. A correct solution earns feedback for the next proposal.",
    selfPlay,
  ],
  [
    "RLVR generalization",
    "The proposed finish-time order puts B before C even though C finishes earlier. The model still selects an optimal schedule of three activities, A, C and D.",
    scheduling,
  ],
  [
    "LADDER",
    "A report links Cerberus to Android, Spain and banking credential theft. A dashed edge represents a possible additional technique.",
    extraction,
  ],
  ["ADAPT", "The decision boundary is adjusted as sample distributions shift.", drift],
  [
    "R+R",
    "Illustration of Drebin results. Scores fluctuate with random seeds. After deduplication, XGBoost overtakes both neural models.",
    duplicate,
  ],
];
