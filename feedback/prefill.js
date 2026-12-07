(() => {
  "use strict";
  const fragment = window.location.hash.slice(1);
  if (!fragment || fragment.length > 500) return;
  const data = new URLSearchParams(fragment);
  for (const key of ["source", "page", "sort"]) {
    if (data.getAll(key).length > 1) return;
  }
  const source = data.get("source");
  if (source !== "demo" && source !== "local") return;

  const pages = new Map(Object.entries({
    issues: "Issues", gantt: "Gantt", wiki: "Wiki", time: "Spent time",
    projects: "Projects", home: "Home", login: "Sign in", other: "Other screen",
  }));
  const columns = new Map(Object.entries({
    id: "Issue ID", subject: "Title", priority: "Priority", status: "Status",
    tracker: "Tracker", updated_on: "Updated", created_on: "Created",
    due_date: "Due date", start_date: "Start date",
  }));
  const page = data.get("page");
  const sourceField = document.getElementById("source");
  const detailsField = document.getElementById("build");
  const hint = document.getElementById("prefill-note");
  if (!sourceField.value) sourceField.value = source;
  const context = [];
  if (pages.has(page)) context.push(pages.get(page));
  if (page === "issues" && data.has("sort")) {
    const tokens = data.get("sort").split(",");
    const seen = new Set();
    const ordered = [];
    if (tokens.length <= 3) {
      for (const token of tokens) {
        const match = /^([a-z_]+):(asc|desc)$/.exec(token);
        if (!match || !columns.has(match[1]) || seen.has(match[1])) break;
        seen.add(match[1]);
        ordered.push(columns.get(match[1]) + (match[2] === "asc" ? " ascending" : " descending"));
      }
    }
    if (ordered.length) context.push(ordered.join(", then "));
  }
  if (!detailsField.value && context.length) {
    detailsField.value = context.join(" · ");
    hint.hidden = false;
  }
  // The context is visible and editable, not a background submission.
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
})();
