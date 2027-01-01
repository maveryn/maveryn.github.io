// Original cover illustration. The route is decorative, separate from the logged walk in the post.
function routeCover() {
  const xy = (i, j) => [270 + (i - j) * 26, 53 + (i + j) * 14];
  const trail = [
    [1, 7],
    [1, 5],
    [3, 5],
    [3, 3],
    [6, 3],
    [6, 1],
    [7, 1],
  ];
  const route = "M" + trail.map((p) => xy(...p).join(" ")).join("L");
  const onTrail = (i, j) =>
    trail.slice(1).some(([x, y], k) => {
      const [u, v] = trail[k];
      return i >= u && i <= x && j <= v && j >= y;
    });
  const fir = (x, y, size, light) => {
    const left = light ? "#aede8f" : "#68bd8d",
      right = light ? "#399561" : "#23795a";
    const leaves = repeat(3, (k) => {
      const w = 15 - k * 2.5,
        b = -8 - k * 10;
      return path(`M0 ${b - 23} L${-w} ${b - 1} L0 ${b + 5}Z`, "none", 0, left) + path(`M0 ${b - 23} L${w} ${b - 1} L0 ${b + 5}Z`, "none", 0, right);
    });
    return group(
      '<ellipse cx="3" cy="2" rx="14" ry="6" fill="#133b37" opacity=".35"/>' + rect(-2, -12, 5, 14, "#513b26") + leaves,
      `translate(${x} ${y}) scale(${size})`
    );
  };
  const woods = [
    "0,0",
    "0,1",
    "0,2",
    "1,0",
    "1,1",
    "2,0",
    "2,2",
    "2,3",
    "0,4",
    "1,4",
    "0,6",
    "2,8",
    "3,7",
    "3,8",
    "5,0",
    "5,1",
    "7,0",
    "8,3",
    "7,4",
    "8,5",
    "6,5",
    "5,6",
    "5,7",
    "6,8",
  ];
  let land = "",
    trees = "";
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 9; j++) {
      const [x, y] = xy(i, j),
        water = i === 4,
        bridge = water && j === 3;
      const k = (31 * i + 19 * j + i * j) % 5;
      const fill = water ? "#409b9d" : onTrail(i, j) ? "#e2ca87" : ["#89ba7b", "#99c587", "#81b87e", "#a7ce88", "#94c480"][k];
      let cell = "";
      if (j === 8) cell += path("M-26 0L0 14V34L-26 20Z", "none", 0, water ? "#287883" : "#33664a");
      if (i === 8) cell += path("M0 14L26 0V20L0 34Z", "none", 0, "#244e44");
      cell += path("M0 -14L26 0L0 14L-26 0Z", fill, 0.9, fill);
      if (water && !bridge) cell += path("M-10 0l7 -4m4 9l9 -5", "#97dbca", 2);
      if (bridge)
        cell +=
          repeat(8, (n) => line(-24 + n * 3.6, -2 + n * 1.94, -2 + n * 3.6, -14 + n * 1.94, "#996742", 4)) +
          path("M-25 -2L2 13M-2 -14L25 0", "#f0bc73", 3);
      if (!onTrail(i, j) && !water) {
        if (woods.includes(i + "," + j)) trees += fir(x, y, 0.67 + 0.087 * k, k === 0 || k === 2);
        else cell += faint(path("M-7 1l-2 -4m4 4l2 -6m9 8l3 -3", "#498965", 1.7), 0.6);
      }
      land += group(cell, `translate(${x} ${y})`);
    }
  const [a, b] = xy(...trail[0]),
    [x, y] = xy(...trail.at(-1));
  const goal = group(
    dot(0, 0, 10, "#c2813c") +
      line(0, -2, 0, -50, "#193c36", 3) +
      path("M1 -50L31 -41L1 -31Z", "#ffe59b", 1.4, "#f29a39") +
      dot(0, -51, 3, "#fff1c0"),
    `translate(${x} ${y})`
  );
  const stars = repeat(4, (k) => group(path("M-5 0h10M0 -5v10", "#87bd94", 1.6), `translate(${k % 2 ? 510 : 30} ${k < 2 ? 30 : 320})`));
  return svg(
    stars +
      land +
      path(route, "#90622b", 2.5, "none", 'stroke-dasharray="3 6"') +
      path(route, "#fff8d9", 4, "none", 'pathLength="1" class="trip"') +
      trees +
      dot(a, b, 8, "#ffae55", "#173f35", 3) +
      goal,
    "0 0 540 350"
  );
}

function postHeading(post) {
  return post.title.replace("AI agent", "AI&nbsp;agent");
}

function startBlog() {
  const blog = document.createElement("div");
  blog.id = "writing";
  blog.className = "wrap directory";
  const rows = posts
    .map((post) => {
      const { deck, minutes } = post;
      return `<article><a class="postlink" href="/blog/${post.slug}/">
   <div class="postcover">${routeCover()}</div>
   <div class="postcopy"><span class="eyebrow">${post.label} &nbsp; / &nbsp; ${post.category}</span>
    <h2>${postHeading(post)}</h2><p>${deck}</p>
    <div class="go"><strong>Read article ${icon("next", 19)}</strong><span>${minutes} min read</span></div></div>
  </a></article>`;
    })
    .join("");
  blog.innerHTML = `${pageNav("blog")}<main><div class="lib-title"><h1>Blog</h1></div>${rows}</main>
 ${siteFooter()}`;
  $("#app").appendChild(blog);
}
const posts = JSON.parse(document.getElementById("posts-data").textContent);
if (document.getElementById("app").dataset.view === "blog") startBlog();
else startResearch();
