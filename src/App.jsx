import React, { useMemo, useState } from "react";

/**
 * SentinelGRC — local synthetic risk-register demo.
 * Learning MVP only; not production GRC SaaS.
 */

const SEVERITY = {
  CRITICAL: {
    label: "Critical",
    chip: "text-red-300 bg-red-500/15 border-red-500/30",
    bar: "border-l-red-500",
  },
  HIGH: {
    label: "High",
    chip: "text-orange-300 bg-orange-500/15 border-orange-500/30",
    bar: "border-l-orange-500",
  },
  MEDIUM: {
    label: "Medium",
    chip: "text-amber-300 bg-amber-500/15 border-amber-500/30",
    bar: "border-l-amber-500",
  },
  LOW: {
    label: "Low",
    chip: "text-blue-300 bg-blue-500/15 border-blue-500/30",
    bar: "border-l-blue-500",
  },
};

function clamp(n) {
  return Math.min(5, Math.max(1, Math.round(Number(n) || 1)));
}

function scoreToSeverity(score) {
  if (score >= 16) return "CRITICAL";
  if (score >= 10) return "HIGH";
  if (score >= 5) return "MEDIUM";
  return "LOW";
}

const INITIAL_RISKS = [
  {
    id: "RISK-101",
    title: "Unencrypted object storage bucket with customer exports",
    severity: "CRITICAL",
    impact: 5,
    likelihood: 4,
    score: 20,
    category: "Cloud Infrastructure",
    framework: "NIST CSF 2.0 · PR.DS-01 (reference)",
    description:
      "Synthetic finding: export bucket lacks enforced encryption and has overly open access settings in the lab scenario.",
    remediation:
      "Enforce block-public-access style controls and encryption at rest; restrict principals to least privilege.",
    owner: "SecOps (lab)",
    status: "Open",
  },
  {
    id: "RISK-102",
    title: "Remote access without MFA on legacy VPN path",
    severity: "HIGH",
    impact: 4,
    likelihood: 3,
    score: 12,
    category: "Identity & Access",
    framework: "ISO/IEC 27001 · A.5.15 (reference)",
    description:
      "Synthetic finding: contractor remote path allows password-only auth in the example environment.",
    remediation: "Require MFA via the identity provider; retire password-only VPN profiles.",
    owner: "IAM (lab)",
    status: "In Progress",
  },
  {
    id: "RISK-103",
    title: "Known vulnerable dependency flagged in CI",
    severity: "MEDIUM",
    impact: 3,
    likelihood: 2,
    score: 6,
    category: "Application Security",
    framework: "SOC 2 · CC7.2 (reference)",
    description:
      "Synthetic finding: dependency scan reports a medium issue in a parsing library used by a sample service.",
    remediation: "Upgrade dependency; re-run CI security workflow and confirm clean build.",
    owner: "AppSec (lab)",
    status: "Open",
  },
  {
    id: "RISK-104",
    title: "Long-lived service credentials past rotation window",
    severity: "LOW",
    impact: 2,
    likelihood: 1,
    score: 2,
    category: "Identity & Access",
    framework: "NIST CSF 2.0 · PR.AA-03 (reference)",
    description:
      "Synthetic finding: lab service keys exceed the documented rotation interval for the demo policy.",
    remediation: "Rotate keys; move secrets to a managed store; set calendar or automated rotation.",
    owner: "Platform (lab)",
    status: "Accepted",
  },
];

const CONTROL_EXAMPLES = [
  {
    id: "AC-3",
    family: "Access Control",
    title: "Access Enforcement (example)",
    framework: "NIST SP 800-53 (reference)",
    status: "Example",
    description:
      "Illustrative tenant-scoped read/write pattern used while practicing Firestore-style rules.",
    snippet: `match /tenants/{tenantId}/items/{id} {\n  allow read, write: if request.auth != null\n    && request.auth.token.tenantId == tenantId;\n}`,
  },
  {
    id: "AU-2",
    family: "Audit and Accountability",
    title: "Event Logging (example)",
    framework: "NIST SP 800-53 (reference)",
    status: "Example",
    description:
      "Illustrative create-only audit pattern. Rules and backend design must match the threat model in a real system.",
    snippet: `match /audit_events/{eventId} {\n  allow create: if request.auth != null\n    && request.resource.data.actor == request.auth.uid;\n  allow update, delete: if false;\n}`,
  },
  {
    id: "PR.AA-01",
    family: "Identity (CSF 2.0 reference)",
    title: "Authentication check (example)",
    framework: "NIST CSF 2.0 (reference)",
    status: "Draft",
    description:
      "Simple helper pattern for auth presence. Session and MFA policy belong in the identity provider, not only client rules.",
    snippet: `function isAuthenticated() {\n  return request.auth != null;\n}`,
  },
];

const PANELS = [
  { id: "about", label: "About" },
  { id: "register", label: "Risk register" },
  { id: "matrix", label: "5x5 matrix" },
  { id: "controls", label: "Example controls" },
];

export default function App() {
  const [panel, setPanel] = useState("about");
  const [risks, setRisks] = useState(INITIAL_RISKS);
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [selectedId, setSelectedId] = useState(INITIAL_RISKS[0].id);
  const [selectedControl, setSelectedControl] = useState(CONTROL_EXAMPLES[0]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    category: "Cloud Infrastructure",
    framework: "NIST CSF 2.0 (reference)",
    description: "",
    remediation: "",
    owner: "Lab analyst",
    impact: 3,
    likelihood: 3,
    status: "Open",
  });

  const counts = useMemo(() => {
    const base = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
    for (const r of risks) base[r.severity] += 1;
    return base;
  }, [risks]);

  const filtered = useMemo(() => {
    const list =
      severityFilter === "ALL" ? risks : risks.filter((r) => r.severity === severityFilter);
    return [...list].sort((a, b) => b.score - a.score);
  }, [risks, severityFilter]);

  const selected = risks.find((r) => r.id === selectedId) ?? filtered[0] ?? risks[0];

  const matrixCells = useMemo(() => {
    const grid = [];
    for (let impact = 5; impact >= 1; impact--) {
      const row = [];
      for (let likelihood = 1; likelihood <= 5; likelihood++) {
        const score = impact * likelihood;
        row.push({
          impact,
          likelihood,
          score,
          items: risks.filter((r) => r.impact === impact && r.likelihood === likelihood),
        });
      }
      grid.push(row);
    }
    return grid;
  }, [risks]);

  const addRisk = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const impact = clamp(form.impact);
    const likelihood = clamp(form.likelihood);
    const score = impact * likelihood;
    const severity = scoreToSeverity(score);
    const id = `RISK-${String(100 + risks.length + 1).padStart(3, "0")}`;
    const next = {
      id,
      title: form.title.trim(),
      severity,
      impact,
      likelihood,
      score,
      category: form.category,
      framework: form.framework,
      description: form.description.trim() || "Synthetic lab risk entry.",
      remediation: form.remediation.trim() || "TBD",
      owner: form.owner.trim() || "Lab analyst",
      status: form.status,
    };
    setRisks((prev) => [next, ...prev]);
    setSelectedId(id);
    setShowForm(false);
    setPanel("register");
    setForm({
      title: "",
      category: "Cloud Infrastructure",
      framework: "NIST CSF 2.0 (reference)",
      description: "",
      remediation: "",
      owner: "Lab analyst",
      impact: 3,
      likelihood: 3,
      status: "Open",
    });
  };

  const updateStatus = (id, status) => {
    setRisks((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <header className="border-b border-slate-800 bg-black/40 sticky top-0 z-10 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-violet-400">Learning MVP</p>
            <h1 className="text-lg sm:text-xl font-semibold text-white tracking-tight">SentinelGRC</h1>
            <p className="text-xs text-slate-500">Risk register demo · synthetic data</p>
          </div>
          <a
            href="https://github.com/bermudd95/sentinel-grc"
            target="_blank"
            rel="noreferrer"
            className="text-xs font-mono text-sky-400 hover:underline"
          >
            github.com/bermudd95/sentinel-grc
          </a>
        </div>
        <nav className="max-w-6xl mx-auto px-4 pb-3 flex flex-wrap gap-2">
          {PANELS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPanel(p.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition ${
                panel === p.id
                  ? "bg-violet-500/20 border-violet-500/40 text-violet-200"
                  : "bg-slate-900 border-slate-700 text-slate-400 hover:text-white"
              }`}
            >
              {p.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 sm:py-8 space-y-6">
        {panel === "about" && (
          <div className="space-y-5 max-w-3xl">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 sm:p-6 space-y-3">
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500">About this demo</p>
              <h2 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">SentinelGRC</h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                A portfolio risk-register workbench for practicing Impact times Likelihood scoring, severity triage,
                framework tags, and simple status tracking. You can filter the register, open a risk detail, add a
                synthetic entry, and view a teaching 5x5 matrix.
              </p>
              <p className="text-xs text-slate-500 leading-relaxed">
                Synthetic demo data only. Framework labels are reference tags, not audited control evidence. This is
                not enterprise GRC software and not a certified compliance platform.
              </p>
              <p className="text-xs text-slate-500 leading-relaxed">
                The same interactive demo is embedded on the GRC tab of the{" "}
                <a
                  className="text-sky-400 hover:underline"
                  href="https://soc-seceng-portfolio.vercel.app/#/sentinel-grc"
                >
                  soc-seceng-portfolio
                </a>{" "}
                site. This repo is the standalone app.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 sm:p-6 space-y-4">
              <h3 className="text-sm font-semibold text-white">What to do</h3>
              <ol className="space-y-3 text-sm text-slate-400 list-decimal list-inside leading-relaxed">
                <li>
                  <span className="text-slate-200 font-medium">Risk register</span> — Review sample risks, filter by
                  severity, open a detail pane, and change status.
                </li>
                <li>
                  <span className="text-slate-200 font-medium">Add synthetic risk</span> — Enter title, Impact (1-5),
                  and Likelihood (1-5). Score and severity are calculated from Impact times Likelihood.
                </li>
                <li>
                  <span className="text-slate-200 font-medium">5x5 matrix</span> — See where current risks sit on the
                  teaching grid.
                </li>
                <li>
                  <span className="text-slate-200 font-medium">Example controls</span> — Browse sample access/audit rule
                  snippets used while practicing multi-tenant rule patterns.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setPanel("register")}
                className="mt-2 px-4 py-2 rounded-lg text-xs font-mono bg-violet-500/20 border border-violet-500/40 text-violet-200 hover:bg-violet-500/30"
              >
                Open risk register
              </button>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 sm:p-6 space-y-2">
              <h3 className="text-sm font-semibold text-white">Scope limits</h3>
              <ul className="text-xs text-slate-500 space-y-1.5 list-disc list-inside leading-relaxed">
                <li>
                  Client-side state only in this UI build (no live multi-tenant SaaS backend required to explore the
                  demo).
                </li>
                <li>Scoring is a simple teaching matrix, not an actuarial model.</li>
                <li>
                  Optional Firebase Auth/Firestore paths and rule tests may exist in the repo for learning; they are
                  not claimed as production posture.
                </li>
              </ul>
            </div>
          </div>
        )}

        {panel === "register" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Object.keys(SEVERITY).map((sev) => {
                const active = severityFilter === sev;
                return (
                  <button
                    type="button"
                    key={sev}
                    onClick={() => setSeverityFilter(active ? "ALL" : sev)}
                    className={`text-left bg-slate-900 border rounded-xl p-3 transition border-l-4 ${SEVERITY[sev].bar} ${
                      active ? "border-violet-500/50" : "border-slate-800 hover:border-slate-600"
                    }`}
                  >
                    <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                      {SEVERITY[sev].label}
                    </div>
                    <div className="text-2xl font-bold font-mono text-white mt-1">{counts[sev]}</div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <p className="text-xs font-mono text-slate-500">
                Filter: {severityFilter === "ALL" ? "All severities" : SEVERITY[severityFilter].label} ·{" "}
                {filtered.length} shown
              </p>
              <button
                type="button"
                onClick={() => setShowForm((v) => !v)}
                className="inline-flex items-center justify-center px-3 py-2 rounded-lg bg-violet-500/15 border border-violet-500/40 text-violet-200 text-xs font-mono hover:bg-violet-500/25"
              >
                {showForm ? "Hide form" : "Add synthetic risk"}
              </button>
            </div>

            {showForm && (
              <form onSubmit={addRisk} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                <p className="text-xs text-slate-500 font-mono">
                  Score = Impact x Likelihood (1-5 each). Critical &gt;= 16, High &gt;= 10, Medium &gt;= 5, else Low.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="text-xs space-y-1 block sm:col-span-2">
                    <span className="text-slate-400 font-mono">Title</span>
                    <input
                      required
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className="w-full bg-black/50 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                      placeholder="Short risk title"
                    />
                  </label>
                  <label className="text-xs space-y-1 block">
                    <span className="text-slate-400 font-mono">Category</span>
                    <input
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full bg-black/50 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                    />
                  </label>
                  <label className="text-xs space-y-1 block">
                    <span className="text-slate-400 font-mono">Framework tag</span>
                    <input
                      value={form.framework}
                      onChange={(e) => setForm({ ...form, framework: e.target.value })}
                      className="w-full bg-black/50 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                    />
                  </label>
                  <label className="text-xs space-y-1 block">
                    <span className="text-slate-400 font-mono">Impact (1-5)</span>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={form.impact}
                      onChange={(e) => setForm({ ...form, impact: Number(e.target.value) })}
                      className="w-full bg-black/50 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                    />
                  </label>
                  <label className="text-xs space-y-1 block">
                    <span className="text-slate-400 font-mono">Likelihood (1-5)</span>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={form.likelihood}
                      onChange={(e) => setForm({ ...form, likelihood: Number(e.target.value) })}
                      className="w-full bg-black/50 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                    />
                  </label>
                  <label className="text-xs space-y-1 block sm:col-span-2">
                    <span className="text-slate-400 font-mono">Description</span>
                    <textarea
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      rows={2}
                      className="w-full bg-black/50 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                    />
                  </label>
                  <label className="text-xs space-y-1 block sm:col-span-2">
                    <span className="text-slate-400 font-mono">Remediation</span>
                    <textarea
                      value={form.remediation}
                      onChange={(e) => setForm({ ...form, remediation: e.target.value })}
                      rows={2}
                      className="w-full bg-black/50 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                    />
                  </label>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-400">
                  <span>
                    Preview score:{" "}
                    <span className="text-white font-bold">{clamp(form.impact) * clamp(form.likelihood)}</span> →{" "}
                    {SEVERITY[scoreToSeverity(clamp(form.impact) * clamp(form.likelihood))].label}
                  </span>
                  <button
                    type="submit"
                    className="ml-auto px-3 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-300"
                  >
                    Save to register
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 space-y-2">
                {filtered.map((risk) => {
                  const active = selected?.id === risk.id;
                  return (
                    <button
                      type="button"
                      key={risk.id}
                      onClick={() => setSelectedId(risk.id)}
                      className={`w-full text-left p-3 rounded-xl border transition border-l-4 ${SEVERITY[risk.severity].bar} ${
                        active
                          ? "bg-slate-900 border-violet-500/50"
                          : "bg-slate-900/60 border-slate-800 hover:border-slate-600"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono mb-1">
                        <span className="text-slate-500">{risk.id}</span>
                        <span className={`px-2 py-0.5 rounded border ${SEVERITY[risk.severity].chip}`}>
                          {SEVERITY[risk.severity].label} · {risk.score}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-white leading-snug">{risk.title}</div>
                      <div className="text-[11px] text-slate-500 font-mono mt-1">
                        {risk.status} · {risk.category}
                      </div>
                    </button>
                  );
                })}
                {filtered.length === 0 && (
                  <p className="text-xs text-slate-500 font-mono p-3">No risks in this filter.</p>
                )}
              </div>

              <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6">
                {selected ? (
                  <div className="space-y-4">
                    <div className="border-b border-slate-800 pb-4">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono mb-2">
                        <span className="text-violet-400">{selected.id}</span>
                        <span className={`px-2 py-0.5 rounded border ${SEVERITY[selected.severity].chip}`}>
                          {SEVERITY[selected.severity].label}
                        </span>
                        <span className="text-slate-500">
                          Score {selected.score} (I{selected.impact} x L{selected.likelihood})
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-white leading-snug">{selected.title}</h3>
                      <p className="text-xs text-slate-500 font-mono mt-1">{selected.framework}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-black/40 border border-slate-800 rounded-lg p-3">
                        <div className="text-slate-500 font-mono">Category</div>
                        <div className="text-slate-200 mt-0.5">{selected.category}</div>
                      </div>
                      <div className="bg-black/40 border border-slate-800 rounded-lg p-3">
                        <div className="text-slate-500 font-mono">Owner</div>
                        <div className="text-slate-200 mt-0.5">{selected.owner}</div>
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-mono text-slate-500 mb-1">Description</div>
                      <p className="text-sm text-slate-300 leading-relaxed">{selected.description}</p>
                    </div>
                    <div>
                      <div className="text-xs font-mono text-slate-500 mb-1">Remediation</div>
                      <p className="text-sm text-slate-300 leading-relaxed">{selected.remediation}</p>
                    </div>
                    <label className="block text-xs space-y-1">
                      <span className="text-slate-500 font-mono">Status</span>
                      <select
                        value={selected.status}
                        onChange={(e) => updateStatus(selected.id, e.target.value)}
                        className="w-full sm:w-auto bg-black/50 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                      >
                        {["Open", "In Progress", "Accepted", "Closed"].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">Select a risk to view detail.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {panel === "matrix" && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white">Impact x Likelihood matrix</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Teaching 5x5 grid. Cell color tracks score band. Numbers in cells are risk counts at that coordinate
                (synthetic data).
              </p>
            </div>
            <div className="overflow-x-auto">
              <div className="inline-block min-w-[280px]">
                <div className="grid grid-cols-6 gap-1 text-[10px] font-mono text-slate-500 mb-1">
                  <div />
                  {[1, 2, 3, 4, 5].map((l) => (
                    <div key={l} className="text-center">
                      L{l}
                    </div>
                  ))}
                </div>
                {matrixCells.map((row) => (
                  <div key={row[0].impact} className="grid grid-cols-6 gap-1 mb-1">
                    <div className="flex items-center text-[10px] font-mono text-slate-500">I{row[0].impact}</div>
                    {row.map((cell) => {
                      const sev = scoreToSeverity(cell.score);
                      return (
                        <div
                          key={`${cell.impact}-${cell.likelihood}`}
                          title={`I${cell.impact}xL${cell.likelihood}=${cell.score}`}
                          className={`h-12 sm:h-14 rounded border border-slate-800 flex flex-col items-center justify-center ${
                            cell.items.length ? SEVERITY[sev].chip : "bg-black/30 text-slate-600"
                          }`}
                        >
                          <span className="text-sm font-bold font-mono">{cell.items.length || "."}</span>
                          <span className="text-[9px] opacity-70">{cell.score}</span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {panel === "controls" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 space-y-3">
              <h3 className="text-sm font-mono text-slate-400 uppercase tracking-wider px-1">Example control cards</h3>
              {CONTROL_EXAMPLES.map((control) => {
                const isSelected = selectedControl.id === control.id;
                return (
                  <button
                    type="button"
                    key={control.id}
                    onClick={() => setSelectedControl(control)}
                    className={`w-full text-left p-4 rounded-xl border transition ${
                      isSelected
                        ? "bg-slate-900 border-violet-500"
                        : "bg-slate-900/60 border-slate-800 hover:border-slate-600"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-mono mb-2 gap-2">
                      <span className="text-violet-400 font-bold">
                        {control.id} · {control.family}
                      </span>
                      <span className="px-2 py-0.5 rounded font-bold bg-violet-500/20 text-violet-300 border border-violet-500/30 shrink-0">
                        {control.status}
                      </span>
                    </div>
                    <div className="font-bold text-white text-sm leading-snug">{control.title}</div>
                    <div className="text-xs text-slate-400 font-mono mt-1">{control.framework}</div>
                  </button>
                );
              })}
            </div>
            <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6">
              <div className="border-b border-slate-800 pb-4 mb-4">
                <div className="flex items-center justify-between mb-1 gap-2 text-xs font-mono">
                  <span className="text-violet-400">{selectedControl.framework}</span>
                  <span className="text-slate-500">ID: {selectedControl.id}</span>
                </div>
                <h3 className="text-lg font-bold text-white mb-2 leading-snug">{selectedControl.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{selectedControl.description}</p>
              </div>
              <div className="text-xs font-mono text-slate-400 mb-2">Example rule snippet (not production rules)</div>
              <pre className="bg-black/80 rounded-lg p-4 font-mono text-xs border border-slate-800 text-violet-300 whitespace-pre-wrap break-words overflow-x-auto">
                {selectedControl.snippet}
              </pre>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-600 font-mono">
        SentinelGRC learning MVP · synthetic data · not enterprise GRC
      </footer>
    </div>
  );
}
