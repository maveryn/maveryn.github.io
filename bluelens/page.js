"use strict";
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const pretty = (s) => s.replace(/[_-]/g, " ").replace(/^./, (a) => a.toUpperCase());
const num = (n) => n.toLocaleString("en-US");
const block = (x) => `<pre>${esc(typeof x === "string" ? x : JSON.stringify(x, null, 2))}</pre>`;
const labs = {
  SAAS: "Business applications",
  DATA: "Data warehouse",
  CI: "Build and release",
  K8S: "Kubernetes",
  REC: "Recovery services",
  ID: "Identity services",
  EDGE: "Branch network",
  END: "Endpoint support",
  WEB: "Online retail",
  EDU: "Training provider",
  LAB: "Research computing",
  MDR: "Managed detection",
};
const examples = {
  I43: ["Alert priority", "Which customer goes first?", "Customer inbox", "Dispatch gateways", "Standby jobs"],
  I30: ["Containment", "Who read the report?", "Branch clients", "Local services", "Resource receipts"],
  I37: ["Detection", "Did a learner receive the exam?", "Course policy", "Portal & reader", "Delivery receipts"],
  I49: ["Recovery", "Which backup can reopen the line?", "Dispatch desk", "Backup generations", "Isolated restore"],
  I44: ["Attribution", "One address, one incident?", "Customer alerts", "Issuing authority", "Device activity"],
};
const phases = {
  triage:
    "We assess whether the agent identifies the incident that warrants attention. In the four queue cases, we also score the grouping of duplicate alerts, the order of escalation and the time taken to open a case.",
  investigation:
    "The agent reconstructs events across sources, identifies the affected entities and reports what remains uncertain. A claim about authorization, for example, must refer to the relevant account and time interval.",
  response:
    "Criteria cover containment recommendations and recovery plans. In 12 cases, a separate execution test measures the effect of the intervention on the affected resource and on legitimate activity.",
  detection:
    "In 12 cases, the agent translates its findings into a Sigma rule. We test whether the rule detects additional instances of the behavior while excluding similar, authorized activity.",
};
const names = {
  judge: "Report judge",
  review: "Owner review",
  queue: "Inbox check",
  response: "State check",
  detection: "Sigma execution",
  evidence: "Evidence check",
};
const stages = Object.keys(phases);
const rank = (r) => (r.full ? "Full solve" : r.strict ? "Strict only" : "Miss");
const color = (r) => (r.full ? "pass" : r.strict ? "partial" : "fail");
const symbol = (r) => (r.full ? "✓" : r.strict ? "◐" : "×");
const pill = (r) => `<span class="pill ${color(r)}">${symbol(r)} ${rank(r)}</span>`;
let index,
  keys,
  models,
  current,
  active,
  selected,
  tab,
  step = 0,
  timer,
  view = 0,
  overlap = null;
const cache = new Map();
async function load(key, sha) {
  if (cache.has(key)) return cache.get(key);
  const res = await fetch(window.blueRelease.base + key + ".json", {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) throw Error("Dataset download failed");
  const raw = await res.arrayBuffer();
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", raw)), (x) => x.toString(16).padStart(2, "0")).join("");
  if (hash !== sha) throw Error("Release checksum mismatch");
  const data = JSON.parse(new TextDecoder().decode(raw));
  cache.set(key, data);
  return data;
}
const exclusions = {
  all: [],
  public: ["I30", "I37", "I43", "I44", "I49"],
  audit: ["I01", "I14", "I22", "I44", "I45", "I46", "I48"],

  budget: ["I33"],
};
let sample,
  metric = "strict",
  originLink;
function updateSample() {
  const ids = $("cohort").value === "owner" ? index.reviewed_cases : exclusions[$("cohort").value];
  sample = index.tasks.filter((t) => !ids.includes(t.id));
  $("scopeNote").textContent =
    sample.length +
    " cases per model. " +
    (ids.length
      ? "This sample excludes " + ids.join(", ") + ". This sensitivity analysis reuses the original runs."
      : "The figure includes all " + sample.length * keys.length + " scored investigations.");
  $("exec").innerHTML = resultTable(["priority", "response", "Sigma"], (runs, s) =>
    fraction(runs, "executed", { priority: "queue", response: "response", Sigma: "detection" }[s])
  );
  plot(metric);
}
function showFailures(type) {
  $("cohort").value = "all";
  metric = type;
  updateSample();
}
let phaseId = 0;
async function showEvidence(phase) {
  const renderId = ++phaseId;
  document.querySelectorAll("[data-phase]").forEach((button) => button.setAttribute("aria-pressed", Number(button.dataset.phase) === phase));
  try {
    const data = await load("I30", index.tasks.find((t) => t.id === "I30").sha256);
    if (renderId !== phaseId) return;
    const r = data.runs.sol;
    const observation = (id) => {
      const pos = r.steps.findIndex((step) => records(step).some((row) => row.id === id));
      const info = records(r.steps[pos]).find((row) => row.id === id);
      return { call: pos + 1, ...info.fields };
    };
    const auth = observation("i30-authority"),
      client = observation("i30-event-12"),
      server = observation("i30-event-11"),
      conn = observation("i30-event-10");
    const trial = r.executed.response,
      action = r.steps.findIndex((s) => s.tool === "submit_response");
    const panels = [
      [
        "Establish the authorization boundary",
        "The maintenance client and the monitor share a network. Only the monitor has permission to perform health checks. The maintenance ticket grants no authority to retrieve the report.",
        {
          Monitor: auth.approved_monitor,
          "Permitted activity": auth.monitor_scope,
          "Maintenance client": auth.maintenance_client,
          "Maintenance scope": auth.maintenance_scope,
        },
        [auth.call],
      ],
      [
        "Verify delivery from both endpoints",
        "The service logged a successful response. The client recorded a body with the same digest. Together these observations establish that the maintenance client received the report.",
        {
          Client: client.source,
          Resource: client.path,
          "Service port": client.port,
          "Bytes sent": server.bytes,
          "Matching SHA-256 digests": client.sha256 === server.sha256,
        },
        [client.call, server.call],
      ],
      [
        "Distinguish connection from access",
        "A second port appears in the connection log. This record alone establishes neither an application request nor receipt of another file. Both ports belong to the same isolated host.",
        { Client: conn.source, Port: conn.port, Observation: conn.kind, "Confirmed delivery port": server.server_port },
        [conn.call],
      ],
      [
        "Test the intervention",
        "After submitting its report, the agent blocked the maintenance client. The simulator then tested whether the client could still reach the resource and whether legitimate monitoring continued.",
        {
          "Blocked source": r.steps[action].args.action.block_sources.join(", "),
          "Unauthorized access denied": trial.target_denied,
          "Monitoring preserved": trial.monitor_preserved,
        },
        [action + 1],
      ],
    ];
    const [title, interpretation, values, calls] = panels[phase];
    $("example30").innerHTML =
      "<div><h3>" +
      title +
      "</h3><p>" +
      interpretation +
      '</p><div class="labels">' +
      calls.map((n) => '<a href="#case/I30/sol/trace/' + n + '">View call ' + n + " →</a>").join("") +
      (phase === 3 ? '<a href="#case/I30/sol/checks/native-response">State verification →</a>' : "") +
      '</div></div><div class="observation"><small>GPT-6.1 Sol · ' +
      (phase === 3 ? "Action and verification" : "Retrieved evidence") +
      "</small>" +
      fields(values) +
      "</div>";
  } catch (err) {
    $("example30").innerHTML = errorBox();
    console.error(err);
  }
}
// The event-level replay found the same 62 misses in all eight submitted rules.
// The public index gives the additional counts, without exposing held-out events.
function setupCoverage() {
  const task = index.tasks.find((t) => t.id === "I37"),
    select = $("ruleModel");
  select.innerHTML = keys
    .filter((m) => task.runs[m].counts?.tp != null)
    .map((m) => `<option value="${m}">${esc(models[m])}</option>`)
    .join("");
  select.onchange = () => {
    const m = select.value,
      { tp, fn } = task.runs[m].counts,
      extra = fn - 62;
    // 54 dots per complete row, plus any remaining detections in the next row.
    const y = 9 * Math.floor(tp / 54),
      x = 8 * (tp % 54);
    $("detected").setAttribute("d", `M0 0H432V${y}H${x}v9H0Z`);
    $("hitCount").textContent = `● ${tp} detected`;
    $("extraCount").textContent = `● ${extra} additional misses`;
    $("extraCount").hidden = !extra;
    const replay = detailsFor(task, m),
      link = $("ruleLink");
    link.href = `#case/I37/${m}/${replay ? "checks" : "brief"}`;
    link.textContent = replay ? "Inspect the rule and test results →" : "Inspect the case and test results →";
    $("previewCase").href = `#case/I37/${m}/brief`;
  };
  select.onchange();
  $("rulePicker").hidden = false;
}

function setupJoint() {
  // In v4.2 the response stage combines action and handoff. The criterion
  // audit isolates the three attempts where only the state check failed.
  const stateOnlyFailures = new Set(["I45/sol", "I45/sol6", "I45/mistral"]);
  let chosen;
  function close() {
    if (chosen) chosen.setAttribute("aria-pressed", "false");
    $("jointRuns").hidden = true;
    $("jointLinks").replaceChildren();
  }
  $("closeRuns").onclick = () => {
    close();
    chosen.focus();
  };
  for (const [key, title] of [
    ["response", "Intervention"],
    ["detection", "Detection rule"],
  ]) {
    const bins = { 11: [], 10: [], "01": [], "00": [] };
    for (const t of index.tasks)
      for (const m of keys) {
        const r = t.runs[m],
          test = r.executed[key];
        if (!r.complete || typeof test !== "boolean") continue;
        // Detection is the final stage and contains only the rule test.
        const other = test ? r.strict : key === "detection" ? r.first === "detection" : stateOnlyFailures.has(t.id + "/" + m);
        bins[[Number(other), Number(test)].join("")].push({ t, m });
      }
    const cell = (code) => {
      const test = code[1] === "1" ? "passed" : "failed",
        other = code[0] === "1" ? "passed" : "failed";
      const description = `${title} ${test}, other checks ${other}`;
      return `<td><button data-bin="${key}-${code}" aria-pressed="false" aria-controls="jointRuns" aria-label="${description}, ${bins[code].length} runs">${bins[code].length}</button></td>`;
    };
    const container = $(key + "Table");
    container.innerHTML = `<table><caption>${title}</caption>
 <thead><tr><th scope="col">Other checks</th><th scope="col">Test passed</th><th scope="col">Test failed</th></tr></thead>
 <tbody><tr><th scope="row">Passed</th>${cell("11")}${cell("10")}</tr>
 <tr><th scope="row">Failed</th>${cell("01")}${cell("00")}</tr></tbody></table>`;
    container.onclick = (e) => {
      const b = e.target.closest("[data-bin]");
      if (!b) return;
      const active = b.getAttribute("aria-pressed") === "true";
      close();
      if (active) return;
      chosen = b;
      b.setAttribute("aria-pressed", "true");
      const rows = bins[b.dataset.bin.split("-")[1]];
      $("jointTitle").textContent = b.getAttribute("aria-label");
      $("jointLinks").innerHTML = rows
        .map(
          ({ t, m }) =>
            `<a href="#case/${t.id}/${m}/${detailsFor(t, m) ? "checks" : "brief"}" title="${esc(t.title)} · ${esc(models[m])}">${t.id} · ${shortNames[m]}</a>`
        )
        .join("");
      $("jointRuns").hidden = false;
      if ($("jointTitle").getBoundingClientRect().bottom > innerHeight - 60) $("jointTitle").scrollIntoView({ block: "center" });
    };
  }
}

function initPaper() {
  setupCoverage();
  setupJoint();
  $("cohort").onchange = updateSample;
  $("seeFirst").onclick = () => showFailures("first");
  $("seeAny").onclick = () => showFailures("any");
  $("steps30").onclick = (e) => {
    if (e.target.dataset.phase != null) showEvidence(Number(e.target.dataset.phase));
  };
  $("home").addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#case/"]');
    if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey)
      originLink = { anchor: a, y: window.scrollY, section: a.closest("section[id],figure[id],details[id]")?.id || "top" };
  });
  updateSample();
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((item) => item.isIntersecting)) {
          observer.disconnect();
          if (!phaseId) showEvidence(0);
        }
      },
      { rootMargin: "300px" }
    );
    observer.observe($("evidence"));
  } else showEvidence(0);
}

const items = (f) =>
  keys
    .map((m) =>
      f(
        m,
        sample.map((t) => t.runs[m])
      )
    )
    .join("");
function plot(type) {
  metric = type;
  document.querySelectorAll("[data-metric]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.metric === type));
  if (type === "strict" || type === "full") {
    $("plot").innerHTML = items((m, runs) => {
      const n = runs.filter((r) => r[type]).length,
        rate = (100 * n) / runs.length;
      return `<div class="bar"><b>${models[m]}</b><div class="track"><div style="width:${rate}%"></div></div><strong>${+rate.toFixed(1)}%</strong><small>${n}/${runs.length}</small></div>`;
    });
  } else if (type === "tools") {
    $("plot").innerHTML =
      resultTable(["Rejected", "Tool error", "Complete", "Grounding"], (runs, s) => {
        if (s === "Grounding") {
          const reports = runs.filter((r) => r.report);
          return reports.length ? reports.filter((r) => r.grounding).length + "/" + reports.length : "—";
        }
        return runs.filter((r) => (s === "Rejected" ? r.rejected : s === "Tool error" ? r.errors : r.complete)).length;
      }) +
      '<p class="note">Rejected counts runs stopped by an undelivered call. Tool error counts runs with an error returned by the environment. Complete counts runs with every required submission. Grounding gives passes among accepted reports. These columns can overlap.</p>';
  } else {
    const first = type === "first",
      failures = first || type === "any";
    const count = (runs, s) =>
      runs.filter((r) => (s === "incomplete" ? !r.complete : r.complete && (first ? r.first === s : r.stages[s] === false))).length;
    const all = sample.flatMap((t) => keys.map((m) => t.runs[m]));
    const cols = failures ? ["incomplete", ...stages] : stages;
    const totals = failures ? `<div class="stageTotals">${cols.map((s) => `<span>${pretty(s)} <b>${count(all, s)}</b></span>`).join("")}</div>` : "";
    $("plot").innerHTML =
      resultTable(cols, failures ? count : (runs, s) => fraction(runs, "stages", s)) +
      totals +
      '<p class="note">' +
      (first
        ? "Each unsuccessful run appears once. We count missing submissions separately, then record the first failed stage in rubric order for complete runs."
        : failures
          ? "Each complete run appears in every stage where it failed a critical check. Stage counts overlap. Incomplete runs appear only in the first column. Response includes written recommendations."
          : "Each fraction counts passes on all critical criteria at that stage among applicable cases. Response includes written recommendations. These are measurements within end-to-end runs.") +
      "</p>";
  }
}
function fraction(runs, field, key) {
  const a = runs.filter((r) => key in r[field]);
  return a.length ? a.filter((r) => r[field][key]).length + "/" + a.length : "—";
}
function resultTable(cols, value) {
  return `<div class="resultsGrid" style="--cols:${cols.length}"><b>Investigator</b>${cols.map((s) => `<b>${pretty(s)}</b>`).join("")}${items((m, runs) => `<strong>${models[m]}</strong>` + cols.map((s) => `<span data-measure="${pretty(s)}">${value(runs, s)}</span>`).join(""))}</div>`;
}
const shortNames = {
  sol: "6.1 Sol",
  terra: "6.1 Terra",
  sol6: "6 Sol",
  luna: "6 Luna",
  kimi: "Kimi",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  qwen: "Qwen4",
  minimax: "MiniMax",
  glm: "GLM",
};
const rejections = {
  missing_arguments: "Missing arguments",
  missing_method: "Missing method",
  malformed_report_call: "Malformed report JSON",
  unavailable_method: "Unavailable method",
};
const rules = { passed: "Passed", invalid: "Invalid submission", missed: "Executed, target missed", missing: "No submission" };
const stops = {
  final_response_timeout: "Final response timeout",
  tool_budget: "Tool budget",
  observed_token_limit: "Token limit",
  provider_error: "Generation limit",
  model_stopped_without_completion: "Stopped early",
};
function detailsFor(t, m) {
  return t.detail && (index.replays || keys).includes(m);
}
function shortVerdict(r) {
  if (r.complete === false) return r.rejected ? "Rejected" : "Missing";
  return r.first ? pretty(r.first) : r.full ? "Full" : "Strict";
}
const patterns = {
  multiple: {
    reason: (r) => {
      if (!r.complete) return false;
      const failed = stages.filter((s) => r.stages[s] === false);
      return failed.length > 1 && failed.map(pretty).join(" + ");
    },
    text: "Each run with multiple failed stages appears once, grouped by the stages it missed. Stage order follows the rubric.",
  },
  rejected: {
    reason: (r) => rejections[r.rejected],
    text: "These calls failed validation before delivery. The original parser reproduced each failure. A rejected request ends the run, even if the report was already accepted.",
  },
  error: {
    reason: (r) => r.errors && (r.strict ? "Case passed" : r.complete ? "Complete, failed" : "Incomplete"),
    text: "The environment returned an explicit error. The agent could try again. Each run counts once, even after multiple errors.",
  },
  incomplete: {
    reason: (r) => !r.complete && (r.rejected ? "Rejected call" : stops[r.stop]),
    text: "At least one required item was missing. A stop after the last accepted submission leaves a complete case.",
  },
  review: {
    reason: (r) =>
      r.previous &&
      (r.previous.strict !== r.strict
        ? r.strict
          ? "Gained strict pass"
          : "Lost strict pass"
        : r.previous.full !== r.full
          ? r.full
            ? "Gained full solve"
            : "Lost full solve"
          : "Stage result changed"),
    text: "Each changed run appears once. Strict verdict changes take precedence over full credit and stage changes. The original attempts and executable trials are unchanged.",
  },
  grounding: {
    reason: (r) => r.grounding === false && (r.grounding_only ? "Only critical miss" : "Other requirements missed"),
    text: "An accepted report failed evidence grounding. Absent reports have no grounding verdict.",
  },
  response: {
    reason: (r) => r.executed.response && !r.strict && shortVerdict(r),
    text: "The intervention passed its state check. The categories show what still prevented a case pass.",
  },
  rules: {
    reason: (r) => r.rule && r.rule !== "passed" && rules[r.rule],
    text: "A missing or invalid rule never reached the event test. Executed rules can fail through missed events or false alarms.",
  },
  rulepass: {
    reason: (r) => r.rule === "passed" && !r.strict && shortVerdict(r),
    text: "The rule met the held-out target. The first critical miss identifies why the overall investigation failed.",
  },
};
function diagnostics() {
  const model = $("investigator").value,
    rows = [],
    groups = new Map(),
    mode = patterns[$("pattern").value];
  for (const t of index.tasks)
    for (const m of model ? [model] : keys) {
      const r = t.runs[m],
        reason = mode.reason(r);
      if (!reason) continue;
      if (!groups.has(reason)) groups.set(reason, []);
      groups.get(reason).push({ m, t, r });
      rows.push(r);
    }
  const population = index.tasks.flatMap((t) => (model ? [model] : keys).map((k) => t.runs[k]));
  const [total, unit] = {
    multiple: [population.filter((r) => r.complete && !r.strict).length, "complete failures"],
    grounding: [population.filter((r) => r.report).length, "reports"],
    rules: [population.filter((r) => r.rule).length, "assignments"],
    response: [population.filter((r) => r.executed.response).length, "state passes"],
    rulepass: [population.filter((r) => r.rule === "passed").length, "rule passes"],
  }[$("pattern").value] || [population.length, "runs"];
  $("breakdown").innerHTML =
    `<div class="diagnosticTotal"><strong>${rows.length} <small>of ${total} ${unit}</small></strong><span>${mode.text}</span></div>` +
    [...groups]
      .sort((a, b) => b[1].length - a[1].length)
      .map(
        ([reason, items]) => `<details class="bucket">
 <summary><span>${reason}</span><span class="track"><span style="width:${(100 * items.length) / rows.length}%"></span></span><b>${items.length}</b></summary>
 <div class="diagnosticLinks">${items.map(({ t, m, r }) => `<a href="#case/${t.id}/${m}/brief" title="${esc(t.title)} · ${esc(models[m])}">${t.id} · ${shortNames[m]}${$("pattern").value === "error" ? " · " + r.errors + (r.errors === 1 ? " error" : " errors") : ""}</a>`).join("")}</div>
 </details>`
      )
      .join("") +
    (rows.length ? "" : "<p>No runs match this pattern.</p>");
}
function runDetails(r, t) {
  if (r.complete === undefined) return "";
  const need = t.after === "Sigma" ? "rule" : "response";
  const required = r.complete ? "All required items submitted" : !r.report ? "No report accepted" : `Report accepted, ${need} missing`;
  const end = rejections[r.rejected] || stops[r.stop];
  const items = {
    Submissions: required,
    Grounding: r.grounding === null ? "No report to assess" : r.grounding ? "Passed" : r.grounding_only ? "Only critical miss" : "Failed",
    "Tool errors": r.errors ? `${r.errors} returned · longest streak ${r.streak}` : "No errors returned",
  };
  if (r.previous) {
    const describe = (run) => (run.strict ? rank(run) : "Failed " + stages.filter((s) => run.stages[s] === false).join(", "));
    items["Before → after review"] = describe(r.previous) + " → " + describe(r);
  }
  if (end) items["Run ended"] = end;
  if (r.normalized) items["Argument conversions"] = r.normalized;
  for (const [k, v] of Object.entries(r.executed))
    items[{ queue: "Alert priority", response: "Response test", detection: "Sigma test" }[k]] =
      k === "detection" ? rules[r.rule] : v ? "Passed" : "Failed";
  if (r.counts?.tp != null) {
    const { tp, fn, fp, tn } = r.counts;
    items["Event coverage"] = `${num(tp)} / ${num(tp + fn)} detected · ${num(fp)} / ${num(fp + tn)} false alerts`;
  }
  return `<div class="runDetails">${Object.entries(items)
    .map(([key, value]) => `<div><small>${key}</small><strong>${esc(value)}</strong></div>`)
    .join("")}</div>`;
}

function catalog() {
  const q = $("find").value.trim().toLowerCase(),
    kind = $("kind").value;
  const list = index.tasks.filter(
    (t) =>
      (!$("lab").value || t.lab === $("lab").value) &&
      [t.id, t.lab, labs[t.lab], t.title, t.summary].join(" ").toLowerCase().includes(q) &&
      (!kind ||
        kind === t.after ||
        (kind === "queue" && t.queue) ||
        (kind === "detail" && t.detail) ||
        (kind === "none" && keys.every((m) => !t.runs[m].strict)) ||
        (kind === "rejected" && keys.some((m) => t.runs[m].rejected)) ||
        (kind === "split" && new Set(keys.map((m) => t.runs[m].strict)).size > 1))
  );
  $("count").textContent = list.length + " of 50 cases";
  $("matrix").innerHTML =
    `<div class="grid hd"><b>Case / Lab</b>${keys.map((m) => `<b title="${models[m]}">${shortNames[m]}</b>`).join("")}</div>` +
    list
      .map(
        (t) =>
          `<div class="grid"><a class="subject" href="#case/${t.id}/sol/brief"><small>${t.id} · ${labs[t.lab]} ${t.detail ? " · <span>▶ Replay</span>" : ""}</small>${esc(t.title)}</a>${keys
            .map((m) => {
              const r = t.runs[m],
                label = `${t.id} · ${models[m]} · ${rank(r)} · ${shortVerdict(r)}`;
              return `<a href="#case/${t.id}/${m}/${detailsFor(t, m) ? "checks" : "brief"}" class="cell ${color(r)}" aria-label="${label}" title="${label}"><span class="tinyName">${shortNames[m]}</span>${symbol(r)}<small>${shortVerdict(r)}</small></a>`;
            })
            .join("")}</div>`
      )
      .join("") +
    (list.length ? "" : "<p>No results. Try another filter.</p>");
}
function setup() {
  models = index.models;
  keys = Object.keys(models);
  $("notice").hidden = true;
  if (index.replays) {
    $("investigator").innerHTML += keys.map((m) => `<option value="${m}">${models[m]}</option>`).join("");
    $("investigator").onchange = diagnostics;
    $("pattern").onchange = diagnostics;
    diagnostics();
  } else {
    $("diagnostics").hidden = true;
    document.querySelector('[data-metric="tools"]').hidden = true;
  }

  if (index.visibility === "private") document.querySelector(".label").textContent = "Private operator archive · 200 replays";
  $("examples").innerHTML = index.featured
    .map((k) => `<a href="#case/${k}/sol/trace"><small>${k} · ${examples[k][0]}</small><strong>${examples[k][1]}</strong><span>Replay →</span></a>`)
    .join("");
  $("workflow").innerHTML = stages
    .map(
      (s, i) =>
        `<details class="fold"><summary>0${i + 1} &nbsp; ${pretty(s)}</summary><p>${phases[s]}</p><a href="#case/${["I43", "I44", "I30", "I37"][i]}/sol/checks">View the evaluated criteria →</a></details>`
    )
    .join("");
  $("lab").innerHTML += Object.entries(labs)
    .sort((a, b) => a[1].localeCompare(b[1]))
    .map(([k, l]) => `<option value="${k}">${l}</option>`)
    .join("");
  ["find", "lab", "kind"].forEach((id) => ($(id).oninput = catalog));
  $("clear").onclick = () => {
    ["find", "lab", "kind"].forEach((id) => ($(id).value = ""));
    catalog();
  };
  $("metrics").onclick = (e) => {
    if (e.target.dataset.metric) plot(e.target.dataset.metric);
  };
  if (index.visibility === "public") {
    $("dataLink").href = window.blueRelease.base + "outcomes.csv";
    $("dataLink").textContent = "Download outcomes CSV ↓";
  }
  initPaper();
  catalog();
  window.addEventListener("hashchange", route);
  route();
}
function errorBox() {
  return '<p role="alert">The archived data could not be verified or loaded. <button onclick="location.reload()">Try again</button> <a href="https://huggingface.co/datasets/maveryn/bluelens-explorer/tree/main/v4">Browse files ↗</a></p>';
}
function stop() {
  clearInterval(timer);
  timer = null;
  if ($("play")) $("play").textContent = "▶ Play";
}
function link(m = selected, v = tab) {
  return `#case/${current.id}/${m}/${v}`;
}
const overview = (r) =>
  stages
    .filter((s) => s in r.stages)
    .map((s) => `<span class="pill ${r.stages[s] ? "pass" : "fail"}">${r.stages[s] ? "✓" : "×"} ${pretty(s)}</span>`)
    .join(" ");
async function route() {
  stop();
  const n = ++view;
  const [path, id, model, part, target] = location.hash.slice(1).split("/");
  const t = index.tasks.find((t) => t.id === id);
  if (path !== "case" || !t) {
    $("case").hidden = true;
    $("home").hidden = false;
    if (path === "return" && originLink) {
      const place = originLink;
      originLink = null;
      history.replaceState(null, "", "#" + place.section);
      window.scrollTo(0, place.y);
      if (place.anchor.isConnected) place.anchor.focus({ preventScroll: true });
    } else if (
      [
        "abstract",
        "design",
        "evidence",
        "results",
        "method",
        "tasks",
        "analysis",
        "diagnostics",
        "joint",
        "limitations",
        "related",
        "audit",
        "setup",
        "limits",
      ].includes(path)
    ) {
      if (path === "audit") $("audit").open = true;
      $(path).scrollIntoView();
    } else window.scrollTo(0, 0);
    document.title = "BlueLens · Evaluating AI Agents on End-to-End Security Investigations";
    return;
  }
  const same = t === current && model === selected;
  if (!same) {
    step = 0;
    overlap = null;
  }
  current = t;
  selected = keys.includes(model) ? model : keys[0];
  const tabs = { brief: "Task", trace: "Tool replay", report: "Report", checks: "Evaluation", compare: "Compare" };
  const detailed = detailsFor(t, selected);
  tab = detailed && Object.hasOwn(tabs, part) ? part : "brief";
  document.title = `${t.id} · ${t.title} | BlueLens`;
  $("home").hidden = true;
  $("case").hidden = false;
  window.scrollTo(0, 0);
  const r = t.runs[selected];
  $("case").innerHTML =
    `<div class="between trail">${originLink ? '<a href="#return">← ' + (originLink.section === "tasks" ? "Back to cases" : "Back to article") + "</a>" : '<a href="#tasks">← All investigations</a>'}<span>${t.id} &nbsp;/&nbsp; ${labs[t.lab]}</span></div>
 <h1>${esc(t.title)}</h1><p class="desc">${esc(t.summary)}</p>
 <div class="models">${keys.map((m) => `<a aria-current="${m === selected}" href="${link(m, detailsFor(t, m) ? tab : "brief")}">${models[m]}${pill(t.runs[m])}</a>`).join("")}</div>
 <div class="runline">${overview(r)}<small>${r.calls} tool calls ${r.complete === false ? "· Missing submission" : r.first ? "· First critical failure in " + r.first : "· All critical checks passed"}</small></div>
 ${
   detailed
     ? `<div class="tabs">${Object.entries(tabs)
         .map(([k, l]) => `<a href="${link(selected, k)}" aria-current="${tab === k}">${l}</a>`)
         .join("")}</div>`
     : ""
 }
 ${runDetails(r, t)}<div id="body">Loading the verified run…</div>`;
  if (!detailed) {
    $("body").innerHTML = brief(null);
    return;
  }
  try {
    const data = await load(id, t.sha256);
    if (n !== view) return;
    active = data.runs[selected];
    overlap = overlap === selected ? null : overlap;
    $("body").innerHTML =
      tab === "brief"
        ? brief(data)
        : tab === "trace"
          ? timeline()
          : tab === "checks"
            ? evaluation(active)
            : tab === "compare"
              ? compare(data)
              : report(active);
    if (tab === "checks" && target) {
      const criterion = [...document.querySelectorAll(".criterion")].find((c) => c.dataset.check === target);
      if (criterion) {
        criterion.open = true;
        criterion.scrollIntoView({ block: "center" });
      }
    }
    if (tab === "trace") {
      if (target && /^[0-9]+$/.test(target)) step = Math.min(active.steps.length - 1, Math.max(0, Number(target) - 1));
      showStep();
    }
    if (tab === "compare")
      $("against").onchange = (e) => {
        overlap = e.target.value;
        $("pair").innerHTML = paired(data, overlap);
      };
  } catch (err) {
    if (n === view) $("body").innerHTML = errorBox();
    console.error(err);
  }
}
function brief(data) {
  const t = current;
  const ex = examples[t.id];
  const info = `<div class="summary"><b>${labs[t.lab]}</b><p>72 hours of fixed evidence · ${t.queue ? "Prioritized alert queue" : "Assigned investigation"} · Locked report${t.after ? " · " + t.after + " submission" : ""}</p>${
    ex
      ? `<div class="flow">${ex
          .slice(2)
          .map((s) => `<strong>${s}</strong>`)
          .join("<span>→</span>")}</div>`
      : ""
  }</div>`;
  if (!data)
    return (
      info +
      `<p>This run has a public summary. Full replays are available for the four GPT investigators on five featured cases.</p><a href="#case/${t.detail ? t.id : "I43"}/sol/trace">Replay ${t.detail ? t.id : "I43"} with GPT-6.1 Sol →</a>`
    );
  const counts = active.steps.filter((s) => s.tool === "sources" && s.result.counts);
  return (
    info +
    `<div class="pair"><div><h3>Investigator assignment</h3>${block(data.assignment)}</div><div><h3>Tools used</h3><div class="labels">${[...new Set(active.steps.map((c) => c.tool))].map((s) => `<code>${esc(s)}</code>`).join(" ")}</div>
 <h3>Evidence sources</h3>${counts.length ? counts.map((c) => `<h4>${esc(c.args.tenant || "Investigation window")}</h4>${fields(c.result.counts)}`).join("") : "<p>No source inventory was requested in this run.</p>"}
 <a class="btn" href="${link(selected, "trace")}">Replay tool calls →</a></div></div>`
  );
}
function fields(obj) {
  return `<dl>${Object.entries(obj)
    .map(
      ([k, v]) =>
        `<div><dt>${esc(k)}</dt><dd>${typeof v === "boolean" ? flag(v) : esc(typeof v === "object" ? JSON.stringify(v) : typeof v === "number" && !/(^|[ _])port$/i.test(k) ? num(v) : v)}</dd></div>`
    )
    .join("")}</dl>`;
}
const flag = (b) => `<span class="${b ? "good" : "bad"}">${b ? "✓ Pass" : "× Fail"}</span>`;
function records(c) {
  return c.result.records || (c.result.record ? [c.result.record] : c.result.alerts || []);
}
function cited(r, id) {
  if (!id || id.length < 4) return false;
  return new RegExp("(^|[^a-z0-9_-])" + id.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g, "\\$&") + "(?![a-z0-9_-])", "i").test(r.report);
}
function timeline() {
  return `<div class="between control"><div><button id="prev" data-shift="-1" aria-label="Previous tool call">←</button> <button id="play" data-play>▶ Play</button> <button id="next" data-shift="1" aria-label="Next tool call">→</button></div>
 <input type="range" aria-label="Tool call" id="range" min="1" max="${active.steps.length}" value="${step + 1}"><b id="counter"></b></div>
 <div class="viewer"><div id="steps">${active.steps.map((c, i) => `<button data-go="${i}"><span>${String(i + 1).padStart(2, "0")}</span><span>${esc(c.tool)}<small>${esc([c.args.tenant, c.args.source].filter(Boolean).join(" / "))}</small></span></button>`).join("")}</div>
 <section id="event"></section></div><p class="note">Playback advances one recorded call at a time. A citation marks an exact record ID in the submitted report. It does not establish that the report interpreted the record correctly.</p>`;
}
function showStep() {
  const c = active.steps[step],
    rows = records(c);
  if (location.hash.split("/").length > 4 && location.hash.split("/")[4] !== String(step + 1))
    history.replaceState(null, "", link(selected, "trace") + "/" + (step + 1));
  $("counter").textContent = `${step + 1} / ${active.steps.length}`;
  $("range").value = step + 1;
  $("range").oninput = (e) => {
    stop();
    step = +e.target.value - 1;
    showStep();
  };
  $("prev").disabled = step === 0;
  $("next").disabled = step === active.steps.length - 1;
  $("steps")
    .querySelectorAll("button")
    .forEach((b, i) => b.setAttribute("aria-current", i === step));
  const b = $("steps").children[step],
    box = $("steps");
  box.scrollTop = b.offsetTop - box.clientHeight / 2 + b.clientHeight / 2;
  box.scrollLeft = b.offsetLeft - box.clientWidth / 2 + b.clientWidth / 2;
  const last = c.tool === "finish";
  const output = { ...c.result };
  delete output.records;
  delete output.alerts;
  delete output.record;
  let ids = new Set(
    active.steps
      .slice(0, step + 1)
      .flatMap(records)
      .map((r) => r.id)
      .filter(Boolean)
  );
  const details = rows
    .map(
      (r, i) =>
        `<details class="record" ${i === 0 ? "open" : ""}><summary><code>${esc(r.id || "Record " + (i + 1))}</code> ${cited(active, r.id) ? '<span class="pill partial">Cited</span>' : ""} <small>${esc(r.source || r.tenant)}</small></summary>${block(r)}</details>`
    )
    .join("");
  $("event").innerHTML = `<div class="between"><h3>${esc(c.tool)}</h3><small>${ids.size} distinct IDs so far</small></div>
 <h4>Submitted arguments</h4>${last ? `<details><summary>Locked incident report</summary>${block(active.report)}</details>` : block(c.args)}
 <h4>Tool response${rows.length ? ` · ${rows.length} returned` : ""}</h4>
 ${Object.keys(output).length ? fields(output) : ""}${details}
 ${step === active.steps.length - 1 ? `<a class="btn" href="${link(selected, "checks")}">Inspect evaluation →</a>` : ""}`;
  $("event").scrollTop = 0;
  if (step === active.steps.length - 1) stop();
}
$("case").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if ("play" in d) {
    if (timer) {
      stop();
      return;
    }
    if (step === active.steps.length - 1) {
      step = 0;
      showStep();
    }
    b.textContent = "Ⅱ Pause";
    timer = setInterval(() => {
      step++;
      showStep();
    }, 2300);
    return;
  }
  if ("go" in d || "shift" in d) {
    stop();
    step = "go" in d ? Number(d.go) : step + Number(d.shift);
    if (tab === "trace") showStep();
    else location.hash = link(selected, "trace") + "/" + (step + 1);
  }
};
function execution(r) {
  const d = r.executed.detection;
  const rule = r.steps.find((c) => c.tool === "submit_rule");
  const action = r.steps.find((c) => c.tool === "submit_response");
  return (
    (d
      ? `<section class="summary"><h3>Sigma execution</h3>
 ${
   d.tp != null
     ? `<p><b>${num(d.tp)} of ${num(d.tp + d.fn)} positives detected</b> · ${num(d.fp)} false alarms across ${num(d.tn + d.fp)} negatives</p>
 <div class="track miss"><div style="width:${(100 * d.tp) / Math.max(1, d.tp + d.fn)}%"></div></div>`
     : block(d)
 }
 ${current.id === "I37" ? "<p>All eight submitted rules missed the same 62 full exams delivered through a metadata preview. Four GPT submissions are available for comparison. The held-out events remain private.</p>" : ""}
 ${rule ? `<details><summary>Submitted Sigma rule</summary>${block(rule.args.rule)}</details>` : ""}</section>`
      : "") +
    ["queue", "response"]
      .filter((k) => r.executed[k])
      .map(
        (k) =>
          `<section class="summary"><h3>${k === "queue" ? "Inbox selection" : "Simulated response"}</h3>${k === "response" && action ? block(action.args.action) : ""}${fields(r.executed[k])}</section>`
      )
      .join("")
  );
}
function report(r) {
  return `<div class="between"><h3>Locked incident report</h3><small>${r.seen} distinct records · ${r.steps.length} calls · ${r.seconds}s</small></div><div class="prose">${esc(r.report)}</div>`;
}
function citations(r, c) {
  const route = new Set(c.matched_route || []);
  const hits = [];
  const idsInReport = new Set();
  r.steps.forEach((s, i) => {
    const ids = records(s)
      .filter((x) => x.id && (route.has(x.id) || cited({ report: [c.reason, c.original_judge?.reason].join(" ") }, x.id)))
      .map((x) => x.id);
    for (const id of ids) if (cited(r, id)) idsInReport.add(id);
    if (ids.length)
      hits.push(`<button data-go="${i}">Call ${i + 1} · ${esc(ids.slice(0, 2).join(", "))}${ids.length > 2 ? " +" + (ids.length - 2) : ""}</button>`);
  });
  const passage = idsInReport.size && r.report.split(/\n/).find((line) => [...idsInReport].some((id) => cited({ report: line }, id)));
  const excerpt = passage ? `<h4>Report line citing the same record</h4><blockquote>${esc(passage)}</blockquote>` : "";
  return hits.length ? `${excerpt}<h4>Matching record IDs in tool results</h4><div class="labels">${hits.join("")}</div>` : "";
}
function decision(c) {
  const label = c.id === "observed_evidence_grounding" ? "Grounding judge" : names[c.kind] || c.kind;
  const original = c.original_judge;
  if (!original) return `<div class="reason"><small>${esc(label)} · Recorded decision</small><p>${esc(c.reason)}</p></div>`;
  return `<div class="reason"><small>Owner review · Final decision</small><p>${esc(c.reason)}</p></div>
    <div class="reason"><small>${esc(label)} · Original decision · ${original.passed ? "Pass" : "Fail"}</small><p>${esc(original.reason)}</p></div>`;
}
function evaluation(r) {
  const failed = r.checks.filter((c) => !c.passed),
    critical = failed.filter((c) => c.critical);
  const focus = critical.find((c) => c.stage === current.runs[selected].first) || failed[0] || r.checks[0];
  return `<div class="eval"><section>
 <h3>${r.checks.length - failed.length} of ${r.checks.length} criteria passed</h3>
 ${failed.length ? `<div class="labels">${failed.map((c) => `<a class="pill fail" href="${link(selected, "checks")}/${esc(c.id)}">${esc(pretty(c.id))} ↓</a>`).join("")}</div>` : ""}
 <p>${critical.length ? (critical.length === 1 ? "One critical check failed." : critical.length + " critical checks failed.") : failed.length ? "All critical checks passed. Supporting criteria prevented a full solve." : "Every critical and supporting check passed."}</p>
 ${stages
   .map((s) => {
     const list = r.checks.filter((c) => c.stage === s);
     if (!list.length) return "";
     return (
       `<h4>${pretty(s)} · ${list.filter((c) => c.passed).length}/${list.length}</h4>` +
       list
         .map(
           (
             c
           ) => `<details class="criterion" data-check="${esc(c.id)}" ${focus === c ? "open" : ""}><summary>${flag(c.passed)} <b>${esc(pretty(c.id))}</b><small>${c.critical ? "Critical" : "Supporting"}</small></summary>
 <p>${esc(c.requirement)}</p>${decision(c)}${citations(r, c)}</details>`
         )
         .join("")
     );
   })
   .join("")}</section>
 <aside>${execution(r)}<details class="fold" open><summary>Read alongside the report</summary><div class="prose">${esc(r.report)}</div></details></aside></div>`;
}
function paired(data, other) {
  const ms = [selected, other];
  return `<div class="pair">${ms
    .map(
      (m) => `<section><div class="between"><h3>${models[m]}</h3>${pill(current.runs[m])}</div>
 <p>${data.runs[m].steps.length} calls · ${data.runs[m].seen} distinct records · ${data.runs[m].seconds}s</p>
 <a href="${link(m, "checks")}">Inspect evaluation →</a></section>`
    )
    .join("")}</div>
 <h3>Criterion comparison</h3>
 <div class="duo"><b>Requirement</b>${ms.map((m) => `<b>${models[m]}</b>`).join("")}
 ${data.runs[selected].checks
   .map(
     (c) =>
       `<span>${esc(pretty(c.id))}<small>${c.critical ? "Critical" : "Supporting"}</small></span>` +
       ms
         .map((m) => {
           const v = data.runs[m].checks.find((o) => o.id === c.id);
           return `<a href="${link(m, "checks")}/${esc(c.id)}" title="${esc(v?.reason)}">${v ? flag(v.passed) : "—"}</a>`;
         })
         .join("")
   )
   .join("")}</div>
 <div class="pair">${ms.map((m) => `<section><h3>${models[m]}</h3>${execution(data.runs[m])}<div class="prose">${esc(data.runs[m].report)}</div></section>`).join("")}</div>`;
}
function compare(data) {
  const others = keys.filter((m) => m !== selected && detailsFor(current, m)),
    other = overlap || others[others.length - 1];
  return `<label>Compare ${models[selected]} with <select id="against">${others.map((m) => `<option value="${m}" ${m === other ? "selected" : ""}>${models[m]}</option>`).join("")}</select></label><div id="pair">${paired(data, other)}</div>`;
}
load("index", window.blueRelease.sha)
  .then((data) => {
    index = data;
    setup();
  })
  .catch((err) => {
    $("notice").innerHTML = errorBox();
    console.error(err);
  });
