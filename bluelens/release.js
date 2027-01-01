"use strict";
// The same immutable revision and manifest digest as scripts/verify.py in BlueLens v0.2.0.
window.blueRelease = (() => {
  const base = "https://huggingface.co/datasets/maveryn/bluelens-explorer/resolve/6d178f7e47aebfea419f70ca3c1d37361f54c551/baselines/";
  const digest = "c0e222849d3af8519d2a8a6865dd0abcc58e27fdaa1c314d18fb2362c7bd1f34";
  function check(condition, msg) {
    if (!condition) throw Error("Invalid BlueLens release: " + msg);
  }

  async function fetchFile(name, expected) {
    const res = await fetch(base + name, { credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(30000) });
    if (!res.ok) throw Error("Could not retrieve " + name);
    const bytes = await res.arrayBuffer();
    const sha = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)), (b) => b.toString(16).padStart(2, "0")).join("");
    check(sha === expected, name + " checksum");
    const text = new TextDecoder().decode(bytes);
    if (name.endsWith(".json")) return JSON.parse(text);
    // Both pinned tables use only unquoted, single-line fields.
    check(!text.includes('"'), name + " encoding");
    const [header, ...lines] = text.trimEnd().split(/\r?\n/);
    const columns = header.split(",");
    return lines.map((line) => {
      const values = line.split(",");
      check(values.length === columns.length, name + " fields");
      return Object.fromEntries(columns.map((k, i) => [k, values[i]]));
    });
  }

  function id(row) {
    check(["Codex", "OpenHands"].includes(row.harness), "harness");
    return row.harness === "Codex" ? row.model : "oh-" + row.model;
  }
  function bit(v) {
    check(v === "1" || v === "0", "binary decision");
    return v === "1";
  }

  async function read() {
    const files = await fetchFile("manifest.json", digest);
    const [catalog, results, votes] = await Promise.all(["catalog.json", "outcomes.csv", "checks.csv"].map((k) => fetchFile(k, files[k])));
    const names = catalog.models;
    const codex = ["sol", "sol6", "terra", "luna", "kimi", "mistral", "deepseek", "minimax", "qwen", "glm"];
    const shared = codex.slice(5);
    const hands = shared.map((k) => "oh-" + k);
    const models = Object.fromEntries([...codex, ...hands].map((k) => [k, names[k.replace(/^oh-/, "")]]));
    const tasks = new Map(catalog.tasks.map((t) => [t.id, { ...t, runs: {}, sha256: files[t.id + ".json"] }]));
    check(catalog.version === "0.2.0" && tasks.size === 50 && results.length === 750 && votes.length === 8405, "roster");
    for (const row of results) {
      const t = tasks.get(row.case),
        key = id(row);
      check(t && t.lab === row.lab && models[key] === row.investigator && !t.runs[key], "outcome");
      t.runs[key] = {
        model: row.model,
        harness: row.harness,
        strict: bit(row.strict_pass),
        full: bit(row.full_solve),
        complete: bit(row.complete),
        report: bit(row.report),
        first: row.first_failed_stage,
        stop: row.stop,
        calls: +row.calls,
        seconds: +row.seconds,
        tokens: +row.observed_tokens,
        recovered: bit(row.sdk_recovered),
        votes: {},
        executed: {},
        stages: {},
      };
    }
    for (const row of votes) {
      const run = tasks.get(row.case)?.runs[id(row)];
      check(run?.report && !(row.criterion in run.votes), "vote");
      run.votes[row.criterion] = bit(row.passed);
    }
    for (const task of tasks.values()) {
      for (const key of Object.keys(models)) {
        const run = task.runs[key];
        check(run && (!run.complete || run.report), "submission");
        const items = task.criteria.map((c) => ({ ...c, passed: run.votes[c.id] }));
        check(!run.report || (items.every((c) => typeof c.passed === "boolean") && Object.keys(run.votes).length === items.length), "missing vote");
        run.checks = run.report ? items : [];
        const missed = run.checks.filter((c) => c.critical && !c.passed);
        run.grounding = run.checks.find((c) => c.grounding)?.passed ?? null;
        run.grounding_only = run.complete && run.grounding === false && missed.length === 1;
        const first = run.complete
          ? ["triage", "investigation", "response", "detection"].find((s) => missed.some((c) => c.stage === s)) || ""
          : "submission";
        check(first === run.first && run.strict === (first === "") && run.full === (run.strict && items.every((c) => c.passed)), "score");
        for (const c of items) {
          if (c.critical) run.stages[c.stage] = run.complete && !missed.some((x) => x.stage === c.stage);
          if (["response", "detection", "queue"].includes(c.kind)) {
            run.executed[c.kind] = items.filter((x) => x.kind === c.kind).every((x) => x.passed === true);
          }
        }
        if (task.after === "Sigma") run.rule = !run.complete ? "missing" : run.executed.detection ? "passed" : "missed";
      }
    }
    return { tasks: [...tasks.values()], models, codex, hands, shared, replays: codex.slice(0, 4), featured: ["I43", "I30", "I37", "I49", "I44"] };
  }

  async function detail(task) {
    const example = await fetchFile(task.id + ".json", task.sha256);
    check(example.id === task.id, "case");
    for (const [key, run] of Object.entries(example.runs)) {
      const summary = task.runs[key];
      run.seconds = summary.seconds;
      const seen = new Set();
      for (const step of run.steps) {
        if (step.tool === "finish" && step.result.accepted) break;
        if (!["get", "search"].includes(step.tool)) continue;
        const rows = step.result.records || (step.result.record ? [step.result.record] : []);
        rows.forEach((row) => seen.add(row.id));
      }
      check(seen.size === run.seen && example.rubric.length === summary.checks.length, "replay");
      run.checks = example.rubric.map((c) => {
        const passed = run.votes[c.id];
        check(typeof passed === "boolean" && passed === summary.votes[c.id], "replay vote");
        const route = c.witness_sets?.find((ids) => ids.every((i) => seen.has(i)));
        if (c.kind === "evidence") check(Boolean(route) === passed, "evidence path");
        return { ...c, passed, matched_route: route };
      });
    }
    return example;
  }
  return { base, read, detail };
})();
