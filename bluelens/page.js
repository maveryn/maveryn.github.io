const demo = document.querySelector("#example");
function toggleGroup(query, onSelect) {
  const buttons = document.querySelectorAll(query);
  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(button === b)));
      onSelect(button.dataset);
    })
  );
}
const change = (id, value) => {
  document.getElementById(id).textContent = value;
};
toggleGroup("[data-proof]", ({ proof }) => {
  const received = proof === "yes";
  demo.classList.toggle("uncertain", !received);
  change("time", received ? "09:14:05" : "Gap in coverage");
  change("evidence", received ? "The recipient stored the matching file." : "The receiver log was unavailable.");
  change("row", received ? "R-18   24 KB stored" : "No record available");
  change("finding", received ? "Delivery confirmed" : "Delivery unresolved");
  change(
    "reason",
    received
      ? "Both records match. Whether anyone opened the file remains unknown."
      : "A completed send cannot prove receipt. Check independent storage records."
  );
});
const metrics = {
  strict: [
    "Strict pass rate",
    [40, 29, 11],
    "Strict pass requires every mandatory submission and every critical criterion, including evidence grounding.",
  ],
  full: [
    "Full solve rate",
    [39, 26, 9],
    "Full solve also requires every supporting criterion. A report can pass the task and still miss a supporting detail.",
  ],
  mean: [
    "Mean weighted score",
    [97.44, 94, 75.92],
    "Mean points across all 50 cases, including failures. This score awards partial credit and has a maximum of 100.",
  ],
};
toggleGroup("[data-metric]", ({ metric }) => {
  const [name, values, description] = metrics[metric];
  change("metric", name);
  change("definition", description);
  document.querySelectorAll(".bar").forEach((bar, i) => {
    const average = metric === "mean";
    const width = average ? values[i] : values[i] * 2;
    bar.querySelector("span").style.width = width + "%";
    const output = bar.querySelector("output");
    const detail = document.createElement("small");
    detail.textContent = average ? "/100" : values[i] + "/50";
    output.replaceChildren(average ? width.toFixed(2) + " " : width + "% ", detail);
  });
});
